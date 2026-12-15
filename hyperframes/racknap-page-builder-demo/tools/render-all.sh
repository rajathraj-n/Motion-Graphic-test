#!/usr/bin/env bash
# Renders the three themes in the house format: no on-screen text, RackNap logo sting at both ends.
#   tools/render-all.sh            → renders/racknap-page-builder-demo-4k{,-light,-dark}.mp4 (+ 1080p preview)
set -euo pipefail
cd "$(dirname "$0")/.."
export PRODUCER_HEADLESS_SHELL_PATH=${PRODUCER_HEADLESS_SHELL_PATH:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
mkdir -p renders/work
for th in standard light dark; do
  suf=""; [ "$th" != standard ] && suf="-$th"
  npx hyperframes render -q delivery -w 4 --video-bitrate 16M --variables "{\"theme\":\"$th\"}" -o renders/work/master$suf.mp4 > renders/work/log-$th.txt 2>&1
  tools/bookend.sh renders/work/master$suf.mp4 renders/racknap-page-builder-demo-4k$suf.mp4 3840x2160 9M
  echo "done $th"
done
tools/bookend.sh renders/work/master.mp4 ../../racknap-page-builder-preview-1080p.mp4 1920x1080 crf:22
python3 tools/scan-flicker.py renders/racknap-page-builder-demo-4k.mp4 || true
