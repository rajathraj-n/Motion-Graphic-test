#!/usr/bin/env bash
# AW1 2.5D, 45 s review. Before this: kit.py (3D parts), prep.py, audio45.py. Voice lines come from ../aw1-premium/voice45.py.
# Uses ../work/plates (capture.js) and ../premium/work/ui (premium/capture.js). Usage: bash build.sh <height> <label> [enc]
set -euo pipefail; cd "$(dirname "$0")"; H=${1:-720}; L=${2:-720p}; T="AW1 2.5D walkthrough review"
enc(){ tx=$1; [ $tx = 1 ] && n="with text" || n="no text"
 ffmpeg -y -v error -i ../assets/racknap-logo-animation.mp4 -framerate 30 -start_number 102 -i work/f$tx/%04d.jpg -i work/mix.wav -filter_complex "[0:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p,split[a][b];[a]trim=0:4,setpts=PTS-STARTPTS,settb=1/30[a];[b]trim=0:4,setpts=PTS-STARTPTS,settb=1/30[b];[1:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,settb=1/30[s];[a][s]xfade=duration=0.6:offset=3.4[x];[x][b]xfade=duration=0.6:offset=41,scale=-2:$H:flags=lanczos,format=yuv420p[v]" -map "[v]" -map 2:a -t 45 -c:v libx264 -preset medium -crf 16 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -metadata title="$T" -movflags +faststart "../final/$T ($n) $L.mp4"; }
[ "${3:-}" = enc ] || for tx in 1 0; do rm -rf work/f$tx; pids=(); for i in 0 1 2 3; do node shoot.js run $tx $((102+i*287)) $((i==3?1248:102+(i+1)*287)) & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done; done
[ "${3:-}" = enc ] || python3 blend.py 1 0
enc 1 & a=$!; enc 0 & b=$!; wait $a; wait $b
