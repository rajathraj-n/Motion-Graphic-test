#!/usr/bin/env python3
"""v4 score, generated locally with MusicGen small (CPU).
  Cue A candidates (chaos): dark, uneasy, old. Sparse detuned piano, low cello drone, ticking clock.
  Cue B sections (platform): modern product-launch bed. Punchy but light electronic drums, claps,
  bright plucks, warm pads, major key, 118 BPM.
Writes assets/music/v4/A{1,2}.wav and assets/music/v4/B{1..4}.wav (32 kHz mono)."""
import os, torch, soundfile as sf
from transformers import AutoProcessor, MusicgenForConditionalGeneration
torch.set_num_threads(4)
os.makedirs('assets/music/v4', exist_ok=True)
proc = AutoProcessor.from_pretrained('facebook/musicgen-small')
model = MusicgenForConditionalGeneration.from_pretrained('facebook/musicgen-small')
SR = model.config.audio_encoder.sampling_rate
A = ('dark tense cinematic underscore, old detuned upright piano playing slow dissonant minor notes, '
     'low cello drone, ticking clock, uneasy and anxious, sparse, 1940s film noir, scratchy vintage record, 70 bpm')
B = ('upbeat modern technology product launch music, punchy clean electronic drums, claps, bright synth plucks, '
     'warm pads, inspiring and confident, major key, 118 bpm, polished commercial instrumental')
jobs = [('A1', A, 16, 21), ('A2', A, 16, 22), ('B1', B, 30, 31), ('B2', B, 30, 32), ('B3', B, 30, 33), ('B4', B, 30, 34)]
for name, prompt, secs, seed in jobs:
    torch.manual_seed(seed)
    inp = proc(text=[prompt], padding=True, return_tensors='pt')
    out = model.generate(**inp, do_sample=True, guidance_scale=3.5, max_new_tokens=int(secs * 50))
    sf.write(f'assets/music/v4/{name}.wav', out[0, 0].numpy(), SR)
    print('made', name, flush=True)
print('ALLDONE', flush=True)
