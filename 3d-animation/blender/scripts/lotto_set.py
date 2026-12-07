"""Street-corner set + LOTTO kiosk + props for the lottery short (all procedural, no external assets)."""
import bpy, math
from mathutils import Vector, Euler, Matrix

KIOSK_POS = Vector((-0.063, 0.115, 0.0))   # kiosk centre on the ground
KIOSK_YAW = -30.0                         # its front panel faces (-0.87, +0.5): Rain faces it at yaw 60
FRONT_X = -0.225                          # local x of the front panel surface


def W(v):
    """kiosk-local -> world"""
    return KIOSK_POS + Matrix.Rotation(math.radians(KIOSK_YAW), 3, "Z") @ Vector(v)


COIN_SLOT = W((FRONT_X - 0.005, -0.08, 1.19))
BUTTON = W((FRONT_X - 0.02, -0.06, 1.07))
TICKET_SLOT = W((FRONT_X - 0.005, -0.04, 0.99))
SCREEN = W((-0.145, 0.0, 1.55))
OUT_DIR = Matrix.Rotation(math.radians(KIOSK_YAW), 3, "Z") @ Vector((-1, 0, 0))   # out of the front panel


def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def brick_mat(name, c1, c2, mortar, scale, w=0.5, h=0.25, rough=0.8, bump=0.3, vertical=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (*c1, 1)
    br.inputs["Color2"].default_value = (*c2, 1)
    br.inputs["Mortar"].default_value = (*mortar, 1)
    br.inputs["Scale"].default_value = scale
    br.inputs["Brick Width"].default_value = w
    br.inputs["Row Height"].default_value = h
    br.inputs["Mortar Size"].default_value = 0.015
    if vertical:
        sep = nt.nodes.new("ShaderNodeSeparateXYZ"); com = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        nt.links.new(sep.outputs["X"], com.inputs["X"]); nt.links.new(sep.outputs["Z"], com.inputs["Y"])
        nt.links.new(com.outputs[0], br.inputs["Vector"])
    else:
        nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    bm = nt.nodes.new("ShaderNodeBump")
    bm.inputs["Strength"].default_value = bump
    nt.links.new(br.outputs["Fac"], bm.inputs["Height"])
    nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m


def stripes_mat(name, c1, c2, bands=6.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.7
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = bands
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"
    gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.5
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = (*c1, 1); mix.inputs[7].default_value = (*c2, 1)   # colour A/B sockets
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs["X"], mul.inputs[0])
    nt.links.new(mul.outputs[0], fr.inputs[0]); nt.links.new(fr.outputs[0], gt.inputs[0])
    nt.links.new(gt.outputs[0], mix.inputs[0]); nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    return m


def box(name, size, loc, material, bevel=0.0, segs=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = ob.modifiers.new("bevel", "BEVEL"); mod.width = bevel; mod.segments = segs
        mod.limit_method = "NONE"
    bpy.ops.object.shade_smooth() if bevel else None
    ob.data.materials.append(material)
    return ob


def cyl(name, r, depth, loc, material, rot=(0, 0, 0), verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    ob = bpy.context.active_object
    ob.name = name
    mod = ob.modifiers.new("bevel", "BEVEL"); mod.width = min(r, depth) * 0.25; mod.segments = 3
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(material)
    return ob


def text(name, body, size, loc, material, extrude=0.004, face="-x", align="CENTER"):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = "CENTER"
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = Euler((math.radians(90), 0, math.radians(-90 if face == "-x" else 0)))  # "-y": faces -Y
    ob.data.materials.append(material)
    return ob


def build():
    sc = bpy.context.scene
    # sky + sun: warm late-afternoon light
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.55, 0.72, 0.95, 1)
    bg.inputs[1].default_value = 0.5
    sc.world = w
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.color, sun.angle = 3.0, (1.0, 0.86, 0.68), math.radians(4)
    so = bpy.data.objects.new("sun", sun)
    sc.collection.objects.link(so)
    so.rotation_euler = Euler((math.radians(50), 0, math.radians(-35)))
    # bounce fill from the street side
    fl = bpy.data.lights.new("fill", "AREA")
    fl.energy, fl.size, fl.color = 250, 6, (0.75, 0.85, 1.0)
    fo = bpy.data.objects.new("fill", fl)
    sc.collection.objects.link(fo)
    fo.location = (0.5, -5, 2.5)
    fo.rotation_euler = Euler((math.radians(70), 0, 0))

    # ground: sidewalk slabs + kerb + road
    pav = brick_mat("paving", (0.62, 0.6, 0.57), (0.56, 0.55, 0.53), (0.38, 0.37, 0.36), 1.2, w=0.6, h=0.6, bump=0.15)
    box("sidewalk", (24, 4.2, 0.12), (0, 0.0, -0.06), pav)
    box("kerb", (24, 0.22, 0.14), (0, -2.2, -0.05), mat("kerb", (0.5, 0.5, 0.5), 0.8), bevel=0.02)
    box("road", (24, 10, 0.1), (0, -7.3, -0.17), mat("asphalt", (0.16, 0.16, 0.18), 0.85))
    # shop facade behind
    wall = brick_mat("brick", (0.45, 0.13, 0.08), (0.38, 0.11, 0.07), (0.62, 0.58, 0.52), 3.0, bump=0.4, vertical=True)
    box("wall", (24, 0.3, 5), (0, 1.95, 2.5), wall)
    trim = mat("trim", (0.12, 0.28, 0.26), 0.45, coat=0.3)
    glow = mat("window", (0.9, 0.75, 0.5), 0.3, emit=(1.0, 0.78, 0.48), strength=2.2)
    for x0 in (-3.4, 2.2):  # two shop windows
        box(f"win{x0}", (1.9, 0.05, 1.5), (x0, 1.79, 1.55), glow)
        box(f"winframe{x0}", (2.1, 0.08, 1.7), (x0, 1.81, 1.55), trim)
    box("door", (1.0, 0.06, 2.1), (-1.6, 1.78, 1.05), trim, bevel=0.02)
    awn = stripes_mat("awning", (0.85, 0.15, 0.14), (0.97, 0.94, 0.88), bands=4.0)
    box("awning", (9.5, 1.2, 0.04), (-0.6, 1.25, 2.75), awn, rot=(math.radians(-18), 0, 0))
    # planters
    pot = mat("pot", (0.75, 0.42, 0.25), 0.6)
    leaf = mat("leaf", (0.18, 0.45, 0.16), 0.7)
    for x0 in (-2.6, 1.3, 3.2):
        cyl(f"pot{x0}", 0.25, 0.45, (x0, 1.45, 0.22), pot)
        bpy.ops.mesh.primitive_ico_sphere_add(radius=0.38, subdivisions=3, location=(x0, 1.45, 0.72))
        b = bpy.context.active_object; b.name = f"bush{x0}"; b.scale = (1, 1, 0.85)
        bpy.ops.object.shade_smooth(); b.data.materials.append(leaf)
        d = b.modifiers.new("lumps", "DISPLACE"); t = bpy.data.textures.new(f"lumps{x0}", "CLOUDS")
        t.noise_scale = 0.25; d.texture = t; d.strength = 0.12
    # street lamp
    lamp_m = mat("lamp_post", (0.1, 0.13, 0.12), 0.4, metal=0.6)
    cyl("lamp_post", 0.05, 3.4, (2.0, -1.6, 1.7), lamp_m)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(2.0, -1.6, 3.45))
    bulb = bpy.context.active_object; bulb.name = "lamp_bulb"
    bulb.data.materials.append(mat("bulb", (1, 0.9, 0.7), 0.2, emit=(1, 0.85, 0.6), strength=3))

    # ---- LOTTO kiosk (front faces -X) ----
    k = {}
    before = set(bpy.data.objects)
    red = mat("kiosk_red", (0.6, 0.03, 0.03), 0.3, coat=0.8)
    gold = mat("gold", (1.0, 0.72, 0.2), 0.25, metal=1.0)
    dark = mat("slot", (0.03, 0.03, 0.035), 0.5)
    k["body"] = box("kiosk_body", (0.45, 0.5, 1.3), (0.0, 0.0, 0.65), red, bevel=0.05)
    k["base"] = box("kiosk_base", (0.5, 0.56, 0.08), (0.0, 0.0, 0.04), gold, bevel=0.015)
    k["head"] = box("kiosk_head", (0.3, 0.62, 0.42), (0.02, 0.0, 1.55), red, bevel=0.06)
    k["sign"] = box("kiosk_sign", (0.46, 0.66, 0.22), (0.0, 0.0, 1.9), gold, bevel=0.04)
    sign_txt = mat("sign_txt", (1, 0.95, 0.85), 0.3, emit=(1.0, 0.25, 0.1), strength=6)
    text("LOTTO", "LOTTO", 0.15, (-0.236, 0.0, 1.9), sign_txt, extrude=0.008)
    scr = mat("screen", (0.02, 0.05, 0.2), 0.2, emit=(0.08, 0.2, 0.85), strength=1.5)
    k["screen"] = box("kiosk_screen", (0.02, 0.48, 0.3), (-0.132, 0.0, 1.55), scr, bevel=0.01)
    jp = mat("jackpot", (1, 0.85, 0.3), 0.3, emit=(1.0, 0.78, 0.2), strength=5)
    text("JACKPOT", "JACKPOT", 0.055, (-0.148, 0.0, 1.64), jp)
    text("AMOUNT", "$1,000,000", 0.075, (-0.148, 0.0, 1.53), jp)
    text("CTA", "PRESS TO PLAY", 0.03, (-0.148, 0.0, 1.44), mat("cta", (1, 1, 1), 0.3, emit=(1, 1, 1), strength=2.5))
    k["panel"] = box("kiosk_panel", (0.02, 0.42, 0.36), (FRONT_X - 0.002, 0.0, 1.08), mat("panel", (0.95, 0.9, 0.8), 0.35), bevel=0.01)
    k["coin_slot"] = box("coin_slot", (0.012, 0.012, 0.05), Vector((FRONT_X - 0.005, -0.08, 1.19)), dark)
    box("coin_bezel", (0.012, 0.04, 0.08), Vector((FRONT_X - 0.005, -0.08, 1.19)) + Vector((0.004, 0, 0)), gold, bevel=0.006)
    k["ticket_slot"] = box("ticket_slot", (0.012, 0.11, 0.012), Vector((FRONT_X - 0.005, -0.04, 0.99)), dark)
    box("ticket_bezel", (0.012, 0.14, 0.04), Vector((FRONT_X - 0.005, -0.04, 0.99)) + Vector((0.004, 0, 0)), gold, bevel=0.006)
    btn_m = mat("button", (0.1, 0.75, 0.25), 0.25, emit=(0.2, 1.0, 0.35), strength=0.4, coat=1.0)
    k["button"] = cyl("button", 0.045, 0.04, Vector((FRONT_X - 0.02, -0.06, 1.07)), btn_m, rot=(0, math.radians(90), 0))
    cyl("button_ring", 0.058, 0.02, Vector((FRONT_X - 0.02, -0.06, 1.07)) + Vector((0.012, 0, 0)), gold, rot=(0, math.radians(90), 0))
    # stars on the sides
    star_m = mat("star", (1, 0.85, 0.2), 0.3, emit=(1, 0.8, 0.2), strength=2)
    for z0, x0 in ((0.55, -0.1), (0.55, 0.1), (1.18, 0.0)):        # on the street-facing side (local -Y)
        bpy.ops.mesh.primitive_circle_add(vertices=10, radius=0.07, fill_type="NGON", location=(x0, -0.252, z0),
                                          rotation=(math.radians(90), 0, 0))
        s = bpy.context.active_object; s.name = f"star{z0}{x0}"
        for i, v in enumerate(s.data.vertices):
            if i % 2: v.co *= 0.45
        sol = s.modifiers.new("solid", "SOLIDIFY"); sol.thickness = 0.01
        s.data.materials.append(star_m)

    # side signage, readable from the street camera (kiosk local -Y side)
    side_txt = mat("side_txt", (1, 0.95, 0.85), 0.3, emit=(1.0, 0.8, 0.2), strength=4)
    for body, z0, sz in (("LOTTO", 1.9, 0.13), ("WIN BIG!", 0.88, 0.07)):
        t = text("side_" + body, body, sz, (0.0, -0.336 if z0 > 1.5 else -0.256, z0), side_txt, face="-y")
    root = bpy.data.objects.new("KIOSK", None)
    bpy.context.scene.collection.objects.link(root)
    for ob in set(bpy.data.objects) - before - {root}:
        if ob.parent is None:
            ob.parent = root
    root.location = KIOSK_POS
    root.rotation_euler = (0, 0, math.radians(KIOSK_YAW))

    # ---- props ----
    tmat = mat("ticket", (0.98, 0.96, 0.9), 0.5)
    ticket = box("ticket", (0.003, 0.055, 0.09), (0, 0, -5), tmat, bevel=0.0015, segs=1)
    ttxt = text("ticket_txt", "LOTTO", 0.018, (0, 0, 0), mat("ticket_ink", (0.8, 0.1, 0.1), 0.5), extrude=0.0005)
    ttxt.parent = ticket
    ttxt.location = (-0.0025, 0, 0.025)
    ttxt.rotation_euler = Euler((math.radians(90), 0, math.radians(-90)))
    stripe = box("ticket_stripe", (0.0005, 0.055, 0.012), (0, 0, 0), mat("ticket_stripe", (1, 0.7, 0.15), 0.4))
    stripe.parent = ticket; stripe.location = (-0.0018, 0, -0.02)
    coin = cyl("coin", 0.012, 0.0025, (0, 0, -5), gold)
    for ob in (ticket, coin):
        ob.rotation_mode = "QUATERNION"
    return dict(kiosk=k, ticket=ticket, coin=coin, button_mat=btn_m, screen_mat=scr, jackpot_mat=jp)
