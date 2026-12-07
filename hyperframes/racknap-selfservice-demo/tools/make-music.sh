#!/usr/bin/env bash
# Builds assets/audio/music.wav (exactly 68.0 s) from the supplied track assets/audio/a-corporate-loop.wav (61.94 s loop):
# the loop plays once, restarts as the logo lands (~62 s), fades out over the last 3.4 s, and sits at -15 LUFS
# under the UI sound effects.
set -euo pipefail
cd "$(dirname "$0")/../assets/audio"
ffmpeg -v error -y -i a-corporate-loop.wav -i a-corporate-loop.wav -filter_complex \
  "[1]atrim=0:6.2[b];[0][b]concat=n=2:v=0:a=1,atrim=0:68,afade=t=in:d=0.25,afade=t=out:st=64.6:d=3.4,volume=-6dB,aresample=48000[o]" \
  -map "[o]" -ac 2 -c:a pcm_s16le music.wav
echo "music.wav built"
