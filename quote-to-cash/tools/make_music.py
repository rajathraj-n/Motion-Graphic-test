#!/usr/bin/env python3
"""Builds assets/music/music.wav (exactly 120.0 s, 48 kHz stereo) from the Corporate Loop track.
- the loop plays twice back to back (61.94 s each), trimmed to 120 s
- 0-11.6 s (the spreadsheet / portal / inbox opening): low-passed and quieter, so it sounds boxed in
- 11.6 s (the cut to one platform): the filter opens over 0.8 s
- ducked about 7 dB under every voice line (data/vo.json), with 0.25 s ramps
- fades out over the last 3 s after the final line
usage: python3 tools/make_music.py"""
import json, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample_poly

SR, DUR = 48000, 120.0
sr0, x = wavfile.read('assets/music/a-corporate-loop.wav')
x = x.astype(np.float64) / 32768.0
x = resample_poly(x, 160, 147, axis=0)  # 44.1k -> 48k
loop = np.concatenate([x, x], axis=0)[: int(SR * DUR)]
n = len(loop)
t = np.arange(n) / SR

def ramp(a, b):  # 0 before a, 1 after b, smooth in between
    r = np.clip((t - a) / (b - a), 0, 1)
    return r * r * (3 - 2 * r)

low = sosfiltfilt(butter(4, 900, 'low', fs=SR, output='sos'), loop, axis=0)
open_ = ramp(11.6, 12.4)[:, None]
y = low * (1 - open_) * 0.75 + loop * open_

duck = np.ones(n)
for v in json.load(open('data/vo.json')):
    a, b = v['words'][0]['s'] - 0.25, v['words'][-1]['e'] + 0.2
    w = ramp(a, a + 0.25) * (1 - ramp(b, b + 0.4))
    duck = np.minimum(duck, 1 - w * (1 - 10 ** (-7 / 20)))
y *= duck[:, None]
y *= (1 - ramp(117.0, 120.0))[:, None] * ramp(0, 0.05)[:, None]
y *= 10 ** (-5 / 20)
wavfile.write('assets/music/music.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
print('music.wav', round(n / SR, 3), 's')
