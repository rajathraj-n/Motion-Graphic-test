#!/usr/bin/env bash
# Names the finished videos "D2 Catalog & pricing" and sets the MP4 title.  Usage: bash finalize.sh 720 720p   |   bash finalize.sh 2160 4K
set -euo pipefail
cd "$(dirname "$0")"
H=$1; RES=$2; NAME=${NAME:-"D2 Catalog & pricing"}; BASE=${BASE:-racknap-demo}; mkdir -p final
for V in text notext; do
  L=$([ $V = text ] && echo "with text" || echo "no text")
  ffmpeg -y -v error -i "$BASE-$V-logo-music-${H}p.mp4" -c copy -metadata title="$NAME ($L)" -movflags +faststart "final/$NAME ($L) $RES.mp4"
done
ls -la final
