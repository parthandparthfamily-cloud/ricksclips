import bpy, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import scene_lib as L, pose_lib as P
from mathutils import Vector

out = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out, exist_ok=True)
rig = bpy.data.objects["RIG-rain"]
sc = L.studio(res=(360, 360), samples=16)
face = Vector((0, -0.12, 1.45))
L.three_point(face, 1.6)
L.camera(face + Vector((0.15, -1.1, 0.03)), face, lens=85)

LR = (".L", ".R")
tests = {
    "00_base": [],
    "01_corners_up": [("move", "ACT-Lips_Corner" + s, (0, 0, 0.012)) for s in LR],
    "02_corners_down": [("move", "ACT-Lips_Corner" + s, (0, 0, -0.012)) for s in LR],
    "03_jaw_+x": [("rotate", "MSTR-Jaw", (1, 0, 0), 14)],
    "04_jaw_-x": [("rotate", "MSTR-Jaw", (1, 0, 0), -14)],
    "05_brows_up": [("move", "MSTR-Eyebrow" + s, (0, 0, 0.012)) for s in LR],
    "06_brows_down": [("move", "MSTR-Eyebrow" + s, (0, 0, -0.01)) for s in LR],
    "07_lids_+": [("local", "ACT-Eyelid_Upper" + s, 0, 30) for s in LR],
    "08_lids_-": [("local", "ACT-Eyelid_Upper" + s, 0, -30) for s in LR],
    "09_eyes_left": [("move", "TGT-Eyes", (0.35, 0, 0.1))],
}
for name, ops in tests.items():
    P.reset(rig)
    for op in ops:
        if op[0] == "move": P.move(rig, op[1], op[2])
        elif op[0] == "rotate": P.rotate(rig, op[1], op[2], op[3])
        else: P.local_rot(rig, op[1], op[2], op[3])
    sc.render.filepath = os.path.join(out, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("done", name)
