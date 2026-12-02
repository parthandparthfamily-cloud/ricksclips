"""Paris Syndrome audio mix: voice (untrimmed, compressed) + 2 music cues ~20 dB under the voice + SFX cue table.
Usage: python3 mix.py  -> out/mix.wav (48 kHz stereo, -14 LUFS / -2 dBTP)
All music/SFX are real recordings (see audio/LICENSES.md). Nothing is synthesized.
"""
import subprocess, numpy as np, os, json
SR = 48000
here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{here}/out', exist_ok=True)
def load(path, mono=True):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1' if mono else '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy(); return a if mono else a.reshape(-1, 2)
def db(x): return 10 ** (x / 20)
END = 2004 / 30  # video length (s)
N = int(END * SR)

# --- voice: gentle 3:1 compression, then level to -16 LUFS-ish (final loudnorm brings everything to -14) ---
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{here}/raw/voiceover.mp3', '-af',
                'highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=3,alimiter=limit=0.95',
                '-ar', str(SR), '-ac', '1', f'{here}/out/voice_comp.wav'], check=True)
voice = load(f'{here}/out/voice_comp.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
words = json.load(open(f'{here}/raw/script.json'))['words']
speech = np.zeros(N, bool)
for w in words: speech[int(w['start'] * SR):int(w['end'] * SR)] = True
v_rms = np.sqrt(np.mean(voice[speech] ** 2)); v_peak = np.percentile(np.abs(voice[speech]), 99.9)

# --- music: Vibe Ace (dream) -> Dance of the Sugar Plum Fairy (from "Day one") ---
def bed(path, start, t0, t1, fin=0.05, fout=0.4):
    m = load(path); seg = m[int(start * SR): int(start * SR) + int((t1 - t0) * SR)]
    env = np.ones(len(seg)); a, b = int(fin * SR), int(fout * SR)
    env[:a] = np.linspace(0, 1, a); env[-b:] *= np.linspace(1, 0, b); out = np.zeros(N); out[int(t0 * SR): int(t0 * SR) + len(seg)] = seg * env; return out
music = bed(f'{here}/audio/music/vibe_ace.ogg', 0.0, 0.0, 18.95, 0.02, 0.35) + bed(f'{here}/audio/music/sugar_plum_fairy.ogg', 0.0, 18.72, END, 0.15, 0.25)
m_rms = np.sqrt(np.mean(music[music != 0] ** 2)); music *= v_rms / m_rms * db(-20)

# --- SFX cue table: (time s, file, dB relative to the voice peak) — locked to on-screen actions ---
CUES = [
 (0.02, 'ambi_swoosh', -14), (0.60, 'perc_snap', -13), (1.47, 'perc_snap', -13),  (3.45, 'perc_impact2', -13), (3.47, 'elec_pop', -12),  (4.62, 'perc_swash', -16), (4.85, 'elec_triangle', -13), (5.6, 'elec_plip', -15),  (7.15, 'perc_swoosh', -13), (7.5, 'elec_twip', -14), (7.95, 'ambi_swoosh', -16),
 (8.55, 'elec_ping', -15), (9.08, 'elec_bell', -14), (9.98, 'perc_swash', -16), (10.55, 'elec_chime', -14),  (12.07, 'perc_snap', -13), (12.6, 'perc_snap', -13), (13.47, 'perc_snap', -13),
 (13.95, 'coin', -14), (14.55, 'coin', -14), (14.75, 'perc_till', -14),
 (15.25, 'ambi_swoosh', -15), (16.28, 'skid', -13), (18.03, 'elec_chime', -13),  (18.74, 'vinyl_scratch', -10), (19.55, 'ambi_dark_woosh', -11), (20.58, 'misc_burp', -14),
 (21.56, 'perc_swash', -15), (22.9, 'perc_swoosh', -15), (23.4, 'drum_tom_lo_soft', -15),
 (25.1, 'perc_impact2', -14), (27.65, 'perc_till', -13), (28.2, 'drum_tom_lo_soft', -13),  (29.78, 'perc_swash', -12), (30.53, 'elec_blup', -12), (31.4, 'perc_swoosh', -14), (31.47, 'elec_blip', -14), (32.0, 'elec_blip', -14),  (33.0, 'elec_twang', -15), (34.0, 'elec_tick', -8), (34.66, 'elec_tick', -8),
 (35.05, 'hat_cats', -15), (36.0, 'hat_cats', -15), (36.32, 'perc_swoosh', -13), (37.4, 'elec_bong', -15),
 (38.95, 'perc_swash', -12), (39.7, 'ambi_haunted_hum', -16),  (41.6, 'vinyl_rewind', -12), (42.4, 'elec_bell', -15), (44.55, 'perc_swoosh', -15), (46.27, 'elec_ping', -12),
 (46.85, 'ambi_swoosh', -16), (47.3, 'walking', -16), (49.6, 'elec_chime', -15),
 (50.2, 'elec_twang', -12), (50.7, 'elec_blip', -13), (51.4, 'ambi_glass_rub', -14),
 (52.3, 'perc_swoosh', -15), (53.62, 'tbd_perc_tap_1', -11), (54.1, 'tbd_perc_tap_1', -11), (54.5, 'elec_chime', -12),
 (55.2, 'elec_triangle', -13), (56.55, 'perc_swoosh', -15),
 (57.6, 'perc_swoosh', -13), (58.28, 'perc_door', -12), (58.8, 'elec_blup', -12), (59.3, 'elec_ping', -13),
 (59.9, 'perc_swash', -15), (61.03, 'perc_impact1', -11), (61.45, 'walking', -14), (62.62, 'misc_cineboom', -12),  (63.75, 'tbd_perc_tap_1', -12), (63.95, 'tbd_perc_tap_1', -12), (64.15, 'tbd_perc_tap_1', -12),
 (64.5, 'perc_impact2', -12), (65.6, 'elec_chime', -14),
]
# rain bed (real vinyl hiss recording reads as rain) under the rain shots
cache = {}
def sfx(name):
    if name not in cache:
        f = [x for x in os.listdir(f'{here}/audio/sfx') if x.split('.')[0] == name][0]; a = load(f'{here}/audio/sfx/{f}'); cache[name] = a / max(1e-6, np.abs(a).max())
    return cache[name]
fx = np.zeros(N)
for t, name, g in CUES:
    a = sfx(name); i = int(t * SR); j = min(N, i + len(a)); seg = a[: j - i].copy()
    if name in ('engine', 'misc_cineboom', 'ambi_haunted_hum'): seg *= np.linspace(1, 0, len(seg)) ** 0.7
    fx[i:j] += seg * v_peak * db(g - 3)
hiss = sfx('vinyl_hiss'); t0, t1 = 24.1, 29.6; L = int((t1 - t0) * SR); r = np.resize(hiss, L) * np.minimum(1, np.minimum(np.arange(L), L - np.arange(L)) / (0.3 * SR))
fx[int(t0 * SR): int(t0 * SR) + L] += r * v_peak * db(-24)
rob = sfx('robin')
for t in (8.2, 10.2, 56.9): i = int(t * SR); fx[i:i + len(rob)] += rob[: N - i] * v_peak * db(-22)

mixL = voice + music * 1.0 + fx
stereo = np.stack([mixL, mixL], 1).astype(np.float32)
stereo.tofile(f'{here}/out/premix.f32')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', f'{here}/out/premix.f32', f'{here}/out/premix.wav'], check=True)
# two-pass loudnorm to -14 LUFS / -2 dBTP
m = subprocess.run(['ffmpeg', '-v', 'info', '-i', f'{here}/out/premix.wav', '-af', 'loudnorm=I=-14:TP=-2:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-2:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{here}/out/premix.wav', '-af', af, '-ar', str(SR), f'{here}/out/mix.wav'], check=True)
# report: music bed and SFX vs voice
def lufs(x):
    x.astype(np.float32).tofile('/tmp/_l.f32'); o = subprocess.run(['ffmpeg', '-v', 'info', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/_l.f32', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(o[o.rindex('I:') + 2:].split('LUFS')[0])
print(f"voice {lufs(voice):.1f} LUFS | music {lufs(music):.1f} LUFS | sfx peak vs voice peak {20*np.log10(np.abs(fx).max()/v_peak):.1f} dB | cues {len(CUES)} ({len(CUES)/END*10:.1f} per 10 s)")
m = subprocess.run(['ffmpeg', '-v', 'info', '-i', f'{here}/out/mix.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('final', m[m.rindex('Integrated'):].replace('\n', ' ')[:300])
