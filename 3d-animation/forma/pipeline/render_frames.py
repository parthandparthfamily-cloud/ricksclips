"""Render a BoneDry rigid-part clip frame-by-frame with Jolteon, then stitch with ffmpeg.

usage: python3 render_frames.py <anim.glb> <setup.jolt> <outdir> [--frames a:b] [--jobs N] [--video out.mp4]
setup.jolt holds camera/lights/render lines; it may use {frame} and {t} (seconds) for camera moves.
"""
import argparse, json, math, os, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

JOLTEON = os.environ.get("JOLTEON", "jolteon")


def read_glb(path):
    data = Path(path).read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + size])
    return doc, data[28 + size:]


def samples(doc, binary, index):
    acc = doc["accessors"][index]
    n = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[acc["type"]]
    row = struct.Struct("<" + "f" * n)
    view = doc["bufferViews"][acc["bufferView"]]
    start = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = view.get("byteStride", row.size)
    return [row.unpack_from(binary, start + i * stride) for i in range(acc["count"])]


def tracks_of(path):
    doc, binary = read_glb(path)
    clip = doc["animations"][0]
    tracks, times = {}, None
    for ch in clip["channels"]:
        name = doc["nodes"][ch["target"]["node"]]["name"]
        s = clip["samplers"][ch["sampler"]]
        times = [r[0] for r in samples(doc, binary, s["input"])]
        tracks.setdefault(name, {})[ch["target"]["path"]] = samples(doc, binary, s["output"])
    return tracks, times


def pose_lines(tracks, f):
    """BoneDry keys are glTF Y-up world transforms; Jolteon wants Z-up Euler degrees."""
    out = []
    for name, fl in tracks.items():
        x, y, z, w = fl["rotation"][f]
        x, y, z = x, -z, y
        pitch = max(-1, min(1, 2 * (w * y - z * x)))
        if abs(pitch) >= 1 - 1e-7:
            ang = (0, math.copysign(math.pi / 2, pitch), 2 * math.atan2(z, w))
        else:
            ang = (math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)), math.asin(pitch),
                   math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)))
        tx, ty, tz = fl["translation"][f]
        rot = ",".join(f"{math.degrees(a):.6f}" for a in ang)
        out.append(f"{name} | rot({rot}) | move({tx:.6f},{-tz:.6f},{ty:.6f})")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("anim"); ap.add_argument("setup"); ap.add_argument("outdir")
    ap.add_argument("--frames"); ap.add_argument("--jobs", type=int, default=os.cpu_count())
    ap.add_argument("--video"); ap.add_argument("--fps", type=int, default=24)
    a = ap.parse_args()
    tracks, times = tracks_of(a.anim)
    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    lo, hi = (map(int, a.frames.split(":")) if a.frames else (0, len(times) - 1))
    setup = Path(a.setup).read_text()
    anim = Path(a.anim).resolve()

    def one(f):
        code = "\n".join([f'import("{anim}")', *pose_lines(tracks, f),
                          setup.replace("{frame}", str(f)).replace("{t}", f"{times[f]:.4f}")])
        (out / f"f{f:04d}.jolt").write_text(code)
        r = subprocess.run([JOLTEON, "eval", str(out / f"f{f:04d}.jolt"), "--out",
                            str(out / f"f{f:04d}.png")], capture_output=True, text=True)
        return f, r.returncode, (r.stdout + r.stderr).strip().splitlines()[-1:] or [""]

    fails = 0
    with ThreadPoolExecutor(a.jobs) as ex:
        for f, rc, msg in ex.map(one, range(lo, hi + 1)):
            if rc:
                fails += 1
                print(f"frame {f}: rc={rc} {msg[0]}", file=sys.stderr)
    print(f"rendered {hi - lo + 1 - fails}/{hi - lo + 1} frames into {out}")
    if a.video and not fails:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps),
                        "-start_number", str(lo), "-i", str(out / "f%04d.png"),
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", a.video], check=True)
        print("video:", a.video)


if __name__ == "__main__":
    main()
