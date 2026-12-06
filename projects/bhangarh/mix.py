# Audio mix for "Bhangarh": compressed voice + two real music cues ~20 dB under the voice + frame-locked real SFX (~12 dB under).
# Usage: python3 mix.py  -> Claude/mix.wav (48 kHz stereo, -14 LUFS, -2 dBTP) + Claude/sfx_cues.csv
import json, os, subprocess, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; FPS = 30; TOTAL = 4453
SFX = os.path.join(HERE, 'Raw', 'sfx'); MUS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'Raw', 'music')
OUT = os.path.join(HERE, 'Claude'); os.makedirs(OUT, exist_ok=True)
N = int(round(TOTAL / FPS * SR))

def load(path, af=None, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error']
    if ss is not None: cmd += ['-ss', str(ss)]
    if t is not None: cmd += ['-t', str(t)]
    cmd += ['-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()

def lufs(x):  # integrated loudness via ffmpeg ebur128
    p = os.path.join(OUT, '_tmp.wav'); write(p, x)
    r = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.remove(p); return float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])

def write(p, x): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes(), check=True)
def db(x): return 20 * np.log10(max(x, 1e-9))
def rms400(x):
    w = int(0.4 * SR); m = np.concatenate([[0.0], np.cumsum(x.astype(np.float64).mean(1) ** 2)])
    if len(m) <= w: return np.array([np.sqrt(m[-1] / max(len(m) - 1, 1))])
    return np.sqrt(np.maximum((m[w:] - m[:-w])[::SR // 50] / w, 0))

# ---------- voice (one take, never trimmed) ----------
voice = load(os.path.join(HERE, 'Raw', 'voiceover.mp3'), 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2')
voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
vL = lufs(voice); vr = rms400(voice); vref = db(np.median(vr[vr > np.percentile(vr, 40)]))
print(f'voice {vL:.1f} LUFS, speech 400ms rms {vref:.1f} dB')

# ---------- music: two cues, mood shift at "You check your phone" (frame 3867) ----------
SW = 3867 / FPS; XF = 1.4
A = load(os.path.join(MUS, 'Jalandhar.mp3'), ss=84.0, t=SW + XF)
B = load(os.path.join(MUS, 'Naraina.mp3'), ss=0.0, t=N / SR - SW + XF)
mus = np.zeros((N, 2), np.float32)
fa = np.ones(len(A)); k = int(0.35 * SR); fa[:k] = np.linspace(0, 1, k); k2 = int(XF * SR); fa[-k2:] = np.cos(np.linspace(0, np.pi / 2, k2))
mus[:len(A)] += A * fa[:, None]
s0 = int((SW - XF / 2) * SR); fb = np.ones(len(B)); fb[:k2] = np.sin(np.linspace(0, np.pi / 2, k2)); kk = int(2.2 * SR); fb[-kk:] *= np.linspace(1, 0, kk)
seg = B[:N - s0] * fb[:N - s0, None]; mus[s0:s0 + len(seg)] += seg
mus *= 10 ** ((vL - 20 - lufs(mus)) / 20)   # bed ~20 dB under the voice
print(f'music {lufs(mus):.1f} LUFS')

# ---------- SFX cue table: (frame, file, dB relative to the -12 dB target) ----------
C = [
 (0, 'whoosh_air', -3), (99, 'stamp_wood_hit', 2),
 (118, 'graveyard_wind', -10), (125, 'gate_metal_close', 0), (128, 'shut_and_lock', -3),
 (137, 'old_car_arriving', -9), (162, 'small_car_horn', -4),
 (242, 'phone_dry_pop', -5), (251, 'phone_dry_pop', -5), (259, 'fail_low', -4), (301, 'zoom_impact', -1),
 (320, 'magic_ring', -3), (400, 'bell_chime', -5), (520, 'monkey_giggle', -4),
 (545, 'old_car_arriving', -8), (578, 'boing', -4), (582, 'small_car_horn', -5),
 (664, 'bubble_pop', -5), (670, 'bubble_pop', -5), (673, 'long_pop', -2), (698, 'fairy_sparkle', -4),
 (791, 'magic_ring', -4), (860, 'impact_blow', 0), (899, 'long_pop', -3), (912, 'fail_low', -3), (924, 'long_pop', -3), (936, 'trombone_fail', -4),
 (1000, 'door_creak_open', -5), (1030, 'gate_metal_close', -1), (1032, 'medieval_lock', -3),
 (1048, 'cartoon_laugh', -3), (1089, 'falling_bricks', -2), (1106, 'coins_clink', -3),
 (1160, 'fairy_sparkle', -3), (1240, 'monkey_giggle', -4), (1290, 'fair_ambience', -9), (1318, 'sparkle_poof', -2), (1338, 'coins_clink', -3),
 (1378, 'monkey_screech', -4), (1465, 'fairy_sparkle', -3), (1506, 'zoom_impact', -2), (1574, 'soft_punch', -3),
 (1622, 'horror_swish', -3), (1650, 'magic_whoosh', -3), (1762, 'magic_ring', -5),
 (1881, 'wand_sparkle', -4), (1904, 'zoom_impact', -3), (2009, 'impact_blow', 0),
 (2110, 'stone_slide', -3), (2176, 'golem_stomp', -4), (2192, 'golem_stomp', -4),
 (2245, 'terror_sweep', -4), (2297, 'horror_impact', -1), (2331, 'graveyard_wind', -10), (2381, 'terror_sweep', -3), (2395, 'thunder', -1), (2403, 'thunder_impact', -3),
 (2426, 'collapsing', -1), (2474, 'boing', -4), (2495, 'hammer_hit', -4), (2523, 'hammer_hit', -4),
 (2547, 'collapsing', -1), (2552, 'falling_bricks', -2), (2680, 'long_pop', -4),
 (2741, 'long_pop', -4), (2772, 'fairy_sparkle', -3), (2830, 'kiss', -4), (2860, 'silly_pops', -4),
 (2900, 'wings_flap', -6), (2940, 'sparkle_poof', -2), (2990, 'magic_ring', -5),
 (3050, 'fail_low', -3), (3130, 'coins_clink', -4), (3164, 'magic_whoosh', -3), (3172, 'sparkle_whoosh', -4), (3205, 'giggle', -4),
 (3253, 'kiss', -4), (3256, 'long_pop', -3), (3299, 'zoom_impact', -2), (3346, 'bubble_pop', -6),
 (3392, 'stone_slide', -2), (3412, 'golem_stomp', -2), (3427, 'rocks_falling', -2), (3474, 'zoom_impact', -2),
 (3497, 'impact_blow', 1), (3497, 'golem_stomp', 0), (3520, 'horror_swish', -4), (3552, 'terror_sweep', -3), (3560, 'horror_impact', -3), (3584, 'ghost_whoosh', -3),
 (3630, 'ghost_whoosh', -4), (3727, 'war_drums', -2), (3772, 'glass_hit_suspense', -3),
 (3836, 'long_pop', -3), (3846, 'monkey_giggle', -4), (3870, 'phone_pop', -4), (3905, 'heartbeat_impact', -1),
 (4031, 'police_whistle_short', -2), (4040, 'police_whistle_short', -2), (4048, 'police_whistle_short', -2), (4120, 'giggle', -5),
 (4230, 'camera_shutter', -4), (4272, 'wings_flap', -5), (4357, 'door_creak_open', -4), (4387, 'gate_metal_close', 1),
 (4398, 'shut_and_lock', -1), (4414, 'terror_sweep', -3), (4419, 'wings_flap', -3),
]
# whooshes on about every 3rd whip transition (peak on the turn), skipped where an action hit already sits
shots = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
WH = ['whoosh_fast', 'whoosh_fast2', 'whoosh_sweep', 'whoosh_air', 'whoosh_swirl']; wi = 0
for i, (sid, a, tr) in enumerate(shots[1:]):
    if tr == 'cut' or i % 4: continue
    if any(abs(f - a) < 15 for f, _, _ in C): continue
    C.append((a, WH[wi % len(WH)], -5 if tr == 'whip' else -7)); wi += 1
C.sort()

sfx = np.zeros((N, 2), np.float32); cache = {}; rows = []
for f, name, g in C:
    if name not in cache:
        x = load(os.path.join(SFX, name + '.mp3')); env = np.abs(x).max(1)
        pk = int(np.argmax(env)); on = int(np.argmax(env > env.max() * 0.2))
        cache[name] = (x / max(rms400(x).max(), 1e-6), pk if name.startswith(('whoosh', 'magic_whoosh', 'sparkle_whoosh', 'ghost')) else on)
    x, al = cache[name]
    if name in ('fair_ambience', 'graveyard_wind', 'old_car_arriving'): x = x[:int(3.2 * SR)].copy(); fo = int(0.8 * SR); x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    gain = 10 ** ((vref - 15 + g) / 20); st = int(f / FPS * SR) - al
    a0 = max(0, st); seg = x[a0 - st:][:N - a0] * gain; sfx[a0:a0 + len(seg)] += seg
    rows.append(f'{f},{f / FPS:.2f},{name},{g}')
open(os.path.join(OUT, 'sfx_cues.csv'), 'w').write('frame,time_s,file,db_rel\n' + '\n'.join(rows) + '\n')
print(f'{len(C)} sfx hits = {len(C) / (N / SR) * 10:.1f} per 10 s')

print(f'bed (music+sfx) {lufs(mus + sfx):.1f} LUFS vs voice {vL:.1f}')
mix = voice + mus + sfx
raw = os.path.join(OUT, 'mix_raw.wav'); write(raw, mix)
m = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', raw, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J = json.loads(m[m.rfind('{'):m.rfind('}') + 1])
af = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={J['input_i']}:measured_TP={J['input_tp']}:measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af + ',alimiter=limit=0.76:attack=2:release=60:level=false', '-ar', str(SR), os.path.join(OUT, 'mix.wav')], check=True)
r = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', os.path.join(OUT, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('final:', ' '.join(r[r.rfind('Integrated loudness:'):].split())[:200])
