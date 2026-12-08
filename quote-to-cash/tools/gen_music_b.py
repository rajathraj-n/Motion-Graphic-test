#!/usr/bin/env python3
"""Extra Cue B sections: independent MusicGen generations with the same prompt (seeds 11, 12, 13),
saved as assets/music/cueB_1..3.wav. make_music.py joins cueB_0..3 with crossfades.
(Self-continuation with an audio prompt degraded into clipped noise after ~45 s, so it is not used.)"""
import torch, soundfile as sf
from transformers import AutoProcessor, MusicgenForConditionalGeneration
torch.set_num_threads(4)
proc = AutoProcessor.from_pretrained('facebook/musicgen-small')
model = MusicgenForConditionalGeneration.from_pretrained('facebook/musicgen-small')
SR = model.config.audio_encoder.sampling_rate
B = ('uplifting modern corporate technology background music, bright confident piano, warm synth pads, '
     'soft plucks, light steady percussion, positive and clear, major key, 108 bpm, instrumental')
for k, seed in enumerate([11, 12, 13], 1):
    torch.manual_seed(seed)
    inp = proc(text=[B], padding=True, return_tensors='pt')
    out = model.generate(**inp, do_sample=True, guidance_scale=3.0, max_new_tokens=1500)
    sf.write(f'assets/music/cueB_{k}.wav', out[0, 0].numpy(), SR)
    print('section', k, flush=True)
