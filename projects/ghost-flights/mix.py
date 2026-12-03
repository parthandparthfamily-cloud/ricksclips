"""Ghost Flights — audio mix: voice (compressed) + two music cues (~20 dB under) + real SFX (~12 dB under), master -14 LUFS / -2 dBTP.

Usage: python3 mix.py  ->  work/mix.wav
Sources (all real recorded files, see MUSIC_LOG.md): Raw/audio/music, Raw/audio/sfx.
The voice is never trimmed; the mix runs to the last video frame (~0.33 s after the last word).
"""
import json, os, subprocess, numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'Raw'); SFX = os.path.join(RAW, 'audio', 'sfx'); MUS = os.path.join(RAW, 'audio', 'music')
T_END = 4124 / 30  # video length in seconds


def load(path, af='anull', rate=1.0):
    chain = f'aresample={SR},asetrate={int(SR * rate)},aresample={SR},{af}' if rate != 1.0 else f'aresample={SR},{af}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', chain, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def db(x): return 20 * np.log10(max(x, 1e-12))
def rms(x): return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def peak_window_rms(x, win=0.15):
    w = int(SR * win); m = x.mean(1) ** 2
    if len(m) <= w: return np.sqrt(m.mean())
    c = np.cumsum(np.r_[0, m]); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))


def speech_rms(x, win=0.05):
    w = int(SR * win); m = x.mean(1); fr = m[: len(m) // w * w].reshape(-1, w); r = np.sqrt((fr ** 2).mean(1))
    return float(np.sqrt(np.mean(r[r > 10 ** (-40 / 20)] ** 2)))


N = int(T_END * SR)
mix = np.zeros((N, 2))

# ---- voice: high-pass + gentle compression, placed at t=0 untrimmed ----
voice = load(os.path.join(RAW, 'voiceover.mp3'), 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2')
voice = voice[:N]; mix[: len(voice)] += voice
V = speech_rms(voice); print('voice speech RMS %.1f dBFS' % db(V))

# ---- music: cue A (funk) to the twist, cross-fade to cue B (mellower) at "Not at the sky" ----
def bed(name, t0, t1, src_off=0.0):
    m = load(os.path.join(MUS, name))[int(src_off * SR):]
    n = int((t1 - t0) * SR); m = m[:n]
    g = 10 ** ((db(V) - 20 - db(rms(m))) / 20)  # ~20 dB under the voice
    return m * g

XF0, XF1 = 64.0, 64.9
A = bed('funkyrobot.mp3', 0.0, XF1)
B = bed('1918.mp3', XF0, T_END, 2.0)
ta = np.arange(len(A)) / SR; ga = np.clip((XF1 - ta) / (XF1 - XF0), 0, 1) ** 0.5; ga *= np.clip(ta / 0.2, 0, 1)
A *= ga[:, None]; mix[: len(A)] += A
tb = XF0 + np.arange(len(B)) / SR; gb = np.clip((tb - XF0) / (XF1 - XF0), 0, 1) ** 0.5; gb *= np.clip((T_END - tb) / 1.3, 0, 1)
B *= gb[:, None]; i0 = int(XF0 * SR); mix[i0: i0 + len(B)] += B

# ---- SFX cues: (time s, file, extra dB, playback rate) — locked to on-screen actions ----
W, P = 'whiff.wav', 'phaseJump1.wav'
CUES = [
    (0.45, W, 2, 0.6), (0.6, 'boom.wav', -8, 0.6), (1.38, W, 0, 1.0), (3.8, 'tap.mp3', 0, 1), 
    (4.95, 'staple_gun.mp3', 2, 0.8), (5.7, 'pop_cork.mp3', 0, 1), (7.05, 'bell_ring.mp3', -3, 1),
    (7.7, 'secret2.wav', -2, 1), (8.5, W, -2, 1.3), (9.5, 'door_bump.mp3', -2, 1), 
    (10.6, W, 0, 0.9), (11.0, 'secret4.wav', -3, 1), (12.7, W, -2, 0.8), (13.6, 'water_droplet.mp3', -2, 1), (14.1, P, 0, 1),
    (15.2, 'punch.wav', -2, 1), (16.0, P, 0, 1.1), (16.7, 'button_click.mp3', 0, 1), (17.3, 'button_tiny.mp3', 0, 1), 
    (19.2, 'cd_tray.mp3', -2, 0.8), (20.7, W, 2, 0.55), (21.0, 'boom.wav', -8, 0.5), (22.25, 'button_click_on.mp3', 0, 1), (23.0, 'button_click_on.mp3', 0, 1.1),
    (23.5, W, 0, 1), (25.8, 'tap.mp3', -2, 1), (27.7, 'snap.mp3', 0, 1), (29.2, 'secret2.wav', -3, 1.1),
    (32.9, 'snap.mp3', -2, 1.2), 
    (35.3, 'door_bump.mp3', -2, 0.9), (37.7, 'camera_flashing.mp3', 0, 1), (38.45, 'door_bell.mp3', -4, 1),
    (41.6, 'button_click.mp3', 0, 1.2), (42.2, 'button_click.mp3', 0, 1.3), (43.1, 'upgrade1.wav', -4, 1),
    (44.6, 'keyboard_desk.mp3', -3, 1), (45.2, 'computer_error.mp3', -4, 1), (46.2, W, 0, 0.7),
    (46.6, 'coin2.wav', -3, 1), (48.1, 'coin3.wav', -2, 1), 
    (49.0, 'metal_plate.mp3', -2, 1), (49.9, 'bell_ring.mp3', 0, 1), (50.9, 'cd_tray.mp3', -2, 1.1),
    (52.2, W, 0, 0.9), (53.6, 'button_tiny.mp3', -3, 1), (55.2, W, -2, 0.8), 
    (57.6, 'tap.mp3', -2, 1), (60.75, 'button_tiny.mp3', 0, 1.1), (62.0, 'jump2.wav', -4, 1), 
    (63.2, W, -1, 1), (64.62, P, -1, 1), (65.2, W, 0, 0.8), (67.2, 'button_tiny.mp3', -1, 0.9), (68.5, W, 2, 0.6),
    (69.95, 'upgrade3.wav', -2, 1), (72.3, 'secret4.wav', -3, 1), (73.68, 'error2.wav', -2, 1), (74.5, W, 0, 0.6),
    (77.7, P, -2, 0.9), (78.4, 'metal_plate_2.mp3', -2, 0.9), (79.9, 'secret2.wav', -3, 1.2), (81.6, 'door_bump.mp3', -2, 1.2),
    (82.0, 'coin2.wav', -3, 1), (82.9, 'bell_ring.mp3', -2, 1), (83.2, 'laser1.wav', -8, 1), (84.7, W, -2, 1.1), (85.05, 'hit1.wav', -3, 1),
    (85.8, 'button_click_on.mp3', -2, 1), (89.8, 'cd_tray.mp3', -3, 1.2), (90.9, 'bell_ring.mp3', -3, 1.1),
    (92.0, 'snap.mp3', -2, 1), (93.8, 'coin1.wav', -3, 0.9), (94.85, 'door_bump.mp3', 0, 0.8), (94.95, 'metal_plate.mp3', -3, 1.2),
    (95.8, P, -3, 1), (97.3, 'jump3.wav', -4, 1), (98.3, 'tap.mp3', -2, 0.9),
    (99.0, 'fall1.wav', -4, 1), (99.8, W, -2, 1), (101.8, 'button_push.mp3', 0, 1), (102.0, 'error3.wav', -3, 1), 
    (103.0, 'lose3.wav', -5, 1), (103.95, 'button_push.mp3', 0, 1.1), (104.1, 'upgrade5.wav', -3, 1), (104.9, W, 0, 0.8), (105.6, 'camera_flashing.mp3', -2, 1),
    (106.2, 'camera_flashing_2.mp3', -2, 1), (107.2, 'secret2.wav', -3, 1), (108.6, 'tap.mp3', -3, 0.8), 
    (110.0, 'button_tiny.mp3', -2, 0.8), (111.1, 'keyboard_desk.mp3', -3, 1.1), (112.2, 'bell_ring.mp3', -2, 1),
    (112.5, 'camera_flashing.mp3', -2, 1.1), (114.3, 'secret4.wav', -3, 1), (116.8, W, -2, 1),
    (119.0, 'keyboard_desk.mp3', -3, 1), (119.9, 'bell_ring.mp3', -2, 1.1), (120.8, 'tap.mp3', -1, 0.8), 
    (122.5, W, 2, 0.55), (123.0, 'boom.wav', -8, 0.5), (124.5, 'cd_tray.mp3', -2, 0.7), (126.0, 'metal_plate.mp3', -3, 1), 
    (128.3, 'hurt2.wav', -5, 1), (128.7, 'jump4.wav', -4, 1), (129.3, 'secret2.wav', -3, 1), (130.5, W, -2, 1), (132.3, 'coin1.wav', -2, 1),
    (133.6, 'door_bump.mp3', -1, 1), (135.0, 'pop_cork.mp3', 0, 1), (136.4, 'boom.wav', -6, 0.9), 
    (137.0, 'upgrade2.wav', -3, 1),
]
cache = {}
for t, f, gdb, rate in CUES:
    k = (f, rate)
    if k not in cache: cache[k] = load(os.path.join(SFX, f), 'afade=t=out:st=1.6:d=0.4', rate)[: int(2.0 * SR)]
    s = cache[k]; g = 10 ** ((db(V) - 12 + gdb - db(peak_window_rms(s))) / 20)
    i = int(t * SR); n = min(len(s), N - i)
    if n > 0: mix[i: i + n] += s[:n] * g
print('sfx cues: %d  (%.1f per 10 s)' % (len(CUES), len(CUES) / T_END * 10))

out = os.path.join(HERE, 'work', 'mix_raw.wav')
pcm = np.clip(mix, -1, 1).astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out], input=pcm.tobytes(), check=True)
# two-pass loudnorm to -14 LUFS / -2 dBTP
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J = json.loads(meas[meas.rindex('{'): meas.rindex('}') + 1])
af = ('loudnorm=I=-14:TP=-2:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true,'
      'aresample=192000,alimiter=limit=0.72:attack=1:release=60:level=disabled,aresample=48000').format(**J)  # 4x oversampled limiter keeps true peak under -2 dBTP
final = os.path.join(HERE, 'work', 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-af', af, '-ar', str(SR), final], check=True)
chk = subprocess.run(['ffmpeg', '-hide_banner', '-i', final, '-af', 'loudnorm=I=-14:TP=-2:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
J2 = json.loads(chk[chk.rindex('{'): chk.rindex('}') + 1]); print('master: %s LUFS, TP %s dBTP' % (J2['input_i'], J2['input_tp']))
