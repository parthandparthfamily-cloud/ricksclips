"""Rain buys a lottery ticket: a ~15 s Pixar-style short, keyed entirely from Python.

blender -b --disable-autoexec rain.blend --python lotto.py -- <outdir> stills <WxH> <spp> <f1,f2,...>
blender -b --disable-autoexec rain.blend --python lotto.py -- <outdir> anim   <WxH> <spp> <a-b>
blender -b --disable-autoexec rain.blend --python lotto.py -- <outdir> save   (writes lotto_scene.blend to open in Blender)

Beats: walks in -> spots the jackpot -> coin from pocket -> into the slot -> presses the button ->
ticket prints -> grabs it, looks, hugs it and makes a wish -> happy hop, ticket held high.
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scene_lib as L, pose_lib as P, lotto_set as S
from mathutils import Vector, Matrix, Quaternion

args = sys.argv[sys.argv.index("--") + 1:]
OUT, MODE = args[0], (args[1] if len(args) > 1 else "stills")
W, H = map(int, (args[2] if len(args) > 2 else "640x360").split("x"))
SPP = int(args[3]) if len(args) > 3 else 16
os.makedirs(OUT, exist_ok=True)

sc = bpy.context.scene
rig = bpy.data.objects["RIG-rain"]
sc.render.engine = "CYCLES"
sc.cycles.device = "GPU" if L.enable_gpu() else "CPU"
sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.use_adaptive_sampling = SPP, True, True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.view_settings.view_transform, sc.view_settings.look = "AgX", "AgX - Medium High Contrast"
sc.render.fps = 24
SET = S.build()

# ------------------------------------------------------------------ rest measurements
props = rig.pose.bones["Properties_IKFK"]
props["ik_fingers_right"] = 0.0
props["ik_fingers_left"] = 0.0
rig.pose.bones["Properties_Face"]["eye_target_parents"] = 0   # eye target in world (root) space, not riding the pelvis yaw
P.reset(rig)
wp = lambda n: (rig.matrix_world @ rig.pose.bones[n].matrix).translation.copy()
SIDES = (".L", ".R")
SH = {s: wp("FK-Upperarm" + s) for s in SIDES}
HAND0 = {s: wp("IK-Hand_Parent" + s) for s in SIDES}
FOOT0 = {s: wp("MSTR-Foot_Parent" + s) for s in SIDES}
POLE0 = {s: wp("IK-Pole-Forearm" + s) for s in SIDES}
EYES0 = wp("TGT-Eyes")
HEAD0 = wp("FK-Head")
ARM = {s: (HAND0[s] - SH[s]).length for s in SIDES}
FINGERS = [f"FK-{f}{i}{s}" for f in ("Index", "Middle", "Ring", "Pinky") for i in (1, 2, 3) for s in SIDES]
HAIR = ["FK-Hair_Ponytail2", "FK-Hair_Ponytail3", "FK-Hair_Ponytail4"]
CTRL = (["MSTR-Pelvis_Parent", "MSTR-Chest_Parent", "FK-Neck", "FK-Head", "TGT-Eyes", "MSTR-Jaw"]
        + HAIR + [f"{n}{s}" for n in ("IK-Hand_Parent", "IK-Pole-Forearm", "MSTR-Foot_Parent", "ACT-Lips_Corner",
                               "MSTR-Eyebrow", "ACT-Eyelid_Upper") for s in SIDES] + FINGERS)
Z, X, Y = Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0))


def Rz(deg):
    return Matrix.Rotation(math.radians(deg), 3, "Z")


def arm_down(s, fwd=0.0):
    side = 1 if s == ".L" else -1
    return SH[s] + Vector((0.07 * side, -0.02 - fwd, -(ARM[s] - 0.03)))


DOWN_ROT = {".L": [(Y, 82)], ".R": [(Y, -82)]}
UP_PALM_FWD = {".R": [(Y, 90), (Z, 90)], ".L": [(Y, -90), (Z, -90)]}      # fingers up, palm forward
UP_PALM_IN = {".R": [(Y, 90), (Z, -90)], ".L": [(Y, -90), (Z, 90)]}      # fingers up, palm toward her
FWD_PALM_DOWN = {".R": [(Z, 90)], ".L": [(Z, -90)]}                       # fingers forward, palm down


def pose(pos=(0, 0), yaw=0.0, feet=None, bob=0.0, sway=0.0, hip_yaw=0.0, lean=0.0, breathe=0.0, twist=0.0,
         hands=None, grip=None, poles=None, head_turn=0.0, head_tilt=0.0, nod=0.0, look=None,
         smile=0.0, brows=0.0, jaw=0.0, blink=0.0):
    """Absolute pose. Rest space = Rain at the origin facing -Y; (pos, yaw) places her in the world.
    hands[s] = (rest-space wrist target, [(rest axis, deg), ...]) or (world target, rots, 'world')."""
    P.reset(rig, CTRL)
    R = Rz(yaw)
    base = Vector((pos[0], pos[1], 0))
    cw = lambda v: base + R @ Vector(v)
    ca = lambda a: R @ Vector(a)
    # body
    P.rotate(rig, "MSTR-Pelvis_Parent", Z, yaw, pivot=(0, 0, 0))
    P.rotate(rig, "MSTR-Pelvis_Parent", Z, hip_yaw)
    P.move(rig, "MSTR-Pelvis_Parent", base + ca((sway, 0, bob)))
    P.rotate(rig, "MSTR-Chest_Parent", ca(X), lean - 2.0 * breathe)
    P.rotate(rig, "MSTR-Chest_Parent", Z, twist)
    # feet: planted where told, else standing at pos
    for s in SIDES:
        tgt, fyaw, pitch = (feet or {}).get(s, (cw(FOOT0[s]), yaw, 0.0))
        P.rotate(rig, "MSTR-Foot_Parent" + s, Z, fyaw)
        if pitch:
            P.rotate(rig, "MSTR-Foot_Parent" + s, ca(X), pitch)
        P.move(rig, "MSTR-Foot_Parent" + s, Vector(tgt) - FOOT0[s])
    # arms
    for s in SIDES:
        h = (hands or {}).get(s)
        if h is None:
            h = (arm_down(s), DOWN_ROT[s])
        tgt = Vector(h[0]) if len(h) > 2 else cw(h[0])
        for ax, deg in h[1]:
            P.rotate(rig, "IK-Hand_Parent" + s, ax, deg)
        P.rotate(rig, "IK-Hand_Parent" + s, Z, yaw)
        P.move(rig, "IK-Hand_Parent" + s, tgt - HAND0[s])
        P.move(rig, "IK-Pole-Forearm" + s, cw((poles or {}).get(s, POLE0[s])) - POLE0[s])
        for f in ("Index", "Middle", "Ring", "Pinky"):
            g = (grip or {}).get(s, 0.15)
            for i, a in zip((1, 2, 3), (45, 65, 45)):
                P.local_rot(rig, f"FK-{f}{i}{s}", 0, a * g)
    # head + face
    P.rotate(rig, "FK-Neck", Z, head_turn * 0.35)
    P.rotate(rig, "FK-Head", Z, head_turn * 0.65)
    P.rotate(rig, "FK-Head", ca(Y), head_tilt)
    P.rotate(rig, "FK-Head", ca(X), nod)
    head = wp("FK-Head")
    tgt = Vector(look) if look is not None else head + R @ Rz(head_turn) @ Vector((0, -0.9, 0.0))
    P.move(rig, "TGT-Eyes", tgt - EYES0)
    P.rotate(rig, "MSTR-Jaw", ca(X), 12 * jaw)
    for s in SIDES:
        P.move(rig, "ACT-Lips_Corner" + s, (0, 0, 0.014 * smile))
        P.move(rig, "MSTR-Eyebrow" + s, (0, 0, 0.011 * brows))
        P.local_rot(rig, "ACT-Eyelid_Upper" + s, 0, 62 * blink if blink >= 0 else 30 * blink)
    # ponytail: the rig rests it sticking straight back; let it hang, and swing a little against the body motion
    lift = -bob * 160 + lean * 0.6            # hop up -> hair dips; leaning forward -> hair lifts
    swing = -sway * 350 - hip_yaw * 0.8 - head_turn * 0.25
    for name, droop, k in zip(HAIR, (-52, -16, -10), (1.0, 0.6, 0.4)):
        P.local_rot(rig, name, 0, droop + lift * k)
        P.local_rot(rig, name, 2, swing * k)


# ------------------------------------------------------------------ walk planner
START, STOP, YAW = Vector((-3.4, 0.35, 0)), S.W((-0.47, 0, 0)), 90.0   # walk along +X, stop in front of the kiosk
KYAW, TYAW = 60.0, 10.0      # facing the angled kiosk; turned toward the street after grabbing the ticket


def walk(f0, A, B, yaw, steps=7, ts=11, first=".R"):
    """Per-frame keys for a straight walk A->B ending feet together. Returns {frame: kwargs}, end frame."""
    D = (B - A).length
    d = (B - A).normalized()
    Lst = D / steps
    targets, s_ = [], 0.0
    while True:
        s_ += Lst
        if s_ >= D - 1e-6:
            targets += [D, D]
            break
        targets.append(s_)
    R = Rz(yaw)
    pos_s = {".L": 0.0, ".R": 0.0}
    order = [first if i % 2 == 0 else (".L" if first == ".R" else ".R") for i in range(len(targets))]
    out = {}
    nframes = len(targets) * ts
    for fr in range(0, nframes + 1):
        k = min(fr // ts, len(targets) - 1)
        u = (fr - k * ts) / ts if fr < nframes else 1.0
        cur = dict(pos_s)
        for j in range(k):           # completed steps
            cur[order[j]] = targets[j]
        mover, src = order[k], (targets[k - 2] if k >= 2 else 0.0)
        src = cur[mover]
        sm = u * u * (3 - 2 * u)
        cur[mover] = src + (targets[k] - src) * sm
        lift = 0.075 * math.sin(math.pi * u) * (1 if targets[k] != src else 0)
        pitch = 16 * math.sin(2 * math.pi * u) * (1 if targets[k] != src else 0)
        feet = {}
        for s in SIDES:
            p = A + d * cur[s] + R @ Vector((FOOT0[s].x, FOOT0[s].y, 0)) + Vector((0, 0, FOOT0[s].z))
            if s == mover:
                p = p + Vector((0, 0, lift))
            feet[s] = (p, yaw, pitch if s == mover else 0.0)
        mid = (cur[".L"] + cur[".R"]) / 2
        diff = (cur[".L"] - cur[".R"]) / Lst                # + when left foot leads
        moving = 0 < fr < nframes
        ease = min(1.0, fr / ts, (nframes - fr) / ts) if moving else 0.0
        stance = ".R" if mover == ".L" else ".L"
        swing = max(-1, min(1, diff)) * ease
        out[f0 + fr] = dict(
            pos=tuple(A + d * mid), yaw=yaw, feet=feet,
            bob=-0.02 * (0.5 + 0.5 * math.cos(2 * math.pi * u)) * ease,
            sway=0.012 * (1 if stance == ".L" else -1) * math.sin(math.pi * u) * ease,
            hip_yaw=-6 * swing, twist=5 * swing, lean=3 * ease,
            hands={".R": (arm_down(".R", fwd=0.11 * swing), DOWN_ROT[".R"]),
                   ".L": (arm_down(".L", fwd=-0.11 * swing), DOWN_ROT[".L"])})
    return out, f0 + nframes


KEYS, WALK_END = walk(6, START, STOP, YAW)
for f in range(1, 6):
    KEYS[f] = KEYS[6]
# thin the walk to every 2nd frame (+ the last) to keep keying fast; Bezier fills in
KEYS = {f: kw for f, kw in KEYS.items() if f % 2 == 0 or f in (1, WALK_END)}
# glance up at the sign while walking
for f, kw in KEYS.items():
    if f >= 70:
        kw.update(look=S.SCREEN + Vector((0, 0, 0.35)), brows=0.5 * min(1, (f - 70) / 10), head_turn=0)

# ------------------------------------------------------------------ acting after the walk
STAND = dict(pos=(STOP.x, STOP.y), yaw=KYAW)
SCREEN_LOOK = S.SCREEN
RK, RT = Rz(KYAW), Rz(TYAW)
to_rest = lambda world: RK.inverted() @ (Vector(world) - Vector((STOP.x, STOP.y, 0)))   # world -> rest space
pocket = {".R": Vector((-0.13, -0.05, 0.86))}
coin_hand = to_rest(S.COIN_SLOT + S.OUT_DIR * 0.085 + Vector((0, 0, 0.01)))
press_hand = to_rest(S.BUTTON + S.OUT_DIR * 0.10 + Vector((0, 0, -0.03)))
ticket_exit = S.TICKET_SLOT + S.OUT_DIR * 0.05                  # where the printed ticket ends up
grab_hand = to_rest(ticket_exit + S.OUT_DIR * 0.085 + Vector((0, 0, 0.025)))
face_hold = Vector((0.03, -0.37, 1.19))                             # rest space, in front of her face
chest = Vector((-0.02, -0.16, 1.14))
up_high = SH[".R"] + Vector((-0.13, -0.12, 0.45))
TICKET_LOOK = None  # filled per key from the hand position at bake time (approximate: face_hold)
face_hold_world = Vector((STOP.x, STOP.y, 0)) + RT @ face_hold
A = lambda **kw: {**STAND, **kw}
T = lambda **kw: {**STAND, "yaw": TYAW, **kw}           # after turning to the street
ACT = {
    WALK_END + 6: A(look=SCREEN_LOOK, brows=0.6, breathe=0.3),
    106: A(look=SCREEN_LOOK, brows=1.2, blink=-1.0, jaw=0.5, lean=-3, breathe=0.6),          # whoa
    112: A(look=SCREEN_LOOK, brows=1.3, blink=-1.0, jaw=0.6, lean=-4, breathe=0.8, head_tilt=3),
    124: A(look=SCREEN_LOOK, brows=1.0, blink=-0.6, jaw=0.2, smile=0.8, lean=2, nod=-4),
    136: A(look=SCREEN_LOOK, brows=0.9, smile=1.1, lean=5, nod=-6, head_tilt=-4),             # leans in, smiling
    144: A(look=SCREEN_LOOK, brows=0.9, smile=1.1, lean=5, nod=-6, head_tilt=-4, blink=1.0),
    148: A(look=SCREEN_LOOK, brows=0.9, smile=1.1, lean=5, nod=-6, head_tilt=-4),
    # coin from the pocket
    156: A(look=SCREEN_LOOK + Vector((0, 0, -0.5)), brows=0.6, smile=0.8, twist=-6,
           hands={".R": (pocket[".R"], DOWN_ROT[".R"])}, grip={".R": 0.3}),
    166: A(look=S.COIN_SLOT, brows=0.6, smile=0.9, twist=-8, lean=2,
           hands={".R": (pocket[".R"] + Vector((0, 0, -0.03)), DOWN_ROT[".R"])}, grip={".R": 0.75}),
    178: A(look=S.COIN_SLOT, brows=0.8, smile=1.0, lean=4,
           hands={".R": (coin_hand + Vector((0.0, 0.05, -0.02)), FWD_PALM_DOWN[".R"])}, grip={".R": 0.75}),
    186: A(look=S.COIN_SLOT, brows=0.8, smile=1.0, lean=5,
           hands={".R": (coin_hand, FWD_PALM_DOWN[".R"])}, grip={".R": 0.6}),
    # the big button
    194: A(look=S.BUTTON, brows=1.0, smile=1.0, lean=5,
           hands={".R": (press_hand + Vector((0, 0.06, 0.0)), UP_PALM_FWD[".R"])}, grip={".R": 0.2}),
    198: A(look=S.BUTTON, brows=1.1, smile=1.1, lean=7, blink=0.4,
           hands={".R": (press_hand, UP_PALM_FWD[".R"])}, grip={".R": 0.2}),
    204: A(look=S.SCREEN, brows=1.2, smile=1.2, lean=2, jaw=0.3,
           hands={".R": (press_hand + Vector((0, 0.08, -0.02)), UP_PALM_FWD[".R"])}, grip={".R": 0.3}),
    # excited little bounce, hands together at the chest, waiting
    212: A(look=S.TICKET_SLOT, brows=1.2, smile=1.2, bob=-0.02, jaw=0.2,
           hands={s: (chest + Vector((0.035 if s == ".L" else -0.035, 0, 0)), UP_PALM_IN[s]) for s in SIDES},
           grip={".R": 0.5, ".L": 0.5}),
    218: A(look=S.TICKET_SLOT, brows=1.2, smile=1.2, bob=0.0,
           hands={s: (chest + Vector((0.035 if s == ".L" else -0.035, 0, 0.02)), UP_PALM_IN[s]) for s in SIDES},
           grip={".R": 0.5, ".L": 0.5}),
    224: A(look=S.TICKET_SLOT, brows=1.2, smile=1.2, bob=-0.02,
           hands={s: (chest + Vector((0.035 if s == ".L" else -0.035, 0, 0)), UP_PALM_IN[s]) for s in SIDES},
           grip={".R": 0.5, ".L": 0.5}),
    232: A(look=ticket_exit, brows=1.3, smile=1.0, jaw=0.4, lean=6, blink=-0.5,
           hands={".R": (grab_hand + Vector((0, 0.07, 0.02)), FWD_PALM_DOWN[".R"])}, grip={".R": 0.1}),
    # grab
    240: A(look=ticket_exit, brows=1.0, smile=1.0, lean=7,
           hands={".R": (grab_hand, FWD_PALM_DOWN[".R"])}, grip={".R": 0.1}),
    243: A(look=ticket_exit, brows=1.0, smile=1.0, lean=7,
           hands={".R": (grab_hand, FWD_PALM_DOWN[".R"])}, grip={".R": 0.55}),
    # turn toward the street: a small step with the right foot
    248: {**STAND, "yaw": 35.0, "look": face_hold_world, "brows": 1.0, "smile": 1.0, "nod": 4,
          "feet": {".R": (Vector((STOP.x, STOP.y, 0)) + Rz(35) @ Vector((FOOT0[".R"].x, FOOT0[".R"].y, 0)) + Vector((0, 0, FOOT0[".R"].z + 0.05)), 35.0, 0.0)},
          "hands": {".R": (Vector((-0.08, -0.3, 1.2)), UP_PALM_IN[".R"])}, "grip": {".R": 0.55}},
    # bring it to her face, read it
    254: T(look=face_hold_world, brows=1.1, smile=0.9, nod=6,
           hands={".R": (face_hold, UP_PALM_IN[".R"])}, grip={".R": 0.55}),
    264: T(look=face_hold_world, brows=1.2, smile=1.0, nod=7, head_tilt=4,
           hands={".R": (face_hold + Vector((0, 0.01, 0.01)), UP_PALM_IN[".R"])}, grip={".R": 0.55}),
    # hug it, eyes closed, make a wish
    276: T(brows=1.0, smile=1.1, nod=-8, head_tilt=-6, blink=1.0, breathe=1.0,
           hands={".R": (chest, UP_PALM_IN[".R"]), ".L": (chest + Vector((0.03, -0.03, 0.0)), UP_PALM_IN[".L"])},
           grip={".R": 0.55, ".L": 0.3}),
    296: T(brows=1.2, smile=1.2, nod=-12, head_tilt=-8, blink=1.0, breathe=1.4,
           hands={".R": (chest, UP_PALM_IN[".R"]), ".L": (chest + Vector((0.03, -0.03, 0.0)), UP_PALM_IN[".L"])},
           grip={".R": 0.55, ".L": 0.3}),
    # eyes open, big grin, anticipation squash
    304: T(brows=1.3, smile=1.4, jaw=0.5, blink=-0.6, bob=-0.05, lean=6,
           hands={".R": (chest, UP_PALM_IN[".R"]), ".L": (chest + Vector((0.03, -0.03, 0.0)), UP_PALM_IN[".L"])},
           grip={".R": 0.55, ".L": 0.3}),
    # hop! ticket up high
    312: T(brows=1.4, smile=1.5, jaw=0.7, blink=-0.6, bob=0.09, lean=-4, nod=-10,
           feet={s: (Vector((STOP.x, STOP.y, 0)) + RT @ Vector((FOOT0[s].x, FOOT0[s].y, 0)) + Vector((0, 0, FOOT0[s].z + 0.06)), TYAW, -8) for s in SIDES},
           hands={".R": (up_high, UP_PALM_FWD[".R"]), ".L": (arm_down(".L") + Vector((0.08, 0, 0.12)), DOWN_ROT[".L"])},
           grip={".R": 0.55, ".L": 0.4}),
    318: T(brows=1.3, smile=1.5, jaw=0.6, bob=-0.04, lean=3, nod=-8,
           hands={".R": (up_high + Vector((0, 0, 0.02)), UP_PALM_FWD[".R"]), ".L": (arm_down(".L") + Vector((0.06, 0, 0.08)), DOWN_ROT[".L"])},
           grip={".R": 0.55, ".L": 0.4}),
    326: T(brows=1.1, smile=1.4, jaw=0.3, bob=0.0, nod=-8, head_tilt=5,
           hands={".R": (up_high, UP_PALM_FWD[".R"]), ".L": (arm_down(".L"), DOWN_ROT[".L"])}, grip={".R": 0.55}),
    344: T(brows=1.0, smile=1.3, jaw=0.15, nod=-6, head_tilt=7, breathe=0.6, look=Vector((STOP.x, STOP.y, 0)) + RT @ Vector((0, -2.2, 0)) + Vector((0, 0, 1.5)),
           hands={".R": (up_high + Vector((0, 0, -0.03)), UP_PALM_FWD[".R"]), ".L": (arm_down(".L"), DOWN_ROT[".L"])}, grip={".R": 0.55}),
    352: T(brows=1.0, smile=1.3, jaw=0.15, nod=-6, head_tilt=7, breathe=0.6, blink=1.0, look=Vector((STOP.x, STOP.y, 0)) + RT @ Vector((0, -2.2, 0)) + Vector((0, 0, 1.5)),
           hands={".R": (up_high + Vector((0, 0, -0.03)), UP_PALM_FWD[".R"]), ".L": (arm_down(".L"), DOWN_ROT[".L"])}, grip={".R": 0.55}),
    360: T(brows=1.0, smile=1.3, jaw=0.1, nod=-6, head_tilt=7, breathe=0.3, look=Vector((STOP.x, STOP.y, 0)) + RT @ Vector((0, -2.2, 0)) + Vector((0, 0, 1.5)),
           hands={".R": (up_high + Vector((0, 0, -0.04)), UP_PALM_FWD[".R"]), ".L": (arm_down(".L"), DOWN_ROT[".L"])}, grip={".R": 0.55}),
}
KEYS.update(ACT)
END = max(KEYS)
sc.frame_start, sc.frame_end = 1, END
print(f"keying {len(KEYS)} poses, end frame {END}")
for f in sorted(KEYS):
    pose(**KEYS[f])
    P.key(rig, CTRL, f)

# ------------------------------------------------------------------ props: coin, button, screen, ticket
def hand_world(f):
    sc.frame_set(f)
    return rig.matrix_world @ rig.pose.bones["DEF-Hand.R"].matrix


def key_obj(ob, f, M=None, hide=None):
    if M is not None:
        ob.matrix_world = M
    if hide is not None:
        ob.scale = (0.0001,) * 3 if hide else (1, 1, 1)
    ob.keyframe_insert("location", frame=f)
    ob.keyframe_insert("rotation_quaternion", frame=f)
    ob.keyframe_insert("scale", frame=f)


coin, ticket = SET["coin"], SET["ticket"]
COIN_ON, COIN_IN = 164, 186
coin_off = Matrix.Translation((0.0, 0.075, -0.018)) @ Matrix.Rotation(math.radians(90), 4, "X")
key_obj(coin, 1, hide=True)
key_obj(coin, COIN_ON - 1, hide=True)
for f in range(COIN_ON, COIN_IN):
    key_obj(coin, f, hand_world(f) @ coin_off, hide=False)
key_obj(coin, COIN_IN, hide=True)
for fc in coin.animation_data.action.fcurves if coin.animation_data.action and hasattr(coin.animation_data.action, "fcurves") else []:
    for kp in fc.keyframe_points:
        kp.interpolation = "CONSTANT"

btn = SET["kiosk"]["button"]
b0 = btn.location.copy()
for f, dx, e in ((1, 0, 0.4), (196, 0, 0.4), (198, 0.012, 7.0), (202, 0.0, 5.0), (214, 0, 0.8)):
    btn.location = b0 + Vector((dx, 0, 0)); btn.keyframe_insert("location", frame=f)
    node = SET["button_mat"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    node.default_value = e; node.keyframe_insert("default_value", frame=f)
scr = SET["screen_mat"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
jp = SET["jackpot_mat"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for f, a, b in ((1, 1.5, 5), (199, 1.5, 5), (201, 6, 14), (204, 1.5, 5), (207, 6, 14), (210, 1.5, 5), (213, 6, 14), (218, 1.5, 5)):
    scr.default_value = a; scr.keyframe_insert("default_value", frame=f)
    jp.default_value = b; jp.keyframe_insert("default_value", frame=f)

T_OUT, GRAB = 214, 243
flat = Matrix.Rotation(math.radians(90), 4, "Y")          # ticket lies flat, long side along +X (out of the slot)
inside = Matrix.Translation(S.TICKET_SLOT + Vector((0.06, 0, 0))) @ flat
exit_m = Matrix.Translation(ticket_exit) @ flat
key_obj(ticket, 1, inside, hide=True)
key_obj(ticket, T_OUT - 1, inside, hide=True)
key_obj(ticket, T_OUT, inside, hide=False)
key_obj(ticket, T_OUT + 16, exit_m, hide=False)
key_obj(ticket, GRAB - 1, exit_m, hide=False)
off = hand_world(GRAB).inverted() @ exit_m                  # attach exactly where it is: no pop
for f in range(GRAB, END + 1):
    key_obj(ticket, f, hand_world(f) @ off, hide=False)

# ------------------------------------------------------------------ cameras & cuts
def shot(name, f0, f1, p0, t0, p1, t1, lens=40, fstop=None):
    cam = L.camera(p0, t0, lens=lens)
    cam.name = cam.data.name = name
    for f, p, t in ((f0, p0, t0), (f1, p1, t1)):
        cam.location = p
        L.look_at(cam, t)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
    if fstop:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.focus_distance = (Vector(p0) - Vector(t0)).length
    m = sc.timeline_markers.new(name, frame=f0)
    m.camera = cam
    return cam


V = Vector
B0 = Vector((STOP.x, STOP.y, 0))
fK, rK = RK @ Vector((0, -1, 0)), RK @ Vector((-1, 0, 0))          # her forward / right at the kiosk
fT, rT = RT @ Vector((0, -1, 0)), RT @ Vector((-1, 0, 0))          # ... after turning to the street
up = lambda z: Vector((0, 0, z))
shot("S1_wide", 1, WALK_END, V((-2.6, -4.6, 1.25)), V((-2.9, 0.4, 0.95)), V((-0.9, -4.0, 1.35)), V((-0.6, 0.3, 1.05)), lens=32)
# over her shoulder: the jackpot screen
shot("S2a_ots", WALK_END + 1, 118, B0 - fK * 0.70 + rK * 0.45 + up(1.95), S.SCREEN + up(-0.06), B0 - fK * 0.58 + rK * 0.42 + up(1.92), S.SCREEN + up(-0.06), lens=40, fstop=4)
# the machine's point of view: camera inside the kiosk head, near clip cuts through the screen
pov = shot("S2b_pov", 119, 150, S.W((0.14, 0.0, 1.48)), B0 + up(1.46), S.W((0.14, 0.0, 1.47)), B0 + up(1.45), lens=32, fstop=4)
pov.data.clip_start = 0.32
shot("S3_coin", 151, 230, S.W((-1.15, -1.40, 1.62)), S.W((-0.40, 0.0, 1.28)), S.W((-1.08, -1.32, 1.60)), S.W((-0.40, 0.0, 1.26)), lens=30, fstop=5.6)
shot("S4_ticket", 231, 300, B0 + fT * 1.2 + rT * 0.4 + up(1.42), B0 + fT * 0.1 + up(1.30), B0 + fT * 1.05 + rT * 0.38 + up(1.42), B0 + fT * 0.1 + up(1.33), lens=42, fstop=2.8)
shot("S5_hop", 301, END, B0 + fT * 2.0 + rT * 0.6 + up(1.35), B0 + up(1.25), B0 + fT * 2.9 + rT * 0.85 + up(1.45), B0 + up(1.2), lens=32)
sc.camera = bpy.data.objects["S1_wide"]

# ------------------------------------------------------------------ output
if MODE == "save":
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "lotto_scene.blend"))
elif MODE == "stills":
    frames = [int(x) for x in args[4].split(",")]
    for f in frames:
        sc.frame_set(f)
        sc.render.filepath = os.path.join(OUT, f"s_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("still", f)
else:
    a, b = map(int, args[4].split("-"))
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(OUT, "f")
    sc.render.use_overwrite = False
    bpy.ops.render.render(animation=True)
