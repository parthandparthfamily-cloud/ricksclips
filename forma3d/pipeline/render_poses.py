"""Render baked per-frame GLBs (from bake_skin.py) with Jolteon and stitch them with ffmpeg.

usage: python3 render_poses.py <posedir> <setup.jolt> <outdir> [--video out.mp4] [--fps 24] [--jobs N]
setup.jolt may use {frame}, {t}, and {cam} (an orbiting camera position string driven by --orbit).
"""
import argparse, math, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

JOLTEON = os.environ.get("JOLTEON", "jolteon")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("posedir"); ap.add_argument("setup"); ap.add_argument("outdir")
    ap.add_argument("--video"); ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--jobs", type=int, default=os.cpu_count())
    ap.add_argument("--orbit", default="0,0,3,1.2",
                    help="az0_deg,az_deg_per_s,radius,height for {cam}")
    ap.add_argument("--extra", nargs="*", default=[], help="extra static .glb files to import every frame")
    ap.add_argument("--loops", type=int, default=1,
                    help="repeat a looping clip N times (drops the duplicate end pose)")
    a = ap.parse_args()
    poses = sorted(Path(a.posedir).glob("pose*.glb"))
    if a.loops > 1:
        poses = poses[:-1] * a.loops
    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    setup = Path(a.setup).read_text()
    az0, rate, rad, hgt = map(float, a.orbit.split(","))

    def one(item):
        f, pose = item
        t = f / a.fps
        az = math.radians(az0 + rate * t)
        cam = f"{rad * math.sin(az):.4f},{-rad * math.cos(az):.4f},{hgt:.4f}"
        code = "\n".join([f'import("{pose.resolve()}", as="hero")',
                          *[f'import("{Path(e).resolve()}")' for e in a.extra],
                          setup.replace("{frame}", str(f)).replace("{t}", f"{t:.4f}").replace("{cam}", cam)])
        (out / f"f{f:04d}.jolt").write_text(code)
        r = subprocess.run([JOLTEON, "eval", str(out / f"f{f:04d}.jolt"), "--out", str(out / f"f{f:04d}.png")],
                           capture_output=True, text=True)
        return f, r.returncode, (r.stdout + r.stderr).strip()

    fails = 0
    with ThreadPoolExecutor(a.jobs) as ex:
        for f, rc, msg in ex.map(one, enumerate(poses)):
            if rc:
                fails += 1
                print(f"frame {f}: rc={rc}\n{msg[-600:]}", file=sys.stderr)
    print(f"rendered {len(poses) - fails}/{len(poses)} frames into {out}")
    if a.video and not fails:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps), "-i", str(out / "f%04d.png"),
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", a.video], check=True)
        print("video:", a.video)


if __name__ == "__main__":
    main()
