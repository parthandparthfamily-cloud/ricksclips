#!/bin/bash
# parallel stills: pstills.sh outdir "f1,f2,..." [workers]
OUT=$1; LIST=$2; N=${3:-3}
IFS=',' read -ra A <<< "$LIST"
cd "$(dirname "$0")/web"
for ((w=0; w<N; w++)); do
  S=""; for ((i=w; i<${#A[@]}; i+=N)); do S="$S${A[$i]},"; done
  [ -n "$S" ] && WEB=$PWD node ../../../tools/render.mjs "$OUT" "${S%,}" 2>&1 | grep -E "done|ERR|error" &
done
wait
