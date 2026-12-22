#!/usr/bin/env bash
# Renders both finished versions: logo animation -> demo -> logo animation, with music. 98.2 s each.
# Usage: bash render.sh [height=720] [versions="1 0"]      height 720, 1080 or 2160; 1 = with text, 0 = no text
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; W=$((H*16/9)); LABEL=${H}p; [ "$H" = 2160 ] && LABEL=4K
LOGO=assets/racknap-logo-animation.mp4; TMP=$(mktemp -d); mkdir -p output
for V in ${2:-1 0}; do
  NAME=$([ $V = 1 ] && echo "with text" || echo "no text")
  node render.js "$H" "$V" "$TMP/$V.mp4"
  ffmpeg -y -v error -i "$LOGO" -i "$TMP/$V.mp4" -i "$LOGO" -i assets/music.wav -filter_complex "\
[0:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1,settb=1/30[a];\
[1:v]fps=30,format=yuv420p,setsar=1,trim=0:85.3,setpts=PTS-STARTPTS,settb=1/30[b];\
[2:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=6.2,settb=1/30[c];\
[a][b]xfade=transition=fade:duration=0.6:offset=3.4[ab];[ab][c]xfade=transition=fade:duration=0.6:offset=88.1[v];\
[0:a]apad[a0];[2:a]adelay=88100|88100[a2];[a0][a2]amix=inputs=2:normalize=0:duration=first,atrim=0:98.2,volume=1.6[l];\
[3:a]loudnorm=I=-17:TP=-2:LRA=11,aresample=48000,volume='if(between(t,88.1,91.5),0.7,1)':eval=frame[m];\
[l][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[au]" -map "[v]" -map "[au]" -t 98.2 \
   -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -metadata title="Quote to Order" -movflags +faststart "output/Quote to Order ($NAME) $LABEL.mp4"
  echo "done: $NAME $LABEL"
done
rm -r "$TMP"
