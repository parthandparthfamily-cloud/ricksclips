"""Audio mix for "Stuck at the Airport" (airport-bench).

Usage: python3 mix.py <out.wav>
Voice: Raw/voiceover.mp3 (one take, untouched timing, no word is trimmed), high-pass + ~3:1 compression.
Music: Mixkit "Secret Garden" (#595) until the twist ("But", 59.37 s), crossfade to Mixkit "Ode to Loneliness" (#520), ~20 LU under the voice.
SFX: real Mixkit recordings from Raw/sfx, locked to story actions (frame numbers below), ~8 hits per 10 s, ~12 LU under the voice.
Master: -14 LUFS integrated, true peak <= -2 dBTP, length = 2349 frames / 30 fps (0.3 s after the last word).
"""
import subprocess, sys, numpy as np, pyloudnorm as pyln
from scipy.signal import resample_poly

SR, FPS, FRAMES = 48000, 30, 2349
DUR = FRAMES / FPS
RAW = 'Raw'
meter = pyln.Meter(SR)


def load(path, ss=0.0, t=None, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', f'{ss:.3f}'] + (['-t', f'{t:.3f}'] if t else []) + ['-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def lufs(x):
    if len(x) < int(0.45 * SR): x = np.concatenate([x, np.zeros((int(0.45 * SR) - len(x), 2))])
    return meter.integrated_loudness(x)


def mom_max(x):
    """loudest 400 ms window (momentary loudness), for short effects"""
    w, hop = int(0.4 * SR), int(0.1 * SR)
    if len(x) <= w: return lufs(x)
    return max(meter.integrated_loudness(x[i:i + w]) for i in range(0, len(x) - w + 1, hop))


def fade(x, fi=0.0, fo=0.0):
    n = len(x)
    if fi > 0: k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo > 0: k = min(n, int(fo * SR)); x[n - k:] *= np.linspace(1, 0, k)[:, None]
    return x


def place(bus, x, t):
    i = int(round(t * SR)); j = min(len(bus), i + len(x))
    if j > i: bus[i:j] += x[:j - i]


db = lambda v: 10 ** (v / 20)
N = int(round(DUR * SR))

# ---------------- voice ----------------
voice = load(f'{RAW}/voiceover.mp3', af='highpass=f=70,acompressor=threshold=0.04:ratio=3:attack=10:release=160:knee=4:makeup=3')
voice = voice[:N] if len(voice) >= N else np.concatenate([voice, np.zeros((N - len(voice), 2))])
VL = lufs(voice)
print(f'voice {VL:.1f} LUFS after compression')

# ---------------- music ----------------
TWIST = 1781 / FPS          # "But the papers..."
mA = load(f'{RAW}/music/secret_garden__mixkit595.mp3', 0, TWIST + 0.6)
mB = load(f'{RAW}/music/ode_to_loneliness__mixkit520.mp3', 0, DUR - TWIST + 0.6)
mA *= db(VL - 20 - lufs(mA)); mB *= db(VL - 20 - lufs(mB))
music = np.zeros((N, 2))
place(music, fade(mA, 0.05, 0.9), 0)
place(music, fade(mB, 0.9, 0.7), TWIST - 0.3)
music[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]

# ---------------- ambience beds (very low, under everything) ----------------
amb = np.zeros((N, 2))
hall = load(f'{RAW}/sfx/departures_hall_amb__mixkit357.mp3', 5, DUR)
hall *= db(VL - 27 - lufs(hall)); hall = fade(hall, 0.5, 0.5)
gate = np.ones(len(hall))
for a, b in [(1911, 2028), (2117, 2147), (2284, 2322)]:   # outside / hospital / shelter / rain / runway: no hall murmur
    i, j = int(a / FPS * SR), int(b / FPS * SR); r = int(0.3 * SR)
    gate[i:j] = 0; gate[max(0, i - r):i] = np.linspace(1, 0, min(r, i)); gate[j:j + r] = np.linspace(0, 1, len(gate[j:j + r]))
place(amb, hall * gate[:, None], 0)

# ---------------- SFX cue sheet: (frame, file, dB vs. the -12 LU target, max length s) ----------------
CUES = [
    (0, 'landing_jet_whoosh__mixkit1576', 3, 2.2), (19, 'falling_hit__mixkit757', 0, 0.8), (31, 'whoosh_fast__mixkit1490', -2, 0.9),
    (44, 'swoosh_accent__mixkit1464', -1, 1.0), (73, 'sliding_door_heavy__mixkit1523', 1, 1.2),
    (89, 'clock_fast_ticking__mixkit1063', -5, 1.6), (132, 'pages_fast__mixkit1102', -3, 0.8),
    (145, 'pop_long__mixkit2358', 0, 0.5), (152, 'airport_ding__mixkit1569', -4, 1.8), (184, 'swipe_zoom__mixkit2627', -1, 1.0), (204, 'pages_fast__mixkit1102', -5, 0.6),
    (226, 'sparkle_wand__mixkit3062', -3, 1.4), (262, 'wood_hit_stamp__mixkit2182', -2, 0.45),
    (300, 'slide_funny__mixkit2888', -2, 1.0), (370, 'paper_slide__mixkit1530', 0, 0.9),
    (394, 'falling_hit__mixkit757', -3, 0.7), (400, 'swoosh_accent__mixkit1464', 0, 0.9), (421, 'pop_cluster__mixkit2359', -3, 1.0),
    (473, 'wood_hit_stamp__mixkit2182', 2, 0.45), (492, 'metal_door_close__mixkit201', -2, 1.0),
    (500, 'whoosh_cine_fast__mixkit1492', -3, 1.0), (504, 'sliding_door_close__mixkit182', -4, 0.6), (535, 'sliding_door_close__mixkit182', -4, 0.6),
    (551, 'page_turn__mixkit1104', -3, 0.5), (622, 'trombone_disappoint__mixkit744', -5, 2.2), (647, 'stapler__mixkit2995', -2, 0.7),
    (679, 'jet_takeoff__mixkit1577', -4, 2.6), (716, 'boing_metal__mixkit2895', -3, 1.0), (762, 'airport_ding_melodic__mixkit1570', -2, 1.6),
    (766, 'gasp_cartoon__mixkit967', -2, 1.1), (784, 'clock_knob_spin__mixkit1064', -4, 1.6), (838, 'sparkle_fairy__mixkit871', -3, 1.2),
    (894, 'sink_running__mixkit1875', -8, 1.3), 
    (954, 'landing_jet_whoosh__mixkit1576', -4, 1.8), (1000, 'newspaper_drop__mixkit386', -2, 0.65), (1048, 'cooking_bell__mixkit1791', -5, 1.4),
    (1068, 'dish_place__mixkit2933', -2, 1.2), (1102, 'pencil_writing__mixkit3194', -4, 1.5), (1129, 'swoosh_flying_trans__mixkit3161', -4, 2.0),
    (1196, 'chime_page_forward__mixkit1107', -4, 1.5), (1246, 'airport_ding_melodic__mixkit1570', -4, 1.6), (1301, 'magic_ring__mixkit2344', -2, 1.8),
    (1355, 'camera_shutter__mixkit1133', -2, 0.4), (1378, 'camera_classic__mixkit1440', -3, 0.9),
    (1414, 'money_bag_drop__mixkit1989', -1, 1.2), (1453, 'wood_hit_stamp__mixkit2182', 0, 0.45), (1490, 'crowd_ovation__mixkit437', -8, 2.2),
    (1549, 'pop_long__mixkit2358', -2, 0.5), (1584, 'paper_quick__mixkit2380', -4, 0.6),
    (1613, 'sparkle_whoosh__mixkit2350', -4, 1.5), (1652, 'boing_hit__mixkit2894', -3, 1.0), (1690, 'bells_uplifting__mixkit938', -4, 2.0),
    (1728, 'sliding_door_close__mixkit182', -3, 1.4), (1731, 'harp_sweep__mixkit2628', -7, 2.4), (1810, 'fail_low_tone__mixkit2876', -2, 1.4),
    (1850, 'fail_piano__mixkit473', -7, 2.2), (1894, 'sliding_door_heavy__mixkit1523', 0, 1.2),
    (1964, 'cough_sick__mixkit2221', -1, 1.2), (1986, 'seatbelt_tone__mixkit1585', -6, 1.1), (2056, 'sliding_door_close__mixkit182', -3, 1.4),
    (2153, 'chime_page_forward__mixkit1107', -4, 1.5), (2205, 'falling_hit__mixkit757', -9, 0.8),
    (2217, 'swoosh_flying_trans__mixkit3161', -6, 2.0), (2252, 'swoosh_fast_trans__mixkit3115', -2, 0.6), (2284, 'jet_takeoff__mixkit1577', 1, 2.4),
    (2296, 'airplane_flyby_rumble__mixkit1588', -3, 1.6), (2327, 'airport_ding_melodic__mixkit1570', -3, 0.7),
]
BEDS = [  # (frame from, frame to, file, dB vs. the -12 LU target, source offset s)
    (1925, 2010, 'ambulance_eu__mixkit1644', -9, 0.0), (1140, 1222, 'crowd_walking_indoor__mixkit356', -9, 2.0),
    (2228, 2283, 'crowd_walking_indoor__mixkit356', -9, 8.0), (2117, 2183, 'papers_wind__mixkit2653', -12, 0.0),
]
sfx = np.zeros((N, 2)); cache = {}
for fr, name, off, mx in CUES:
    x = load(f'{RAW}/sfx/{name}.mp3', 0, mx).copy()
    x = fade(x, 0.0, min(0.25, mx * 0.3))
    x *= db(VL - 12 + off - mom_max(x))
    place(sfx, x, fr / FPS)
for a, b, name, off, ss in BEDS:
    x = load(f'{RAW}/sfx/{name}.mp3', ss, (b - a) / FPS).copy()
    x *= db(VL - 12 + off - lufs(x)); place(sfx, fade(x, 0.35, 0.5), a / FPS)
print(f'{len(CUES)} SFX hits = {len(CUES) / DUR * 10:.1f} per 10 s, {len(BEDS)} beds')

# ---------------- sum + master ----------------
mix = voice + music + amb + sfx
mix *= db(-14 - meter.integrated_loudness(mix))


def limit(x, ceil_db=-2.2, att=0.002, rel=0.08):
    """true-peak style limiter: 4x oversampled peak detection, smoothed gain with lookahead"""
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(axis=1)
    pk = up.reshape(-1, 4).max(axis=1)[:len(x)]
    ceil = db(ceil_db); g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(g, size=2 * int(att * SR) + 1)   # lookahead: start reducing before the peak
    out = np.empty_like(g); cur = 1.0; a_r = np.exp(-1 / (rel * SR))
    for i, v in enumerate(g):
        cur = v if v < cur else v + (cur - v) * a_r
        out[i] = cur
    return x * out[:, None]


for _ in range(3):
    mix = limit(mix)
    mix *= db(-14 - meter.integrated_loudness(mix))
tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
print(f'master {meter.integrated_loudness(mix):.2f} LUFS, true peak {tp:.2f} dBTP, {len(mix) / SR:.2f} s')
import soundfile as sf
sf.write(sys.argv[1] if len(sys.argv) > 1 else 'work/mix.wav', mix.astype(np.float32), SR, subtype='FLOAT')
