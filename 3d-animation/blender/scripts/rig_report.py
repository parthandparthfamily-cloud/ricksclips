"""Print a rig file's objects, embedded scripts, animator controls, sliders and driver safety.

blender -b --disable-autoexec <file.blend> --python rig_report.py
"""
import bpy, sys
print("=== scenes", [s.name for s in bpy.data.scenes], "engine", bpy.context.scene.render.engine)
print("=== texts (embedded scripts)", [t.name for t in bpy.data.texts])
print("=== collections", [c.name for c in bpy.data.collections][:40])
for ob in bpy.data.objects:
    extra = ""
    if ob.type == "MESH":
        sk = ob.data.shape_keys
        extra = f"verts={len(ob.data.vertices)} shapekeys={len(sk.key_blocks) if sk else 0} mods={[m.type for m in ob.modifiers]}"
    if ob.type == "ARMATURE":
        extra = f"bones={len(ob.data.bones)}"
    print(f"{ob.type:9s} {ob.name:40s} hide_render={ob.hide_render} {extra}")
arms = [o for o in bpy.data.objects if o.type == "ARMATURE"]
for a in arms:
    print("=== armature", a.name, "custom props:", list(a.keys())[:30])
    names = [b.name for b in a.pose.bones]
    print("bones sample:", names[:400])
    for b in a.pose.bones:
        ks = [k for k in b.keys() if not k.startswith("_")]
        if ks:
            print("  props on", b.name, ks[:12])
rig = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
ctrls = [b for b in rig.pose.bones if b.custom_shape and not b.bone.hide]
print("controls:", len(ctrls))
by = {}
for b in ctrls:
    cols = [c.name for c in b.bone.collections]
    by.setdefault(",".join(cols) or "-", []).append(b.name)
for k, v in by.items():
    print(f"[{k}] ({len(v)})", " ".join(v[:60]))
print("=== bone collections visible:", [(c.name, c.is_visible) for c in rig.data.collections_all][:60])
print("=== rig custom props on control bones (sliders):")
for b in rig.pose.bones:
    ks = [k for k in b.keys() if k not in ("cloudrig_component",) and not k.startswith("_")]
    if ks: print(" ", b.name, {k: b[k] for k in ks if isinstance(b[k], (int, float))})
print("=== drivers using python (non-simple):")
n = bad = 0
for ob in [rig] + [o for o in bpy.data.objects if o.type == "MESH"]:
    for src in (ob, ob.data, getattr(ob.data, "shape_keys", None)):
        ad = getattr(src, "animation_data", None) if src else None
        if not ad: continue
        for fc in ad.drivers:
            n += 1
            d = fc.driver
            if d.type == "SCRIPTED" and not d.is_simple_expression: bad += 1
print("drivers", n, "non-simple scripted", bad)
