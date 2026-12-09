#!/usr/bin/env python3
"""Mix the film's soundtrack straight from index.html's audio clips (music, voice, SFX), the way the
renderer places them (data-start, data-duration, data-volume), so a music change can be swapped
onto an already-rendered video without re-rendering the picture.
usage: python3 tools/mix_audio.py OUT.wav [index.html]"""
import re, sys, subprocess, numpy as np
from scipy.io import wavfile

SR = 48000
html = open(sys.argv[2] if len(sys.argv) > 2 else 'index.html').read()
dur = float(re.search(r'data-composition-id="main"[^>]*data-duration="([\d.]+)"', html).group(1))
mix = np.zeros((int(round(dur * SR)), 2))
for tag in re.findall(r'<audio [^>]*>', html):
    g = lambda k: re.search(k + r'="([^"]*)"', tag).group(1)
    src, t0, d, vol = g('src'), float(g('data-start')), float(g('data-duration')), float(g('data-volume'))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2)[: int(d * SR)] * vol
    i = int(round(t0 * SR)); j = min(len(mix), i + len(x))
    mix[i:j] += x[: j - i]
wavfile.write(sys.argv[1], SR, np.clip(mix, -1, 1).astype(np.float32))
print(sys.argv[1], round(dur, 3), 's, peak', round(20 * np.log10(np.abs(mix).max()), 1), 'dBFS')
