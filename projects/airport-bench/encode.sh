#!/bin/bash
# Final encode: frames + mix -> mp4 with the face glow (screen 0.4) and Lilita One captions, same chain as tools/RENDER.bat.
# usage: ./encode.sh <frames dir> <mix.wav> <out.mp4>     (refuses to overwrite an existing render)
set -e
cd "$(dirname "$0")"
F=${1:-work/frames}; A=${2:-work/mix_v2.wav}; O=${3:-Rendered/airport-bench.mp4}
[ -e "$O" ] && { echo "$O already exists: never overwrite a render, pick a new name (_v2, _v3...)"; exit 1; }
mkdir -p "$(dirname "$O")"
ffmpeg -v error -stats -framerate 30 -i "$F/f%04d.jpg" -i "$A" -filter_complex \
  "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=work/captions.ass:fontsdir=../../tools/fonts[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
echo "wrote $O"
