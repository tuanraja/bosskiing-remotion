#!/usr/bin/env python3
"""Run matte-cpu.py for one or multiple segments and optionally copy outputs to prep dir."""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path


def get_segments() -> list[dict]:
    segs_raw = os.environ.get("MATTE_SEGMENTS", "").strip()
    if segs_raw:
        return json.loads(segs_raw)
    return [
        {
            "start": os.environ.get("MATTE_START", "0"),
            "duration": os.environ.get("MATTE_DURATION", "0"),
            "base": os.environ.get("MATTE_BASE_OUT", "assets/matte-base.mp4"),
            "fg": os.environ.get("MATTE_FG_OUT", "assets/matte-fg.mov"),
        }
    ]


def main() -> None:
    mode = sys.argv[1] if len(sys.argv) > 1 else "matte"
    segs = get_segments()
    if mode == "matte":
        inp = os.environ["MATTE_INPUT"]
        for i, s in enumerate(segs, 1):
            print(f"=== Matting segment {i}/{len(segs)}: start={s['start']}s dur={s['duration']}s ===", flush=True)
            subprocess.run(
                [
                    sys.executable,
                    "scripts/matte-cpu.py",
                    "--input", f"public/{inp}",
                    "--output-base", f"public/{s['base']}",
                    "--output-fg", f"public/{s['fg']}",
                    "--start", str(s["start"]),
                    "--duration", str(s["duration"]),
                    "--fps", "30",
                    "--matte-scale", "0.6667",
                    "--downsample", "0.375",
                ],
                check=True,
            )
    elif mode == "stage":
        for s in segs:
            for key in ("base", "fg"):
                rel = s[key]
                src = Path("public") / rel
                dst = Path("out/prep/public") / rel
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dst)
                print(f"[stage] {src} -> {dst}", flush=True)
    else:
        raise SystemExit(f"Unknown mode: {mode}")


if __name__ == "__main__":
    main()
