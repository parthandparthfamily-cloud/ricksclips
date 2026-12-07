"""Shared helpers: studio scene around a character rig (Blender 5.x, run with --disable-autoexec)."""
import bpy, math
from mathutils import Vector


def bone_world(rig, name, tail=False):
    pb = rig.pose.bones[name]
    return rig.matrix_world @ (pb.tail if tail else pb.head)


def char_bounds(prefix="GEO-rain-"):
    dg = bpy.context.evaluated_depsgraph_get()
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for ob in bpy.data.objects:
        if ob.type == "MESH" and ob.name.startswith(prefix) and not ob.hide_render:
            ev = ob.evaluated_get(dg)
            for c in ev.bound_box:
                w = ev.matrix_world @ Vector(c)
                lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    return lo, hi


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def area(name, loc, target, power, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA")
    l.energy, l.size, l.color = power, size, color
    ob = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    return ob


def enable_gpu():
    """Turn on the best Cycles GPU backend if one exists (OptiX/CUDA/HIP/oneAPI/Metal). False = CPU only."""
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
    except KeyError:
        return False
    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = backend
        except TypeError:
            continue
        prefs.refresh_devices()
        gpus = [d for d in prefs.devices if d.type == backend]
        if gpus:
            for d in prefs.devices:
                d.use = d.type == backend
            return True
    return False


def studio(engine="CYCLES", res=(1280, 720), samples=64, bg=(0.62, 0.74, 0.86)):
    sc = bpy.context.scene
    sc.render.engine = engine
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    if engine == "CYCLES":
        sc.cycles.device = "GPU" if enable_gpu() else "CPU"
        print("cycles device:", sc.cycles.device)
        sc.cycles.samples = samples
        sc.cycles.use_denoising = True
        sc.cycles.use_adaptive_sampling = True
    else:  # what rain_shading.py would set: eye refraction needs ray tracing
        e = sc.eevee
        e.use_raytracing = True
        e.use_fast_gi = True
        e.ray_tracing_options.trace_max_roughness = 0.05
        e.taa_render_samples = samples
    # world: soft sky-ish fill
    w = bpy.data.worlds.new("studio_world")
    w.use_nodes = True
    bgn = w.node_tree.nodes["Background"]
    bgn.inputs[0].default_value = (*bg, 1)
    bgn.inputs[1].default_value = 0.35
    sc.world = w
    # cyclorama: floor + curved wall in one bent plane
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 6, 0))
    floor = bpy.context.active_object
    floor.name = "BG-cyc"
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=40)
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in floor.data.vertices:  # bend the back half upward (wall behind +Y)
        y = v.co.y
        if y > 0:
            v.co.z = (y ** 2) / 6.0
    for p in floor.data.polygons:
        p.use_smooth = True
    m = bpy.data.materials.new("BG")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*bg, 1)
    bsdf.inputs["Roughness"].default_value = 0.9
    floor.data.materials.append(m)
    return sc


def three_point(center, height):
    c = Vector(center)
    area("KEY", c + Vector((-2.2, -3.0, height * 1.3)), c, 900, 2.5, (1.0, 0.95, 0.88))
    area("FILL", c + Vector((3.0, -2.2, height * 0.6)), c, 250, 3.0, (0.85, 0.9, 1.0))
    area("RIM", c + Vector((1.2, 3.0, height * 1.5)), c, 700, 1.5, (1.0, 0.92, 0.85))


def camera(loc, target, lens=50):
    cam = bpy.data.cameras.new("CAM")
    cam.lens = lens
    ob = bpy.data.objects.new("CAM", cam)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    bpy.context.scene.camera = ob
    return ob
