"""Sound mix for "The Train That Ran For One Passenger".
Voice (single supplied take, untouched timing) + two real music cues (mood shift at the twist) + real SFX cue table.
Usage: python3 mix.py  -> work/mix_pre.wav (then loudnorm to -14 LUFS / -2 dBTP with ffmpeg, see bottom)
Levels: music bed ~20 dB under the voice, SFX peaks ~12 dB under the voice peak.
"""
import subprocess, numpy as np, soundfile as sf, os, io
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
RAW = os.path.join(HERE, "Raw"); SFX = os.path.join(RAW, "sfx"); MUS = os.path.join(RAW, "music")
TOTAL = 2102 / 30

def load(path, mono=True):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1" if mono else "2", "-ar", str(SR), "-f", "wav", "-"], capture_output=True, check=True).stdout
    y, _ = sf.read(io.BytesIO(raw), dtype="float32"); return y
def db(x): return 10 ** (x / 20)
def rms_db(y): return 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)

N = int(TOTAL * SR) + 1
# ---- voice: gentle 3:1 compression, no trimming (the word timings drive every shot) ----
vraw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAW, "voiceover.mp3"), "-af",
                       "highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2,alimiter=limit=0.89",
                       "-ac", "1", "-ar", str(SR), "-f", "wav", "-"], capture_output=True, check=True).stdout
voice, _ = sf.read(io.BytesIO(vraw), dtype="float32"); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
vpk = np.max(np.abs(voice)); v_active = voice[np.abs(voice) > 0.02]; vrms = rms_db(v_active)
print(f"voice peak {20*np.log10(vpk):.1f} dBFS, active rms {vrms:.1f} dB")

# ---- music: cue A (playful, light) until the twist at 46.8 s, cue B (gentle/bittersweet) to the end ----
def bed(path, t0, t1, offset, fin=0.4, fout=1.5):
    y = load(os.path.join(MUS, path)); n = int((t1 - t0) * SR); s = int(offset * SR)
    seg = np.tile(y, 3)[s:s + n]; env = np.ones(n, np.float32)
    a, b = int(fin * SR), int(fout * SR); env[:a] = np.linspace(0, 1, a); env[-b:] *= np.linspace(1, 0, b)
    out = np.zeros(N, np.float32); out[int(t0 * SR):int(t0 * SR) + n] = seg * env; return out
mA = bed("voc-daytime.ogg", 0.0, 47.6, 2.0, 0.05, 1.6); mB = bed("jewels.ogg", 46.2, TOTAL, 0.0, 1.4, 0.4)
music = mA + mB
m_rms = rms_db(music[np.abs(music) > 1e-4]); music *= db((vrms - 20.0) - m_rms)
print(f"music bed set to {vrms-20:.1f} dB (20 dB under the voice)")

# ---- SFX cue table: (time s, file, level dB re voice peak, max length s, fade-out s) ----
F = lambda f: f / 30
CUES = [
  (F(2), "train_passby.wav", -14, 2.4, 0.6), (F(14), "train_horn.wav", -13, 1.6, 0.5), (F(24), "crow.ogg", -17, 1.5, 0.4),
  (F(58), "sweep.ogg", -18, 0.7, 0.3), (F(66), "fd_bell.oga", -14, 0.3, 0.1), (F(104), "st_thud.ogg", -18, 0.3, 0.1),
  (F(112), "tp_harp.wav", -15, 1.1, 0.3),
  (F(156), "breath.ogg", -16, 0.9, 0.3), (F(170), "applause.wav", -19, 1.6, 0.6),
  (F(188), "wind.wav", -18, 1.6, 0.6),
  (F(252), "snow_steps.wav", -18, 1.0, 0.3), (F(282), "train_passby.wav", -14, 1.0, 0.4), (F(294), "st_skid.wav", -16, 0.3, 0.1),
  (F(338), "wind.wav", -17, 1.2, 0.5),
  (F(369), "st_door.wav", -16, 1.0, 0.3), (F(420), "train_depart.wav", -16, 1.5, 0.5),
  (F(437), "dong1.ogg", -18, 1.2, 0.4), (F(468), "st_door.wav", -18, 0.8, 0.3),
  (F(545), "tp_bubble.wav", -15, 0.3, 0.1), (F(586), "mdong.ogg", -16, 0.2, 0.1), (F(606), "sweep.ogg", -18, 0.7, 0.3),
  (F(622), "hammer.ogg", -15, 0.2, 0.05), (F(640), "hammer.ogg", -14, 0.2, 0.05), (F(648), "train_passby.wav", -16, 1.8, 0.6),
  (F(688), "st_thud.ogg", -14, 0.3, 0.1), (F(702), "st_thud.ogg", -14, 0.3, 0.1),
  (F(744), "st_brick.wav", -13, 0.1, 0.03), (F(750), "crash.wav", -15, 1.0, 0.4), (F(752), "st_coins_cleared.ogg", -14, 0.9, 0.3),
  (F(812), "tp_flip.wav", -15, 0.1, 0.03), (F(836), "tp_flip.wav", -15, 0.1, 0.03),
  (F(880), "st_pop.ogg", -13, 0.45, 0.1),
  (F(978), "chime1.wav", -16, 0.05, 0.02),
  (F(1010), "st_ticking.wav", -15, 0.38, 0.05), (F(1026), "fd_bell.oga", -12, 0.15, 0.05),
  (F(1045), "st_rain.wav", -16, 0.8, 0.3), (F(1058), "st_splash.wav", -17, 0.6, 0.2), (F(1067), "wind_heavy.wav", -14, 0.8, 0.3),
  (F(1138), "tp_scroll.wav", -16, 0.07, 0.03), (F(1172), "wind_heavy.wav", -17, 0.9, 0.4), (F(1200), "grasshopper.ogg", -18, 0.9, 0.3),
  (F(1228), "tp_typewriterbell.wav", -15, 0.39, 0.1), (F(1256), "st_tada.ogg", -14, 1.4, 0.4),
  (F(1350), "st_savebell2.wav", -15, 1.6, 0.6),
  (F(1404), "hammer.ogg", -14, 0.2, 0.05), (F(1424), "hammer.ogg", -14, 0.2, 0.05),
  (F(1464), "crash.wav", -13, 1.0, 0.4),
  (F(1482), "camera.ogg", -17, 0.5, 0.1), (F(1527), "tp_stamp.wav", -11, 0.15, 0.05),
  (F(1562), "tp_harp.wav", -15, 1.1, 0.4), (F(1595), "tp_click.wav", -14, 0.15, 0.05),
  (F(1610), "typewriter.ogg", -17, 0.26, 0.05), (F(1650), "typewriter.ogg", -17, 0.26, 0.05),
  (F(1622), "train_passby.wav", -19, 1.0, 0.4), (F(1684), "tp_typewriterbell.wav", -14, 0.39, 0.1), (F(1694), "train_depart.wav", -16, 1.6, 0.6),
  (F(1748), "crow.ogg", -15, 1.2, 0.4), (F(1775), "st_fizz.wav", -18, 1.2, 0.5), (F(1800), "train_horn.wav", -16, 1.4, 0.5), (F(1832), "st_door.wav", -18, 0.9, 0.3),
  (F(1849), "sweep.ogg", -17, 0.9, 0.4), (F(1860), "train_passby.wav", -16, 2.4, 0.8), (F(1890), "st_coins_cleared.ogg", -13, 0.9, 0.3), (F(1900), "cash_till.wav", -15, 1.2, 0.4),
  (F(1942), "fd_complete.oga", -14, 1.0, 0.3),
  (F(1993), "sweep.ogg", -17, 0.7, 0.3), (F(2018), "st_thud.ogg", -14, 0.3, 0.1), (F(2030), "tp_harp.wav", -16, 1.0, 0.3), (F(2042), "st_thud.ogg", -14, 0.3, 0.1),
  (F(2045), "oooh.wav", -16, 1.5, 0.5),
]
sfx = np.zeros(N, np.float32); cache = {}
for t, name, lvl, mx, fo in CUES:
    if name not in cache: cache[name] = load(os.path.join(SFX, name))
    y = cache[name][: int(mx * SR)].copy(); b = min(len(y), int(fo * SR)); y[-b:] *= np.linspace(1, 0, b) if b > 0 else 1
    a = min(len(y), int(0.004 * SR)); y[:a] *= np.linspace(0, 1, a)
    pk = np.max(np.abs(y)) + 1e-9; y *= vpk * db(lvl) / pk
    i0 = int(t * SR); i1 = min(N, i0 + len(y)); sfx[i0:i1] += y[: i1 - i0]
print(f"{len(CUES)} SFX cues = {len(CUES) / TOTAL * 10:.1f} per 10 s")
mix = voice + music + sfx
# end ~0.3 s after the last word (69.74 s): short fade on the very end
fe = int(0.25 * SR); mix[-fe:] *= np.linspace(1, 0, fe)
os.makedirs(os.path.join(HERE, "work"), exist_ok=True)
sf.write(os.path.join(HERE, "work/mix_pre.wav"), np.stack([mix, mix], 1), SR, subtype="FLOAT")
print("wrote work/mix_pre.wav")
