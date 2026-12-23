#!/bin/bash
# finish.sh <frames dir> <mix.wav> <out.mp4>   glow (screen 0.4) + captions + sound
set -e; cd "$(dirname "$0")"; [ -e "$3" ] && { echo "refusing to overwrite $3"; exit 1; }
ffmpeg -v error -stats -framerate 30 -i "$1/f%04d.jpg" -i "$2" -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=captions.ass:fontsdir=web/fonts[v]" -map "[v]" -map 1:a -c:v libx264 -preset ${PRE:-medium} -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
