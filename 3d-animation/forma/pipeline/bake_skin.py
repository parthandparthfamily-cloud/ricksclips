"""Bake a skinned, animated glTF (BoneDry export) into one static GLB per frame.

usage: python3 bake_skin.py <skinned.glb> <outdir> [--mode dqs|lbs]
Every mesh node with a skin is deformed; joint nodes are resolved through the full node
hierarchy, so both flat (BoneDry) and nested skeletons work. Output keeps the materials.
"""
import argparse, json, struct
from pathlib import Path
import numpy as np

COMP = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def read_glb(path):
    data = Path(path).read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    return json.loads(data[20:20 + size]), data[28 + size:]


def accessor(doc, binary, i):
    acc = doc["accessors"][i]
    view = doc["bufferViews"][acc["bufferView"]]
    dt, n = np.dtype(COMP[acc["componentType"]]), NCOMP[acc["type"]]
    start = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = view.get("byteStride", dt.itemsize * n)
    raw = np.frombuffer(binary, np.uint8, count=stride * (acc["count"] - 1) + dt.itemsize * n, offset=start)
    rows = np.lib.stride_tricks.as_strided(raw, (acc["count"], dt.itemsize * n), (stride, 1))
    out = np.ascontiguousarray(rows).view(dt).reshape(acc["count"], n)
    if acc.get("normalized") and dt != np.float32:
        out = out.astype(np.float32) / np.iinfo(dt).max
    return out


def quat_mat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def trs(t, r, s):
    m = np.eye(4)
    m[:3, :3] = quat_mat(r) * np.asarray(s)
    m[:3, 3] = t
    return m


def mat_quat(m):
    """Rotation matrix (3x3, orthonormal) to quaternion (w, x, y, z)."""
    t = np.trace(m)
    if t > 0:
        s = np.sqrt(t + 1) * 2
        return np.array([0.25 * s, (m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s])
    i = int(np.argmax(np.diag(m)))
    j, k = (i + 1) % 3, (i + 2) % 3
    s = np.sqrt(1 + m[i, i] - m[j, j] - m[k, k]) * 2
    q = np.empty(4)
    q[0] = (m[k, j] - m[j, k]) / s
    q[1 + i] = 0.25 * s
    q[1 + j] = (m[j, i] + m[i, j]) / s
    q[1 + k] = (m[k, i] + m[i, k]) / s
    return q


def qmul(a, b):  # (..., 4) wxyz
    aw, ax, ay, az = np.moveaxis(a, -1, 0)
    bw, bx, by, bz = np.moveaxis(b, -1, 0)
    return np.stack([aw * bw - ax * bx - ay * by - az * bz, aw * bx + ax * bw + ay * bz - az * by,
                     aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw], -1)


def skin_dqs(pos, nrm, joints, weights, mats):
    # Dual quaternion per joint (assumes rigid, uniform-scale joint matrices).
    real = np.array([mat_quat(m[:3, :3] / np.cbrt(np.linalg.det(m[:3, :3]))) for m in mats])
    t = np.concatenate([np.zeros((len(mats), 1)), mats[:, :3, 3]], 1)
    dual = 0.5 * qmul(t, real)
    r = real[joints]                      # (V, 4 influences, 4)
    d = dual[joints]
    sign = np.where(np.sum(r * r[:, :1], -1, keepdims=True) < 0, -1.0, 1.0)  # shortest path
    w = weights[..., None] * sign
    br, bd = (w * r).sum(1), (w * d).sum(1)
    norm = np.linalg.norm(br, axis=1, keepdims=True)
    br, bd = br / norm, bd / norm
    conj = br * np.array([1, -1, -1, -1])
    trans = 2 * qmul(bd, conj)[:, 1:]
    R = np.stack([quat_mat((q[1], q[2], q[3], q[0])) for q in br])
    return np.einsum("vij,vj->vi", R, pos) + trans, np.einsum("vij,vj->vi", R, nrm)


def skin_lbs(pos, nrm, joints, weights, mats):
    m = (weights[..., None, None] * mats[joints]).sum(1)
    return (np.einsum("vij,vj->vi", m[:, :3, :3], pos) + m[:, :3, 3],
            np.einsum("vij,vj->vi", m[:, :3, :3], nrm))


def vertex_normals(pos, idx):
    tri = pos[idx.reshape(-1, 3)]
    fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    n = np.zeros_like(pos)
    for k in range(3):
        np.add.at(n, idx.reshape(-1, 3)[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def parse_bones(bd_path):
    """Read bone("name", head=(x,y,z), tail=(x,y,z), tag="...") lines from a BoneDry script (Z-up)."""
    import re
    bones = {}
    for m in re.finditer(r'bone\("(\w+)"[^)]*?head=\(([^)]*)\),\s*tail=\(([^)]*)\)(?:,\s*tag="(\w+)")?',
                         Path(bd_path).read_text()):
        zup = [np.array([float(v) for v in g.split(",")]) for g in (m.group(2), m.group(3))]
        yup = [np.array([x, z, -y]) for x, y, z in zup]   # glTF is Y-up
        bones[m.group(1)] = (yup[0], yup[1], m.group(4) or "")
    return bones


def seg_dist(p, a, b):
    ab = b - a
    t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(p - (a + t[:, None] * ab), axis=1)


def capsule_weights(pos, joint_names, bones, radius, power=6.0, rigid=False):
    """Limb bones (tags arm_/leg_/foot_) only reach vertices inside their capsule radius;
    central bones reach everything. rigid=True pins the whole primitive to its best bone."""
    names = [n for n in joint_names if n in bones]
    D = np.stack([seg_dist(pos, bones[n][0], bones[n][1]) for n in names], 1)
    limb = np.array([bones[n][2].startswith(("arm", "leg", "foot")) for n in names])
    rad = np.array([radius.get(bones[n][2].split("_")[0], 0.1) for n in names])
    W = 1.0 / np.maximum(D, 1e-4) ** power
    W[:, limb] *= (D[:, limb] < rad[limb])
    W /= W.sum(1, keepdims=True)
    if rigid:
        W = np.eye(len(names))[np.full(len(pos), W.sum(0).argmax())]
    order = np.argsort(-W, 1)[:, :4]
    wts = np.take_along_axis(W, order, 1)
    wts /= wts.sum(1, keepdims=True)
    idx = np.array([joint_names.index(n) for n in names])
    return idx[order], wts


def write_static(path, doc, prims_out):
    """prims_out: list of (positions, normals, indices, material_index)."""
    blob, views, accs, prims = bytearray(), [], [], []

    def add(arr, typ, target):
        arr = np.ascontiguousarray(arr)
        blob.extend(b"\0" * (-len(blob) % 4))
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": arr.nbytes, "target": target})
        blob.extend(arr.tobytes())
        a = {"bufferView": len(views) - 1, "componentType": 5126 if arr.dtype == np.float32 else 5125,
             "count": len(arr), "type": typ}
        if typ == "VEC3":
            a["min"], a["max"] = arr.min(0).tolist(), arr.max(0).tolist()
        accs.append(a)
        return len(accs) - 1

    for p, n, i, mat in prims_out:
        prim = {"attributes": {"POSITION": add(p.astype(np.float32), "VEC3", 34962),
                               "NORMAL": add(n.astype(np.float32), "VEC3", 34962)},
                "indices": add(i.astype(np.uint32), "SCALAR", 34963)}
        if mat is not None:
            prim["material"] = mat
        prims.append(prim)
    blob.extend(b"\0" * (-len(blob) % 4))
    out = {"asset": {"version": "2.0", "generator": "bake_skin.py"}, "scene": 0,
           "scenes": [{"nodes": [0]}], "nodes": [{"name": "character", "mesh": 0}],
           "meshes": [{"name": "character", "primitives": prims}],
           "materials": doc.get("materials", []), "accessors": accs, "bufferViews": views,
           "buffers": [{"byteLength": len(blob)}]}
    head = json.dumps(out, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    Path(path).write_bytes(struct.pack("<4sIII4s", b"glTF", 2, 28 + len(head) + len(blob), len(head), b"JSON")
                           + head + struct.pack("<I4s", len(blob), b"BIN\0") + bytes(blob))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("glb"); ap.add_argument("outdir")
    ap.add_argument("--mode", default="dqs", choices=["dqs", "lbs"])
    ap.add_argument("--anim", type=int, default=0)
    ap.add_argument("--capsules", help="BoneDry .bd script: replace auto weights with capsule weights from its bones")
    ap.add_argument("--radius", default="arm=0.11,leg=0.11,foot=0.12", help="capsule radius per limb tag prefix")
    ap.add_argument("--rigid-below", type=int, default=2000,
                    help="with --capsules, primitives with fewer vertices than this are pinned to one bone")
    a = ap.parse_args()
    doc, binary = read_glb(a.glb)
    nodes = doc["nodes"]
    parent = {c: i for i, n in enumerate(nodes) for c in n.get("children", [])}
    rest = {i: (n.get("translation", [0, 0, 0]), n.get("rotation", [0, 0, 0, 1]), n.get("scale", [1, 1, 1]))
            for i, n in enumerate(nodes)}

    clip = doc["animations"][a.anim]
    tracks, times = {}, None
    for ch in clip["channels"]:
        s = clip["samplers"][ch["sampler"]]
        times = accessor(doc, binary, s["input"])[:, 0]
        tracks.setdefault(ch["target"]["node"], {})[ch["target"]["path"]] = accessor(doc, binary, s["output"])

    skinned = [(i, n) for i, n in enumerate(nodes) if "skin" in n and "mesh" in n]
    meshes = []
    for ni, node in skinned:
        skin = doc["skins"][node["skin"]]
        ibm = accessor(doc, binary, skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
        for prim in doc["meshes"][node["mesh"]]["primitives"]:
            at = prim["attributes"]
            pos = accessor(doc, binary, at["POSITION"]).astype(np.float64)
            nrm = accessor(doc, binary, at["NORMAL"]).astype(np.float64) if "NORMAL" in at else np.zeros_like(pos)
            jts = accessor(doc, binary, at["JOINTS_0"]).astype(np.int64)
            wts = accessor(doc, binary, at["WEIGHTS_0"]).astype(np.float64)
            wts /= np.maximum(wts.sum(1, keepdims=True), 1e-12)
            idx = (accessor(doc, binary, prim["indices"])[:, 0].astype(np.int64)
                   if "indices" in prim else np.arange(len(pos)))
            if a.capsules:
                bones = parse_bones(a.capsules)
                radius = {k: float(v) for k, v in (kv.split("=") for kv in a.radius.split(","))}
                names = [nodes[j]["name"] for j in skin["joints"]]
                jts, wts = capsule_weights(pos, names, bones, radius, rigid=len(pos) < a.rigid_below)
            meshes.append((skin["joints"], ibm, pos, nrm, jts, wts, idx, prim.get("material")))

    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    for f in range(len(times)):
        local = {}
        for i in range(len(nodes)):
            t, r, s = rest[i]
            tr = tracks.get(i, {})
            local[i] = trs(tr["translation"][f] if "translation" in tr else t,
                           tr["rotation"][f] if "rotation" in tr else r,
                           tr["scale"][f] if "scale" in tr else s)
        world = {}

        def g(i):
            if i not in world:
                world[i] = (g(parent[i]) @ local[i]) if i in parent else local[i]
            return world[i]

        prims = []
        for joints, ibm, pos, nrm, jts, wts, idx, mat in meshes:
            mats = np.stack([g(j) @ ibm[k] for k, j in enumerate(joints)])
            p, n = (skin_dqs if a.mode == "dqs" else skin_lbs)(pos, nrm, jts, wts, mats)
            prims.append((p, vertex_normals(p, idx), idx, mat))
        write_static(out / f"pose{f:04d}.glb", doc, prims)
    print(f"baked {len(times)} frames ({times[-1]:.3f}s) x {len(meshes)} skinned primitives -> {out}")


if __name__ == "__main__":
    main()
