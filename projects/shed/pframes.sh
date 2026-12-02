#!/bin/bash
# parallel frame range render: pframes.sh outdir first last workers [hash]
OUT=$1; A=$2; B=$3; N=${4:-4}; HSH=${5:-}
cd "$(dirname "$0")/web"
for ((w=0; w<N; w++)); do
  S=""; for ((f=A+w; f<=B; f+=N)); do S="$S$f,"; done
  HASH=$HSH RESUME=1 WEB=$PWD node ../../../tools/render.mjs "$OUT" "${S%,}" 2>&1 | grep -E "done|ERR|error" &
done
wait
