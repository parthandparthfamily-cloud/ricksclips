# The Golden Ticket (Dec 2026)

113.6 s vertical story: a man buys lifetime first class in 1987, the airline takes it back in 2008, then the Skipface turn. The last 5 seconds hold the `skipface.com` billboard.

| file | what it is |
|---|---|
| `golden-ticket_cast.js` | new cast parts for this video (rebuild `web/toon.js` with `python3 tools/build_toon.py projects/golden-ticket`) |
| `web/core.js`, `web/act.js`, `web/main.js` | renderer: real 3D sets, ink outline, 2D actor cards, particles, camera keys, transitions |
| `web/props.js`, `web/tex.js`, `web/sets_*.js` | props, painted textures and the 18 sets |
| `web/story.js` | the shot list: 63 shots, word-locked to the voiceover |
| `words.json`, `captions.ass` | caption words (from the supplied transcript) and the finished captions |
| `audio/` | mix script, cue list, music beds and the sound log with sources |

Render:

```bash
node r.mjs frames out/frames 0-3408          # full size; MOD=0/4 ... 3/4 splits the work, RESUME=1 continues
python3 audio/mix.py <voiceover.mp3>
./finish.sh out/frames audio/mix.wav out/golden-ticket.mp4
```

Checks: `SC=0.1 node r.mjs fit` prints where every face sits in frame, and `SC=0.3 node r.mjs frames ...` makes the low-res preview for `tools/study/qa_motion.py`.
