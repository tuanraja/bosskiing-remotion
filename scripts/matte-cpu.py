#!/usr/bin/env python3
"""CPU-only subject matting using Robust Video Matting (MobileNetV3 ONNX).

Generates:
  1. A CFR 30fps trimmed base clip (H.264 MP4)
  2. A frame-synced foreground video with alpha channel (ProRes 4444 .mov or VP9 .webm)

Auto-detects Remotion's bundled ffmpeg binary so GitHub Actions does not need apt-get.
"""

import argparse
import os
import shutil
import subprocess
import time
import urllib.request
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

MODEL_URL = (
    "https://github.com/PeterL1n/RobustVideoMatting/releases/download/"
    "v1.0.0/rvm_mobilenetv3_fp32.onnx"
)


def resolve_ffmpeg(explicit: str | None) -> str:
    if explicit and Path(explicit).is_file():
        return explicit
    # Prefer full ffmpeg (system or imageio-ffmpeg) because Remotion's bundled
    # ffmpeg omits the rawvideo demuxer needed to pipe RGBA matte frames.
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    bundled = Path("node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg")
    if bundled.is_file():
        return str(bundled)
    raise FileNotFoundError("ffmpeg not found in PATH, imageio-ffmpeg, or Remotion bundle")


def ensure_model(model_path: Path) -> Path:
    model_path.parent.mkdir(parents=True, exist_ok=True)
    if not model_path.exists() or model_path.stat().st_size < 10_000_000:
        print(f"[matte] Downloading RVM MobileNetV3 ONNX -> {model_path}")
        urllib.request.urlretrieve(MODEL_URL, model_path)
        print(f"[matte] Downloaded ({model_path.stat().st_size / 1e6:.1f} MB)")
    return model_path


def make_base_clip(
    ffmpeg_bin: str,
    input_path: Path,
    base_path: Path,
    start: float,
    duration: float,
    fps: int,
    width: int,
    height: int,
) -> None:
    base_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [ffmpeg_bin, "-y", "-v", "error"]
    if start > 0:
        cmd += ["-ss", str(start)]
    if duration > 0:
        cmd += ["-t", str(duration)]
    cmd += [
        "-i", str(input_path),
        "-an",
        "-r", str(fps),
        "-vf", f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p",
        str(base_path),
    ]
    subprocess.run(cmd, check=True)
    print(f"[matte] Created CFR {fps}fps base clip: {base_path} ({base_path.stat().st_size / 1e6:.2f} MB)")


def run_matting(
    ffmpeg_bin: str,
    base_path: Path,
    fg_path: Path,
    model_path: Path,
    fps: int,
    downsample: float,
    matte_scale: float,
) -> None:
    cap = cv2.VideoCapture(str(base_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open base clip: {base_path}")

    src_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    src_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    out_w = max(2, int(round(src_w * matte_scale / 2.0)) * 2)
    out_h = max(2, int(round(src_h * matte_scale / 2.0)) * 2)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print(
        f"[matte] Processing {total_frames} frames "
        f"({src_w}x{src_h} -> {out_w}x{out_h} @ {fps}fps), downsample={downsample}"
    )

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
            "-qscale:v", "12",
        ]
    else:
        encode_args = [
            "-c:v", "libvpx-vp9",
            "-pix_fmt", "yuva420p",
            "-b:v", "4M", "-deadline", "good", "-cpu-used", "4",
            "-auto-alt-ref", "0",
        ]

    ffmpeg_cmd = [
        ffmpeg_bin, "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgba",
        "-s", f"{out_w}x{out_h}", "-r", str(fps),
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

            if out_w != src_w or out_h != src_h:
                bgr = cv2.resize(bgr, (out_w, out_h), interpolation=cv2.INTER_AREA)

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
            alpha = np.clip((alpha - 0.04) / 0.92, 0.0, 1.0)

            fgr_rgb = np.clip(fgr[0].transpose(1, 2, 0) * 255.0, 0.0, 255.0).astype(np.uint8)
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
            raise RuntimeError(f"FFmpeg alpha encode failed with exit code {rc}")

    if not fg_path.exists() or fg_path.stat().st_size == 0:
        raise RuntimeError(f"Output foreground missing or empty: {fg_path}")
    print(f"[matte] Done: {fg_path} ({fg_path.stat().st_size / 1e6:.2f} MB) in {time.time() - t0:.1f}s")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Source talking-head video")
    parser.add_argument("--output-base", required=True, help="CFR trimmed base MP4")
    parser.add_argument("--output-fg", required=True, help="Alpha foreground video (.mov or .webm)")
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--duration", type=float, default=0.0, help="0 = full clip")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--downsample", type=float, default=0.375)
    parser.add_argument("--matte-scale", type=float, default=0.6667)
    parser.add_argument("--ffmpeg", default=None, help="Explicit ffmpeg binary path")
    parser.add_argument("--model-cache", default=".cache/rvm_mobilenetv3_fp32.onnx")
    args = parser.parse_args()

    ffmpeg_bin = resolve_ffmpeg(args.ffmpeg)
    model_path = ensure_model(Path(args.model_cache))
    base_path = Path(args.output_base)
    fg_path = Path(args.output_fg)
    make_base_clip(
        ffmpeg_bin, Path(args.input), base_path,
        args.start, args.duration, args.fps, args.width, args.height,
    )
    run_matting(ffmpeg_bin, base_path, fg_path, model_path, args.fps, args.downsample, args.matte_scale)


if __name__ == "__main__":
    main()
