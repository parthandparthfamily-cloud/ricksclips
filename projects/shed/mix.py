#!/usr/bin/env python3
"""Audio mix for "The Shed": voice (one take, untouched timing) + two real music cues ~20 dB under + real SFX cue table ~12 dB under.
Usage: python3 mix.py <voice.mp3> <sound folder> <out.wav>
Music (CC BY 3.0, credit in the description): Kevin MacLeod "Vibe Ace" (hype half), Kevin MacLeod "Dance of the Sugar Plum Fairy" (twist).
SFX: recorded files from the user's sound folder (pygame example sounds, Kenney/arcade game sounds, InspectorJ robin CC BY 3.0).
"""
import sys, subprocess, numpy as np
VOICE, SND, OUT = sys.argv[1], sys.argv[2].rstrip('/'), sys.argv[3]
SR = 44100; END = 74.80

def load(path, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path] + (['-t', str(dur)] if dur else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def db(x): return 10 ** (x / 20)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

N = int(END * SR)
# ---- voice: gentle 3:1 compression, no trimming (word timing is locked to the picture) ----
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VOICE, '-af', 'highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2', '-ac', '1', '-ar', str(SR), '/tmp/claude-0/-home-user-ricksclips/55746d57-eeee-5787-8918-77c83f84ba5f/scratchpad/voice_c.wav'], check=True)
v = load('/tmp/claude-0/-home-user-ricksclips/55746d57-eeee-5787-8918-77c83f84ba5f/scratchpad/voice_c.wav')
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
act = voice[np.abs(voice) > 0.02]; vrms = rms_db(act); vpk = np.percentile(np.abs(voice), 99.9)
print(f'voice active rms {vrms:.1f} dB, peak99.9 {20*np.log10(vpk):.1f} dB')

# ---- music: two cues, mood shift at the twist (46.62 s "Behind the DJ's noise") ----
def fade(x, a, b):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
music = np.zeros(N, np.float32)
T1 = 46.45
m1 = load(f'{SND}/vibe_ace.hq.ogg', 0.0, T1 + 0.4); m1 = fade(m1, 0.05, 0.55); music[:len(m1)] += m1[:N]
m2 = load(f'{SND}/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.hq.ogg', 0.0, END - T1 + 0.2); m2 = fade(m2, 0.25, 0.35)
s2 = int(T1 * SR); music[s2:s2 + len(m2)] += m2[:N - s2]
# level each cue so the bed sits ~20 dB under the voice
for a, b in [(0, T1), (T1, END)]:
    seg = music[int(a * SR):int(b * SR)]; seg *= db(vrms - 20 - rms_db(seg))

# ---- SFX cue table: (time s, file, level dB rel. to "-12 under voice", pitch) ----
W, P, CD = 'whiff.wav', 'punch.wav', 'car_door.wav'
CUES = [
 (0.02, W, -2, 0.8), (1.68, 'secret2.wav', 0, 1.0), (3.94, W, 0, 0.9), (4.66, CD, 2, 0.9), (4.7, P, -2, 0.8),
 (6.95, 'jump3.wav', -6, 1.3), (7.86, 'phaseJump1.wav', -2, 1.0),
 (10.1, 'upgrade1.wav', -3, 1.0), (10.7, 'secret4.wav', -3, 1.0),
 (13.2, 'coin1.wav', -4, 1.0), (13.33, 'coin1.wav', -4, 1.12), (13.46, 'coin1.wav', -4, 1.25), (13.59, 'coin1.wav', -4, 1.33), (13.72, 'coin1.wav', -3, 1.5),
 (14.95, 'fall1.wav', -3, 1.0), (15.35, P, -4, 0.7), (17.36, W, -2, 1.2), (17.95, 'jump3.wav', -5, 0.8),
 (19.22, P, -3, 0.9), (20.05, 'hit1.wav', -8, 1.6), (20.48, W, -2, 1.3),
 (23.08, P, -4, 0.8),
 (23.54, 'upgrade3.wav', -4, 0.9), (25.3, 'secret2.wav', -2, 1.1), (26.15, 'coin2.wav', -3, 1.0),
 (26.72, 'secret4.wav', -1, 1.0), (26.75, 'jump3.wav', -4, 1.0), (28.1, 'hit3.wav', -8, 0.8), (29.62, 'hit3.wav', -6, 1.2),
 (31.6, 'rockHit2.wav', -4, 1.0), (32.15, W, 0, 0.75), (33.38, W, -3, 1.4), (33.42, 'secret2.wav', -3, 1.0),
 (38.4, 'hit1.wav', -9, 1.0), (40.34, 'secret4.wav', -3, 1.2),
 (42.02, P, -8, 0.6), (42.9, 'jump3.wav', -4, 1.1), (44.4, 'coin3.wav', -8, 1.0),
 (46.62, W, -3, 0.8), (49.62, 'coin1.wav', -1, 0.75), (49.66, CD, -4, 1.3),
 (54.45, 'coin2.wav', -5, 1.0), (54.61, 'coin2.wav', -5, 1.1), (54.77, 'coin2.wav', -5, 1.2), (54.93, 'coin2.wav', -4, 1.3),
 (55.92, P, 0, 1.0), (56.12, 'phaseJump1.wav', -5, 0.7), (57.8, W, -3, 0.9), (58.28, 'hit1.wav', -3, 1.8),
 (59.8, 'secosmic_lo.wav', -6, 1.6), (60.8, 'coin3.wav', -6, 1.2), (61.7, 'coin3.wav', -6, 1.3),
 (62.78, 'lose2.wav', -3, 1.0), (64.5, W, -4, 0.9), (65.6, 'hit3.wav', -7, 1.0),
 (68.5, 'secret4.wav', -2, 1.0), (68.55, 'jump3.wav', -4, 1.2), (69.3, 'coin1.wav', -7, 1.3), (69.9, 'coin1.wav', -7, 1.5),
 (70.8, W, 0, 0.7), (70.95, 'upgrade1.wav', -3, 1.0), (71.0, 'explosion2.wav', -8, 1.2), (71.7, 'explosion2.wav', -9, 1.4), (72.4, 'explosion2.wav', -9, 1.3),
 (73.6, 'secret2.wav', -4, 1.2), (74.2, 'coin2.wav', -6, 1.4),
 (5.5, '456440__inspectorj__bird-whistling-robin-single-13.hq.ogg', -10, 1.0), (0.8, '456440__inspectorj__bird-whistling-robin-single-13.hq.ogg', -10, 1.1),
]
sfx = np.zeros(N, np.float32); cache = {}
target_pk = vpk * db(-12)
for t, fn, lvl, pitch in CUES:
    if fn not in cache: cache[fn] = load(f'{SND}/{fn}')
    x = cache[fn]
    if pitch != 1.0:  # varispeed (resample) for variety
        idx = np.arange(0, len(x) - 1, pitch); x = np.interp(idx, np.arange(len(x)), x).astype(np.float32)
    x = x / (np.max(np.abs(x)) + 1e-9) * target_pk * db(lvl)
    i = int(t * SR); j = min(N, i + len(x)); sfx[i:j] += x[:j - i]
print('sfx hits:', len(CUES), f'= {len(CUES) / END * 10:.1f} per 10 s')
mix = voice + music + sfx
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
raw = OUT + '.raw.wav'
import wave
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# master: -14 LUFS, true peak -2 dBTP (two-pass loudnorm)
import json, re
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-2:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-2:LRA=7:measured_I={J['input_i']}:measured_TP={J['input_tp']}:measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '48000', '-ac', '2', OUT], check=True)
print('wrote', OUT)
