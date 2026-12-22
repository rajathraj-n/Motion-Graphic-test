#!/usr/bin/env bash
# D5 Customer 360 (60 s): renders both versions, adds the logo animation and music, names the finals.
# Usage: bash build-d5.sh [height=720] [label=720p]      e.g. bash build-d5.sh 1080 1080p
# The music (assets/music-d5.wav) was made with:
#   DUR=60 BPM=110.229645 T0=7.5 END=55.4 GROOVE_BARS=20 INTRO_BARS=2 END_BARS=2 LAYER=5 python3 music/make_music.py assets/music-d5.wav
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; RES=${2:-${H}p}
export BASE=d5-customer-360 END=55.4 TOTAL=60 MUSIC=assets/music-d5.wav NAME="D5 Customer 360"
node render.js $BASE.html $H 2 "" -text-nologo & A=$!
node render.js $BASE.html $H 2 notext -notext-nologo & B=$!
wait $A; wait $B
for V in text notext; do
  bash compose-bookends.sh $H $V
  bash add-music.sh $BASE-$V-logo-${H}p.mp4 $BASE-$V-logo-music-${H}p.mp4
done
bash finalize.sh $H $RES
