"""Rain: 'notices you and waves' — a ~5 s acting test keyed entirely from Python.

blender -b --disable-autoexec rain.blend --python anim_wave.py -- <outdir> [stills|anim] [WxH] [samples] [frames a-b]
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(__file__))
import scene_lib as L, pose_lib as P
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
out = args[0]
mode = args[1] if len(args) > 1 else "stills"
W, H = map(int, (args[2] if len(args) > 2 else "960x540").split("x"))
spp = int(args[3]) if len(args) > 3 else 32
os.makedirs(out, exist_ok=True)

rig = bpy.data.objects["RIG-rain"]
sc = L.studio(res=(W, H), samples=spp)
sc.render.fps = 24
sc.frame_start, sc.frame_end = 1, 120
L.three_point(Vector((0, -0.05, 1.0)), 1.65)

wp = lambda n: rig.matrix_world @ rig.pose.bones[n].head
P.reset(rig)
sh = {s: wp("FK-Upperarm" + s) for s in (".L", ".R")}
hand = {s: wp("IK-Hand_Parent" + s) for s in (".L", ".R")}
arm_len = {s: (hand[s] - sh[s]).length for s in sh}

CTRL = ["IK-Hand_Parent.L", "IK-Hand_Parent.R", "IK-Pole-Forearm.L", "IK-Pole-Forearm.R",
        "MSTR-Pelvis_Parent", "MSTR-Chest_Parent", "FK-Neck", "FK-Head", "TGT-Eyes", "MSTR-Jaw",
        "ACT-Lips_Corner.L", "ACT-Lips_Corner.R", "MSTR-Eyebrow.L", "MSTR-Eyebrow.R",
        "ACT-Eyelid_Upper.L", "ACT-Eyelid_Upper.R"]


def pose(look=0.0, head_turn=0.0, head_tilt=0.0, smile=0.0, brows=0.0, jaw=0.0, blink=0.0,
         wave=None, sway=0.0, breathe=0.0, dip=0.0):
    """Absolute pose from rest. wave: None (arm down) or (raise 0..1, swing -1..1)."""
    P.reset(rig, CTRL)
    # body: weight shift + breathing + anticipation dip
    P.move(rig, "MSTR-Pelvis_Parent", (sway * 0.02, 0, -0.012 * dip))
    P.rotate(rig, "MSTR-Chest_Parent", (1, 0, 0), -2.0 * breathe)
    P.rotate(rig, "MSTR-Chest_Parent", (0, 1, 0), -3.0 * sway + 4.0 * dip)
    # left arm relaxed at the side, palm toward thigh
    s = ".L"
    P.move(rig, "IK-Hand_Parent" + s, (sh[s] + Vector((0.07, -0.02, -(arm_len[s] - 0.03)))) - hand[s])
    P.rotate(rig, "IK-Hand_Parent" + s, (0, 1, 0), 82)
    # right arm: down, or raised waving
    s = ".R"
    if wave is None:
        P.move(rig, "IK-Hand_Parent" + s, (sh[s] + Vector((-0.07, -0.02, -(arm_len[s] - 0.03)))) - hand[s])
        P.rotate(rig, "IK-Hand_Parent" + s, (0, 1, 0), -82)
    else:
        raise_, swing = wave
        down = sh[s] + Vector((-0.07, -0.02, -(arm_len[s] - 0.03)))
        up = sh[s] + Vector((-0.17 - 0.035 * swing, -0.10, 0.16))
        # arc the hand up in front of the body (elbow bends first) instead of swinging the straight arm sideways
        tgt = down.lerp(up, raise_) + Vector((0.10, -0.16, 0.04)) * (4 * raise_ * (1 - raise_))
        P.move(rig, "IK-Hand_Parent" + s, tgt - hand[s])
        P.rotate(rig, "IK-Hand_Parent" + s, (0, 1, 0), -82 + 172 * raise_)   # fingers from down to up
        P.rotate(rig, "IK-Hand_Parent" + s, (0, 0, 1), 90 * raise_)          # palm to camera
        P.rotate(rig, "IK-Hand_Parent" + s, (0, 1, 0), 18 * swing * raise_)  # the wave itself
        P.move(rig, "IK-Pole-Forearm" + s, Vector((-0.25, -0.35, -0.55)) * raise_)  # elbow out/down
    # head + face
    P.rotate(rig, "FK-Neck", (0, 0, 1), head_turn * 0.35)
    P.rotate(rig, "FK-Head", (0, 0, 1), head_turn * 0.65)
    P.rotate(rig, "FK-Head", (0, 1, 0), head_tilt)
    P.move(rig, "TGT-Eyes", (look * 0.45, 0, 0.0))
    P.rotate(rig, "MSTR-Jaw", (1, 0, 0), 12 * jaw)
    for sd in (".L", ".R"):
        P.move(rig, "ACT-Lips_Corner" + sd, (0, 0, 0.014 * smile))
        P.move(rig, "MSTR-Eyebrow" + sd, (0, 0, 0.011 * brows))
        P.local_rot(rig, "ACT-Eyelid_Upper" + sd, 0, 62 * blink)


KEYS = {  # frame: pose kwargs (Bezier interpolation between keys gives the easing)
    1:   dict(breathe=0.0),
    10:  dict(breathe=0.6, sway=0.3),
    13:  dict(breathe=0.7, sway=0.35, blink=1.0),
    16:  dict(breathe=0.7, sway=0.4),
    24:  dict(breathe=0.3, sway=0.5),
    28:  dict(breathe=0.2, sway=0.5, look=0.9, brows=0.4),             # eyes dart first
    38:  dict(breathe=0.4, sway=0.4, look=0.5, head_turn=22, brows=1.0, head_tilt=-3),  # head follows
    44:  dict(breathe=0.5, sway=0.3, look=0.5, head_turn=24, brows=0.9, smile=0.7, head_tilt=-5),
    50:  dict(breathe=0.4, sway=0.2, look=0.5, head_turn=24, brows=0.8, smile=1.0, head_tilt=-6, dip=1.0,
              wave=(0.15, 0)),                                              # anticipation
    54:  dict(breathe=0.5, sway=0.15, look=0.5, head_turn=23, brows=0.9, smile=1.05, head_tilt=-5, dip=0.4,
              wave=(0.55, 0)),                                              # hand comes up in front
    58:  dict(breathe=0.6, sway=0.1, look=0.5, head_turn=22, brows=1.0, smile=1.1, head_tilt=-4,
              wave=(1.0, -0.6), jaw=0.6),                                   # "hi!"
    64:  dict(breathe=0.6, look=0.5, head_turn=21, brows=1.0, smile=1.1, head_tilt=-6, wave=(1.0, 1.0), jaw=0.3),
    70:  dict(breathe=0.6, look=0.5, head_turn=21, brows=0.9, smile=1.1, head_tilt=-4, wave=(1.0, -1.0), jaw=0.1),
    76:  dict(breathe=0.5, look=0.5, head_turn=21, brows=0.9, smile=1.1, head_tilt=-6, wave=(1.0, 1.0)),
    82:  dict(breathe=0.5, look=0.5, head_turn=21, brows=0.8, smile=1.1, head_tilt=-4, wave=(1.0, -1.0)),
    88:  dict(breathe=0.4, look=0.5, head_turn=21, brows=0.8, smile=1.1, head_tilt=-6, wave=(1.0, 0.6)),
    94:  dict(breathe=0.4, sway=-0.1, look=0.45, head_turn=20, brows=0.6, smile=1.05, head_tilt=-5,
              wave=(0.45, 0)),                                              # arm comes back down in front
    100: dict(breathe=0.3, sway=-0.2, look=0.4, head_turn=18, brows=0.5, smile=1.0, head_tilt=-5),
    106: dict(breathe=0.4, sway=-0.25, look=0.4, head_turn=18, brows=0.5, smile=1.0, head_tilt=-5, blink=1.0),
    110: dict(breathe=0.5, sway=-0.3, look=0.4, head_turn=18, brows=0.5, smile=1.0, head_tilt=-5),
    120: dict(breathe=0.3, sway=-0.3, look=0.4, head_turn=17, brows=0.4, smile=0.95, head_tilt=-5),
}
for f, kw in KEYS.items():
    pose(**kw)
    P.key(rig, CTRL, f)

# camera: slow push-in with a slight arc toward her right side
cam = L.camera(Vector((0.8, -3.5, 1.2)), Vector((0, 0, 1.05)), lens=45)
for f, pos, tgt in [(1, (0.8, -3.5, 1.2), (0, 0, 1.05)), (120, (0.35, -2.6, 1.35), (0.05, 0, 1.22))]:
    cam.location = pos
    L.look_at(cam, tgt)
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)

if mode == "stills":
    frames = [int(x) for x in (args[4] if len(args) > 4 else "1,28,44,58,64,106").split(",")]
    for f in frames:
        sc.frame_set(f)
        sc.render.filepath = os.path.join(out, f"key_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("still", f)
else:
    a, b = map(int, (args[4] if len(args) > 4 else "1-120").split("-"))
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(out, "f")
    sc.render.use_overwrite = False   # resumable
    bpy.ops.render.render(animation=True)
