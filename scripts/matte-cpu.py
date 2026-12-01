#!/usr/bin/env python3
"""
CPU Video Matting (Subject Cutout) using Robust Video Matting (RVM MobileNetV3 ONNX).
Generates:
  1) Exact CFR 30fps trimmed base video (H.264 MP4)
  2) Frame-synced foreground alpha video (VP9 WebM, yuva420p) for Remotion <OffthreadVideo transparent />
"""

import argparse
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

RVM_URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"


def ensure_model(model_path: Path) -> Path:
    model_path.parent.mkdir(parents=True, exist_ok=True)
    if model_path.exists() and model_path.stat().st_size > 10_000_000:
        print(f"[matte] Using cached RVM model: {model_path}")
        return model_path
    print(f"[matte] Downloading RVM MobileNetV3 ONNX -> {model_path}")
    tmp_path = model_path.with_suffix(".tmp")
    urllib.request.urlretrieve(RVM_URL, tmp_path)
    tmp_path.replace(model_path)
    print(f"[matte] Downloaded ({model_path.stat().st_size / 1e6:.1f} MB)")
    return model_path


def make_base_clip(src: Path, dst: Path, start: float, duration: float, fps: int) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-ss", str(start),
        "-t", str(duration),
        "-i", str(src),
        "-vf", f"fps={fps}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-an",
        str(dst),
    ]
    subprocess.run(cmd, check=True)
    print(f"[matte] Created CFR {fps}fps base clip: {dst} ({dst.stat().st_size / 1e6:.2f} MB)")


def run_matting(base_path: Path, fg_path: Path, model_path: Path, fps: int, downsample: float) -> None:
    cap = cv2.VideoCapture(str(base_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open base clip: {base_path}")

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print(f"[matte] Processing {total_frames} frames ({width}x{height} @ {fps}fps), downsample={downsample}")

    opts = ort.SessionOptions()
    opts.intra_op_num_threads = max(1, os.cpu_count() or 2)
    opts.inter_op_num_threads = 1
    sess = ort.InferenceSession(str(model_path), sess_options=opts, providers=["CPUExecutionProvider"])

    rec = [np.zeros((1, 1, 1, 1), dtype=np.float32) for _ in range(4)]
    ds_ratio = np.array([downsample], dtype=np.float32)

    fg_path.parent.mkdir(parents=True, exist_ok=True)
    if fg_path.suffix.lower() == ".mov":
        encode_args = [
            "-c:v", "prores_ks",
            "-profile:v", "4444",
            "-pix_fmt", "yuva444p10le",
            "-qscale:v", "11",
        ]
    else:
        encode_args = [
            "-c:v", "libvpx-vp9",
            "-pix_fmt", "yuva420p",
            "-b:v", "5M", "-deadline", "good", "-cpu-used", "4",
            "-auto-alt-ref", "0",
        ]

    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgba",
        "-s", f"{width}x{height}", "-r", str(fps),
        "-i", "-",
        *encode_args,
        str(fg_path),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    t0 = time.time()
    idx = 0
    try:
        while True:
            ok, bgr = cap.read()
            if not ok:
                break

            rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
            src_tensor = (rgb.astype(np.float32) / 255.0).transpose(2, 0, 1)[None, ...]

            fgr, pha, rec[0], rec[1], rec[2], rec[3] = sess.run(
                ["fgr", "pha", "r1o", "r2o", "r3o", "r4o"],
                {
                    "src": src_tensor,
                    "r1i": rec[0],
                    "r2i": rec[1],
                    "r3i": rec[2],
                    "r4i": rec[3],
                    "downsample_ratio": ds_ratio,
                },
            )

            alpha = np.clip(pha[0, 0], 0.0, 1.0)
            # Suppress faint background noise below 0.04 and solidify interior above 0.96
            alpha = np.clip((alpha - 0.04) / 0.92, 0.0, 1.0)

            fgr_rgb = np.clip(fgr[0].transpose(1, 2, 0) * 255.0, 0.0, 255.0).astype(np.uint8)
            # Keep crisp original pixels inside solid subject, decontaminated fgr along edges
            solid_mask = (alpha > 0.94)[..., None]
            comp_rgb = np.where(solid_mask, rgb, fgr_rgb)
            alpha_u8 = (alpha * 255.0).astype(np.uint8)[..., None]
            rgba = np.concatenate([comp_rgb, alpha_u8], axis=2)

            proc.stdin.write(rgba.tobytes())
            idx += 1
            if idx % 30 == 0 or idx == total_frames:
                elapsed = time.time() - t0
                print(f"[matte] Frame {idx}/{total_frames} ({elapsed:.1f}s, {idx / max(elapsed, 0.1):.1f} fps)")
    finally:
        cap.release()
        proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"FFmpeg VP9 alpha encode failed with exit code {rc}")

    if not fg_path.exists() or fg_path.stat().st_size == 0:
        raise RuntimeError(f"Output foreground WebM missing or empty: {fg_path}")
    print(f"[matte] Done: {fg_path} ({fg_path.stat().st_size / 1e6:.2f} MB) in {time.time() - t0:.1f}s")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Source talking-head video")
    parser.add_argument("--output-base", required=True, help="CFR trimmed base MP4")
    parser.add_argument("--output-fg", required=True, help="Alpha foreground WebM")
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--duration", type=float, default=8.5)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--downsample", type=float, default=0.25)
    parser.add_argument("--model-cache", default=".cache/rvm_mobilenetv3_fp32.onnx")
    args = parser.parse_args()

    model_path = ensure_model(Path(args.model_cache))
    base_path = Path(args.output_base)
    fg_path = Path(args.output_fg)
    make_base_clip(Path(args.input), base_path, args.start, args.duration, args.fps)
    run_matting(base_path, fg_path, model_path, args.fps, args.downsample)


if __name__ == "__main__":
    main()
