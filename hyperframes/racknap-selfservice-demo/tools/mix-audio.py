#!/usr/bin/env python3
"""Mix the film's soundtrack from the <audio> clips in index.html (src, data-start, data-volume) and
put it onto a rendered MP4 without re-rendering the frames.
usage: python3 tools/mix-audio.py renders/in.mp4 renders/out.mp4"""
import re, subprocess, sys
src, out = sys.argv[1], sys.argv[2]
html = open('index.html').read()
clips = []
for tag in re.findall(r'<audio\b[^>]*>', html):
    a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
    clips.append((a['src'], float(a.get('data-start', 0)), float(a.get('data-volume', 1)), float(a['data-duration'])))
args, parts = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for i, (f, st, vol, du) in enumerate(clips):
    args += ['-i', f]
    ms = int(round(st * 1000))
    parts.append(f'[{i+1}:a]aresample=48000,atrim=0:{du},volume={vol},adelay={ms}|{ms}[a{i}]')
fc = ';'.join(parts) + ';' + ''.join(f'[a{i}]' for i in range(len(clips))) + f'amix=inputs={len(clips)}:normalize=0:duration=longest,atrim=0:68,alimiter=limit=0.95[mix]'
args += ['-filter_complex', fc, '-map', '0:v', '-map', '[mix]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(args, check=True)
print(f'{out}: {len(clips)} clips mixed')
