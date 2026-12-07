#!/usr/bin/env bash
# Rigid-part example: Forma parts -> BoneDry hinge joints -> Jolteon per frame -> MP4.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; bin="$here/tools/bin"; ex="$here/examples/robot"
out="${1:-$here/out/robot}"; mkdir -p "$out"
"$bin/forma" eval --scene --out "$out/robot.glb" "$ex/robot.forma"
"$bin/bonedry" eval --strict --in "$out/robot.glb" --out "$out/robot_anim.glb" "$ex/robot.bd" >/dev/null
JOLTEON="$bin/jolteon" python3 "$here/pipeline/render_frames.py" "$out/robot_anim.glb" "$ex/setup.jolt" \
  "$out/frames" --video "$out/robot_wave.mp4"
