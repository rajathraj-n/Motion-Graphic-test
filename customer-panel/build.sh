#!/usr/bin/env bash
# Customer panel tour (80 s): renders both versions, adds the logo animation and music, names the finals.
# Usage: bash build.sh [height=720] [label=720p]      after approval: bash build.sh 1080 1080p   or   bash build.sh 2160 4K
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; RES=${2:-${H}p}
export BASE=customer-panel END=72.142857 TOTAL=80 MUSIC=assets/music.wav NAME="Customer panel tour"
[ -f screens.js ] || node capture.js
[ -f $MUSIC ] || DUR=80 BPM=112 T0=10 END=72.142857 GROOVE_BARS=26 INTRO_BARS=3 END_BARS=3 LAYER=5 python3 music/make_music.py $MUSIC   # needs numpy, scipy
node render.js $BASE.html $H 4 "" -text-nologo
node render.js $BASE.html $H 4 notext -notext-nologo
for V in text notext; do bash compose-bookends.sh $H $V; bash add-music.sh $BASE-$V-logo-${H}p.mp4 $BASE-$V-logo-music-${H}p.mp4; done
bash finalize.sh $H $RES
