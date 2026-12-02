"""SKIPLAG mix: compressed voice + 2-cue music bed (~20 dB under) + real CC0 SFX (~-12 dB) -> mix.wav at -14 LUFS / -2 dBTP.
Usage: python3 mix.py  (writes Raw/voice_comp.wav, mix.wav)"""
import subprocess, json, numpy as np, os, re
SR = 48000; P = os.path.dirname(os.path.abspath(__file__))
AL = '/tmp/claude-0/snd/al/package/Sounds/Effects/'; K = '/tmp/claude-0/snd/arc/x/arcade/resources/assets/sounds/'; MU = '/tmp/claude-0/snd/arc/x/arcade/resources/assets/music/'
def load(path, ss=0, t=None, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(t)] if t else []) + ['-i', path] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def lufs(x):
    p = os.path.join(P, 'work', '_m.wav'); write(p, x)
    o = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def write(p, x): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', p], input=np.asarray(x, np.float32).tobytes(), check=True)
db = lambda d: 10 ** (d / 20)
os.makedirs(os.path.join(P, 'work'), exist_ok=True)

voice = load(os.path.join(P, 'Raw/voiceover.mp3'), af='highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=4,alimiter=limit=0.95')
N = int(75.05 * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
vL = lufs(voice); print('voice LUFS', vL)

# ---- music: Funky Robot (hook..rules) -> 1918 (rules..twist) -> Funky Robot later section (explanation..end)
def seg(path, off, a, b, fade=0.6):
    x = load(path, ss=off, t=b - a + fade); n = len(x); env = np.ones(n, np.float32)
    k = int(fade * SR); env[:k] = np.linspace(0, 1, k); env[-k:] = np.linspace(1, 0, k); y = np.zeros(N, np.float32); s = int(max(0, a - fade / 2) * SR); m = min(n, N - s); y[s:s + m] = (x * env)[:m]; return y
m1 = seg(MU + 'funkyrobot.mp3', 8.0, 0.0, 27.8); m2 = seg(MU + '1918.mp3', 30.0, 27.8, 53.3); m3 = seg(MU + 'funkyrobot.mp3', 95.0, 53.3, 75.05)
music = m1 + m2 + m3
mL = lufs(music); music *= db((vL - 20.0) - mL)
# duck a little more under dense speech, never silent
print('music LUFS ->', lufs(music))

# ---- SFX cue table: (seconds, file, gain dB relative to a -12 dB-under-voice hit, trim start, trim len)
W = AL + 'Moments/Whoosh-Stick.ogg'
C = [
 (0.12, W, 0), (0.55, K + 'coin2.wav', 0), (0.9, K + 'upgrade1.wav', -4), (1.75, K + 'error2.wav', -2), (1.93, AL + 'Impacts/Thud-Heavy-Dirt.ogg', 0, 0, 0.6), (1.95, K + 'hit2.wav', -3),
 (2.42, AL + 'Impacts/Wood-Crack.ogg', -2, 0, 0.5), (3.3, W, -1), (4.0, K + 'jump1.wav', -5), (4.5, K + 'jump1.wav', -6), (5.0, K + 'phaseJump1.wav', -4),
 (6.78, AL + 'Impacts/Metal-Hit.ogg', -1), (7.9, W, -3), (9.0, K + 'jump3.wav', -4), (9.7, K + 'hit1.wav', -3), (10.95, K + 'coin3.wav', 0), (11.15, K + 'upgrade2.wav', -3),
 (11.4, K + 'coin1.wav', -5), (11.7, K + 'coin4.wav', -6), (12.05, W, -2), (12.5, W, -4), (12.95, K + 'coin5.wav', -4), (13.3, K + 'coin5.wav', -4), (13.62, K + 'upgrade3.wav', -3),
 (14.55, AL + 'Weather/Wind-Gust-Corridor.ogg', -2, 2.0, 1.8), (15.2, AL + 'Train/Train-Pass-By-Close.ogg', -8, 14.0, 2.4), (16.55, W, -3), (16.85, AL + 'Interior/Switch-Breaker-Household.ogg', -2),
 (17.07, K + 'coin2.wav', -1), (17.2, K + 'phaseJump1.wav', -5), (18.05, W, -3), (18.55, AL + 'Moments/Boom-Low-Distant.ogg', 0, 0, 1.6), (19.33, AL + 'Doors/Door-Creak-Short.ogg', -2),
 (19.95, K + 'hit3.wav', -3), (20.4, AL + 'Footsteps/Footsteps-Concrete-Corridor.ogg', -3, 1.0, 1.6), (20.95, W, -4), (21.85, W, -1), (22.53, K + 'upgrade4.wav', -2),
 (22.75, K + 'coin1.wav', -5), (23.2, K + 'coin3.wav', -6), (23.7, K + 'coin2.wav', -6), (23.5, AL + 'Train/Train-Pass-By-Close.ogg', -9, 16.0, 2.0), (24.6, W, 0),
 (25.0, K + 'laser1.wav', -6), (25.3, K + 'laser2.wav', -6), (25.35, K + 'secret2.wav', -3), (26.05, W, -3), (26.4, K + 'jump2.wav', -4), (27.2, K + 'jump4.wav', -4),
 (27.75, AL + 'Moments/Riser-Cymbal-Swell.ogg', -8, 8.0, 1.0), (28.2, AL + 'Doors/Door-Metal-Slam.ogg', -1), (28.22, AL + 'Impacts/Thud-Heavy-Dirt.ogg', -3, 0, 0.6),
 (30.1, K + 'error4.wav', -2), (31.17, K + 'hit5.wav', -3), (31.7, AL + 'Footsteps/Footsteps-Concrete-Corridor.ogg', -5, 4.0, 1.0), (32.85, K + 'fall1.wav', -3),
 (33.25, W, -3), (34.33, K + 'error2.wav', -2), (35.93, K + 'hit2.wav', -2), (36.6, K + 'fall3.wav', -5), (37.9, W, -3),
 (39.67, AL + 'Impacts/Metal-Hit.ogg', -1), (39.72, K + 'gameover2.wav', -4), (40.75, K + 'coin4.wav', -5), (41.0, K + 'coin4.wav', -6), (41.47, K + 'lose2.wav', -3),
 (42.0, W, -3), (42.8, K + 'hit4.wav', -3), (43.0, W, -2), (44.8, K + 'coin5.wav', -5), (46.4, W, -3), (47.27, AL + 'Doors/Door-Metal-Slam.ogg', -1), (47.3, AL + 'Impacts/Thud-Heavy-Dirt.ogg', -3, 0, 0.5),
 (48.05, W, -3), (49.27, AL + 'Impacts/Thud-Heavy-Dirt.ogg', -1, 0, 0.35), (49.28, K + 'hit1.wav', -4), (49.53, AL + 'Impacts/Thud-Heavy-Dirt.ogg', -2, 0, 0.35), (49.75, W, 0),
 (49.97, K + 'jump5.wav', -5), (50.25, K + 'jump5.wav', -5), (50.5, K + 'jump5.wav', -5), (51.3, W, -3), (51.48, K + 'coin2.wav', -2), (52.2, K + 'hit3.wav', -4),
 (53.2, W, -3), (53.75, K + 'error1.wav', -3), (54.0, K + 'hit1.wav', -4), (54.7, W, -3), (56.0, W, -3), (56.6, K + 'upgrade5.wav', -4), (57.55, K + 'coin1.wav', -4), (57.75, K + 'coin3.wav', -5),
 (58.0, W, -3), (59.48, AL + 'Impacts/Metal-Hit.ogg', -2), (60.75, K + 'coin2.wav', -4), (60.9, K + 'upgrade2.wav', -4), (61.2, K + 'coin4.wav', -5), (61.6, W, -3),
 (63.33, K + 'explosion2.wav', -10), (63.47, K + 'hit5.wav', -4), (64.07, K + 'hit5.wav', -4), (64.67, K + 'hit5.wav', -4), (64.0, W, -6), (65.45, W, -3),
 (66.17, K + 'jump3.wav', -4), (67.07, K + 'coin5.wav', -4), (67.6, K + 'upgrade1.wav', -3), (68.25, W, -3), (68.45, W, -2), (68.9, AL + 'Moments/Bell-Tibetan-Bowl.ogg', -5, 0, 2.2),
 (69.0, K + 'secret4.wav', -4), (69.75, W, 0), (71.17, AL + 'Impacts/Rubble-Debris-Crash.ogg', 1, 0, 2.5), (71.18, K + 'explosion1.wav', -3), (71.5, AL + 'Impacts/Glass-Break-Bottle.ogg', -4),
 (71.85, AL + 'Impacts/Metal-Hit.ogg', -3), (72.0, W, -3), (73.57, W, -1), (73.6, K + 'upgrade3.wav', -3), (74.03, W, -1), (74.1, K + 'error3.wav', -3), (74.43, K + 'coin5.wav', -4),
]
C = [c for c in C if c[2] > -3.5 or c[1].endswith(('Train-Pass-By-Close.ogg', 'Riser-Cymbal-Swell.ogg', 'explosion2.wav', 'Bell-Tibetan-Bowl.ogg'))]
sfx = np.zeros(N, np.float32); vpk = np.percentile(np.abs(voice[voice != 0]), 99.5)
for c in C:
    t, f, g = c[0], c[1], c[2]; ss = c[3] if len(c) > 3 else 0; ln = c[4] if len(c) > 4 else None
    x = load(f, ss=ss, t=ln); n = len(x)
    if ln: k = min(n, int(0.08 * SR)); x[-k:] *= np.linspace(1, 0, k)
    x = x / (np.max(np.abs(x)) + 1e-9) * vpk * db(-12 + g)
    s = int(t * SR); m = min(n, N - s); sfx[s:s + m] += x[:m]
print('cues', len(C), '=', round(len(C) / 7.5, 1), 'per 10 s')
mix = voice + music + sfx
write(os.path.join(P, 'work/premix.wav'), mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(P, 'work/premix.wav'), '-af', 'loudnorm=I=-14:TP=-2:LRA=7:linear=true', '-ar', '48000', '-ac', '2', os.path.join(P, 'mix.wav')], check=True)
o = subprocess.run(['ffmpeg', '-v', 'info', '-i', os.path.join(P, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('final', re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1], 'LUFS, true peak', re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1])
