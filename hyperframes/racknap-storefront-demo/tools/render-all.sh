#!/usr/bin/env bash
# Final deliverables: standard, light and dark 4K60 films in the house format —
# no headlines or lower thirds (clean plate for editor templates) and the
# RackNap logo sting at the start and end (tools/bookend.sh).
#   tools/render-all.sh [standard light dark]
# Needs PRODUCER_HEADLESS_SHELL_PATH pointing at chrome-headless-shell.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p renders/work
THEMES=("${@:-standard light dark}"); [ $# -eq 0 ] && THEMES=(standard light dark)
for th in "${THEMES[@]}"; do
  suf=$([ "$th" = standard ] && echo "" || echo "-$th")
  master="renders/work/master-$th.mp4"
  if [ ! -f "$master" ]; then
    npx hyperframes render -q delivery --video-bitrate 16M \
      --variables "{\"theme\":\"$th\",\"text\":\"hide\",\"eyebrow\":\"hide\"}" -o "$master"
  fi
  tools/bookend.sh "$master" "renders/racknap-storefront-demo-4k$suf.mp4" 3840x2160 9M
  python3 tools/scan-flicker.py "renders/racknap-storefront-demo-4k$suf.mp4" | tail -1
done
ls -la renders/*.mp4
