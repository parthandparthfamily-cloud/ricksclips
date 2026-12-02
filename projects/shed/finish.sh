#!/bin/bash
# finish.sh <frames dir> <mix.wav> <out.mp4> : face glow (screen 0.4) + captions + audio, never overwrites
FR=$1; MIX=$2; OUT=$3; cd "$(dirname "$0")"
[ -e "$OUT" ] && { echo "refusing to overwrite $OUT"; exit 1; }
ffmpeg -hide_banner -v error -y -framerate 30 -i "$FR/f%04d.jpg" -i "$MIX" -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=captions.ass:fontsdir=fonts[v]" -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
