#!/bin/bash
# frames + mix + captions -> final mp4 (glow = screen blend 0.4, captions via tools/captions.py)
set -e
cd "$(dirname "$0")"
NAME=${NAME:-one_passenger_train_v1}
[ -e "Rendered/$NAME.mp4" ] && { echo "Rendered/$NAME.mp4 exists - pick a new NAME"; exit 1; }
ffmpeg -y -framerate 30 -i frames/f%04d.jpg -i work/mix.wav -filter_complex \
 "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=work/captions.ass:fontsdir=../../tools/fonts[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 19 -profile:v high -c:a aac -b:a 192k -shortest -movflags +faststart "Rendered/$NAME.mp4"
echo "Rendered/$NAME.mp4"
