# 3D animation experiments

A separate project from the Ricks-style video kit: its character and style rules don't apply here.

| Folder | Route | Best for | Verdict (Dec 2026) |
|---|---|---|---|
| `blender/` | Blender 5.3 plus a **ready-made pro rig** (Blender Studio's Rain), every pose keyed from Python | Pixar-style characters with faces, expressions and acting | **The route for a Pixar look.** Skin, eyes, hair and facial controls come from the rig; our code does the acting, camera and lighting. |
| `forma/` | Forma + BoneDry + Jolteon (tiny Rust tools, no Blender or GPU) | toy, robot or blob characters made from code | Works, including bendy skinned characters via per-frame baking, but no faces, no skin glow, and characters are built from primitives. |

Each folder's README covers setup, how it works and what was learned.
