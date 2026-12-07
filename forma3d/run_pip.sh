#!/usr/bin/env bash
# Skinned (bendy) example: Forma mesh -> BoneDry skeleton + walk -> bake each frame -> Jolteon -> MP4.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; bin="$here/tools/bin"; ex="$here/examples/pip"
out="${1:-$here/out/pip}"; mkdir -p "$out"
"$bin/forma" eval --scene --out "$out/pip.glb" "$ex/pip.forma"
"$bin/bonedry" eval --in "$out/pip.glb" --out "$out/pip_walk.glb" "$ex/pip_walk.bd" >/dev/null
rm -rf "$out/poses" "$out/frames"
python3 "$here/pipeline/bake_skin.py" "$out/pip_walk.glb" "$out/poses" --capsules "$ex/pip_walk.bd"
JOLTEON="$bin/jolteon" python3 "$here/pipeline/render_poses.py" "$out/poses" "$ex/setup.jolt" "$out/frames" \
  --loops 10 --orbit=55,18,2.9,1.1 --video "$out/pip_walk.mp4"
