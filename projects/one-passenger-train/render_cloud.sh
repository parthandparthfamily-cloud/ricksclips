#!/bin/bash
# Cloud render (user asked for it this time; normally RENDER.bat on the PC). Resumable.
# usage: bash render_cloud.sh [first-last]   -> Rendered/<NAME>.mp4  (never overwrites: bump NAME)
set -e
cd "$(dirname "$0")"
NAME=${NAME:-one_passenger_train_v1}
RANGE=${1:-0-2101}
S=${SCRATCH:-/tmp/claude-0/-home-user-ricksclips/72e328bc-2d71-5621-ad7f-7abcffee839e/scratchpad}
mkdir -p frames Rendered
RESUME=1 WEB=$PWD/web node $S/render.mjs frames "$RANGE" 1 0.95
