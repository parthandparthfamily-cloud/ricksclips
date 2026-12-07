# Blender route: ready-made Pixar-style character, animated from Python

Uses **Rain**, a professional character rig by the Blender Studio (CC-BY 4.0), with face controls, IK/FK limbs and
shape keys. Every pose and expression is keyed from Python, and Blender renders the result headless. Tested with
**Blender 5.3.0**. Rendering a 640×360 preview on a 4-core CPU took about 5 s per frame; the full-quality render is
meant for your PC's GPU.

## Run it
- **Windows (your PC):** double-click `RENDER_RAIN_WAVE.bat`. It finds Blender, downloads Rain into `assets/` the first
  time, renders 120 frames at 1920×1080 with 128 samples into `frames/` (resumable), and writes `Rendered\rain_wave.mp4`.
  It never overwrites an older render; later runs get `_v2`, `_v3`, and so on.
- **Linux/macOS:**
  ```bash
  ./get_rain.sh
  ```
  ```bash
  blender -b --disable-autoexec assets/rain.blend --python scripts/anim_wave.py -- "$PWD/frames" anim 1920x1080 128 1-120
  ```
  Use `stills` instead of `anim` to render only the key poses (`… stills 640x360 24 1,28,44,58`).

Cycles picks the GPU automatically (OptiX, CUDA, HIP, oneAPI or Metal) and falls back to the CPU.

## Files
- `scripts/anim_wave.py`: the shot. Rain notices the camera, her eyes dart, her head turns and she smiles, then she
  waves "hi!" and settles with a blink, while the camera pushes in. It's a table of key poses (`KEYS`), each built by
  `pose(...)` from a handful of acting dials (look, head_turn, smile, brows, jaw, blink, wave, sway, breathe, dip).
  Blender's Bezier interpolation does the easing between keys.
- `scripts/pose_lib.py`: rig-agnostic helpers that move or rotate any control **in world space**, so you don't need to
  know each bone's local axes, and keyframe them.
- `scripts/scene_lib.py`: studio set (curved backdrop, AgX colour, three area lights, camera), plus Cycles GPU detection.
- `scripts/face_grid.py`: renders a grid of face-control tests. This is how the control directions below were found.
- `scripts/rig_report.py`: lists any rig's objects, embedded scripts, animator controls, sliders and driver safety.
- `previews/`: `face_grid.png` (control tests), `keys_grid.png` (key poses), `contact.png` (frames from the rendered preview).

## Rain's controls (measured with face_grid.py)
| Want | Control | Move |
|---|---|---|
| smile / frown | `ACT-Lips_Corner.L/.R` | world +Z / −Z, about 0.012 m |
| open jaw | `MSTR-Jaw` | rotate about world X, +12 to +14° |
| brows up / angry | `MSTR-Eyebrow.L/.R` | world +Z / −Z, about 0.011 m |
| blink / wide eyes | `ACT-Eyelid_Upper.L/.R` | local X rotation: +62° closed, −30° wide |
| eye direction | `TGT-Eyes` | move the target (it sits 0.77 m in front of her face) |
| head / neck | `FK-Head`, `FK-Neck` | world rotations (Z = turn, Y = tilt) |
| hands (IK) | `IK-Hand_Parent.L/.R` | world move plus rotate; `IK-Pole-Forearm.*` aims the elbow |
| body | `MSTR-Pelvis_Parent`, `MSTR-Chest_Parent` | weight shift, breathing, anticipation dip; the feet stay planted by IK |

Rain faces −Y and is 1.65 m tall. Her arms rest in a T-pose; `pose()` brings them down with IK.

## Safety and licence
- Always open downloaded `.blend` files with `--disable-autoexec`, because they can contain Python. Rain's embedded
  `rain_shading.py` only switches on EEVEE ray tracing for eye refraction (`scene_lib.studio(engine="BLENDER_EEVEE")`
  does the same). All 771 of Rain's drivers are simple expressions, so the rig works fully without running any script.
- **Rain © Blender Studio, CC-BY 4.0** (studio.blender.org/characters/rain/v4). Any video you publish with her must
  credit it, e.g. "Rain character rig by Blender Studio, CC-BY 4.0". The rig is not committed here; `get_rain.sh` and the
  `.bat` download it.
