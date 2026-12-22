#!/usr/bin/env bash
# Your logo animation -> text-free demo (same timing as the original) -> your logo animation, held to the full length.
# Defaults are D2. Other videos: BASE=<page name> END=<end logo start> TOTAL=<length> bash compose-bookends.sh 720 text
# Usage: bash compose-notext.sh [height=720] [variant=notext|text]
set -euo pipefail
cd "$(dirname "$0")"
H=${1:-720}; V=${2:-notext}; W=$((H*16/9)); X=0.6; START=${START:-3.4}; END=${END:-88.1}; TOTAL=${TOTAL:-98.2}; BASE=${BASE:-racknap-demo}
LOGO=assets/racknap-logo-animation.mp4; MAIN=${BASE}-${V}-nologo-${H}p.mp4; OUT=${BASE}-${V}-logo-${H}p.mp4
L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$LOGO")
HOLD=$(printf "%.3f" "$(echo "$TOTAL - $END - $L" | bc -l)"); D2=$(printf '%.0f' "$(echo "$END*1000" | bc -l)")
ffmpeg -y -v error -i "$LOGO" -i "$MAIN" -i "$LOGO" -filter_complex "\
[0:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1[a];\
[1:v]trim=start=$START:end=$(echo "$END + $X" | bc -l),setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1[b];\
[2:v]scale=$W:$H:flags=lanczos,fps=30,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=$HOLD[c];\
[a][b]xfade=transition=fade:duration=$X:offset=$START[ab];[ab][c]xfade=transition=fade:duration=$X:offset=$END[v];\
[0:a]apad[a0];[2:a]adelay=${D2}|${D2}[a2];[a0][a2]amix=inputs=2:normalize=0:duration=first,atrim=0:$TOTAL[au]" \
 -map "[v]" -map "[au]" -t $TOTAL -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "wrote $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"
