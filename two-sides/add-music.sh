#!/usr/bin/env bash
# Mixes assets/music.wav under the video's own audio (the logo sounds). Video stream is copied untouched.
# Usage: bash add-music.sh input.mp4 output.mp4   (other videos: MUSIC=assets/x.wav END=<end logo start>)
set -euo pipefail
cd "$(dirname "$0")"
IN=${1:-racknap-demo-notext-logo-720p.mp4}; OUT=${2:-racknap-demo-notext-logo-music-720p.mp4}
MUSIC=${MUSIC:-assets/music.wav}; END=${END:-88.1}; E2=$(echo "$END + 3.4" | bc -l)
ffmpeg -y -v error -i "$IN" -i "$MUSIC" -filter_complex "\
[1:a]loudnorm=I=-17:TP=-2:LRA=11,aresample=48000,volume='if(between(t,$END,$E2),0.7,1)':eval=frame[m];\
[0:a]volume=1.6[l];[l][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.79:level=disabled[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "wrote $OUT"
