#!/usr/bin/env python3
"""Generate the two music cues locally with MusicGen (facebook/musicgen-small).
  cue A  : tense, worried, old-sounding underscore for the chaotic opening (~16 s)
  cue B  : bright modern corporate bed for the platform walkthrough, generated as one
           continuous piece by continuing from its own last 10 s (no looping)
usage: python3 tools/gen_music.py [seconds_for_cue_B]"""
import sys, numpy as np, torch, soundfile as sf
from transformers import AutoProcessor, MusicgenForConditionalGeneration

torch.manual_seed(7)
torch.set_num_threads(4)
proc = AutoProcessor.from_pretrained('facebook/musicgen-small')
model = MusicgenForConditionalGeneration.from_pretrained('facebook/musicgen-small')
SR = model.config.audio_encoder.sampling_rate
TPS = 50  # tokens per second

def gen(prompt, secs, audio=None):
    kw = dict(text=[prompt], padding=True, return_tensors='pt')
    if audio is not None:
        kw.update(audio=audio, sampling_rate=SR)
    inp = proc(**kw)
    out = model.generate(**inp, do_sample=True, guidance_scale=3.0, max_new_tokens=int(secs * TPS))
    return out[0, 0].numpy()

A = ('tense worried suspense underscore, old dusty upright piano playing a nervous repeated minor motif, '
     'ticking clock, low tremolo strings, muffled vintage vinyl texture, uneasy, 80 bpm')
a = gen(A, 16)
sf.write('assets/music/cueA_raw.wav', a, SR)
print('cue A', len(a) / SR, flush=True)

B = ('uplifting modern corporate technology background music, bright confident piano, warm synth pads, '
     'soft plucks, light steady percussion, positive and clear, major key, 108 bpm, instrumental')
total = float(sys.argv[1]) if len(sys.argv) > 1 else 150
b = gen(B, 28)
while len(b) / SR < total:
    ctx = b[-int(10 * SR):]
    nxt = gen(B, 28, audio=ctx)  # returns context + continuation
    b = np.concatenate([b, nxt[len(ctx):]])
    print('cue B', round(len(b) / SR, 1), flush=True)
sf.write('assets/music/cueB_raw.wav', b, SR)
print('done', SR)
