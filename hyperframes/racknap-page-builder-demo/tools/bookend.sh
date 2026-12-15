#!/usr/bin/env bash
# Adds the RackNap logo sting to the start and end of a rendered film.
#   tools/bookend.sh <film.mp4> <out.mp4> [WxH] [video-bitrate|crf:N]
# Start: logo sting (4 s) crossfades into the film's opening.
# End:   the film is cut at 38.95 s (the finished page is starting to exit, just before
#        its own logo end card at 39.0 s, hidden under the dip) and crossfades into the sting.
set -euo pipefail
FILM=$1; OUT=$2; SIZE=${3:-3840x2160}; RATE=${4:-9M}
DIR=$(cd "$(dirname "$0")/.." && pwd)
LOGO="$DIR/assets/video/racknap-logo-sting.mp4"
W=${SIZE%x*}; H=${SIZE#*x}
CUT=${CUT:-38.95}   # film end: the finished page is starting to exit; the 0.7 s dip covers the film's own end card (39.0 s)
X1=0.7        # opening dip through white
X2=0.7        # closing dip through white
LD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$LOGO")
O1=$(python3 -c "print($LD-$X1)")
O2=$(python3 -c "print($LD-$X1+$CUT-$X2)")
if [[ $RATE == crf:* ]]; then ENC=(-crf "${RATE#crf:}"); else ENC=(-b:v "$RATE" -maxrate "$(python3 -c "print(int(${RATE%M}*1.5))")M" -bufsize "$(python3 -c "print(int(${RATE%M}*2))")M"); fi
ffmpeg -v error -stats -y -i "$LOGO" -i "$FILM" -i "$LOGO" -filter_complex "
[0:v]scale=$W:$H:flags=lanczos,fps=60,format=yuv420p,setsar=1,settb=AVTB[l1];
[2:v]scale=$W:$H:flags=lanczos,fps=60,format=yuv420p,setsar=1,settb=AVTB[l2];
[1:v]trim=0:$CUT,setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,fps=60,format=yuv420p,setsar=1,settb=AVTB[f];
[l1][f]xfade=transition=fadewhite:duration=$X1:offset=$O1[a];
[a][l2]xfade=transition=fadewhite:duration=$X2:offset=$O2[v];
[0:a]aresample=48000,aformat=channel_layouts=stereo[la1];
[2:a]aresample=48000,aformat=channel_layouts=stereo[la2];
[1:a]atrim=0:$CUT,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[fa];
[la1][fa]acrossfade=d=$X1:c1=tri:c2=tri[aa];
[aa][la2]acrossfade=d=$X2:c1=tri:c2=tri[au]" \
  -map "[v]" -map "[au]" -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p "${ENC[@]}" \
  -c:a aac -b:a 192k -movflags +faststart "$OUT"
