"""World-space posing helpers for any armature (no need to know each control's local axes)."""
import bpy, math
from mathutils import Matrix, Vector, Quaternion


def upd():
    bpy.context.view_layer.update()


def reset(rig, names=None):
    for pb in rig.pose.bones:
        if names is None or pb.name in names:
            pb.location = (0, 0, 0)
            pb.rotation_quaternion = (1, 0, 0, 0)
            pb.rotation_euler = (0, 0, 0)
            pb.scale = (1, 1, 1)
    upd()


def move(rig, name, d):
    """Translate a control by a world-space delta (metres)."""
    pb = rig.pose.bones[name]
    inv = rig.matrix_world.inverted().to_3x3()
    m = pb.matrix.copy()
    m.translation += inv @ Vector(d)
    pb.matrix = m
    upd()


def rotate(rig, name, axis, deg, pivot=None):
    """Rotate a control about a world-space axis through its head (or a pivot), in degrees."""
    pb = rig.pose.bones[name]
    inv = rig.matrix_world.inverted()
    ax = (rig.matrix_world.inverted().to_3x3() @ Vector(axis)).normalized()
    p = pb.matrix.translation if pivot is None else inv @ Vector(pivot)
    r = Matrix.Translation(p) @ Quaternion(ax, math.radians(deg)).to_matrix().to_4x4() @ Matrix.Translation(-p)
    pb.matrix = r @ pb.matrix
    upd()


def local_rot(rig, name, axis_index, deg):
    """Rotate around a local axis (for controls whose channels are locked except one)."""
    pb = rig.pose.bones[name]
    if pb.rotation_mode == "QUATERNION":
        e = pb.rotation_quaternion.to_euler()
        e[axis_index] += math.radians(deg)
        pb.rotation_quaternion = e.to_quaternion()
    else:
        e = pb.rotation_euler.copy()
        e[axis_index] += math.radians(deg)
        pb.rotation_euler = e
    upd()


def key(rig, names, frame):
    for n in names:
        pb = rig.pose.bones[n]
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_quaternion" if pb.rotation_mode == "QUATERNION" else "rotation_euler", frame=frame)
