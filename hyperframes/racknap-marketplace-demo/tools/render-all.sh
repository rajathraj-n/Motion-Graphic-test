#!/usr/bin/env bash
# Final deliverables in the house format: standard, light and dark 4K60 films with
# no headlines, lower thirds or eyebrow labels (text:"hide" is the default) and the
# RackNap logo sting at the start and end (tools/bookend.sh).
#   tools/render-all.sh [standard light dark]
# Needs PRODUCER_HEADLESS_SHELL_PATH pointing at chrome-headless-shell.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p renders/work
THEMES=("$@"); [ $# -eq 0 ] && THEMES=(standard light dark)
for th in "${THEMES[@]}"; do
  suf=$([ "$th" = standard ] && echo "" || echo "-$th")
  master="renders/work/master-$th.mp4"
  if [ ! -f "$master" ]; then
    npx --yes hyperframes@0.10.10 render -q delivery --video-bitrate 16M \
      --variables "{\"theme\":\"$th\",\"text\":\"hide\"}" -o "$master"
  fi
  tools/bookend.sh "$master" "renders/racknap-marketplace-demo-4k$suf.mp4" 3840x2160 14M
  python3 tools/scan-flicker.py "renders/racknap-marketplace-demo-4k$suf.mp4" | tail -1 || true
done
ls -la renders/*.mp4
