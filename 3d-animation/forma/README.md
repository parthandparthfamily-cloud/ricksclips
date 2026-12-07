# 3d-animation/forma: headless 3D animation test bench

Part of `3d-animation/` (see its README). A separate experiment from the Ricks-style video kit: the rules about `characters/rick.js` and the Ricks look do
**not** apply here. It builds 3D characters, animates them and renders MP4s from the command line, with no Blender and no GPU.

| Tool | Job | Repo |
|---|---|---|
| **Forma** | modelling: primitives, booleans, bevels, materials → `.glb` | github.com/wrong-nebula/forma |
| **BoneDry** | rigging + animation: joints, skeletons, skin binding, walk/idle/etc. clips → animated `.glb` | github.com/wrong-nebula/bonedry |
| **Jolteon** | rendering: one still per call (`fast` = EEVEE-like, `pt` = path tracer) | github.com/wrong-nebula/jolteon |
| `pipeline/*.py` (ours) | glue: turns an animated clip into per-frame Jolteon renders, then stitches an MP4 with ffmpeg | — |

Jolteon has no animation playback, so this pipeline drives it frame by frame.

## Setup
Needs `git`, a Rust toolchain (`cargo`), `python3` with `numpy`, and `ffmpeg`.
```bash
./setup.sh        # clones + builds the 3 tools at the tested commits into tools/ (gitignored), ~1-2 min
./run_robot.sh    # rigid-part example  -> out/robot/robot_wave.mp4
./run_pip.sh      # skinned example     -> out/pip/pip_walk.mp4
```
Speed (4 CPU cores, `fast` engine, 720×720): about 0.15 s per frame.

## The two paths

### 1. Rigid parts (robots, toys, machines) — `pipeline/render_frames.py`
Forma builds named parts → BoneDry `rig_from_parts` + `joint(...)` + `actuate(...)` → the animated GLB holds one
world-space transform per part per frame → the script writes `part | rot(..) | move(..)` lines into each frame's Jolteon script.
Example: `examples/robot/`.

### 2. Skinned / bendy characters — `pipeline/bake_skin.py` + `pipeline/render_poses.py`
Jolteon cannot deform a skinned mesh, so `bake_skin.py` does the skinning itself (dual-quaternion by default, `--mode lbs`
for linear) and writes **one static GLB per frame**; `render_poses.py` renders those and stitches the video.
Example: `examples/pip/`, a round toy-like character with a 13-bone skeleton and a looping walk.

## Lessons learned (read before making a new character)
1. **Face the character toward +X.** Every `bone()` gets a ball joint whose swing axis is fixed to world Y, and BoneDry's
   procedural motions (`walk_cycle` etc.) assume +X is forward. If the character faces -Y, the arms flap sideways.
   Model the character facing -Y if that's easier, then add `| rot(0,0,90)` to each part, as `pip.forma` does.
2. **Don't trust BoneDry's automatic skin weights on chunky designs.** With legs tucked under a big belly, the thigh bones
   dented the belly and the eyes sank into the head. `bake_skin.py --capsules <script.bd>` replaces the weights.
   Limb bones (tags `arm_*`, `leg_*`, `foot_*`) only influence vertices within `--radius` of the bone, torso and head
   follow the central bones, and small separate pieces such as eyes are pinned rigidly to one bone.
   Compare `examples/pip/poses_auto_weights.png` with `poses_capsule_weights.png`.
3. `bind_skin(..., stiffness=0.95)` gives sharper, less smeary automatic weights than the default 0.5.
4. `bind_skin(mesh="asm")` takes the **assembly variable**, not a part name, and binds every part of it.
5. `walk_cycle` sets the clip length itself (one 0.4 s step loop for Pip). Repeat it with `render_poses.py --loops N`, which
   drops the duplicate end pose.
6. Keep the camera inside the backdrop. `studio_cyclorama` has a wall on one side only; rotate it behind the character
   (`| rot(0,0,90)` for a +X-facing character) or the grey environment shows at the edge of the frame.
7. When checking a looping clip, don't sample frames at a step equal to the loop length. A sheet made that way shows
   the same pose every time and hides problems.
8. Always pass negative CLI numbers with `=`, e.g. `--orbit=-30,18,2.9,1.1`.

## Script reference
- `render_frames.py <anim.glb> <setup.jolt> <outdir> [--frames a:b] [--video out.mp4] [--fps 24]`. Rigid clips.
  `setup.jolt` may use `{frame}` and `{t}`.
- `bake_skin.py <skinned.glb> <posedir> [--mode dqs|lbs] [--capsules script.bd] [--radius arm=0.11,leg=0.11,foot=0.12]`
- `render_poses.py <posedir> <setup.jolt> <outdir> [--loops N] [--orbit=az0,deg_per_s,radius,height] [--video out.mp4]`.
  `setup.jolt` may use `{cam}` (orbiting camera position), `{frame}` and `{t}`.

## Limits (as of Dec 2026)
- No skin glow (subsurface scattering) in Jolteon, so skin reads as painted plastic or clay.
- Faces: BoneDry's `blink_cycle` / `lip_sync` produce morph targets, and `bake_skin.py` does not apply those yet.
- Modelling is primitives and booleans only, with no sculpting, so subtle expressive faces are hard.
- Motion is procedural, with no hand-keyed acting tools; a pose-to-pose keyframing layer would have to be written.
- Only the `fast` engine has been tested on baked frames; the `pt` path tracer is untested.
