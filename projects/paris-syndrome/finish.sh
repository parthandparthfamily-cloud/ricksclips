#!/bin/bash
# frames/f%04d.jpg + out/mix.wav + out/captions.ass -> Rendered/<name>.mp4  (face glow screen 0.4, Lilita captions)
set -e
cd "$(dirname "$0")"; NAME=${1:-paris_syndrome_v1}; mkdir -p Rendered
[ -e "Rendered/$NAME.mp4" ] && { echo "Rendered/$NAME.mp4 exists - pick a new name (never overwrite)"; exit 1; }
ffmpeg -y -v error -stats -framerate 30 -i frames/f%04d.jpg -i out/mix.wav \
  -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=out/captions.ass:fontsdir=../../tools/fonts[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "Rendered/$NAME.mp4"
echo "Rendered/$NAME.mp4"
