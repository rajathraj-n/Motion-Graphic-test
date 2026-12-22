#!/usr/bin/env bash
# Mixes assets/music.m4a under the video's own audio (the logo sounds). Video stream is copied untouched.
# Usage: bash add-music.sh input.mp4 output.mp4
set -euo pipefail
cd "$(dirname "$0")"
IN=${1:-racknap-storefront-notext-logo-720p.mp4}; OUT=${2:-racknap-storefront-notext-logo-music-720p.mp4}
ffmpeg -y -v error -i "$IN" -i assets/music.m4a -filter_complex "\
[1:a]loudnorm=I=-17:TP=-2:LRA=11,aresample=48000,volume='if(between(t,88.1,91.5),0.7,1)':eval=frame[m];\
[0:a]volume=1.6[l];[l][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "wrote $OUT"
