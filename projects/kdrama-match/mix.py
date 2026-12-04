# Audio mix for "kdrama-match": voice (compressed) + 2 music cues (~20 dB under) + SFX cue sheet (~12 dB under) -> -14 LUFS, TP -2.
# usage: python3 mix.py  -> Rendered/kdrama-match_mix_v1.wav   (all sources: Mixkit free licence, see MUSIC_LOG in docs)
import os, subprocess, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'Raw'); SR = 48000; FPS = 30
TOTAL_S = 1661 / FPS
OUT = os.path.join(HERE, 'Rendered', 'kdrama-match_mix_v1.wav')
TMP = os.path.join(HERE, 'work', 'audio'); os.makedirs(TMP, exist_ok=True)

def load(path, filt=None):
    out = os.path.join(TMP, os.path.basename(path) + ('_c' if filt else '') + '.wav')
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', path] + (['-af', filt] if filt else []) + ['-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le', out]
    subprocess.run(cmd, check=True); a, _ = sf.read(out, dtype='float32'); return a
def db(x): return 10 ** (x / 20)
def active_rms_db(a):  # RMS over the louder half of 50 ms windows (ignores silence/tails)
    m = a.mean(1); n = len(m) // 2400
    if n < 1: return 20 * np.log10(np.sqrt((m ** 2).mean()) + 1e-9)
    w = np.sqrt((m[:n * 2400].reshape(n, 2400) ** 2).mean(1)); w = np.sort(w)[n // 2:]
    return 20 * np.log10(np.sqrt((w ** 2).mean()) + 1e-9)

N = int(round(TOTAL_S * SR)) + SR // 10
mix_v = np.zeros((N, 2), np.float32); mix_m = np.zeros((N, 2), np.float32); mix_s = np.zeros((N, 2), np.float32)

# ---- voice: one take, compressed ~3:1, never trimmed ----
voice = load(os.path.join(RAW, 'voiceover.mp3'), 'acompressor=threshold=-24dB:ratio=3:attack=5:release=90:makeup=4dB')
mix_v[:len(voice)] = voice[:N]
meter = pyln.Meter(SR); LV = meter.integrated_loudness(mix_v[:len(voice)]); VR = active_rms_db(voice)
print(f'voice: {LV:.1f} LUFS, active rms {VR:.1f} dBFS')

# ---- music: cue A "Owies Ukulele" (playful) -> muffled dip on the ghosting -> cue B "Magical moment" on the twist ----
def music_from(path, start_hint=None):
    a = load(path); m = a.mean(1); hop = SR // 2
    rms = np.array([np.sqrt((m[i:i + SR] ** 2).mean()) for i in range(0, len(m) - SR, hop)])
    k = int(np.argmax(rms > np.median(rms) * 0.7)) if start_hint is None else int(start_hint * 2)
    return a[k * hop:]
def fade(a, i0, i1, up=True):
    n = i1 - i0; r = np.linspace(0, 1, n, dtype=np.float32) if up else np.linspace(1, 0, n, dtype=np.float32); a[i0:i1] *= r[:, None]
A = music_from(os.path.join(RAW, 'music', 'm1072.mp3')); B = music_from(os.path.join(RAW, 'music', 'm813.mp3'))
s = lambda t: int(t * SR)
tA1, tDip, tA2, tB0 = 28.37, 28.6, 33.2, 33.75     # ghosting starts f851; "back to zero" f999 ~33.3 s; twist "You see" f1022 ~34.07 s
a = A[:s(tA2)].copy(); a = a / db(active_rms_db(a) - (LV - 20 + 1))           # level vs voice
lp = sosfilt(butter(2, 700, 'low', fs=SR, output='sos'), a[s(tA1):], axis=0).astype(np.float32)
k = np.clip((np.arange(len(lp)) / SR) / (tDip - tA1), 0, 1)[:, None]; a[s(tA1):] = a[s(tA1):] * (1 - k) + lp * k * db(-3)
fade(a, s(tA2) - s(0.45), s(tA2), up=False); fade(a, 0, s(0.25)); mix_m[:len(a)] += a
b = B[:N - s(tB0)].copy(); b = b / db(active_rms_db(b) - (LV - 20 + 1.5))
fade(b, 0, s(0.35)); fade(b, len(b) - s(0.5), len(b), up=False); mix_m[s(tB0):s(tB0) + len(b)] += b

# ---- SFX cue sheet: (frame, file, dB vs "voice-12", max seconds) ----
W1, W2, W3 = 's1489', 's1490', 's1492'   # whooshes
CUES = [
 (18, 's2894', 0, 0.8), (44, W1, -3, 0.9), (64, 's2895', -1, 0.9), (100, 's2350', -3, 1.2), (121, 's2364', 0, 0.4), (127, 's2047', -1, 0.5),
 (158, 's600', -2, 1.4), (196, 's871', -3, 1.3), (205, 's2209', -2, 0.8),
 (241, 's2357', 0, 0.6), (250, 's2350', -3, 1.2), (269, 's3082', -2, 0.9), (326, 's2067', -1, 1.5),
 (352, 's2358', -2, 0.6), (376, 's2354', 0, 0.5), (421, 's2885', -5, 1.6),
 (497, 's871', -4, 1.2), (552, 's2889', -1, 0.6), (566, 's2876', -2, 1.0),
 (600, W3, -3, 0.9), (644, 's2072', -2, 0.4), (656, 's2072', -2, 0.4), (668, 's2863', -3, 1.0),
 (703, 's2354', -1, 0.5), (718, 's2357', -2, 0.5), (733, 's2364', -3, 0.4), (745, 's2364', -6, 0.3),
 (760, 's1046', -6, 1.0), (821, W2, -6, 0.5),
 (858, 's746', -4, 1.4), (920, 's3082', -1, 0.9), (999, 's744', -2, 1.6),
 (1022, 's600', -2, 1.4), (1104, 's2870', -1, 1.0),
 (1130, 's2047', 0, 0.5), (1150, 's2344', -3, 1.2), (1183, 's2350', -4, 1.2),
 (1260, 's2072', -4, 0.4), (1303, 's3187', -2, 0.8), (1310, 's109', -3, 1.2),
 (1364, W1, -4, 0.8), (1384, 's1368', -2, 0.9), (1452, 's2059', -2, 1.4),
 (1499, 's2894', -1, 0.8), (1521, 's2067', -1, 1.5),
 (1538, 's2350', -3, 1.2), (1588, 's3082', -1, 0.9), (1597, 's2353', -2, 0.8),
 (1615, 's2894', -1, 0.8), (1626, 's2344', -3, 1.2),
]
cache = {}
for f, name, g, mx in CUES:
    if name not in cache: cache[name] = load(os.path.join(RAW, 'sfx', name + '.mp3'))
    c = cache[name]; c = c[:s(mx)].copy(); fo = min(len(c), s(0.12)); c[len(c) - fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None]
    c *= db((VR - 12 + g) - active_rms_db(c)); i = s(f / FPS); n = min(len(c), N - i)
    if n > 0: mix_s[i:i + n] += c[:n]
print(f'{len(CUES)} SFX cues = {len(CUES) / TOTAL_S * 10:.1f} per 10 s')

# ---- ambience beds (background life): night crickets in the bedroom, city in Seoul, very low ----
def bed(name, t0, t1, g):
    a = load(os.path.join(RAW, 'sfx', name + '.mp3')); n = s(t1) - s(t0); a = np.tile(a, (n // len(a) + 1, 1))[:n].copy()
    a *= db((VR - 26 + g) - active_rms_db(a)); fade(a, 0, s(0.4)); fade(a, n - s(0.4), n, up=False); mix_s[s(t0):s(t0) + n] += a
bed('s1789', 138 / FPS, 1021 / FPS, 0)                      # bedroom nights (crickets)
for t0, t1 in [(0, 137), (341, 405), (625, 700), (1022, 1660)]: bed('s2930', t0 / FPS, t1 / FPS, -2)   # Seoul / park

# ---- sum, end 0.3 s after the last word, master -14 LUFS / -2 dBTP ----
mix = mix_v + mix_m + mix_s; mix = mix[:s(TOTAL_S)]; fade(mix, len(mix) - s(0.12), len(mix), up=False)
pre = os.path.join(TMP, 'premix.wav'); sf.write(pre, mix, SR, subtype='FLOAT')
for k, v in [('voice', mix_v), ('music', mix_m), ('sfx', mix_s)]: print(k, f'{meter.integrated_loudness(v[:len(mix)]):.1f} LUFS')
m = json.loads(subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-2:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('{', 1)[1].rsplit('}', 1)[0].join('{}'))
af = f"loudnorm=I=-14:TP=-2:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.78:attack=3:release=50:level=false"
os.makedirs(os.path.dirname(OUT), exist_ok=True)
assert not os.path.exists(OUT), 'never overwrite a previous mix: bump the version'
subprocess.run(['ffmpeg', '-v', 'error', '-i', pre, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s24le', OUT], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(r.strip().splitlines()[-12:]))
