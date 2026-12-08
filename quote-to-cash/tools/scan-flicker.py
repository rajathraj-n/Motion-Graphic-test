#!/usr/bin/env python3
"""Frame-by-frame QA for a rendered MP4: finds blinks, one-frame pops and dark dips.

usage: python3 tools/scan-flicker.py renders/racknap-invoice-demo-4k.mp4

A frame is flagged when, in any 24x24 block of a 384x216 greyscale proxy, it departs from
both neighbours while the neighbours agree (flicker / pop), or when the whole frame gets
suddenly darker than both neighbours (black blink). Smooth camera moves are not flagged.
"""
import subprocess, sys
import numpy as np

W, H, B = 384, 216, 24
src = sys.argv[1]
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={W}:{H},format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
fps = 30
blk = lambda x: np.abs(x).reshape(H // B, B, W // B, B).mean(axis=(1, 3))
mean = a.reshape(len(a), -1).mean(axis=1)
issues = []
for i in range(1, len(a) - 1):
    pop = (np.minimum(blk(a[i] - a[i - 1]), blk(a[i + 1] - a[i])) - blk(a[i + 1] - a[i - 1])).max()
    dip = min(mean[i - 1], mean[i + 1]) - mean[i]
    if pop > 6 or dip > 3:
        issues.append((i, i / fps, round(float(pop), 1), round(float(dip), 1)))
print(f'{len(a)} frames scanned')
for i, t, pop, dip in issues:
    print(f'  frame {i:4d}  t={t:6.3f}s  pop={pop:5.1f}  dip={dip:5.1f}')
print('CLEAN' if not issues else f'{len(issues)} suspect frame(s)')
sys.exit(1 if issues else 0)
