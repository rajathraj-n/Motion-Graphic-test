#!/usr/bin/env bash
# D8 Two sides of one order (90 s): renders both versions, adds the logo animation and music, names the finals.
# Usage: bash build.sh [height=720] [label=720p]      after approval: bash build.sh 1080 1080p   or   bash build.sh 2160 4K
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; RES=${2:-${H}p}
export BASE=two-sides END=82.857143 TOTAL=90 MUSIC=assets/music.wav NAME="D8 Two sides of one order"
[ -f screens.js ] || node capture.js
[ -f $MUSIC ] || DUR=90 BPM=112 T0=10 END=$END GROOVE_BARS=31 INTRO_BARS=3 END_BARS=3 LAYER=8 python3 music/make_music.py $MUSIC   # needs numpy, scipy
node render.js $BASE.html $H 4 "" -text-nologo
node render.js $BASE.html $H 4 notext -notext-nologo
for V in text notext; do bash compose-bookends.sh $H $V; bash add-music.sh $BASE-$V-logo-${H}p.mp4 $BASE-$V-logo-music-${H}p.mp4; done
bash finalize.sh $H $RES
