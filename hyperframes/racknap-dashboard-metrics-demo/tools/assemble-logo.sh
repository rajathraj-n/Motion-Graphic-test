#!/usr/bin/env bash
# Join the RackNap logo animation (assets/racknap-logo-animation.mp4, 4 s) to the start and end of a rendered film,
# with a 0.8 s dissolve on each join (picture and sound).
# set VB=16M for a fixed bitrate (4K), otherwise CRF 18.
# usage: tools/assemble-logo.sh FILM.mp4 CUT_SECONDS OUT.mp4 [WIDTHxHEIGHT]
set -euo pipefail
FILM=$1; LEN=$2; OUT=$3; SIZE=${4:-1920x1080}; W=${SIZE%x*}; H=${SIZE#*x}
LOGO="$(dirname "$0")/../assets/racknap-logo-animation.mp4"; D=0.8; L=4.0
if [ -n "${VB:-}" ]; then RATE="-b:v $VB -maxrate $VB -bufsize $VB"; else RATE="-crf 18"; fi
O1=$(echo "$L - $D" | bc); O2=$(echo "$L + $LEN - 2*$D" | bc)
V="fps=60,scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p,settb=AVTB"
A="aformat=sample_rates=48000:channel_layouts=stereo"
ffmpeg -v error -y -i "$LOGO" -i "$FILM" -i "$LOGO" -filter_complex "\
[0:v]$V[l0];[1:v]trim=0:$LEN,setpts=PTS-STARTPTS,$V[f];[2:v]$V[l1];\
[l0][f]xfade=transition=fade:duration=$D:offset=$O1[x];[x][l1]xfade=transition=fade:duration=$D:offset=$O2[v];\
[0:a]$A[a0];[1:a]atrim=0:$LEN,asetpts=PTS-STARTPTS,$A[af];[2:a]$A[a1];[a0][af]acrossfade=d=$D[ax];[ax][a1]acrossfade=d=$D[a]" \
  -map "[v]" -map "[a]" -c:v libx264 $RATE -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
