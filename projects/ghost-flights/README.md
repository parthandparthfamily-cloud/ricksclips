# Ghost Flights

137 s vertical explainer: why airlines fly empty "ghost flights" in winter (EU 80% slot rule, use it or lose it).
Voice and word timings were supplied (`Raw/voiceover.mp3`, `work/script_words.json`), so no Whisper or ElevenLabs step.

## Layout

- `web/`: the three.js scene, rendered headless in Chromium.
  - `story.js` is the engine: shot table → dissolves and whips, cameras with handheld, sway and kicks, actors, FX.
  - `shots.js` holds the 95 word-locked shots.
  - `set_*.js` are the sets: apron, cabin, sky, ops room, slot exchange hall, terminal.
  - `kit.js` / `fxpool.js` are the authoring helpers and the 3D FX.
  - `render.mjs` is the cloud frame renderer.
- `ghost-flights_cast.js` and `cast_sheet.jpg`: the new cast (characters/rick.js style).
- `mix.py`: voice compression, two music cues (~20 dB under), 111 real SFX (~12 dB under), master at -14 LUFS / -2 dBTP. Sources and licences are in `docs/MUSIC_LOG.md`.
- `work/captions.ass`: built by `tools/captions.py` from the supplied word timings.

## Setup (copies kept out of git)

```bash
mkdir -p web/lib web/fonts && cp ../../engine/web/lib/three.module.js web/lib/ && cp ../../tools/fonts/LilitaOne.ttf web/fonts/
```

The sound files in `Raw/audio/` come from the `arcade` (pip), `ion-sound` (npm) and `pygame` (pip) packages; see `docs/MUSIC_LOG.md`.

## Render

```bash
cd web && node render.mjs ../work/proxy 0-4123 --s 0.5 --workers 4
```

```bash
python3 ../../../tools/study/qa_motion.py ../work/preview.mp4
```

```bash
node render.mjs ../work/frames 0-4123 --s 1 --workers 4
```

Then run `python3 mix.py`, and finish with ffmpeg as in `tools/RENDER.bat` (screen-blend glow at 0.4, ASS captions, AAC audio).
