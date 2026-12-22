#!/usr/bin/env bash
# Joins: logo animation -> UI demo -> logo animation, with 0.6 s dissolves and the logo's sound at both ends.
# Usage: bash compose.sh [height=720] [suffix]  (suffix e.g. -blank)
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; S=${2:-}; W=$((H*16/9)); X=0.6
LOGO=assets/racknap-logo-animation.mp4; MAIN=racknap-demo-ui${S}-${H}p.mp4; OUT=racknap-demo-final${S}-${H}p.mp4
L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$LOGO")
M=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MAIN")
O1=$(echo "$L - $X" | bc -l); O2=$(echo "$O1 + $M - $X" | bc -l); D2=$(printf '%.0f' "$(echo "$O2*1000" | bc -l)")
TOTAL=$(echo "$O2 + $L" | bc -l)
ffmpeg -y -v error -i "$LOGO" -i "$MAIN" -i "$LOGO" -filter_complex "\
[0:v]scale=$W:$H,fps=30,format=yuv420p,setsar=1[a];[1:v]scale=$W:$H,fps=30,format=yuv420p,setsar=1[b];[2:v]scale=$W:$H,fps=30,format=yuv420p,setsar=1[c];\
[a][b]xfade=transition=fade:duration=$X:offset=$O1[ab];[ab][c]xfade=transition=fade:duration=$X:offset=$O2[v];\
[0:a]apad[a0];[2:a]adelay=${D2}|${D2}[a2];[a0][a2]amix=inputs=2:normalize=0:duration=first,atrim=0:$TOTAL[au]" \
 -map "[v]" -map "[au]" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "wrote $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"
