#!/usr/bin/env bash
# Builds both versions. Usage: bash build.sh <height 720|1080|2160> <label 720p|1080p|4K> <dir with kokoro.onnx + voices.bin>
# Needs: Node + Playwright, ffmpeg, pip install kokoro-onnx soundfile scipy opencv-python-headless pillow
set -euo pipefail; cd "$(dirname "$0")"
H=${1:-720}; L=${2:-720p}; M=${3:-.}; S=1.5; [ "$H" -ge 1080 ] && S=2; [ "$H" -ge 2160 ] && S=3
[ -n "${SKIP_CAPTURE:-}" ] || { mkdir -p final; FAST=1 node capture.js $S; python3 voice.py "$M"; python3 timeline.py; python3 audio.py; python3 render.py "$H" both; }
for v in "text:with text" "notext:no text"; do
 ffmpeg -y -v error -i "work/video_${v%%:*}_$H.mp4" -i work/mix.wav -i "work/meta_${v%%:*}.txt" -map 0:v -map 1:a -map_metadata 2 -map_chapters 2 -c:v copy -c:a aac -b:a 192k -movflags +faststart "final/W3 Building your marketplace storefront (${v##*:}) $L.mp4"
done; ls -la final
