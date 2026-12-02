#!/bin/bash
# frames -> glow (screen 0.4) -> captions -> mix  =>  Rendered/<name>.mp4 (never overwrites: pass a new name)
set -e; cd "$(dirname "$0")"; NAME=${1:-skiplag_v1}
[ -e Rendered/$NAME.mp4 ] && { echo "Rendered/$NAME.mp4 exists, pick a new name"; exit 1; }
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=captions.ass:fontsdir=work[v]" -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart Rendered/$NAME.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 Rendered/$NAME.mp4
