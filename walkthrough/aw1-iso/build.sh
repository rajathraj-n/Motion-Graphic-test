#!/usr/bin/env bash
# AW1 2.5D, 60 s. Before this: kit.py (3D parts), prep.py [4K], capture4k.js, audio60.py; see CLAUDE.md.
# Usage: bash build.sh 2160 4K 2 11M   or   bash build.sh 720 720p 1 6M     (height, label, pixel scale, highest bitrate) [enc = only encode]
set -euo pipefail; cd "$(dirname "$0")"; H=${1:-2160}; L=${2:-4K}; export DSF=${3:-2}; R=${4:-11M}; T="AW1 2.5D walkthrough"; A=102; B=1698
if [ "${5:-}" != enc ]; then rm -rf work/f0 work/f1 work/ov
 for m in "run 0" "over 1"; do pids=(); for w in 0 1 2 3; do ( for c in $(seq $((A+w*50)) 200 $((B-1))); do e=$((c+50)); node shoot.js $m $c $((e<B?e:B)); done ) & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done; echo "$m done"; done
 python3 compose.py; fi
enc(){ [ $1 = 1 ] && n="with text" || n="no text"
 ffmpeg -y -v error -i ../assets/racknap-logo-animation.mp4 -framerate 30 -start_number $A -i work/f$1/%04d.jpg -i work/mix.wav -filter_complex "[0:v]fps=30,scale=-2:$H:flags=lanczos,setsar=1,format=yuv420p,split[a][b];[a]trim=0:4,setpts=PTS-STARTPTS,settb=1/30[a];[b]trim=0:4,setpts=PTS-STARTPTS,settb=1/30[b];[1:v]scale=-2:$H:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,settb=1/30[s];[a][s]xfade=duration=0.6:offset=3.4[x];[x][b]xfade=duration=0.6:offset=56,format=yuv420p[v]" -map "[v]" -map 2:a -t 60 -c:v libx264 -preset medium -crf 17 -maxrate $R -bufsize 22M -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -metadata title="$T" -movflags +faststart "../final/$T ($n) $L.mp4"; }
enc 1; enc 0
