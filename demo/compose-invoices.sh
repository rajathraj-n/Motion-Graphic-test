#!/usr/bin/env bash
# Logo animation -> invoices demo -> logo animation + music, 90 s. Usage: bash compose-invoices.sh <height> <res label> [text|notext]
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; RES=${2:-720p}; W=$((H*16/9)); X=0.6; START=3.4; END=83.7; TOTAL=90; HOLD=2.4; NAME="Orders to invoices"
LOGO=assets/racknap-logo-animation.mp4; mkdir -p final
for V in ${3:-text notext}; do
  L=$([ $V = text ] && echo "with text" || echo "no text")
  ffmpeg -y -v error -i "$LOGO" -i "racknap-invoices-$V-${H}p.mp4" -i "$LOGO" -i assets/music-90s.wav -filter_complex "\
[0:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1[a];\
[1:v]trim=start=$START:end=84.3,setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[b];\
[2:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=$HOLD[c];\
[a][b]xfade=transition=fade:duration=$X:offset=$START[ab];[ab][c]xfade=transition=fade:duration=$X:offset=$END[v];\
[0:a]aresample=48000,apad[a0];[2:a]aresample=48000,adelay=83700|83700[a2];[a0][a2]amix=inputs=2:normalize=0:duration=first,atrim=0:$TOTAL,volume=1.6[l];\
[3:a]loudnorm=I=-17:TP=-2:LRA=11,aresample=48000,volume='if(between(t,83.7,87.1),0.7,1)':eval=frame[m];\
[l][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[au]" \
   -map "[v]" -map "[au]" -t $TOTAL -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -metadata title="$NAME ($L)" -movflags +faststart "final/$NAME ($L) $RES.mp4"
done
ls -la final
