"""Author a draft ``Snnn_MAIN`` Action from MediaPipe Holistic landmarks.

Run with Blender 5.2.4 on a working copy created by ``create_sign_working_copy.py``::

    blender -b blender/working/signs/S004/S004_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- \
        --raw S004.raw.json --sign-id S004 --start 0.2 --end 2.1 \
        --output-blend blender/working/signs/S004/S004.blend --report blender/working/signs/S004/evidence/retarget.json

Input is a ``vsl-raw-landmarks`` v1 file (MediaPipe Holistic per frame, 30 FPS sampling). The script
solves rotations geometrically in the armature's own space: for every bone segment it rotates the
rest direction measured on Master Avatar v1 onto the direction seen in the landmarks. It never edits
rest pose, hierarchy, bindings or Morph Targets; it only creates one Action with an OBJECT slot.

The result is a technical draft that still needs animator cleanup, visual review and linguistic review.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from master_v1_utils import CORE_NMM, inventory, neutral_state, write_json

MASTER_SHA256 = "DCA77E3D11463C25B783310D057CFD64C38D04A6D89A0F181B27F9CA143C5FEC"

# MediaPipe Pose indices; "L" is the signer's own left side.
POSE = {"L": (11, 13, 15), "R": (12, 14, 16)}
# Hand landmark chains per MPFB finger: finger1 = thumb ... finger5 = little finger.
FINGERS = {1: (1, 2, 3, 4), 2: (5, 6, 7, 8), 3: (9, 10, 11, 12), 4: (13, 14, 15, 16), 5: (17, 18, 19, 20)}
FACE = {"eye_outer_r": 33, "eye_outer_l": 263, "forehead": 10, "chin": 152}

# Hand-shape overrides for the four fingers (index to little). MediaPipe often under-estimates finger
# flexion when fingers are occluded, so the animator can impose a shape on a time range while palm
# orientation and the thumb still follow the video. Angles are flexion in degrees at MCP, PIP, DIP;
# ``spread`` pulls the fingers parallel to the middle finger (0 keeps the rig's natural spread).
# ``thumb``, when present, also sets the thumb: angles of its three segments from the hand's forward axis
# toward the index side, in the palm plane, so 90 means the thumb stands across the hand.
# These are technical building blocks, not a validated VSL handshape inventory.
HANDSHAPES = {
    "fist": {"flex": (95, 105, 70), "spread": 0.7},
    # Fist with the thumb raised along the index side, as in a thumbs-up.
    "fist_thumb_up": {"flex": (95, 105, 70), "spread": 0.7, "thumb": (40, 80, 85)},
    "flat": {"flex": (4, 4, 2), "spread": 0.3},
    # Hand at rest: fingers lightly curled, thumb alongside the index finger.
    "relaxed": {"flex": (18, 24, 12), "spread": 0.4, "thumb": (25, 30, 30)},
    "bunched": {"flex": (48, 38, 22), "spread": 1.0},
    # Fingertips drawn closer together, for a hand bunched at the mouth; pair with --thumb-pinch.
    "bunched_tight": {"flex": (62, 52, 32), "spread": 1.0},
}


def arguments():
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw", required=True, help="vsl-raw-landmarks JSON")
    parser.add_argument("--sign-id", required=True)
    parser.add_argument("--clip")
    parser.add_argument("--start", type=float, default=0.0, help="segment start, seconds")
    parser.add_argument("--end", type=float, default=1e9, help="segment end, seconds")
    parser.add_argument("--lead-in", type=int, default=8, help="frames blending from neutral")
    parser.add_argument("--lead-out", type=int, default=12, help="frames blending back to neutral")
    parser.add_argument("--direct-return", action="store_true",
                        help="blend straight from the last pose to neutral instead of passing through the segment's first pose")
    parser.add_argument("--handshape", action="append", default=[],
                        help="SIDE:SHAPE[:START:END] with SIDE L or R, SHAPE in " + ", ".join(HANDSHAPES)
                        + "; times in source seconds, default the whole segment")
    parser.add_argument("--contact", help="R:L:START:END[:GAP_CM[:LEVEL]] keeps the right fist resting on the left palm in that source time window; LEVEL 0..1 turns the left palm toward facing up")
    parser.add_argument("--contact-thumb-up", type=float, default=0.0,
                        help="0..1, during contact turn the right hand so its thumb points up")
    parser.add_argument("--contact-swivel", action="store_true",
                        help="during contact swing each elbow about the shoulder-wrist axis so the forearm lines up with the hand")
    parser.add_argument("--body-contact", action="append", default=[],
                        help="SIDE:START:END[:GAP_CM] rests that fist on the shirt front in the window; repeat per hand, outer arm last")
    parser.add_argument("--body-flex", type=float, default=10.0,
                        help="degrees the hand bends toward the palm from the forearm line during body contact")
    parser.add_argument("--body-reference-end", type=float, default=0.8,
                        help="seconds of neutral standing at the start of the video, the ruler for body contact positions")
    parser.add_argument("--image-follow", action="append", default=[],
                        help="SIDE[:START:END]: that arm follows its wrist and elbow image positions, over the whole segment or the window, without body contact")
    parser.add_argument("--thumb-pinch", action="append", default=[],
                        help="SIDE:START:END bends the thumb so its tip meets the index and middle fingertips")
    parser.add_argument("--mouth-contact", action="append", default=[],
                        help="SIDE:START:END[:FORWARD_CM] puts the avatar's fingertip centre on the middle of its lips")
    parser.add_argument("--body-follow", action="store_true",
                        help="the body-contact arms also follow their image positions over the whole segment")
    parser.add_argument("--body-protract", type=float, default=0.0,
                        help="degrees each clavicle swings forward during body contact, rounding the shoulders")
    parser.add_argument("--body-hand-up", type=float, default=0.0,
                        help="0..1 turns the hand from the forearm line toward pointing up during body contact")
    parser.add_argument("--wrist-limit", type=float, default=0.0,
                        help="cap wrist bend away from the forearm line, in degrees; twist is kept; 0 disables")
    parser.add_argument("--forearm-twist", default="0:0.5",
                        help="F1:F2, shares of forearm twist on lowerarm01 and lowerarm02; the wrist keeps 1-F1-F2")
    parser.add_argument("--outlier-deg", type=float, default=35.0, help="drop solved rotations this far from their neighbourhood medoid; 0 disables")
    parser.add_argument("--smooth", type=int, default=2, help="triangular window radius in frames")
    parser.add_argument("--head-weight", type=float, default=0.7)
    parser.add_argument("--hand-depth-scale", type=float, default=1.0,
                        help="scale for hand landmark depth; lower it when the hand points toward the camera in 3D but not in the image")
    parser.add_argument("--arm-mode", choices=("ik", "direction"), default="ik",
                        help="ik keeps wrist position relative to the shoulder; direction copies segment directions")
    parser.add_argument("--depth-scale", type=float, default=0.5,
                        help="scale for body landmark depth; MediaPipe tends to exaggerate how far the arms reach forward")
    parser.add_argument("--no-head", action="store_true")
    parser.add_argument("--output-blend", required=True)
    parser.add_argument("--report", required=True)
    parser.add_argument("--expected-version", default="5.2.4 LTS")
    values = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return parser.parse_args(values)


def sha256_file(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest().upper()


# ---------- geometry ----------

def to_rig(point, sx=1.0, sy=1.0, depth=1.0):
    """MediaPipe (x right of image, y down, z toward camera negative) to armature space.

    The signer faces the camera and the avatar faces -Y, so image right is avatar +X (its left),
    up is +Z, and a smaller MediaPipe z (closer to the camera) is -Y.
    """
    return Vector((point["x"] * sx, point["z"] * sx * depth, -point["y"] * sy))


def direction(a, b):
    v = b - a
    return v.normalized() if v.length > 1e-9 else None


def basis(primary, secondary):
    x = primary.normalized()
    y = secondary - x * secondary.dot(x)
    if y.length < 1e-6:
        return None
    y.normalize()
    return Matrix((x, y, x.cross(y))).transposed()


def from_basis(rest_a, rest_b, target_a, target_b):
    """Rotation mapping (rest_a, rest_b) onto (target_a, target_b); a is primary, b is orthogonalised."""
    m1, m2 = basis(rest_a, rest_b), basis(target_a, target_b)
    if m1 is None or m2 is None:
        return rest_a.rotation_difference(target_a).to_matrix()
    return m2 @ m1.transposed()


def unit_from(a, b):
    return a.rotation_difference(b).to_matrix()


# ---------- solver ----------

class Solver:
    def __init__(self, armature, depth_scale=1.0, arm_mode="ik", hand_depth=1.0):
        self.depth = depth_scale
        self.hand_depth = hand_depth
        self.arm_mode = arm_mode
        self.arm_scale = {"L": 1.0, "R": 1.0}
        self.bones = armature.data.bones
        self.rest = {b.name: b.matrix_local.to_3x3().normalized() for b in self.bones}
        self.head = {b.name: b.head_local.copy() for b in self.bones}
        self.tail = {b.name: b.tail_local.copy() for b in self.bones}
        # Mouth centre between the lip-corner bones; used as an anchor for signs made at the mouth.
        self.mouth = (self.head["oris03.L"] + self.head["oris03.R"]) * 0.5
        self.face_weights = []
        self.contact_frames = 0
        self.handshapes = []
        self.segment_bounds = (0.0, 0.0)
        self.prev_bend = {}
        # Forearm twist shares: lowerarm01 and lowerarm02 take these fractions, the wrist the rest.
        self.twist_split = (0.0, 0.5)

    def identity_matrix(self, name, parent_matrix):
        """Armature-space orientation of ``name`` when its own pose basis is identity."""
        parent = self.bones[name].parent
        if parent is None:
            return self.rest[name].copy()
        return parent_matrix @ self.rest[parent.name].inverted() @ self.rest[name]

    def local(self, name, parent_matrix, desired):
        """Pose basis rotation that gives ``desired`` armature-space orientation."""
        return (self.identity_matrix(name, parent_matrix).inverted() @ desired).to_quaternion()

    def segment(self, a, b):
        return (self.head[b] - self.head[a]).normalized()

    def calibrate(self, frames):
        """Ratio between avatar arm length and the signer's median arm length, per side."""
        for side in ("L", "R"):
            i_sh, i_el, i_wr = POSE[side]
            lengths = []
            for f in frames:
                pose = f.get("pose3d") or []
                if len(pose) >= 17:
                    p = [to_rig(pose[i], depth=self.depth) for i in (i_sh, i_el, i_wr)]
                    lengths.append((p[1] - p[0]).length + (p[2] - p[1]).length)
            s = side
            avatar = (self.head[f"lowerarm01.{s}"] - self.head[f"upperarm01.{s}"]).length + (self.head[f"wrist.{s}"] - self.head[f"lowerarm01.{s}"]).length
            if lengths:
                self.arm_scale[side] = avatar / sorted(lengths)[len(lengths) // 2]
        return dict(self.arm_scale)

    def two_bone_ik(self, side, p_sh, p_el, p_wr, pose=None, contact=None):
        """Keep the wrist POSITION relative to the shoulder, scaled to the avatar's arm length.

        Location is a meaningful sign parameter, so the wrist target matters more than the exact
        segment directions. The elbow stays on the same side of the shoulder-wrist line as in the video.
        """
        s = side
        a = (self.head[f"lowerarm01.{s}"] - self.head[f"upperarm01.{s}"]).length
        b = (self.head[f"wrist.{s}"] - self.head[f"lowerarm01.{s}"]).length
        shoulder = self.head[f"upperarm01.{s}"]
        target = shoulder + (p_wr - p_sh) * self.arm_scale[side]
        if pose is not None and len(pose) > 10:
            # Near the face, place the wrist relative to the mouth instead of the shoulder: the shoulder
            # landmark sits on top of the shoulder while the rig joint is lower, and the avatar's neck differs.
            mouth = (to_rig(pose[9], depth=self.depth) + to_rig(pose[10], depth=self.depth)) * 0.5
            distance = (p_wr - mouth).length
            weight = min(1.0, max(0.0, (0.35 - distance) / 0.15))
            weight = weight * weight * (3 - 2 * weight)
            if weight > 0:
                face_target = self.mouth + (p_wr - mouth) * self.arm_scale[side]
                target = target.lerp(face_target, weight)
            self.face_weights.append(weight)
        if contact is not None and contact[0] > 0:
            # The image shows the fingertips at the mouth: place the wrist so the avatar's fingertips touch
            # its lips. 3D landmark depth is unreliable here, the 2D contact is not.
            lip = self.mouth + Vector((0.0, -0.012, 0.0))
            target = target.lerp(lip - contact[1], contact[0])
        u = target - shoulder
        d = u.length
        if d < 1e-6:
            return None
        u /= d
        d = min(max(d, abs(a - b) + 1e-4), a + b - 1e-4)
        pole = (p_el - p_sh)
        pole = pole - u * pole.dot(u)
        if pole.length < 1e-4:
            return None
        pole.normalize()
        cos_a = (a * a + d * d - b * b) / (2 * a * d)
        sin_a = math.sqrt(max(0.0, 1.0 - cos_a * cos_a))
        elbow = shoulder + (u * cos_a + pole * sin_a) * a
        wrist = shoulder + u * d
        return (elbow - shoulder).normalized(), (wrist - elbow).normalized()

    def handshape_weights(self, side, t):
        """Overrides active on this side at source time t, by start time, each eased over 0.12 s at inner boundaries.

        Applied in order on top of the landmark directions, so a later shape fades in over an earlier one.
        """
        ramp = 0.12
        seg_a, seg_b = self.segment_bounds
        out = []
        for hs_side, name, a, b in sorted(self.handshapes, key=lambda h: h[2]):
            if hs_side != side or not (a - ramp <= t <= b + ramp):
                continue
            left = 1.0 if a <= seg_a + 1e-6 else min(1.0, max(0.0, (t - a + ramp) / ramp))
            right = 1.0 if b >= seg_b - 1e-6 else min(1.0, max(0.0, (b + ramp - t) / ramp))
            weight = min(left, right)
            if weight > 0:
                out.append((HANDSHAPES[name], weight * weight * (3 - 2 * weight)))
        return out

    def shaped_directions(self, side, finger, palm_rotation, shape):
        """Segment directions of one finger for a hand-shape preset, in armature space."""
        s = side
        rest_forward = (self.head[f"finger3-1.{s}"] - self.head[f"wrist.{s}"]).normalized()
        rest_across = (self.head[f"finger2-1.{s}"] - self.head[f"finger5-1.{s}"]).normalized()
        # Palm side of the hand: the cross product points to the back of the right hand and the palm of the left.
        normal = rest_forward.cross(rest_across).normalized() * (1.0 if side == "L" else -1.0)

        def flat_direction(n):
            d = self.head[f"finger{n}-2.{s}"] - self.head[f"finger{n}-1.{s}"]
            d = d - normal * d.dot(normal)
            return d.normalized()

        base = flat_direction(finger).lerp(flat_direction(3), shape["spread"]).normalized()
        base = palm_rotation @ base
        palm_normal = (palm_rotation @ normal).normalized()
        axis = base.cross(palm_normal)
        if axis.length < 1e-6:
            return None
        axis.normalize()
        out, total = [], 0.0
        for angle in shape["flex"]:
            total += math.radians(angle)
            out.append((Matrix.Rotation(total, 3, axis) @ base).normalized())
        return out

    def thumb_directions(self, side, palm_rotation, shape):
        """Thumb segment directions for a preset, turned from the hand's forward axis toward the index side."""
        s = side
        forward = palm_rotation @ (self.head[f"finger3-1.{s}"] - self.head[f"wrist.{s}"]).normalized()
        across = palm_rotation @ (self.head[f"finger2-1.{s}"] - self.head[f"finger5-1.{s}"]).normalized()
        across = (across - forward * across.dot(forward)).normalized()
        return [(forward * math.cos(math.radians(a)) + across * math.sin(math.radians(a))).normalized() for a in shape["thumb"]]

    def mouth_contact(self, side, frame, hp, width, height):
        """Weight 0..1 that the fingertips touch the mouth in the image, and the avatar wrist-to-fingertip vector."""
        pose2d = frame.get("pose2d") or []
        image = frame.get(f"{'left' if side == 'L' else 'right'}Hand") or []
        if hp is None or len(pose2d) < 13 or len(image) != 21:
            return None
        px = lambda p: Vector((p["x"] * width, p["y"] * height))
        mouth = (px(pose2d[9]) + px(pose2d[10])) * 0.5
        shoulders = (px(pose2d[11]) - px(pose2d[12])).length
        tips = (px(image[4]) + px(image[8]) + px(image[12])) / 3
        if shoulders < 1:
            return None
        t = min(1.0, max(0.0, (0.35 - (tips - mouth).length / shoulders) / 0.20))
        weight = t * t * (3 - 2 * t)
        tip_mean = (hp[4] + hp[8] + hp[12]) / 3
        palm = (hp[9] - hp[0]).length
        if palm < 1e-6:
            return None
        ratio = (self.head[f"finger3-1.{side}"] - self.head[f"wrist.{side}"]).length / palm
        if weight > 0.5:
            self.contact_frames += 1
        return weight, (tip_mean - hp[0]) * ratio

    def solve_frame(self, frame, width, height, use_head, head_weight):
        out = {}
        pose = frame.get("pose3d") or []
        for side in ("L", "R"):
            s = side
            u1, u2, l1, l2, w = (f"upperarm01.{s}", f"upperarm02.{s}", f"lowerarm01.{s}", f"lowerarm02.{s}", f"wrist.{s}")
            # Parents of the arm chain stay at rest, so the shoulder frame is its rest orientation.
            m_shoulder = self.rest[f"shoulder01.{s}"]
            m_l2 = None
            hand_world = frame.get(f"{'left' if side == 'L' else 'right'}HandWorld") or []
            hand_image = frame.get(f"{'left' if side == 'L' else 'right'}Hand") or []
            if len(hand_world) == 21:
                hp = [to_rig(p, depth=self.hand_depth) for p in hand_world]
            elif len(hand_image) == 21:
                hp = [to_rig(p, width, height, depth=self.hand_depth) for p in hand_image]
            else:
                hp = None
            contact = self.mouth_contact(side, frame, hp, width, height)
            if len(pose) >= 17:
                i_sh, i_el, i_wr = POSE[side]
                p_sh, p_el, p_wr = (to_rig(pose[i], depth=self.depth) for i in (i_sh, i_el, i_wr))
                d_upper, d_lower = direction(p_sh, p_el), direction(p_el, p_wr)
                if d_upper and d_lower:
                    rest_upper = self.segment(u1, l1)
                    rest_lower = self.segment(l1, w)
                    rest_bend = rest_lower - rest_upper * rest_lower.dot(rest_upper)
                    if self.arm_mode == "ik":
                        d_upper, d_lower = self.two_bone_ik(side, p_sh, p_el, p_wr, pose, contact) or (d_upper, d_lower)
                    bend = d_lower - d_upper * d_lower.dot(d_upper)
                    if bend.length < 0.15:
                        bend = self.prev_bend.get(side, rest_bend.copy())
                    bend = bend.normalized()
                    self.prev_bend[side] = bend.copy()
                    r_upper = from_basis(rest_upper, rest_bend, d_upper, bend)
                    m_u1 = r_upper @ self.identity_matrix(u1, m_shoulder)
                    out[u1] = self.local(u1, m_shoulder, m_u1)
                    m_u2 = self.identity_matrix(u2, m_u1)
                    m_l1_id = self.identity_matrix(l1, m_u2)
                    r_lower = unit_from(r_upper @ rest_lower, d_lower)
                    m_l1 = r_lower @ m_l1_id
                    out[l1] = self.local(l1, m_u2, m_l1)
                    m_l2 = self.identity_matrix(l2, m_l1)

            if hp is None or m_l2 is None:
                continue

            # Palm frame: wrist to middle-finger base, and little-finger base to index base.
            rest_forward = (self.head[f"finger3-1.{s}"] - self.head[w]).normalized()
            rest_across = (self.head[f"finger2-1.{s}"] - self.head[f"finger5-1.{s}"]).normalized()
            t_forward, t_across = direction(hp[0], hp[9]), direction(hp[17], hp[5])
            if not t_forward or not t_across:
                continue
            palm_rotation = from_basis(rest_forward, rest_across, t_forward, t_across)
            m_w = palm_rotation @ self.rest[w]
            out.update(distribute_twist(self, s, m_u2, m_l1, m_w))

            # Every override active at this time, in the order given; consecutive shapes cross-fade.
            active_shapes = self.handshape_weights(side, frame["t"])
            for finger, idx in FINGERS.items():
                chain = [f"finger{finger}-{k}.{s}" for k in (1, 2, 3)]
                layers = []
                for shape, shape_weight in active_shapes:
                    if finger != 1:
                        shaped = self.shaped_directions(side, finger, palm_rotation, shape)
                    elif "thumb" in shape:
                        shaped = self.thumb_directions(side, palm_rotation, shape)
                    else:
                        shaped = None
                    if shaped:
                        layers.append((shaped, shape_weight))
                first_parent = w if finger == 1 else f"metacarpal{finger - 1}.{s}"
                parent_matrix = m_w if finger == 1 else self.identity_matrix(first_parent, m_w)
                for k, bone in enumerate(chain):
                    target = direction(hp[idx[k]], hp[idx[k + 1]])
                    for shaped, shape_weight in layers:
                        target = shaped[k] if target is None else target.lerp(shaped[k], shape_weight).normalized()
                    m_id = self.identity_matrix(bone, parent_matrix)
                    if target is None:
                        out[bone] = Quaternion()
                        parent_matrix = m_id
                        continue
                    m_b = unit_from(m_id.col[1].to_3d().normalized(), target) @ m_id
                    out[bone] = self.local(bone, parent_matrix, m_b)
                    parent_matrix = m_b

        face = frame.get("face") or []
        if use_head and len(face) > FACE["chin"]:
            q = lambda i: to_rig(face[i], width, height)
            across = direction(q(FACE["eye_outer_r"]), q(FACE["eye_outer_l"]))
            up = direction(q(FACE["chin"]), q(FACE["forehead"]))
            if across and up:
                r = from_basis(Vector((1, 0, 0)), Vector((0, 0, 1)), across, up).to_quaternion()
                r = Quaternion().slerp(r, head_weight)
                # Neck chain stays at rest; apply the head turn as an armature-space delta on ``head``.
                m_parent = self.identity_matrix("neck03", self.identity_matrix("neck02", self.identity_matrix("neck01", self.rest["spine01"])))
                m_head = r.to_matrix() @ self.identity_matrix("head", m_parent)
                out["head"] = self.local("head", m_parent, m_head)
        return out


# ---------- tracks ----------

def fill_track(track):
    known = [i for i, q in enumerate(track) if q is not None]
    if not known:
        return track
    out = list(track)
    for i in range(known[0]):
        out[i] = track[known[0]].copy()
    for a, b in zip(known, known[1:]):
        for i in range(a + 1, b):
            out[i] = track[a].slerp(track[b], (i - a) / (b - a))
    for i in range(known[-1] + 1, len(track)):
        out[i] = track[known[-1]].copy()
    return out


def reject_outliers(track, radius=3, threshold_deg=35.0):
    """Drop frames whose rotation is far from the medoid of their neighbourhood; fill_track re-interpolates them.

    MediaPipe sometimes flips a hand for one to a few frames when hands overlap or move fast.
    """
    def angle(a, b):
        return math.degrees(2 * math.acos(min(1.0, abs(a.dot(b)))))
    out = list(track)
    removed = 0
    for i, q in enumerate(track):
        if q is None:
            continue
        window = [track[j] for j in range(max(0, i - radius), min(len(track), i + radius + 1)) if track[j] is not None]
        if len(window) < 3:
            continue
        medoid = min(window, key=lambda c: sum(angle(c, o) for o in window))
        if angle(q, medoid) > threshold_deg:
            out[i] = None
            removed += 1
    return out, removed


def align(track):
    for i in range(1, len(track)):
        if track[i].dot(track[i - 1]) < 0:
            track[i] = -track[i]
    return track


def smooth(track, radius):
    if radius <= 0:
        return track
    out = []
    for i in range(len(track)):
        acc, total = [0.0] * 4, 0.0
        for j in range(max(0, i - radius), min(len(track), i + radius + 1)):
            weight = radius + 1 - abs(i - j)
            q = track[j]
            acc = [acc[0] + q.w * weight, acc[1] + q.x * weight, acc[2] + q.y * weight, acc[3] + q.z * weight]
            total += weight
        out.append(Quaternion([v / total for v in acc]).normalized())
    return out


def limit_swing(track, limit_deg):
    """Cap how far each wrist bends away from the forearm line, keeping its twist.

    MediaPipe hand orientation is unreliable when a hand is small, blurred or near the frame edge, and
    the result can be a wrist bent near 90 degrees. The pose basis is split into a twist about the bone
    axis and a swing; a swing beyond ``limit_deg`` is scaled down to it. Returns the track and how many
    frames were limited.
    """
    out, count = [], 0
    for q in track:
        twist = Quaternion((q.w, 0.0, q.y, 0.0))
        twist = twist.normalized() if twist.magnitude > 1e-9 else Quaternion()
        swing = q @ twist.inverted()
        if swing.w < 0:
            swing = -swing
        angle = math.degrees(swing.angle)
        if angle > limit_deg:
            swing = Quaternion().slerp(swing, limit_deg / angle)
            count += 1
        out.append((swing @ twist).normalized())
    return out, count


def ease(t):
    return t * t * (3 - 2 * t)


# ---------- two-hand contact ----------

ARM = ("upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist")
# Elbows stay outside this ellipse around the torso at elbow height, in armature space: centre y, half
# width in x, half depth in y. Measured on Master v1 (skin about 0.13 m half width, shirt about 0.22 m,
# body from y -0.14 to 0.05) plus about 3.5 cm for the elbow's own thickness.
TORSO_KEEP_OUT = (-0.045, 0.255, 0.165)


class Pose:
    """Forward kinematics from local pose quaternions, in armature space, for the arm and hand chains."""

    def __init__(self, solver, local):
        self.s = solver
        self.local = local
        self.world = {}
        self.pos = {}

    def q(self, name):
        return self.local.get(name, Quaternion())

    def bone(self, name):
        if name in self.world:
            return self.world[name], self.pos[name]
        s = self.s
        parent = s.bones[name].parent
        if parent is None or parent.name.startswith("spine"):
            # The spine stays at rest in this pipeline; bones hanging from it rotate in place.
            world, pos = s.rest[name] @ self.q(name).to_matrix(), s.head[name].copy()
        else:
            pw, pp = self.bone(parent.name)
            world = s.identity_matrix(name, pw) @ self.q(name).to_matrix()
            pos = pp + pw @ s.rest[parent.name].transposed() @ (s.head[name] - s.head[parent.name])
        self.world[name], self.pos[name] = world, pos
        return world, pos

    def tail(self, name):
        world, pos = self.bone(name)
        return pos + world @ self.s.rest[name].transposed() @ (self.s.tail[name] - self.s.head[name])


def palm_frame(pose, side):
    """Palm centre and the normal pointing out of the palm, matching the review measurement."""
    s = side
    mcp = [pose.bone(f"finger{k}-1.{s}")[1] for k in (2, 3, 4, 5)]
    wrist = pose.bone(f"wrist.{s}")[1]
    # Between the wrist and the knuckles, nearer the knuckles: where a fist resting in the palm sits.
    centre = (sum(mcp, Vector()) / 4) * 0.65 + wrist * 0.35
    fwd = (pose.bone(f"finger3-1.{s}")[1] - wrist).normalized()
    across = (pose.bone(f"finger2-1.{s}")[1] - pose.bone(f"finger5-1.{s}")[1]).normalized()
    normal = fwd.cross(across).normalized() * (1.0 if side == "L" else -1.0)
    return centre, normal


def fist_points(pose, side):
    s = side
    pts = [pose.bone(f"finger{k}-{j}.{s}")[1] for k in (2, 3, 4, 5) for j in (1, 2, 3)]
    pts += [pose.tail(f"finger{k}-3.{s}") for k in (2, 3, 4, 5)]
    return pts


def mean_rotation(mats):
    quats = [m.to_quaternion() for m in mats]
    ref = quats[len(quats) // 2]
    acc = Quaternion((0.0, 0.0, 0.0, 0.0))
    for q in quats:
        q = q if q.dot(ref) >= 0 else -q
        acc = Quaternion((acc.w + q.w, acc.x + q.x, acc.y + q.y, acc.z + q.z))
    return acc.normalized().to_matrix()


def solve_arm_to(solver, local, side, target, elbow_hint, wrist_world):
    """Two-bone IK for one arm to a wrist head target, keeping the given wrist world orientation."""
    s = side
    u1, u2, l1, l2, w = (f"{b}.{s}" for b in ARM)
    head = solver.head
    m_shoulder, shoulder = shoulder_frame(solver, local, side)
    # Rotation of the shoulder frame away from rest, from a moved clavicle; identity otherwise.
    delta = m_shoulder @ solver.rest[f"shoulder01.{s}"].transposed()
    a, b = (head[l1] - head[u1]).length, (head[w] - head[l1]).length
    u = target - shoulder
    d = max(abs(a - b) + 1e-4, min(u.length, a + b - 1e-4))
    u.normalize()
    pole = elbow_hint - shoulder
    pole = (pole - u * pole.dot(u)).normalized()
    cos_a = (a * a + d * d - b * b) / (2 * a * d)
    elbow = shoulder + (u * cos_a + pole * math.sqrt(max(0.0, 1 - cos_a * cos_a))) * a
    d_upper, d_lower = (elbow - shoulder).normalized(), (shoulder + u * d - elbow).normalized()
    rest_upper, rest_lower = delta @ solver.segment(u1, l1), delta @ solver.segment(l1, w)
    rest_bend = rest_lower - rest_upper * rest_lower.dot(rest_upper)
    bend = d_lower - d_upper * d_lower.dot(d_upper)
    r_upper = from_basis(rest_upper, rest_bend, d_upper, bend)
    m_u1 = r_upper @ solver.identity_matrix(u1, m_shoulder)
    out = {u1: solver.local(u1, m_shoulder, m_u1), u2: Quaternion()}
    m_u2 = solver.identity_matrix(u2, m_u1)
    m_l1 = unit_from(r_upper @ rest_lower, d_lower) @ solver.identity_matrix(l1, m_u2)
    out[l1] = solver.local(l1, m_u2, m_l1)
    out.update(distribute_twist(solver, s, m_u2, m_l1, wrist_world))
    return out


def wrist_bend(solver, local, side):
    """Angle in degrees between the forearm-continued wrist axis and the actual hand axis; twist is ignored."""
    pose = Pose(solver, local)
    m_l2 = pose.bone(f"lowerarm02.{side}")[0]
    straight = solver.identity_matrix(f"wrist.{side}", m_l2).col[1].to_3d()
    actual = pose.bone(f"wrist.{side}")[0].col[1].to_3d()
    return math.degrees(straight.angle(actual)), pose.bone(f"lowerarm01.{side}")[1]


def shoulder_frame(solver, local, side):
    """Armature-space orientation of ``shoulder01`` and position of the shoulder joint for these locals."""
    pose = Pose(solver, {k: v for k, v in local.items() if k.startswith(("clavicle", "shoulder01"))})
    return pose.bone(f"shoulder01.{side}")[0], pose.bone(f"upperarm01.{side}")[1]


def protraction(solver, side, degrees):
    """Local clavicle rotation that swings the shoulder forward about the vertical axis by ``degrees``."""
    sign = -1.0 if side == "L" else 1.0
    turn = Matrix.Rotation(math.radians(sign * degrees), 3, "Z")
    parent = solver.rest[solver.bones[f"clavicle.{side}"].parent.name]
    return solver.local(f"clavicle.{side}", parent, turn @ solver.rest[f"clavicle.{side}"])


def swivel_hint(solver, side, target, hint, degrees, shoulder=None):
    """Elbow hint turned about the shoulder-to-wrist axis: the wrist stays put, the elbow swings."""
    shoulder = solver.head[f"upperarm01.{side}"] if shoulder is None else shoulder
    axis = (target - shoulder).normalized()
    return shoulder + Matrix.Rotation(math.radians(degrees), 3, axis) @ (hint - shoulder)


def choose_swivel(solver, local, side, target, hint, wrist_world, limit=100):
    """Elbow swing angle that lines the forearm up with the hand, so the wrist bends least.

    The hand orientation is fixed by the contact constraint; with the elbow left where the video put it,
    the whole difference lands on the wrist joint. Penalties keep the elbow below the shoulder, outside
    the torso and not behind the back, and a small cost per degree keeps it near the video.
    """
    shoulder = solver.head[f"upperarm01.{side}"]
    cy, half_width, half_depth = TORSO_KEEP_OUT

    def cost(degrees):
        res = solve_arm_to(solver, local, side, target, swivel_hint(solver, side, target, hint, degrees), wrist_world)
        bend, elbow = wrist_bend(solver, {**local, **res}, side)
        c = bend + 0.1 * abs(degrees)
        c += 1000 * max(0.0, elbow.z - (shoulder.z - 0.05))
        inside = 1.0 - math.hypot(elbow.x / half_width, (elbow.y - cy) / half_depth)
        c += 1000 * max(0.0, inside) * half_width
        c += 1000 * max(0.0, elbow.y - (shoulder.y + 0.12))
        return c, bend

    best = min(range(-limit, limit + 1, 5), key=lambda d: cost(d)[0])
    best = min(range(best - 4, best + 5), key=lambda d: cost(d)[0])
    c, bend = cost(best)
    return float(best), bend, c


def distribute_twist(solver, s, m_u2, m_l1, m_w):
    """Local rotations of lowerarm01, lowerarm02 and wrist for a desired hand orientation ``m_w``.

    Forearm rotation (pronation and supination) happens along the whole forearm, not at the wrist;
    putting it all on the wrist bone wrings the skin there. The twist about the bone axis is shared by
    ``solver.twist_split``: lowerarm01 and lowerarm02 take those fractions and the wrist keeps the rest.
    """
    l1, l2, w = f"lowerarm01.{s}", f"lowerarm02.{s}", f"wrist.{s}"
    m_l2_id = solver.identity_matrix(l2, m_l1)
    delta = (m_l2_id.inverted() @ m_w) @ (m_l2_id.inverted() @ solver.identity_matrix(w, m_l2_id)).inverted()
    dq = delta.to_quaternion()
    twist = Quaternion((dq.w, 0.0, dq.y, 0.0))
    twist = twist.normalized() if twist.magnitude > 1e-9 else Quaternion()
    f1, f2 = solver.twist_split
    t1, t2 = Quaternion().slerp(twist, f1), Quaternion().slerp(twist, f2)
    m_l1t = m_l1 @ t1.to_matrix()
    m_l2 = solver.identity_matrix(l2, m_l1t) @ t2.to_matrix()
    return {l1: solver.local(l1, m_u2, m_l1t), l2: t2, w: solver.local(w, m_l2, m_w)}


def apply_hand_contact(solver, tracks, frames, spec, gap_cm, level=0.0, thumb_up=0.0, swivel=False):
    """The right fist rests on the left palm during [a, b] seconds and moves with it.

    The left arm keeps the video motion; both wrists keep a steady orientation taken from the median
    of the contact window; the right wrist is placed by IK so the lowest fist joint sits ``gap_cm``
    above the left palm centre along its normal. Weights ease in and out over 0.15 s.
    """
    a, b = spec
    times = [f["t"] for f in frames]
    ramp = 0.15
    weights = []
    for t in times:
        if t < a - ramp or t > b + ramp:
            weights.append(0.0)
            continue
        w = min(1.0, (t - (a - ramp)) / ramp, ((b + ramp) - t) / ramp)
        weights.append(ease(max(0.0, w)))
    core = [i for i, t in enumerate(times) if a <= t <= b]
    if not core:
        raise RuntimeError("Contact window outside the segment")

    def local_at(i):
        return {name: track[i] for name, track in tracks.items()}

    poses = [Pose(solver, local_at(i)) for i in core]
    wl = mean_rotation([p.bone("wrist.L")[0] for p in poses])
    # Right wrist orientation relative to the left palm, kept constant so the two hands move as one.
    rel = mean_rotation([p.bone("wrist.L")[0].inverted() @ p.bone("wrist.R")[0] for p in poses])
    if level > 0:
        # Turn the steady left palm toward facing up; the right hand follows through ``rel``.
        probe_local = {name: track[core[len(core) // 2]] for name, track in tracks.items()}
        probe = Pose(solver, probe_local)
        probe_local["wrist.L"] = (solver.identity_matrix("wrist.L", probe.bone("lowerarm02.L")[0]).inverted() @ wl).to_quaternion()
        _, normal = palm_frame(Pose(solver, probe_local), "L")
        turn = Quaternion().slerp(normal.rotation_difference(Vector((0.0, 0.0, 1.0))), level)
        wl = turn.to_matrix() @ wl
    wr = wl @ rel
    if thumb_up > 0:
        # Stand the fist up: rotate the right hand so the thumb points toward +Z, keeping its contact handled below.
        probe_local = {name: track[core[len(core) // 2]] for name, track in tracks.items()}
        probe_local.update(solve_arm_to(solver, probe_local, "R", Pose(solver, probe_local).bone("wrist.R")[1],
                                        Pose(solver, probe_local).bone("lowerarm01.R")[1], wr))
        probe = Pose(solver, probe_local)
        thumb = (probe.tail("finger1-3.R") - probe.bone("finger1-2.R")[1]).normalized()
        turn = Quaternion().slerp(thumb.rotation_difference(Vector((0.0, 0.0, 1.0))), thumb_up)
        wr = turn.to_matrix() @ wr
    names = [f"{b}.{s}" for s in ("L", "R") for b in ARM]
    # Thumbs are often occluded while the hands touch; hold each at its median pose from the contact window.
    thumbs = [f"finger1-{k}.{s}" for s in ("L", "R") for k in (1, 2, 3) if f"finger1-{k}.{s}" in tracks]
    steady = {name: mean_rotation([tracks[name][i].to_matrix() for i in core]).to_quaternion() for name in thumbs}
    names += thumbs
    for name in names:
        tracks.setdefault(name, [Quaternion() for _ in frames])
    active = [i for i, w in enumerate(weights) if w > 0]

    def targets(i, wl, wr):
        """Video pose at frame i plus both wrist targets and the video elbows as swing references."""
        local = local_at(i)
        local.update(steady)
        video = Pose(solver, local)
        left_target, left_hint = video.bone("wrist.L")[1], video.bone("lowerarm01.L")[1]
        right_hint = video.bone("lowerarm01.R")[1]
        # The left wrist stays where the video puts it; only its orientation is steadied.
        left_local = {**local, **solve_arm_to(solver, local, "L", left_target, left_hint, wl)}
        centre, normal = palm_frame(Pose(solver, left_local), "L")
        # Fist shape relative to the right wrist with the steady orientation.
        probe = Pose(solver, {**left_local, **solve_arm_to(solver, local, "R", video.bone("wrist.R")[1], right_hint, wr)})
        wpos = probe.bone("wrist.R")[1]
        pts = [p - wpos for p in fist_points(probe, "R")]
        fist_centre = sum(pts, Vector()) / len(pts)
        low = min(pts, key=lambda v: v.dot(normal))
        # Wrist head position that puts the fist centre over the palm centre and its lowest joint gap_cm above it.
        ideal = centre - fist_centre + normal * (gap_cm / 100 - (low - fist_centre).dot(normal))
        return local, {"L": left_target, "R": ideal}, {"L": left_hint, "R": right_hint}

    yaw = {"L": 0.0, "R": 0.0}
    if swivel:
        # Turn each steady hand about the vertical axis so it lines up with a reachable forearm. A vertical
        # turn keeps the left palm facing up and the right thumb pointing up.
        samples = [core[len(core) // 4], core[len(core) // 2], core[(3 * len(core)) // 4]]
        turn = lambda m, d: Matrix.Rotation(math.radians(d), 3, "Z") @ m

        def mean_cost(side, wl_, wr_):
            total = 0.0
            for i in samples:
                local, tg, hints = targets(i, wl_, wr_)
                total += choose_swivel(solver, local, side, tg[side], hints[side], wl_ if side == "L" else wr_)[2]
            return total / len(samples)

        yaw["L"] = float(min(range(-60, 61, 5), key=lambda d: mean_cost("L", turn(wl, d), wr) + 0.05 * abs(d)))
        wl = turn(wl, yaw["L"])
        yaw["R"] = float(min(range(-60, 61, 5), key=lambda d: mean_cost("R", wl, turn(wr, d)) + 0.05 * abs(d)))
        wr = turn(wr, yaw["R"])

    # Pass 1: wrist targets and the elbow swing that lines each forearm up with its steady hand.
    plan = {}
    for i in active:
        local, tg, hints = targets(i, wl, wr)
        swing = {}
        for side, orient in (("L", wl), ("R", wr)):
            swing[side] = choose_swivel(solver, local, side, tg[side], hints[side], orient) if swivel else (0.0, None, None)
        plan[i] = {"local": local, "targets": tg, "hints": hints, "swing": swing}
    # Smooth the swing angles over time so the elbows do not hop between neighbouring optima.
    for side in ("L", "R"):
        raw = [plan[i]["swing"][side][0] for i in active]
        for k, i in enumerate(active):
            window = [(3 + 1 - abs(k - j), raw[j]) for j in range(max(0, k - 3), min(len(raw), k + 4))]
            plan[i][f"angle_{side}"] = sum(wt * v for wt, v in window) / sum(wt for wt, _ in window)
    # Pass 2: solve both arms with the smoothed swing and blend into the tracks.
    stats = []
    for i in active:
        w, p = weights[i], plan[i]
        local = p["local"]
        final = dict(local)
        for side, orient in (("L", wl), ("R", wr)):
            ideal = p["targets"][side]
            hint = swivel_hint(solver, side, ideal, p["hints"][side], p[f"angle_{side}"])
            target = ideal.copy()
            for _ in range(3):
                corrected = solve_arm_to(solver, final, side, target, hint, orient)
                target -= Pose(solver, {**final, **corrected}).bone(f"wrist.{side}")[1] - ideal
            final.update(corrected)
        result = Pose(solver, final)
        c2, n2 = palm_frame(result, "L")
        pts2 = fist_points(result, "R")
        gap = min((q - c2).dot(n2) for q in pts2)
        centre2 = sum(pts2, Vector()) / len(pts2)
        lateral = ((centre2 - c2) - n2 * (centre2 - c2).dot(n2)).length
        bends = {side: round(wrist_bend(solver, final, side)[0], 1) for side in ("L", "R")}
        stats.append({"t": round(times[i], 3), "weight": round(w, 2), "gap_cm": round(gap * 100, 2), "lateral_cm": round(lateral * 100, 2),
                      "elbow_swing_deg": {s: round(p[f"angle_{s}"], 1) for s in ("L", "R")}, "wrist_bend_deg": bends})
        for name in names:
            if name in final:
                tracks[name][i] = tracks[name][i].slerp(final[name], w) if tracks[name][i].dot(final[name]) >= 0 else tracks[name][i].slerp(-final[name], w)
    return {"hand_yaw_deg": yaw, "frames": stats}


# ---------- hand on body ----------

FOREARM_RADIUS = 0.035
WRIST_RADIUS = 0.025


class Torso:
    """Front of the shirt torso at rest, in armature space, for contact and keep-out tests.

    Spine and clavicles stay at rest in this pipeline, so the torso does not move. Sleeve faces are left
    out (|x| above ``half_width``) because they follow the arms.
    """

    def __init__(self, armature, mesh_name="EDU_NeutralTop", half_width=0.23):
        from mathutils.bvhtree import BVHTree
        obj = bpy.data.objects.get(mesh_name)
        if obj is None:
            raise RuntimeError(f"Torso mesh missing: {mesh_name}")
        depsgraph = bpy.context.evaluated_depsgraph_get()
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        to_rig = armature.matrix_world.inverted() @ obj.matrix_world
        verts = [to_rig @ v.co for v in mesh.vertices]
        polys = [tuple(p.vertices) for p in mesh.polygons if all(abs(verts[i].x) < half_width for i in p.vertices)]
        evaluated.to_mesh_clear()
        self.name, self.faces = mesh_name, len(polys)
        self.tree = BVHTree.FromPolygons(verts, polys)
        # Face winding decides the normal direction; a point well in front of the chest must read as outside.
        loc, normal, _, _ = self.tree.find_nearest(Vector((0.0, -1.0, 1.15)))
        self.sign = 1.0 if (Vector((0.0, -1.0, 1.15)) - loc).dot(normal) > 0 else -1.0

    def front_y(self, x, z):
        """Y of the shirt front at (x, z), or None outside the torso."""
        hit = self.tree.ray_cast(Vector((x, -1.0, z)), Vector((0.0, 1.0, 0.0)))
        return hit[0].y if hit[0] is not None else None

    def signed_distance(self, p):
        loc, normal, _, _ = self.tree.find_nearest(p)
        return (p - loc).dot(normal) * self.sign if loc is not None else 1.0


def segment_distance(p1, q1, p2, q2):
    """Closest points between two segments and their distance."""
    d1, d2, r = q1 - p1, q2 - p2, p1 - p2
    a, e, f = d1.dot(d1), d2.dot(d2), d2.dot(r)
    c, b = d1.dot(r), d1.dot(d2)
    denom = a * e - b * b
    s = min(1.0, max(0.0, (b * f - c * e) / denom)) if denom > 1e-12 else 0.0
    t = (b * s + f) / e if e > 1e-12 else 0.0
    if t < 0.0 or t > 1.0:
        t = min(1.0, max(0.0, t))
        s = min(1.0, max(0.0, (b * t - c) / a)) if a > 1e-12 else 0.0
    c1, c2 = p1 + d1 * s, p2 + d2 * t
    return (c1 - c2).length, c1, c2


def image_reference(frames):
    """Signer's neutral shoulder width and shoulder-to-hip height in normalised image units.

    Taken from frames before the sign starts. Signers often hunch the shoulders while signing, so per-frame
    shoulders are a poor ruler; the hips stay put.
    """
    rows = []
    for f in frames:
        pose = f.get("pose2d") or []
        if len(pose) < 25:
            continue
        rs, ls, rh, lh = pose[12], pose[11], pose[24], pose[23]
        rows.append((math.hypot(rs["x"] - ls["x"], rs["y"] - ls["y"]), (rh["y"] + lh["y"]) / 2 - (rs["y"] + ls["y"]) / 2))
    if not rows:
        raise RuntimeError("No 2D pose landmarks before the sign for the image reference")
    return {"shoulder_width": sorted(r[0] for r in rows)[len(rows) // 2], "shoulder_height": sorted(r[1] for r in rows)[len(rows) // 2],
            "frames": len(rows)}


def video_joint_xz(solver, frame, index, ref):
    """Image position of pose landmark ``index`` mapped onto the avatar: across from the hip centre in neutral
    shoulder widths, up from the hips in neutral shoulder-to-hip heights."""
    pose = frame.get("pose2d") or []
    if len(pose) < 25:
        return None
    rh, lh, j = pose[24], pose[23], pose[index]
    hip_x, hip_y = (rh["x"] + lh["x"]) / 2, (rh["y"] + lh["y"]) / 2
    h = solver.head
    a_rs, a_ls = h["upperarm01.R"], h["upperarm01.L"]
    a_sh = (a_rs.z + a_ls.z) / 2
    a_hip = (h["upperleg01.L"].z + h["upperleg01.R"].z) / 2
    # Image right is the signer's left, avatar +X. Each axis uses its own ruler, so the image aspect cancels.
    x = (j["x"] - hip_x) / ref["shoulder_width"] * (a_ls.x - a_rs.x)
    z = a_hip + (hip_y - j["y"]) / ref["shoulder_height"] * (a_sh - a_hip)
    return x, z


def hand_along_forearm(solver, side, forearm, inward, flex_deg=0.0, up=0.0):
    """Wrist orientation continuing the forearm with the palm turned toward ``inward``.

    ``up`` 0..1 turns the hand from the forearm line toward pointing straight up; ``flex_deg`` then bends it
    toward the palm.
    """
    s = side
    rest_forward = (solver.head[f"finger3-1.{s}"] - solver.head[f"wrist.{s}"]).normalized()
    rest_across = (solver.head[f"finger2-1.{s}"] - solver.head[f"finger5-1.{s}"]).normalized()
    rest_palm = rest_forward.cross(rest_across).normalized() * (1.0 if side == "L" else -1.0)
    forward = forearm.lerp(Vector((0.0, 0.0, 1.0)), up).normalized() if up > 0 else forearm
    palm = inward - forward * inward.dot(forward)
    if palm.length < 1e-6:
        return None
    palm.normalize()
    if flex_deg:
        axis = forward.cross(palm).normalized()
        forward = (Matrix.Rotation(math.radians(flex_deg), 3, axis) @ forward).normalized()
        palm = (Matrix.Rotation(math.radians(flex_deg), 3, axis) @ palm).normalized()
    return from_basis(rest_forward, rest_palm, forward, palm) @ solver.rest[f"wrist.{s}"]


def apply_body_contact(solver, tracks, frames, specs, torso, ref, flex_deg=10.0, up=0.0, protract=0.0, follow=False):
    """Each listed fist rests on the shirt front during its window, the forearm lying against the chest.

    Wrist and elbow positions in the image plane follow the video directly, measured against the signer's
    neutral body (see ``image_reference``). Depth, which MediaPipe estimates poorly, comes from the contact:
    the fist is pushed back until its nearest joint is ``gap`` in front of the shirt. The elbow swings about
    the shoulder-to-wrist axis toward its image position while keeping the forearm out of the torso; an arm
    listed later also crosses in front of the forearms listed before it, lifting off the chest if it must.
    The hand continues the forearm, turned up by ``up`` and bent ``flex_deg`` toward the palm, with the palm
    toward the chest. ``protract`` degrees swing each clavicle forward, as signers round their shoulders
    when the arms wrap the chest.

    With ``follow``, the listed arms also track the image positions over the whole segment, keeping the
    solved depth and hand orientation of the video pose, and blend into the contact pose in its window.
    """
    times = [f["t"] for f in frames]
    ramp = 0.15
    order = [spec["side"] for spec in specs]
    weights = {}
    for spec in specs:
        if spec["window"] is None:
            weights[spec["side"]] = [0.0] * len(times)
            continue
        a, b = spec["window"]
        row = []
        for t in times:
            w = min(1.0, (t - (a - ramp)) / ramp, ((b + ramp) - t) / ramp)
            row.append(ease(max(0.0, w)) if a - ramp <= t <= b + ramp else 0.0)
        weights[spec["side"]] = row
    active = list(range(len(frames))) if follow else [i for i in range(len(frames)) if any(weights[s][i] > 0 for s in order)]
    # An arm may follow the image only inside its own window, easing in and out over 0.25 s: the arm
    # moves from the landmark pose to the image pose there, which needs a gentler ramp than contact.
    follow_weight = {spec["side"]: (window_weights(times, *spec["follow"], ramp=0.25) if spec.get("follow") else [1.0] * len(times))
                     for spec in specs}
    names = [f"{b}.{s}" for s in order for b in ARM]
    if protract:
        names += [f"clavicle.{s}" for s in order]
        clavicle = {s: protraction(solver, s, protract) for s in order}
    for name in names:
        tracks.setdefault(name, [Quaternion() for _ in frames])

    def image_track(index):
        """Image-plane joint positions, lightly smoothed; frames without landmarks reuse their neighbours."""
        raw = [video_joint_xz(solver, f, index, ref) for f in frames]
        known = [i for i, v in enumerate(raw) if v is not None]
        if not known:
            raise RuntimeError("No 2D pose landmarks for body contact")
        filled = [raw[min(known, key=lambda k: abs(k - i))] for i in range(len(frames))]
        span = lambda i: range(max(0, i - 2), min(len(frames), i + 3))
        return [tuple(sum(filled[j][c] * (3 - abs(i - j)) for j in span(i)) / sum(3 - abs(i - j) for j in span(i)) for c in (0, 1))
                for i in range(len(frames))]

    wrist_xz = {s: image_track(POSE[s][2]) for s in order}
    elbow_xz = {s: image_track(POSE[s][1]) for s in order}
    inward = Vector((0.0, 1.0, 0.0))
    cy, half_width, half_depth = TORSO_KEEP_OUT

    def solve_side(local, side, i, degrees, obstacles, hint, contact, gap=0.0, lift=0.0, depth=None, orient=None, forearm=None):
        """Place one arm for a given elbow swing; returns (locals, cost, facts).

        Contact mode pushes the fist onto the shirt, ``lift`` further out, and turns the hand along the
        forearm. Follow mode keeps the wrist depth of the video pose, moved in front of the shirt if needed,
        and the hand's orientation relative to the forearm (``orient`` with the video ``forearm`` direction).
        """
        x, z = wrist_xz[side][i]
        elbow_goal = elbow_xz[side][i]
        shoulder = shoulder_frame(solver, local, side)[1]
        if contact:
            front = torso.front_y(x, z)
            target = Vector((x, (front if front is not None else -0.2) - 0.06, z))
        else:
            front = torso.front_y(x, z)
            target = Vector((x, (depth if front is None else min(depth, front - FOREARM_RADIUS - 0.02)) - lift, z))
        res = None
        for _ in range(4 if contact else 1):
            h = swivel_hint(solver, side, target, hint, degrees, shoulder)
            if contact:
                res = solve_arm_to(solver, local, side, target, h, orient or solver.rest[f"wrist.{side}"])
                pose = Pose(solver, {**local, **res})
                elbow, wrist = pose.bone(f"lowerarm01.{side}")[1], pose.bone(f"wrist.{side}")[1]
                orient = hand_along_forearm(solver, side, (wrist - elbow).normalized(), inward, flex_deg, up) or orient
            res = solve_arm_to(solver, local, side, target, h, orient)
            if not contact:
                pose = Pose(solver, {**local, **res})
                new = (pose.bone(f"wrist.{side}")[1] - pose.bone(f"lowerarm01.{side}")[1]).normalized()
                res = solve_arm_to(solver, local, side, target, h, forearm.rotation_difference(new).to_matrix() @ orient)
                break
            pose = Pose(solver, {**local, **res})
            # Push the hand back until the joint nearest the chest sits ``gap`` (plus ``lift``) in front of the shirt.
            shift = None
            for p in fist_points(pose, side):
                fy = torso.front_y(p.x, p.z)
                if fy is not None:
                    need = (fy - gap - lift) - p.y
                    shift = need if shift is None else min(shift, need)
            if shift is None:
                break
            target.y += shift
            if abs(shift) < 5e-4:
                break
        pose = Pose(solver, {**local, **res})
        elbow, wrist = pose.bone(f"lowerarm01.{side}")[1], pose.bone(f"wrist.{side}")[1]
        reach = (wrist - target).length
        pen, gaps = 0.0, []
        # Forearm only: the shoulder joint sits inside the bulky shirt, and the sleeve hides the upper arm.
        for k in range(1, 10):
            sd = torso.signed_distance(elbow.lerp(wrist, k / 10)) - FOREARM_RADIUS
            pen += max(0.0, -sd)
            gaps.append(max(0.0, sd))
        elbow_off = math.hypot(elbow.x - elbow_goal[0], elbow.z - elbow_goal[1])
        cost = 10000.0 * reach + 5000.0 * pen
        if contact:
            # Forearm lying on the chest: penalise daylight beyond 1.5 cm, averaged along the forearm.
            cost += 100.0 * sum(max(0.0, g - 0.015) for g in gaps) / len(gaps)
        cost += 300.0 * lift
        cost += 1000 * max(0.0, elbow.z - (shoulder.z - 0.05))
        cost += 1000 * max(0.0, 1.0 - math.hypot(elbow.x / half_width, (elbow.y - cy) / half_depth)) * half_width
        # Elbow where the video shows it in the image plane: 2 per cm.
        cost += 200.0 * elbow_off + 0.01 * abs(degrees)
        over = 0.0
        for e2, w2 in obstacles:
            dist, c1, c2 = segment_distance(elbow, wrist, e2, w2)
            over += max(0.0, 2 * WRIST_RADIUS - dist)
            # This forearm crosses in front of the earlier one.
            over += max(0.0, c1.y - (c2.y - 2 * WRIST_RADIUS)) if dist < 3 * FOREARM_RADIUS else 0.0
        cost += 1500.0 * over
        facts = {"elbow": elbow, "wrist": wrist, "penetration_cm": round(pen * 100, 2), "forearm_gap_cm": round(100 * sum(gaps) / len(gaps), 2),
                 "arm_overlap_cm": round(over * 100, 2), "reach_error_cm": round(reach * 100, 2), "lift_cm": round(lift * 100, 2)}
        return res, cost, facts

    def with_clavicles(local, i):
        if protract:
            for s in order:
                local[f"clavicle.{s}"] = Quaternion().slerp(clavicle[s], weights[s][i])
        return local

    def video_state(i):
        local = {name: track[i] for name, track in tracks.items()}
        video = Pose(solver, local)
        return local, {s: {"hint": video.bone(f"lowerarm01.{s}")[1], "depth": video.bone(f"wrist.{s}")[1].y,
                           "orient": video.bone(f"wrist.{s}")[0],
                           "forearm": (video.bone(f"wrist.{s}")[1] - video.bone(f"lowerarm01.{s}")[1]).normalized()} for s in order}

    # Pass 1: best elbow swing per frame, per mode; the outer arm also picks how far it lifts off the chest.
    plan = {}
    for i in active:
        local, base = video_state(i)
        with_clavicles(local, i)
        obstacles, entry = [], {}
        for spec in specs:
            side, w = spec["side"], weights[spec["side"]][i]
            b = base[side]
            entry[side] = {}
            follow_facts = contact_facts = None
            # An outer arm may move forward off the chest to pass in front of the arms already placed.
            lifts = [k / 100 for k in range(0, 13, 2)] if obstacles else [0.0]

            def search(pick):
                best = min(((d, lift) for d in range(-90, 91, 6) for lift in lifts), key=lambda c: pick(*c)[1])
                return min(((d, best[1]) for d in range(best[0] - 5, best[0] + 6)), key=lambda c: pick(*c)[1])

            if follow:
                pick = lambda d, lift: solve_side(local, side, i, d, obstacles, b["hint"], False, lift=lift, depth=b["depth"],
                                                  orient=b["orient"], forearm=b["forearm"])
                best = search(pick)
                entry[side]["follow"] = {"angle": float(best[0]), "lift": best[1]}
                follow_facts = pick(*best)[2]
            if w > 0:
                pick = lambda d, lift: solve_side(local, side, i, d, obstacles, b["hint"], True, spec["gap"], lift)
                best = search(pick)
                entry[side]["contact"] = {"angle": float(best[0]), "lift": best[1]}
                contact_facts = pick(*best)[2]
            facts = contact_facts if contact_facts is not None and (w >= 0.5 or follow_facts is None) else follow_facts
            if facts is None:
                # This arm is left to the video here; it still blocks the arms listed after it.
                video = Pose(solver, local)
                obstacles.append((video.bone(f"lowerarm01.{side}")[1], video.bone(f"wrist.{side}")[1]))
            else:
                obstacles.append((facts["elbow"], facts["wrist"]))
        plan[i] = entry
    # Smooth the chosen angles and lifts over time so the elbows do not hop between neighbouring optima.
    for side in order:
        for mode, keys in (("follow", ("angle", "lift")), ("contact", ("angle", "lift"))):
            idx = [i for i in active if mode in plan[i][side]]
            for key in keys:
                raw = [plan[i][side][mode][key] for i in idx]
                for k, i in enumerate(idx):
                    window = [(4 - abs(k - j), raw[j]) for j in range(max(0, k - 3), min(len(raw), k + 4)) if abs(idx[j] - i) <= 3]
                    plan[i][side][mode][f"smooth_{key}"] = sum(wt * v for wt, v in window) / sum(wt for wt, _ in window)

    # Pass 2: solve with the smoothed values, blend follow and contact by the contact weight, write tracks.
    def blend(a, b, w):
        return a.slerp(b, w) if a.dot(b) >= 0 else a.slerp(-b, w)

    stats = []
    for i in active:
        local, base = video_state(i)
        final, obstacles, row = with_clavicles(dict(local), i), [], {"t": round(times[i], 3)}
        if protract:
            for s in order:
                tracks[f"clavicle.{s}"][i] = final[f"clavicle.{s}"]
        for spec in specs:
            side, w = spec["side"], weights[spec["side"]][i]
            p, b = plan[i][side], base[side]
            res_f = res_c = facts_f = facts_c = None
            if "follow" in p:
                res_f, _, facts_f = solve_side(final, side, i, p["follow"]["smooth_angle"], obstacles, b["hint"], False,
                                               lift=p["follow"]["smooth_lift"], depth=b["depth"], orient=b["orient"], forearm=b["forearm"])
            if "contact" in p:
                res_c, _, facts_c = solve_side(final, side, i, p["contact"]["smooth_angle"], obstacles, b["hint"], True,
                                               spec["gap"], p["contact"]["smooth_lift"])
            for name in set(res_f or {}) | set(res_c or {}):
                if res_f is not None and res_c is not None:
                    q = blend(res_f[name], res_c[name], w)
                elif res_f is not None:
                    q = blend(tracks[name][i], res_f[name], follow_weight[side][i])
                else:
                    q = blend(tracks[name][i], res_c[name], w)
                tracks[name][i] = q
                final[name] = q
            result = Pose(solver, final)
            elbow, wrist = result.bone(f"lowerarm01.{side}")[1], result.bone(f"wrist.{side}")[1]
            obstacles.append((elbow, wrist))
            facts = facts_c if res_c is not None and (w >= 0.5 or res_f is None) else facts_f
            if facts is None:
                continue
            row[side] = {"contact_weight": round(w, 2),
                         "wrist_image_error_cm": round(100 * math.hypot(wrist.x - wrist_xz[side][i][0], wrist.z - wrist_xz[side][i][1]), 2),
                         "elbow_image_error_cm": round(100 * math.hypot(elbow.x - elbow_xz[side][i][0], elbow.z - elbow_xz[side][i][1]), 2),
                         **{k: v for k, v in facts.items() if k not in ("elbow", "wrist")}}
        stats.append(row)
    if follow:
        # Frame-by-frame solves outside the contact window still flicker between neighbouring elbow
        # solutions; a light pass over the result evens them out. Stats above are before this pass.
        for name in names:
            tracks[name] = smooth(align(tracks[name]), 2)
    return {"torso_mesh": torso.name, "torso_faces": torso.faces, "image_reference": ref, "follow": follow, "flex_deg": flex_deg,
            "hand_up": up, "clavicle_protraction_deg": protract, "smoothed_after_radius": 2 if follow else 0, "frames": stats}


# ---------- fingertips: thumb pinch and mouth contact ----------

def window_weights(times, a, b, ramp=0.1):
    """Eased weight per frame: 1 inside [a, b], easing to 0 over ``ramp`` seconds outside."""
    out = []
    for t in times:
        w = min(1.0, (t - (a - ramp)) / ramp, ((b + ramp) - t) / ramp)
        out.append(ease(max(0.0, w)) if a - ramp <= t <= b + ramp else 0.0)
    return out


def blend_into(tracks, i, local, weight):
    for name, q in local.items():
        cur = tracks[name][i]
        tracks[name][i] = cur.slerp(q, weight) if cur.dot(q) >= 0 else cur.slerp(-q, weight)


def fingertip_centre(pose, side):
    """Mean of the thumb, index and middle fingertips, as MediaPipe landmarks 4, 8 and 12."""
    return sum((pose.tail(f"finger{k}-3.{side}") for k in (1, 2, 3)), Vector()) / 3


def apply_thumb_pinch(solver, tracks, frames, side, window):
    """Bend the thumb so its tip meets the index and middle fingertips, as in a bunched hand.

    MediaPipe loses the thumb behind the other fingers, and the hand-shape presets only move the thumb
    in the plane of the palm. Here the thumb is solved as two links: the first segment, then the last two
    straight, pointing at the fingertips; the knuckle bows toward the back of the hand.
    """
    s = side
    chain = [f"finger1-{k}.{s}" for k in (1, 2, 3)]
    for name in chain:
        tracks.setdefault(name, [Quaternion() for _ in frames])
    h, t = solver.head, solver.tail
    l1 = (h[chain[1]] - h[chain[0]]).length
    l23 = (h[chain[2]] - h[chain[1]]).length + (t[chain[2]] - h[chain[2]]).length
    weights = window_weights([f["t"] for f in frames], *window)
    gaps = []
    for i, w in enumerate(weights):
        if w <= 0:
            continue
        local = {name: track[i] for name, track in tracks.items()}
        pose = Pose(solver, local)
        p0 = pose.bone(chain[0])[1]
        target = (pose.tail(f"finger2-3.{s}") + pose.tail(f"finger3-3.{s}")) / 2
        u = target - p0
        d = max(abs(l1 - l23) + 1e-4, min(u.length, l1 + l23 - 1e-4))
        u.normalize()
        back = -palm_frame(pose, s)[1]
        pole = back - u * back.dot(u)
        if pole.length < 1e-6:
            continue
        pole.normalize()
        cos_a = (l1 * l1 + d * d - l23 * l23) / (2 * l1 * d)
        knuckle = p0 + (u * cos_a + pole * math.sqrt(max(0.0, 1 - cos_a * cos_a))) * l1
        dirs = [(knuckle - p0).normalized(), (p0 + u * d - knuckle).normalized()]
        dirs.append(dirs[1])
        parent = pose.bone(f"wrist.{s}")[0]
        out = {}
        for bone, direction in zip(chain, dirs):
            m_id = solver.identity_matrix(bone, parent)
            m_b = unit_from(m_id.col[1].to_3d().normalized(), direction) @ m_id
            out[bone] = solver.local(bone, parent, m_b)
            parent = m_b
        blend_into(tracks, i, out, w)
        result = Pose(solver, {**local, **out})
        gaps.append((result.tail(chain[2]) - target).length)
    return {"side": side, "window": list(window), "frames": len(gaps),
            "thumb_tip_to_fingertips_cm_max": round(100 * max(gaps), 2) if gaps else None}


def apply_mouth_contact(solver, tracks, frames, side, window, forward_cm=1.0, relax=0.4):
    """Move the wrist so the avatar's own fingertip centre sits on the middle of its lips.

    The earlier mouth anchoring places the wrist from the landmark hand, whose fingertips differ from
    the avatar's after a hand-shape preset, so the avatar's fingertips landed on the lower lip and chin.
    The lip point is the tail of ``oris05`` (where the lips meet), ``forward_cm`` in front along the
    head's facing, so it follows the head. Moving the wrist while holding the hand's orientation bends the
    wrist further, so ``relax`` (0..1) of the bend away from the forearm line is taken out, keeping twist.
    The elbow keeps its side.
    """
    s = side
    for name in (f"{b}.{s}" for b in ARM):
        tracks.setdefault(name, [Quaternion() for _ in frames])
    weights = window_weights([f["t"] for f in frames], *window, ramp=0.15)

    def lip_point(pose):
        turn = pose.bone("head")[0] @ solver.rest["head"].transposed()
        return pose.tail("oris05") + turn @ Vector((0.0, -forward_cm / 100, 0.0))

    errors, bends = [], []
    for i, w in enumerate(weights):
        if w <= 0:
            continue
        local = {name: track[i] for name, track in tracks.items()}
        final = dict(local)
        hint = Pose(solver, local).bone(f"lowerarm01.{s}")[1]
        for step in range(4):
            pose = Pose(solver, final)
            orient = pose.bone(f"wrist.{s}")[0]
            straight = solver.identity_matrix(f"wrist.{s}", pose.bone(f"lowerarm02.{s}")[0])
            unbend = orient.col[1].to_3d().rotation_difference(straight.col[1].to_3d())
            # Unbend once; later passes only re-aim the wrist.
            orient = Quaternion().slerp(unbend, relax if step == 0 else 0.0).to_matrix() @ orient
            target = pose.bone(f"wrist.{s}")[1] + (lip_point(pose) - fingertip_centre(pose, s))
            final.update(solve_arm_to(solver, final, s, target, hint, orient))
            # Re-aim the wrist after the hand turned, so the fingertips land on the lip point.
            pose = Pose(solver, final)
            target = pose.bone(f"wrist.{s}")[1] + (lip_point(pose) - fingertip_centre(pose, s))
            final.update(solve_arm_to(solver, final, s, target, hint, pose.bone(f"wrist.{s}")[0]))
        pose = Pose(solver, final)
        errors.append((fingertip_centre(pose, s) - lip_point(pose)).length)
        bends.append(wrist_bend(solver, final, s)[0])
        blend_into(tracks, i, {k: v for k, v in final.items() if k.endswith(f".{s}") and k.split(".")[0] in ARM}, w)
    return {"side": side, "window": list(window), "forward_cm": forward_cm, "frames": len(errors),
            "fingertip_to_lip_cm_max": round(100 * max(errors), 2) if errors else None,
            "wrist_bend_deg_max": round(max(bends), 1) if bends else None}


# ---------- main ----------

def main():
    args = arguments()
    if bpy.app.version_string != args.expected_version:
        raise RuntimeError(f"Expected Blender {args.expected_version}, got {bpy.app.version_string}")
    scene = bpy.context.scene
    sign_id = args.sign_id.upper()
    clip = args.clip or f"{sign_id}_MAIN"
    if scene.get("sign_id") != sign_id or scene.get("source_master_sha256") != MASTER_SHA256:
        raise RuntimeError("Input is not a Master Avatar v1 working copy for this sign")
    output = Path(args.output_blend).resolve()
    if output.exists() or output == Path(bpy.data.filepath).resolve():
        raise RuntimeError(f"Refusing to overwrite: {output}")
    if bpy.data.actions.get(clip):
        raise RuntimeError(f"Action already exists: {clip}")
    armature = bpy.data.objects.get("Human.rig")
    if armature is None:
        raise RuntimeError("Human.rig missing")
    before = inventory()

    raw_path = Path(args.raw).resolve()
    raw = json.loads(raw_path.read_text(encoding="utf-8"))
    if raw.get("format") != "vsl-raw-landmarks":
        raise RuntimeError("Unsupported landmark file")
    frames = [f for f in raw["frames"] if args.start - 1e-6 <= f["t"] <= args.end + 1e-6]
    if len(frames) < 2:
        raise RuntimeError("Segment has fewer than 2 frames")
    if abs(raw["fps"] - scene.render.fps) > 1e-6:
        raise RuntimeError(f"Landmarks sampled at {raw['fps']} FPS, scene is {scene.render.fps}")

    solver = Solver(armature, args.depth_scale, args.arm_mode, args.hand_depth_scale)
    arm_scale = solver.calibrate(frames)
    solver.segment_bounds = (frames[0]["t"], frames[-1]["t"])
    twist = [float(v) for v in args.forearm_twist.split(":")]
    if len(twist) != 2 or min(twist) < 0 or sum(twist) > 1:
        raise RuntimeError("--forearm-twist must be F1:F2 with F1, F2 >= 0 and F1 + F2 <= 1")
    solver.twist_split = tuple(twist)
    for spec in args.handshape:
        parts = spec.split(":")
        if len(parts) not in (2, 4) or parts[0] not in ("L", "R") or parts[1] not in HANDSHAPES:
            raise RuntimeError(f"Invalid --handshape {spec}")
        a, b = (float(parts[2]), float(parts[3])) if len(parts) == 4 else solver.segment_bounds
        solver.handshapes.append((parts[0], parts[1], a, b))
    solved = [solver.solve_frame(f, raw["width"], raw["height"], not args.no_head, args.head_weight) for f in frames]
    names = sorted({name for row in solved for name in row})
    tracks = {}
    coverage = {}
    outliers = {}
    for name in names:
        track = [row.get(name) for row in solved]
        coverage[name] = round(sum(q is not None for q in track) / len(track), 3)
        if args.outlier_deg > 0:
            track, removed = reject_outliers(track, threshold_deg=args.outlier_deg)
            if removed:
                outliers[name] = removed
        tracks[name] = smooth(align(fill_track(track)), args.smooth)

    contact_stats = {}
    if args.contact:
        parts = args.contact.split(":")
        if len(parts) not in (4, 5, 6) or parts[:2] != ["R", "L"]:
            raise RuntimeError("--contact must be R:L:START:END[:GAP_CM[:LEVEL]]")
        gap_cm = float(parts[4]) if len(parts) >= 5 else 2.0
        level = float(parts[5]) if len(parts) == 6 else 0.0
        contact_stats = apply_hand_contact(solver, tracks, frames, (float(parts[2]), float(parts[3])), gap_cm, level, args.contact_thumb_up, args.contact_swivel)
        for name in tracks:
            tracks[name] = align(tracks[name])
    body_stats = {}
    if args.body_contact or args.image_follow:
        specs = []
        for spec in args.body_contact:
            parts = spec.split(":")
            if len(parts) not in (3, 4) or parts[0] not in ("L", "R") or parts[0] in [s["side"] for s in specs]:
                raise RuntimeError(f"Invalid --body-contact {spec}")
            specs.append({"side": parts[0], "window": (float(parts[1]), float(parts[2])),
                          "gap": (float(parts[3]) if len(parts) == 4 else 2.5) / 100})
        for spec in args.image_follow:
            parts = spec.split(":")
            if len(parts) not in (1, 3) or parts[0] not in ("L", "R") or parts[0] in [s["side"] for s in specs]:
                raise RuntimeError(f"Invalid --image-follow {spec}")
            specs.append({"side": parts[0], "window": None, "gap": 0.0,
                          "follow": (float(parts[1]), float(parts[2])) if len(parts) == 3 else None})
        reference = image_reference([f for f in raw["frames"] if f["t"] < args.body_reference_end])
        body_stats = apply_body_contact(solver, tracks, frames, specs, Torso(armature), reference, args.body_flex, args.body_hand_up,
                                        args.body_protract, args.body_follow or bool(args.image_follow))
        for name in tracks:
            tracks[name] = align(tracks[name])
    fingertip_stats = []
    for spec in args.thumb_pinch:
        parts = spec.split(":")
        if len(parts) != 3 or parts[0] not in ("L", "R"):
            raise RuntimeError(f"Invalid --thumb-pinch {spec}")
        fingertip_stats.append(apply_thumb_pinch(solver, tracks, frames, parts[0], (float(parts[1]), float(parts[2]))))
    for spec in args.mouth_contact:
        parts = spec.split(":")
        if len(parts) not in (3, 4) or parts[0] not in ("L", "R"):
            raise RuntimeError(f"Invalid --mouth-contact {spec}")
        fingertip_stats.append(apply_mouth_contact(solver, tracks, frames, parts[0], (float(parts[1]), float(parts[2])),
                                                   float(parts[3]) if len(parts) == 4 else 1.0))
    for name in tracks:
        tracks[name] = align(tracks[name])
    wrist_limited = {}
    if args.wrist_limit > 0:
        for name in ("wrist.L", "wrist.R"):
            if name in tracks:
                tracks[name], wrist_limited[name] = limit_swing(tracks[name], args.wrist_limit)

    # Timeline: frame 1 neutral, ease into the first solved pose, play the segment, ease back to neutral.
    n = len(frames)
    start = 1 + args.lead_in
    last = start + n - 1 + args.lead_out
    identity = Quaternion()
    action = bpy.data.actions.new(clip)
    armature.animation_data_create()
    # Facial Morph Targets live on the body's Shape Keys: one Action with an OBJECT slot and a KEY slot.
    # Every core NMM_ target is keyed to 0. Without keys the GLB exporter writes the Shape Key values of
    # its session as the default morph weights, which came out as 1 for all six targets, and the web
    # viewer then shows every expression at once.
    body = bpy.data.objects.get("Human")
    if body is None or body.data.shape_keys is None:
        raise RuntimeError("Human Shape Keys missing")
    shape_keys = body.data.shape_keys
    object_slot = action.slots.new(id_type="OBJECT", name=armature.name)
    key_slot = action.slots.new(id_type="KEY", name=shape_keys.name)
    armature.animation_data.action = action
    armature.animation_data.action_slot = object_slot
    shape_keys.animation_data_create().action = action
    shape_keys.animation_data.action_slot = key_slot
    keyed = 0
    for name, track in tracks.items():
        values = {1: identity}
        for k in range(1, args.lead_in):
            values[1 + k] = identity.slerp(track[0], ease(k / args.lead_in))
        for i, q in enumerate(track):
            values[start + i] = q
        half = 0 if args.direct_return else args.lead_out // 2
        for k in range(1, args.lead_out):
            if k <= half:
                # Lower the hands back to the signer's own resting pose first, so the hand does not sweep across the face.
                values[start + n - 1 + k] = track[-1].slerp(track[0], ease(k / half))
            else:
                values[start + n - 1 + k] = (track[0] if half else track[-1]).slerp(identity, ease((k - half) / (args.lead_out - half)))
        values[last] = identity
        series = align([values[f] for f in sorted(values)])
        frames_sorted = sorted(values)
        data_path = f'pose.bones["{name}"].rotation_quaternion'
        for component in range(4):
            fcurve = action.fcurve_ensure_for_datablock(armature, data_path, index=component, group_name=name)
            fcurve.keyframe_points.add(len(frames_sorted))
            co = []
            for f, q in zip(frames_sorted, series):
                co.extend((float(f), float(q[component])))
            fcurve.keyframe_points.foreach_set("co", co)
            for point in fcurve.keyframe_points:
                point.interpolation = "LINEAR"
            fcurve.update()
            keyed += len(frames_sorted)

    for name in CORE_NMM:
        fcurve = action.fcurve_ensure_for_datablock(shape_keys, f'key_blocks["{name}"].value', index=0, group_name=name)
        fcurve.keyframe_points.add(2)
        fcurve.keyframe_points.foreach_set("co", (1.0, 0.0, float(last), 0.0))
        for point in fcurve.keyframe_points:
            point.interpolation = "LINEAR"
        fcurve.update()

    scene.frame_start = 1
    scene.frame_end = last
    scene["sign_pipeline_status"] = "IN_PRODUCTION"
    scene["animation_method"] = "MEDIAPIPE_HOLISTIC_GEOMETRIC_RETARGET_DRAFT"
    scene["animation_source_landmarks_sha256"] = sha256_file(raw_path)
    scene["animation_source_media"] = raw.get("source")
    scene["animation_source_segment_seconds"] = [args.start, args.end]
    scene.frame_set(1)
    bpy.context.view_layer.update()
    neutral = neutral_state()
    after = inventory()
    # Only the new clip may differ; rig, bindings, geometry, transforms and Morph Targets must stay identical.
    rig_unchanged = {k: v for k, v in before.items() if k != "actions"} == {k: v for k, v in after.items() if k != "actions"}
    if not rig_unchanged or sorted(after["actions"]) != sorted(before["actions"] + [clip]):
        raise RuntimeError("Retarget changed the rig inventory")
    if neutral["pose_non_identity"]:
        raise RuntimeError(f"Frame 1 is not neutral: {neutral['pose_non_identity'][:5]}")

    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(output), check_existing=False)
    write_json(args.report, {
        "schema_version": 1,
        "artifact": "sign_landmark_retarget",
        "status": "PASS",
        "classification": "SIGN_PRODUCTION_CANDIDATE",
        "linguistic_status": "NOT YET TESTED",
        "method": scene["animation_method"],
        "blender_version": bpy.app.version_string,
        "sign_id": sign_id,
        "clip": clip,
        "landmarks": {"path": raw_path.name, "sha256": scene["animation_source_landmarks_sha256"], "source_media": raw.get("source"), "fps": raw["fps"]},
        "segment_seconds": [args.start, args.end],
        "segment_frames": n,
        "return_via_first_pose": not args.direct_return,
        "timeline": {"frame_start": 1, "motion_start": start, "motion_end": start + n - 1, "frame_end": last, "lead_in": args.lead_in, "lead_out": args.lead_out},
        "smoothing_radius": args.smooth,
        "depth_scale": args.depth_scale,
        "arm_mode": args.arm_mode,
        "hand_depth_scale": args.hand_depth_scale,
        "hand_contact": {"spec": args.contact, "thumb_up": args.contact_thumb_up, "elbow_swivel": args.contact_swivel, **contact_stats} if args.contact else None,
        "body_contact": {"specs": args.body_contact, "image_follow": args.image_follow, **body_stats} if (args.body_contact or args.image_follow) else None,
        "fingertip_constraints": fingertip_stats or None,
        "nmm_keys": {"targets": list(CORE_NMM), "value": 0.0, "frames": [1, last]},
        "outlier_threshold_deg": args.outlier_deg,
        "forearm_twist_split": list(solver.twist_split),
        "wrist_limit_deg": args.wrist_limit,
        "wrist_frames_limited": wrist_limited,
        "outliers_removed": outliers,
        "handshape_overrides": [{"side": h[0], "shape": h[1], "seconds": [h[2], h[3]], "flex_degrees": HANDSHAPES[h[1]]["flex"], "spread": HANDSHAPES[h[1]]["spread"]} for h in solver.handshapes],
        "frames_with_mouth_anchor": sum(1 for w in solver.face_weights if w > 0.5),
        "frames_with_mouth_contact": solver.contact_frames,
        "arm_scale": arm_scale,
        "head_weight": 0.0 if args.no_head else args.head_weight,
        "animated_bones": len(tracks),
        "keyframes_written": keyed,
        "solved_coverage": coverage,
        "rig_inventory_unchanged": rig_unchanged,
        "neutral_frame_1": not neutral["pose_non_identity"],
        "output": {"path": str(output), "sha256": sha256_file(output)},
    })
    print(f"PASS landmark retarget: {clip} frames 1-{last}, {len(tracks)} bones -> {output}")


if __name__ == "__main__":
    main()
