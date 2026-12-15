#!/usr/bin/env bash
# Final deliverables: standard, light and dark 4K60 films in the house format:
# no headlines, captions or eyebrow labels, with the RackNap logo sting at the start and end.
#   tools/render-all.sh [standard light dark]
# Needs PRODUCER_HEADLESS_SHELL_PATH pointing at chrome-headless-shell.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p renders/work
HF=${HF:-npx hyperframes}
THEMES=("$@"); [ $# -eq 0 ] && THEMES=(standard light dark)
for th in "${THEMES[@]}"; do
  suf=$([ "$th" = standard ] && echo "" || echo "-$th")
  master="renders/work/master-$th.mp4"
  [ -f "$master" ] || $HF render -q delivery --variables "{\"theme\":\"$th\",\"text\":\"hide\"}" -o "$master"
  tools/bookend.sh "$master" "renders/racknap-invoice-demo-4k$suf.mp4" 3840x2160 12M
  python3 tools/scan-flicker.py "renders/racknap-invoice-demo-4k$suf.mp4" | tail -12 || true  # white dips and camera moves flag; review, never fail
done
ls -la renders/*.mp4
