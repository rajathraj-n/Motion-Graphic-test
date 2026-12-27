#!/usr/bin/env bash
# Builds the 40 s premium preview, both versions. Needs work/bg (studio.py, bg.py), work/ui (capture.js), work/mix.wav (voice40.py, audio40.py).
# Usage: bash build40.sh <height> <label>
set -euo pipefail; cd "$(dirname "$0")"; H=${1:-720}; L=${2:-720p}; mkdir -p ../final
for tx in 1 0; do rm -rf work/f$tx; pids=(); for i in 0 1 2 3; do node shoot.js run $tx $((102+i*249)) $((102+(i+1)*249)) & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
 [ $tx = 1 ] && n="with text" || n="no text"
 # frames 102-1097 are the scene; logo animation dissolves in and out over 0.6 s
 ffmpeg -y -v error -i ../assets/racknap-logo-animation.mp4 -framerate 30 -start_number 102 -i work/f$tx/%04d.jpg -i work/mix.wav -filter_complex "[0:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p,split[a][b];[a]trim=0:4,setpts=PTS-STARTPTS[a];[b]trim=0:4,setpts=PTS-STARTPTS[b];[1:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,settb=1/30[s];[a]settb=1/30[a];[b]settb=1/30[b];[a][s]xfade=duration=0.6:offset=3.4[x];[x][b]xfade=duration=0.6:offset=36,scale=-2:$H:flags=lanczos,format=yuv420p[v]" -map "[v]" -map 2:a -t 40 -c:v libx264 -preset medium -crf 16 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -metadata title="W1 Premium walkthrough preview" -movflags +faststart "../final/W1 Premium walkthrough preview ($n) $L.mp4"
done; ls -la ../final
