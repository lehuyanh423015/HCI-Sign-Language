import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { AnimationMixer, Matrix4, Object3D, Quaternion, Vector3, VectorKeyframeTrack, QuaternionKeyframeTrack, AnimationClip, LoopOnce, InterpolateDiscrete } from 'three';

const [assetDir, outputDir, option] = process.argv.slice(2);
if (!assetDir || !outputDir) throw new Error('Usage: node tools/retarget-sign-drafts.mjs <sign asset directory> <output directory>');
if (option && !['--pilot-s002-s003', '--centered-s002-s003'].includes(option)) throw new Error('Unknown option: ' + option);
const digits = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const sides = ['L', 'R'];
const pilot = option === '--pilot-s002-s003' || option === '--centered-s002-s003';
const centeredPilot = option === '--centered-s002-s003';
const drafts = pilot ? ['S002', 'S003'] : ['S004', 'S005', 'S006'];
const position = (node) => node.getWorldPosition(new Vector3());
const orientation = (node) => node.getWorldQuaternion(new Quaternion());

function load(file) {
  const bytes = readFileSync(file);
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2) throw new Error('Expected GLB 2');
  const end = 20 + bytes.readUInt32LE(12);
  return { json: JSON.parse(bytes.subarray(20, end)), bin: bytes.subarray(end + 8) };
}

function skeleton(json) {
  const model = new Object3D();
  const nodes = json.nodes.map((item) => {
    const node = new Object3D();
    node.name = item.name ?? '';
    if (item.matrix) new Matrix4().fromArray(item.matrix).decompose(node.position, node.quaternion, node.scale);
    else {
      node.position.fromArray(item.translation ?? [0, 0, 0]);
      node.quaternion.fromArray(item.rotation ?? [0, 0, 0, 1]);
      node.scale.fromArray(item.scale ?? [1, 1, 1]);
    }
    return node;
  });
  json.nodes.forEach((item, index) => (item.children ?? []).forEach((child) => nodes[index].add(nodes[child])));
  nodes.filter((node) => !node.parent).forEach((node) => model.add(node));
  const named = new Map(nodes.map((node) => [node.name, node]));
  return {
    model, nodes,
    get(name) {
      const bone = named.get(name);
      if (!bone) throw new Error(`Missing bone ${name}`);
      return bone;
    },
  };
}

function animation(file, id, rig) {
  const source = file.json.animations.find((clip) => clip.name === id + '_MAIN');
  if (!source) throw new Error('Missing source clip for ' + id);
  function floats(index, size) {
    const a = file.json.accessors[index];
    const view = file.json.bufferViews[a.bufferView];
    if (a.componentType !== 5126 || view.byteStride || a.sparse) throw new Error('Expected packed float animation');
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return Float32Array.from({ length: a.count * size }, (_, i) => file.bin.readFloatLE(start + i * 4));
  }
  // Morph-weight channels only hold the source face at neutral; the target rigs keep their own face.
  const tracks = source.channels.filter(({ target }) => target.path !== 'weights').map(({ sampler, target }) => {
    const { input, output, interpolation = 'LINEAR' } = source.samplers[sampler];
    if (interpolation !== 'LINEAR' && interpolation !== 'STEP') throw new Error('Unsupported interpolation');
    const property = { rotation: 'quaternion', translation: 'position', scale: 'scale' }[target.path];
    if (!property) throw new Error('Unsupported target ' + target.path);
    const name = rig.nodes[target.node].uuid + '.' + property;
    if (property === 'quaternion') return new QuaternionKeyframeTrack(name, floats(input, 1), floats(output, 4),
      interpolation === 'STEP' ? InterpolateDiscrete : undefined);
    return new VectorKeyframeTrack(name, floats(input, 1), floats(output, 3),
      interpolation === 'STEP' ? InterpolateDiscrete : undefined);
  });
  return new AnimationClip(source.name, -1, tracks);
}

function palm(wrist, index, pinky) {
  const a = position(index);
  const b = position(pinky);
  const across = a.clone().sub(b).normalize();
  const normal = new Vector3().crossVectors(across, a.add(b).multiplyScalar(0.5).sub(position(wrist))).normalize();
  const along = new Vector3().crossVectors(normal, across);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, along, normal));
}

function armFor(rig, format, side) {
  const source = format === 'source', snow = format === 'khang';
  const name = (raw, snowName, vrmName) => rig.get(source ? `${raw}.${side}`
    : snow ? `DEF-${snowName}.${side}` : `J_Bip_${side}_${vrmName}`);
  const upper = name('upperarm01', 'UpperArm_1', 'UpperArm');
  const lower = name('lowerarm01', 'Forearm_1', 'LowerArm');
  const hand = name('wrist', 'Wrist', 'Hand');
  const fingers = digits.map((digit, index) => [1, 2, 3].map((joint) =>
    name(`finger${index + 1}-${joint}`, `Finger_${digit}${joint}`, `${digit === 'Pinky' ? 'Little' : digit}${joint}`)));
  const palmNodes = [hand, fingers[1][0], fingers[4][0]];
  const carpals = snow ? digits.slice(1).map((digit) =>
    rig.nodes.find((node) => node.name === `DEF-Finger_${digit}_Carpal.${side}`)).filter(Boolean) : [];
  // Khang's forearm has a second, distal twist bone between the forearm and the wrist.
  const twist = snow ? rig.nodes.find((node) => node.name === `DEF-Forearm_2.${side}`) ?? null : null;
  return { upper, lower, hand, fingers, palmNodes, carpals, twist };
}

// The baked QIPEDC W01497B draft starts at source time 0.15 s.
// Ease into the existing hand-contact window and release with the source motion.
// Per-sign fixes on Linh. rest: wrist [from the midline, height, in front] in metres (glTF) of a natural
// rest held until restIn starts and again after restOut ends (seconds of the clip), replacing Master's reset
// pose (hands on the hips). elbow: which arms (0 left, 1 right) bend early and how far while signing
// (degrees), rising over `in` and falling over `out`. S005 only: fistDrop lowers the crossed fists (metres);
// while the arms are crossed the elbows aim at crossElbow [from the midline, below the shoulder, in front]
// (metres; the outer left arm `outerAhead` further in front), as in Master's S005 where the upper arms hang
// close to the body and the forearms cross steeply.
const LINH_STYLES = {
  S004: { rest: [0.24, 0.78, 0.12], restIn: [0.15, 0.45], restOut: [1.85, 2.35],
    elbow: { sides: [1], up: 90, in: [0.30, 0.60], out: [1.75, 2.10] } },
  S005: { rest: [0.24, 0.78, 0.12], restIn: [0.30, 0.65], restOut: [2.20, 2.65],
    elbow: { sides: [0, 1], up: 90, in: [0.40, 0.75], out: [2.05, 2.45] },
    fistDrop: Number(process.env.S005_FIST_DROP ?? 0),
    crossElbow: (process.env.S005_CROSS_ELBOW ?? '0.17,0.24,0.08').split(',').map(Number), outerAhead: Number(process.env.S005_OUTER_AHEAD ?? 0.05),
    chestGap: Number(process.env.S005_CHEST_GAP ?? 0.045), fist: true,
    // Head, torso, shoulders and face follow the signer (S005_FACE_POSTURE below). headScale scales the three head
    // angles and bowScale the bow alone: with the full 29 degrees Linh's thick fringe hid her closed eyes and
    // her smile, at 0.75 (about 22 degrees) both stay in view. hunch is the share of the bow taken by the chest;
    // shoulder [raise, forward] turns the measured shoulder raise and narrowing (fractions of her shoulder
    // width) into moving the shoulder joints up and forward.
    posture: { headScale: Number(process.env.S005_HEAD_SCALE ?? 1), bowScale: Number(process.env.S005_BOW_SCALE ?? 0.75), hunch: Number(process.env.S005_HUNCH ?? 0.2),
      shoulder: (process.env.S005_SHOULDER ?? '0.5,0.8').split(',').map(Number) } },
  // S006: the left arm rests the whole clip; while signing the right elbow aims at liftElbow [out from the
  // shoulder, below it, in front with the hand low, in front with the hand at the mouth] (metres), low beside
  // the body as in the reference video W00042: behind the body line while the forearm points forward at
  // the belly, in front of the chest once the hand reaches the mouth.
  S006: { rest: [0.24, 0.78, 0.12], restIn: [0.25, 0.55], restOut: [1.30, 1.58], alwaysRest: [0],
    elbow: { sides: [1], up: 100, in: [0.30, 0.60], out: [1.20, 1.50] },
    // After the lips the fingertips slide down to the chin by chin.drop (metres) over chin.in and stay there
    // until chin.release, as in W00042 (mouth about 2.00 to 2.10 s, chin about 2.15 to 2.35 s).
    chin: { drop: 0.035, in: [0.92, 1.02], release: (process.env.S006_CHIN_RELEASE ?? '1.10,1.45').split(',').map(Number) },
    liftElbow: (process.env.S006_LIFT_ELBOW ?? '0.08,0.22,-0.05,0.14').split(',').map(Number),
    liftElbowIn: (process.env.S006_LIFT_IN ?? '0.30,0.60').split(',').map(Number), bunch: [1],
    // While the hand is at the mouth the right shoulder joint drops and moves back by shoulderDrop [down,
    // back] (metres): Linh's mouth is only about 15 cm from her shoulder joint, so the elbow otherwise
    // folds to about 140 degrees and her sleeve collapses into a point at the elbow.
    shoulderDrop: (process.env.S006_SHOULDER_DROP ?? '0.05,0.03').split(',').map(Number),
    // Both wrists stay within 5 degrees of the forearm line, at the mouth too.
    wristLimit: 5,
    // Played twice as slowly as the source (review of 2026-12-05: too fast to follow): the viewer's 1x now
    // shows the former 0.5x and its 0.5x the former 0.25x. Only the key times stretch, the poses stay.
    timeScale: Number(process.env.S006_TIME_SCALE ?? 2) },
};

// Front of Khang's shirt at rest, from the highest forward (glTF +z) vertex of his body and shirt meshes
// within 1.2 cm of each grid point; the collar opening above 1.36 m is left out.
const KHANG_CHEST = {
  xs: [-0.16, -0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12, 0.16],
  ys: [1.36, 1.33, 1.30, 1.27, 1.24, 1.21],
  depth: [
    [0.069, 0.080, 0.099, 0.102, 0.105, 0.102, 0.099, 0.080, 0.069],
    [0.081, 0.099, 0.109, 0.117, 0.119, 0.117, 0.109, 0.099, 0.081],
    [0.080, 0.108, 0.120, 0.128, 0.129, 0.128, 0.120, 0.108, 0.080],
    [0.084, 0.114, 0.130, 0.140, 0.141, 0.140, 0.130, 0.114, 0.084],
    [0.066, 0.115, 0.138, 0.146, 0.148, 0.146, 0.138, 0.115, 0.066],
    [0.038, 0.104, 0.138, 0.148, 0.150, 0.148, 0.138, 0.104, 0.038],
  ],
};

// Per-sign fixes on Khang (review of 2026-12-05). He keeps the source arm paths; his own fist (S005) and
// bunched hand (S006) take over the fingers between shapeIn and shapeOut (seconds of the clip). S004 had no
// remark and keeps the plain retarget.
const KHANG_STYLES = {
  // S005: the crossed fists keep the source path near his collarbones, as in W03373B, lowered by fistDrop
  // (metres) so his chin clears them when he bows. The inner (right) fist lay 4 cm inside his left shoulder:
  // each fist centre stays at least chestGap in front of his measured shirt. Pressing both fists onto the
  // chest as on Linh pushed the outer arm 8 cm forward to clear the inner forearm, like a boxing guard.
  S005: { shapeIn: [0.30, 0.65], shapeOut: [2.20, 2.65], fist: true, chest: KHANG_CHEST,
    fistDrop: Number(process.env.KHANG_FIST_DROP ?? 0.03), chestGap: Number(process.env.KHANG_CHEST_GAP ?? 0.02),
    // Head and face (recordHeadFace): bowScale as on Linh; the upper lids turn down lidClose degrees with
    // the eyes fully closed, the lower ones up lidRaise, plus squint with the smile; the mouth corners move
    // corner [out, up, back] (metres) and the cheeks rise `cheek` at the full smile.
    headFace: { headScale: Number(process.env.KHANG_HEAD_SCALE ?? 1), bowScale: Number(process.env.KHANG_BOW_SCALE ?? 0.75),
      lidClose: Number(process.env.KHANG_LID_CLOSE ?? 46), lidRaise: Number(process.env.KHANG_LID_RAISE ?? 10), squint: 6,
      corner: (process.env.KHANG_CORNER ?? '0.003,0.007,0.003').split(',').map(Number), cheek: 0.003 } },
  // His palm is wider than Linh's: the index, ring and little fingers turn further toward the middle one
  // (bunchGather, degrees per finger from the thumb) so all four fingertips meet the thumb.
  S006: { shapeIn: [0.25, 0.55], shapeOut: [1.30, 1.58], bunch: [1],
    bunchGather: (process.env.KHANG_BUNCH_GATHER ?? '0,25,0,25,45').split(',').map(Number),
    timeScale: Number(process.env.S006_TIME_SCALE ?? 2) },
};

// Share of the turn toward the raised direction for the thumb metacarpal in S004 on Linh.
// S005 "yêu" in W03373B: the signer bows and tilts her head, closes her eyes and smiles while hugging, from
// her MediaPipe landmarks (face mesh, pose, face blendshapes), smoothed over 7 frames and sampled every 0.1 s
// of the clip (video time = clip time + 0.7 s). Columns: head bow, head tilt toward her left shoulder, head
// turn toward her left (degrees, against her pose before 1.0 s of the video); eyes closed (eyeBlink and
// eyeSquint) and smile (mouthSmile), 0 to 1; shoulders raised and shoulder line narrowed (% of the shoulder
// width); shoulder line tilted down to her left (degrees).
const S005_FACE_POSTURE = [
  [0.6, -0.2, 0.4, 0, 0, 0, -0.3, 0], [0.2, -0.3, 0.3, 0.01, 0, 0.2, -0.5, 0], [-0.1, -0.3, 0.1, 0.01, 0, 0.3, -0.6, 0],
  [-0.2, -0.1, -0.1, 0.03, 0, 0.4, -0.6, 0], [-0.8, 0.8, -1.0, 0.05, 0, 0.7, -0.5, 0.3], [-1.8, 2.4, -3.3, 0.12, 0, 1.7, 0, 0.9],
  [-2.0, 5.1, -6.8, 0.27, 0, 3.0, 0.6, 2.1], [-0.7, 9.2, -10.4, 0.48, 0, 4.7, 1.0, 4.1], [1.9, 14.3, -11.1, 0.71, 0.07, 6.7, 1.4, 6.6],
  [5.6, 18.5, -5.6, 0.90, 0.41, 7.9, 1.6, 8.2], [10.1, 19.0, 5.4, 1.00, 0.79, 8.3, 1.7, 8.7], [15.7, 14.4, 14.3, 0.99, 0.94, 7.7, 1.2, 8.7],
  [22.4, 11.4, 14.5, 0.96, 0.99, 5.9, 1.2, 8.6], [27.5, 13.5, 10.3, 0.92, 0.99, 4.0, 1.9, 8.3], [29.1, 15.2, 9.9, 0.82, 0.95, 2.9, 2.5, 8.1],
  [28.6, 14.5, 10.9, 0.71, 0.90, 2.6, 2.2, 8.1], [27.7, 14.5, 10.4, 0.60, 0.86, 2.3, 2.1, 8.3], [26.5, 14.9, 9.3, 0.51, 0.86, 2.2, 2.1, 8.5],
  [23.7, 14.4, 8.1, 0.44, 0.88, 2.7, 2.1, 8.4], [18.9, 13.2, 7.1, 0.35, 0.87, 4.1, 2.2, 8.4], [13.3, 11.4, 6.4, 0.21, 0.81, 5.7, 2.0, 8.6],
  [9.0, 9.2, 6.0, 0.11, 0.70, 6.7, 1.6, 8.8], [5.8, 6.9, 5.9, 0.06, 0.58, 7.2, 1.1, 9.1], [3.5, 4.8, 5.9, 0.03, 0.50, 7.2, 0.7, 8.2],
  [2.2, 2.8, 5.3, 0, 0.51, 6.2, 0.8, 6.1], [1.4, 1.1, 4.2, 0, 0.47, 4.2, 1.0, 4.0], [1.0, -0.2, 3.0, 0, 0.39, 2.5, 0.7, 2.6],
  [0.8, -1.1, 2.1, 0, 0.40, 1.6, -0.1, 1.7], [1.0, -1.3, 1.5, 0, 0.38, 1.1, -0.5, 1.3],
];

// Catmull-Rom through rows sampled every `step` seconds.
function sampleRows(rows, step, time) {
  const x = Math.min(Math.max(time / step, 0), rows.length - 1);
  const i = Math.min(Math.floor(x), rows.length - 2), u = x - i;
  const row = (k) => rows[Math.min(Math.max(k, 0), rows.length - 1)];
  return row(i).map((_, c) => {
    const [a, b, d, e] = [row(i - 1)[c], row(i)[c], row(i + 1)[c], row(i + 2)[c]];
    return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
  });
}

const THUMB_UP_SHARE = Number(process.env.THUMB_UP_SHARE ?? 0.5);
// How far the raised thumb's phalanges follow the metacarpal instead of the raised direction (0 to 1).
const THUMB_PHALANX_FOLLOW = Number(process.env.THUMB_PHALANX_FOLLOW ?? 0.5);
// Share by which Linh's thumb end joint moves toward the middle one (the middle joint moves half), in the
// signs with a LINH_STYLES entry.
const THUMB_SHORTEN = Number(process.env.THUMB_SHORTEN ?? 0.3);
// Share of the forearm-to-hand twist that Linh's forearm takes over from her wrist.
const FOREARM_TWIST = Number(process.env.FOREARM_TWIST ?? 1);
// How far outside the curled index and middle fingers Linh's thumb lies in a fist (metres).
const THUMB_FIST_OUT = 0.012;
// Least flexion, in degrees, of each raised-thumb joint toward the knuckles: the thumb never bends back.
const THUMB_MIN_FLEX = 3;

function s004ContactWeight(time) {
  const progress = Math.max(0, Math.min(1, (time - 0.30) / 0.15, (1.62 - time) / 0.15));
  return progress * progress * (3 - 2 * progress);
}

// Front of Linh's chest at rest, measured by ray casts on her Body mesh in Blender: how far forward the
// surface is, in metres (glTF -z), by height (rows, glTF y) and across the body (columns, glTF x).
const LINH_CHEST = {
  xs: [-0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12],
  ys: [1.27, 1.24, 1.21, 1.18, 1.15, 1.12, 1.08],
  depth: [
    [0.025, 0.021, -0.008, 0.015, -0.008, 0.021, 0.025],
    [0.049, 0.053, 0.045, 0.056, 0.045, 0.053, 0.049],
    [0.066, 0.076, 0.071, 0.074, 0.071, 0.076, 0.066],
    [0.079, 0.098, 0.101, 0.090, 0.101, 0.098, 0.079],
    [0.084, 0.108, 0.121, 0.102, 0.121, 0.108, 0.084],
    [0.081, 0.111, 0.129, 0.106, 0.122, 0.111, 0.081],
    [0.076, 0.106, 0.117, 0.119, 0.117, 0.106, 0.076],
  ],
};

// Linh's torso including cardigan and hips, measured on her Body mesh at rest: for each height (glTF y),
// half width across, and the back and front of the body (forward distance, glTF -z).
const LINH_TORSO = [
  [0.75, 0.155, -0.105, 0.085], [0.80, 0.155, -0.100, 0.095], [0.85, 0.160, -0.100, 0.125],
  [0.90, 0.158, -0.122, 0.133], [0.95, 0.150, -0.115, 0.125], [1.00, 0.145, -0.108, 0.120],
  [1.05, 0.145, -0.100, 0.117], [1.10, 0.125, -0.095, 0.132], [1.15, 0.105, -0.091, 0.128],
  [1.20, 0.092, -0.088, 0.105], [1.25, 0.092, -0.080, 0.060], [1.30, 0.085, -0.060, 0.020],
];

// How far a sphere of the given radius at p reaches into Linh's torso, in metres (0 when clear).
function linhTorsoDepth(p, radius) {
  const h = p.y;
  if (h < LINH_TORSO[0][0] || h > LINH_TORSO.at(-1)[0]) return 0;
  let i = 0;
  while (i < LINH_TORSO.length - 2 && h > LINH_TORSO[i + 1][0]) i += 1;
  const [h0, ...r0] = LINH_TORSO[i], [h1, ...r1] = LINH_TORSO[i + 1];
  const f = (h - h0) / (h1 - h0);
  const [half, back, front] = r0.map((v, k) => v + (r1[k] - v) * f);
  const a = half + radius, b = (front - back) / 2 + radius, centre = (front + back) / 2;
  const e = Math.hypot(p.x / a, (-p.z - centre) / b);
  return Math.max(0, 1 - e) * Math.min(a, b);
}

function chestFront(chest, x, y) {
  const { xs, ys, depth } = chest;
  const locate = (values, v, falling) => {
    const clamped = falling ? Math.min(values[0], Math.max(values.at(-1), v)) : Math.max(values[0], Math.min(values.at(-1), v));
    let i = 0;
    while (i < values.length - 2 && (falling ? clamped < values[i + 1] : clamped > values[i + 1])) i += 1;
    return [i, (clamped - values[i]) / (values[i + 1] - values[i])];
  };
  const [r, fr] = locate(ys, y, true);
  const [c, fc] = locate(xs, x, false);
  const row = (k) => depth[k][c] * (1 - fc) + depth[k][c + 1] * fc;
  return row(r) * (1 - fr) + row(r + 1) * fr;
}

function easeBetween(time, start, end) {
  const progress = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

function retarget(file, id, base, avatar) {
  const from = skeleton(file.json);
  const to = skeleton(base.json);
  if (avatar === 'linh') from.model.rotateY(Math.PI); // VRM 0 uses -Z as forward.
  const source = sides.map((side) => armFor(from, 'source', side));
  const target = sides.map((side) => armFor(to, avatar, side));
  const center = (arms) => position(arms[0].upper).add(position(arms[1].upper)).multiplyScalar(0.5);
  const targetCenter = center(target);
  const forward = new Vector3(0, 0, avatar === 'linh' ? -1 : 1);
  const mouth = id !== 'S006' ? null : avatar === 'khang'
    ? position(to.get('DEF-OuterLip_Bot_Center')).add(new Vector3(0, 0.005, 0.012))
    // Linh: the lips meet 6.4 cm below the eye bones and their front is 8.7 cm ahead of them, measured
    // on her Face mesh; the target sits 0.7 cm in front so the fingertips rest on the lips.
    : position(to.get('J_Adj_L_FaceEye')).lerp(position(to.get('J_Adj_R_FaceEye')), 0.5)
      .add(new Vector3(0, -0.064, -0.089));
  const sourceWidth = position(source[0].upper).distanceTo(position(source[1].upper));
  const targetWidth = position(target[0].upper).distanceTo(position(target[1].upper));
  const palmSpan = ({ palmNodes: [, index, pinky] }) => position(index).distanceTo(position(pinky));
  const contactScale = palmSpan(target[0]) / palmSpan(source[0]);
  const style = (avatar === 'linh' ? LINH_STYLES : KHANG_STYLES)[id];
  // Linh's measured torso and chest (arm clearance, elbow swing, fists on the chest) do not fit Khang.
  const bodyProxy = avatar === 'linh';
  const mappings = source.map((s, i) => {
    const t = target[i];
    const sourcePalm = palm(...s.palmNodes);
    const targetPalm = palm(...t.palmNodes);
    const inverseHand = orientation(t.hand).invert();
    const handOrigin = position(t.hand);
    const roots = [...t.fingers.map((chain) => chain[0]), ...t.carpals]
      .filter((bone) => bone.parent !== t.hand).map((bone) => ({
        bone, offset: position(bone).sub(handOrigin).applyQuaternion(inverseHand),
        rotation: inverseHand.clone().multiply(orientation(bone)),
      }));
    const segments = [[s.upper, t.upper, t.lower], [s.lower, t.lower, t.hand]].map(([src, dst, end]) => ({
      src, dst, direction: position(end).sub(position(dst)).normalize(),
      offset: orientation(src).invert().multiply(orientation(dst)), rest: orientation(dst),
    }));
    const digitsMap = s.fingers.flat().map((src, index) => {
      const dst = t.fingers.flat()[index];
      return { src, dst, offset: orientation(src).invert().multiply(sourcePalm)
        .multiply(targetPalm.clone().invert()).multiply(orientation(dst)) };
    });
    // Bone-local direction of each thumb segment toward the next joint at rest (the distal one reuses the
    // proximal segment's direction, as it has no child joint), and how far each turns up for a raised thumb:
    // THUMB_UP_SHARE for the metacarpal, the two phalanges fully. With the metacarpal only half way the
    // thumb's base joint bent backwards by 36 degrees on Linh.
    const [thumbBase, thumbMid, thumbTip] = t.fingers[0];
    const thumbAxis = new Map([[thumbBase, thumbMid, THUMB_UP_SHARE], [thumbMid, thumbTip, 1], [thumbTip, thumbTip, 1]].map(([bone, next, share]) => [bone, {
      share, axis: position(next).sub(position(next === bone ? thumbMid : bone)).applyQuaternion(orientation(bone).invert()).normalize() }]));
    // Elbow hinge of the upper arm at rest, with the elbow pointing back: used to roll the upper arm about
    // its own axis from the bend plane of the posed arm.
    const hingeRest = new Vector3().crossVectors(forward.clone().negate(), segments[0].direction).normalize();
    const thumbJoints = [thumbMid, thumbTip].map((bone) => ({ bone, rest: bone.position.clone() }));
    const handRestRelative = orientation(t.lower).invert().multiply(orientation(t.hand));
    const shoulderRest = orientation(t.upper.parent);
    const shoulderReach = position(t.upper).sub(position(t.upper.parent));
    // Linh's own handshapes. At rest her palms face down (VRoid T-pose); each finger joint flexes about the
    // axis that turns the bone toward the palm, in the bone's own frame, starting from its rest rotation.
    const palmar = new Vector3(0, -1, 0);
    // For the knuckle joints of the index, ring and little fingers, also the axis (about the palm normal)
    // that turns the finger toward the middle finger, so the fingertips can gather to one point.
    const middleRoot = position(t.fingers[2][0]);
    const digitRest = new Map(t.fingers.flatMap((chain, c) => chain.map((bone, j) => {
      const next = chain[j + 1];
      const dir = next ? position(next).sub(position(bone)) : position(bone).sub(position(chain[j - 1]));
      const axisWorld = new Vector3().crossVectors(dir.normalize(), palmar).normalize();
      let gather = null;
      if (j === 0 && c !== 0 && c !== 2) {
        const toward = middleRoot.clone().sub(position(bone));
        const sign = Math.sign(new Vector3().crossVectors(palmar, dir).dot(toward)) || 1;
        gather = palmar.clone().multiplyScalar(sign).applyQuaternion(orientation(bone).invert()).normalize();
      }
      // Khang's finger roots hang from the rig root, not from the hand: their parent frame at rest, taken
      // relative to the hand at rest, stands in for a parent that moves with the hand.
      const rootRel = j === 0 && bone.parent !== t.hand ? inverseHand.clone().multiply(orientation(bone.parent)) : null;
      return [bone, { local: bone.quaternion.clone(), axis: axisWorld.applyQuaternion(orientation(bone).invert()).normalize(), gather, rootRel }];
    })));
    return { s, t, roots, segments, digitsMap, thumbAxis, thumbJoints, handRestRelative, shoulderRest, shoulderReach, digitRest, hingeRest,
      hingeRoll: Boolean(style) && avatar === 'linh', twistRest: t.twist?.quaternion.clone(), handOffset: targetPalm.invert().multiply(orientation(t.hand)),
      upperLength: position(t.upper).distanceTo(position(t.lower)), lowerLength: position(t.lower).distanceTo(position(t.hand)),
      ratio: position(t.upper).distanceTo(position(t.lower)) / position(s.upper).distanceTo(position(s.lower)) };
  });
  const clip = animation(file, id, from);
  const mixer = new AnimationMixer(from.model);
  const action = mixer.clipAction(clip).setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  const frames = Math.ceil(clip.duration * 30);
  const times = Array.from({ length: frames + 1 }, (_, i) => clip.duration * i / frames);
  const tracks = new Map();
  function key(bone, property) {
    const name = to.nodes.indexOf(bone) + ':' + property;
    const values = tracks.get(name) ?? [];
    const value = property === 'rotation' ? bone.quaternion.clone() : bone.position;
    if (property === 'rotation' && values.length && value.dot(new Quaternion().fromArray(values, values.length - 4)) < 0) {
      value.set(-value.x, -value.y, -value.z, -value.w);
    }
    values.push(...value.toArray());
    tracks.set(name, values);
  }
  function rotate(bone, absolute, record = true) {
    bone.quaternion.copy(orientation(bone.parent).invert().multiply(absolute)).normalize();
    if (record) key(bone, 'rotation');
  }
  // Posture and face layer (style.posture): keyed after the arms of each frame, with every bone taken from
  // its rest pose. The arms are solved on the resting torso and keyed in their parents' frames, so they move
  // with the leaning torso and the rolled shoulders as one piece and the fists stay where they lie on the chest.
  const posture = style?.posture && (() => {
    const at = (name) => {
      const bone = to.get(name);
      return { bone, local: bone.quaternion.clone(), world: orientation(bone), parent: orientation(bone.parent) };
    };
    const face = base.json.nodes.findIndex((node) => node.mesh !== undefined
      && base.json.meshes[node.mesh].extras?.targetNames?.includes('Fcl_EYE_Joy'));
    const names = base.json.meshes[base.json.nodes[face].mesh].extras.targetNames;
    return { ...style.posture, face, names, eye: names.indexOf('Fcl_EYE_Joy'), smile: names.indexOf('Fcl_MTH_Fun'),
      spine: at('J_Bip_C_Spine'), chest: at('J_Bip_C_Chest'), upperChest: at('J_Bip_C_UpperChest'),
      neck: at('J_Bip_C_Neck'), head: at('J_Bip_C_Head'),
      shoulders: mappings.map(({ t, shoulderReach }) => ({ ...at(t.upper.parent.name), reach: shoulderReach, upper: t.upper })) };
  })();
  function recordPosture(time) {
    const [bow, tilt, turn, eye, smile, raised, torsoTilt, narrowed] = sampleRows(S005_FACE_POSTURE, 0.1, time);
    const p = posture, deg = Math.PI / 180;
    // Linh faces -Z with her left at -X: a bow turns about +X by minus the angle, a tilt toward her left about
    // +Z, a turn toward her left about +Y.
    const delta = (down, left, turnLeft) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turnLeft * deg)
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -down * deg))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), left * deg));
    const set = (item, change) => {
      item.bone.quaternion.copy(item.parent.clone().invert().multiply(change).multiply(item.world));
      key(item.bone, 'rotation');
    };
    const headBow = bow * p.headScale * p.bowScale, headTilt = (tilt - torsoTilt) * p.headScale, headTurn = turn * p.headScale;
    set(p.spine, delta(0, torsoTilt, 0));
    set(p.chest, delta(headBow * p.hunch / 2, 0, 0));
    set(p.upperChest, delta(headBow * p.hunch / 2, 0, 0));
    set(p.neck, delta(headBow * (1 - p.hunch) * 0.45, headTilt * 0.4, headTurn * 0.4));
    set(p.head, delta(headBow * (1 - p.hunch) * 0.55, headTilt * 0.6, headTurn * 0.6));
    for (const item of p.shoulders) {
      const moved = item.reach.clone().add(new Vector3(0, raised / 100 * targetWidth * p.shoulder[0], 0))
        .addScaledVector(forward, narrowed / 100 * targetWidth * p.shoulder[1]);
      const change = new Quaternion().setFromUnitVectors(item.reach.clone().normalize(), moved.normalize());
      set(item, change);
      // The arm keeps its solved orientation and only moves with the shoulder joint: turning it about the
      // shoulder with the bone would swing the crossed fists by several centimetres.
      const values = tracks.get(to.nodes.indexOf(item.upper) + ':rotation');
      const last = values.length - 4;
      const kept = item.world.clone().invert().multiply(change.clone().invert()).multiply(item.world)
        .multiply(new Quaternion().fromArray(values, last));
      if (last >= 4 && kept.dot(new Quaternion().fromArray(values, last - 4)) < 0) kept.set(-kept.x, -kept.y, -kept.z, -kept.w);
      kept.toArray(values, last);
    }
    for (const item of [p.spine, p.chest, p.upperChest, p.neck, p.head, ...p.shoulders]) item.bone.quaternion.copy(item.local);
    const weights = new Array(p.names.length).fill(0);
    weights[p.eye] = Math.min(1, Math.max(0, eye));
    weights[p.smile] = Math.min(1, Math.max(0, smile));
    // The clip loops: the smile, still 0.4 at the end of the source window, fades out before the seam.
    weights[p.smile] *= 1 - easeBetween(time, 2.2, 2.75);
    const name = p.face + ':weights';
    if (!tracks.has(name)) tracks.set(name, []);
    tracks.get(name).push(...weights);
  }
  // Khang's head and face for S005 (style.headFace), from the same signer rows. He has no face morphs, and
  // his neck, head and every face bone hang from the rig root, so the layer moves bones: the neck and the
  // head turn about their joints and carry each bone of the head region; the upper eyelids close by
  // turning about the eyeball centre and the lower ones rise a little; the mouth corners and cheeks lift.
  // His arms do not hang from the neck, so the torso and shoulders of Linh's layer are left out.
  const LID = /^DEF-Eyelid_(Top|Bot)(\d)\.(L|R)$/;
  const headFace = avatar === 'khang' && style?.headFace && (() => {
    const neck = to.get('DEF-Neck');
    const rig = neck.parent;
    const joints = new Set(base.json.skins.flatMap((skin) => skin.joints).map((index) => to.nodes[index]));
    const rest = (bone) => ({ bone, at: position(bone), world: orientation(bone), local: bone.quaternion.clone(), offset: bone.position.clone() });
    const neckAt = position(neck);
    // Skinned bones on the rig root above the neck joint (his arms and hands lie lower at rest), then the
    // eyelid bones chained below the corner ones, parents first.
    // The teeth and gums are not skinned: their mesh nodes on the rig root follow the head as they are.
    const items = rig.children.filter((bone) => (joints.has(bone) && bone !== neck && position(bone).y > neckAt.y + 0.03)
      || /^GEO-snow-(teeth|gums)_/.test(bone.name)).map(rest);
    items.push(...to.nodes.filter((bone) => LID.test(bone.name) && bone.parent !== rig)
      .sort((a, b) => Number(a.name.match(LID)[2]) - Number(b.name.match(LID)[2])).map(rest));
    return { ...style.headFace, neck: rest(neck), neckAt, headAt: position(to.get('DEF-Head')), items,
      eyes: Object.fromEntries(sides.map((side) => [side, position(to.get(`DEF-Eye.${side}`))])) };
  })();
  // Share of the eyelid turn per bone along the lid, from the outer corner (1) inward.
  const LID_SHARE = [0, 0.35, 0.85, 1, 0.8];
  function recordHeadFace(time) {
    const h = headFace, deg = Math.PI / 180, f = forward.z;
    const [bow, tilt, turn, eyeRaw, smileRaw] = sampleRows(S005_FACE_POSTURE, 0.1, time);
    const eye = Math.min(1, Math.max(0, eyeRaw));
    // As on Linh, the smile fades out before the loop seam.
    const smile = Math.min(1, Math.max(0, smileRaw)) * (1 - easeBetween(time, 2.2, 2.75));
    // Facing +z, a bow turns about +x, a tilt toward his left about -z, a turn toward his left about +y.
    const delta = (down, left, turnLeft) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turnLeft * deg)
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), f * down * deg))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -f * left * deg));
    const down = bow * h.headScale * h.bowScale, left = tilt * h.headScale, turnLeft = turn * h.headScale;
    const neckTurn = delta(down * 0.45, left * 0.4, turnLeft * 0.4);
    const headTurn = neckTurn.clone().multiply(delta(down * 0.55, left * 0.6, turnLeft * 0.6));
    const headPivot = h.headAt.clone().sub(h.neckAt).applyQuaternion(neckTurn).add(h.neckAt);
    rotate(h.neck.bone, neckTurn.clone().multiply(h.neck.world));
    const [out, up, back] = h.corner;
    for (const item of h.items) {
      const at = item.at.clone(), world = item.world.clone();
      const name = item.bone.name, outward = Math.sign(item.at.x);
      const lid = name.match(LID);
      if (lid) {
        const angle = (lid[1] === 'Top' ? eye * h.lidClose : -(eye * h.lidRaise + smile * h.squint)) * LID_SHARE[Number(lid[2])] * deg;
        const turnLid = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), f * angle);
        const centre = h.eyes[lid[3]];
        at.sub(centre).applyQuaternion(turnLid).add(centre);
        world.premultiply(turnLid);
      } else {
        // Mouth corners lift, move out and back; the bones beside them follow part way; the cheeks rise.
        const share = /^DEF-OuterLip_Corner\./.test(name) ? 1 : /^DEF-Lip_(Top|Bot)1\./.test(name) ? 0.8
          : /^DEF-OuterLip_(Top0|Top1|Bot1)\./.test(name) ? 0.5 : 0;
        if (share) at.add(new Vector3(outward * out, up, -f * back).multiplyScalar(share * smile));
        if (/^DEF-Cheek[23]_[12]\./.test(name)) at.y += h.cheek * smile;
      }
      at.sub(h.headAt).applyQuaternion(headTurn).add(headPivot);
      world.premultiply(headTurn);
      item.bone.parent.updateWorldMatrix(true, false);
      item.bone.position.copy(item.bone.parent.worldToLocal(at));
      key(item.bone, 'translation');
      rotate(item.bone, world);
    }
    for (const item of [h.neck, ...h.items]) {
      item.bone.position.copy(item.offset);
      item.bone.quaternion.copy(item.local);
    }
  }
  // Flexion of each finger joint (proximal, middle, distal) in degrees: a relaxed hand and a fist.
  const RELAXED_CURL = [12, 22, 12];
  const FIST_CURL = [85, 100, 65];
  // Bunched hand (S006 "ăn"): each finger joint flexes less than in a fist and the index, ring and little
  // fingers turn toward the middle one by BUNCH_GATHER degrees, so the fingertips gather; the thumb meets them.
  const BUNCH_CURL = (process.env.BUNCH_CURL ?? '45,60,30').split(',').map(Number);
  const BUNCH_GATHER = [0, ...(process.env.BUNCH_GATHER ?? '10,0,10,20').split(',').map(Number)];
  function handshape(t, digitRest, bone, { relaxed, fist, bunch = 0 }) {
    const { local, axis, gather, rootRel } = digitRest.get(bone);
    const parent = rootRel ? orientation(t.hand).multiply(rootRel) : orientation(bone.parent);
    const chainIndex = t.fingers.findIndex((chain) => chain.includes(bone));
    const joint = t.fingers[chainIndex].indexOf(bone);
    const total = relaxed + fist + bunch;
    if (chainIndex > 0) {
      const angle = (RELAXED_CURL[joint] * relaxed + FIST_CURL[joint] * fist + BUNCH_CURL[joint] * bunch) / total * Math.PI / 180;
      const own = parent.multiply(local);
      if (gather && bunch > 0) own.multiply(new Quaternion().setFromAxisAngle(gather, (style?.bunchGather ?? BUNCH_GATHER)[chainIndex] * bunch / total * Math.PI / 180));
      return own.multiply(new Quaternion().setFromAxisAngle(axis, angle));
    }
    // Thumb: relaxed, its rest pose curled a little; in a fist it lies across the middle phalanges of the
    // index and middle fingers; bunched, it meets the index and middle fingertips. Each thumb segment aims
    // at that spot.
    const relaxedThumb = parent.clone().multiply(local).multiply(new Quaternion().setFromAxisAngle(axis, 10 * Math.PI / 180));
    if (fist <= 0 && bunch <= 0) return relaxedThumb;
    if (avatar !== 'linh') return relaxedThumb.slerp(thumbArc(t, digitRest, bone, joint, parent.clone().multiply(local), fist, bunch), (fist + bunch) / total);
    const [index, middle] = [t.fingers[1], t.fingers[2]];
    const head = position(bone);
    const restAbs = parent.clone().multiply(local);
    const next = t.fingers[0][joint + 1];
    const restDir = (next ? position(next).sub(head) : head.clone().sub(position(t.fingers[0][joint - 1]))).normalize()
      .applyQuaternion(orientation(bone).invert()).applyQuaternion(restAbs);
    const aimAt = (goal) => new Quaternion().setFromUnitVectors(restDir, goal.clone().sub(head).normalize()).multiply(restAbs);
    let result = relaxedThumb;
    if (fist > 0) {
      const across = position(index[1]).add(position(middle[1])).add(position(index[2])).add(position(middle[2])).multiplyScalar(0.25);
      const centre = position(t.hand).add(position(middle[0])).multiplyScalar(0.5);
      result = result.slerp(aimAt(across.addScaledVector(across.clone().sub(centre).normalize(), THUMB_FIST_OUT)), fist / (relaxed + fist));
    }
    if (bunch > 0) {
      const tip = (chain) => { const end = position(chain[2]); return end.addScaledVector(end.clone().sub(position(chain[1])), 0.65); };
      result = result.slerp(aimAt(tip(index).add(tip(middle)).multiplyScalar(0.5)), bunch / total);
    }
    return result;
  }
  // Khang's thumb, longer than Linh's, overshot its target when every segment aimed at it: in a fist it
  // stuck out past the index finger, bunched it passed the fingertips. Here the three segments bend evenly
  // along an arc, bulging away from the hand, so the end of the thumb lands on the target: in a fist on the
  // outside of the middle finger's middle phalanx, bunched on the index and middle fingertips. Rotation of
  // thumb segment `joint` from its rest frame restAbs.
  const KHANG_THUMB_FIST_OUT = 0.02;
  function thumbArc(t, digitRest, bone, joint, restAbs, fist, bunch) {
    const chain = t.fingers[0];
    const [index, middle] = [t.fingers[1], t.fingers[2]];
    const head = position(chain[0]);
    const centre = position(t.hand).add(position(middle[0])).multiplyScalar(0.5);
    const tip = (c) => { const end = position(c[2]); return end.addScaledVector(end.clone().sub(position(c[1])), 0.65); };
    const onFist = position(middle[1]).add(position(middle[2])).multiplyScalar(0.5);
    onFist.addScaledVector(onFist.clone().sub(centre).normalize(), KHANG_THUMB_FIST_OUT);
    const goal = onFist.multiplyScalar(fist).addScaledVector(tip(index).add(tip(middle)).multiplyScalar(0.5), bunch).multiplyScalar(1 / (fist + bunch));
    // Segment lengths at rest; the end phalanx, without a child joint, is taken as long as the middle one.
    const lengths = [chain[1].position.length(), chain[2].position.length(), chain[2].position.length()];
    const chord = goal.clone().sub(head);
    const distance = chord.length();
    chord.normalize();
    const bulge = head.clone().add(goal).multiplyScalar(0.5).sub(centre);
    bulge.addScaledVector(chord, -bulge.dot(chord));
    if (bulge.lengthSq() < 1e-10) bulge.crossVectors(chord, new Vector3(0, 1, 0));
    bulge.normalize();
    // Segment k points at angle alpha - k * theta from the chord; alpha keeps the end on the chord line and
    // theta, found by bisection, makes the reach equal the distance.
    const shape = (theta) => {
      const a = lengths.reduce((sum, l, k) => sum + l * Math.cos(k * theta), 0);
      const b = lengths.reduce((sum, l, k) => sum + l * Math.sin(k * theta), 0);
      return { alpha: Math.atan2(b, a), reach: Math.hypot(a, b) };
    };
    let low = 0, high = 1.5;
    if (shape(0).reach <= distance) high = 0;
    else for (let step = 0; step < 30; step += 1) {
      const middleTheta = (low + high) / 2;
      if (shape(middleTheta).reach > distance) low = middleTheta; else high = middleTheta;
    }
    const { alpha } = shape(high);
    const angle = alpha - joint * high;
    const direction = chord.clone().multiplyScalar(Math.cos(angle)).addScaledVector(bulge, Math.sin(angle));
    // Bone-local direction toward the next joint (the end phalanx continues its own offset from the middle one).
    const local = joint < 2 ? chain[joint + 1].position.clone().normalize()
      : chain[2].position.clone().normalize().applyQuaternion(digitRest.get(bone).local.clone().invert());
    return new Quaternion().setFromUnitVectors(local.applyQuaternion(restAbs), direction).multiply(restAbs);
  }
  function placeHand({ s, t, roots, digitsMap, thumbAxis, thumbJoints, handOffset, digitRest, shape }, hand, record, thumbUp = 0) {
    // On Linh the hand is often turned away from the source hand (wrist limit, rest pose, mouth reach). The
    // fingers take their orientation from the source fingers, so they get the same extra turn; without it
    // they stayed with Master's hand and broke away from Linh's palm (clawed fingers, a thumb sticking out
    // sideways, a twisted wrist).
    const follow = style ? hand.clone().multiply(palm(...s.palmNodes).multiply(handOffset).invert()) : null;
    rotate(t.hand, hand, record);
    if (style && avatar === 'linh') {
      // Linh's thumb reads long beside her fist: bring the thumb's middle and end joints closer to its
      // base, the end joint by THUMB_SHORTEN and the middle one by half of that; the thumb keeps its girth.
      thumbJoints.forEach(({ bone, rest }, index) => {
        bone.position.copy(rest).multiplyScalar(1 - THUMB_SHORTEN * (index === 0 ? 0.5 : 1));
        if (record) key(bone, 'translation');
      });
    }
    const origin = position(t.hand);
    for (const { bone, offset, rotation } of roots) {
      bone.position.copy(bone.parent.worldToLocal(offset.clone().applyQuaternion(hand).add(origin)));
      if (record) key(bone, 'translation');
      if (t.carpals.includes(bone)) rotate(bone, hand.clone().multiply(rotation), record);
    }
    // A raised thumb lies along the side of the fist, pointing from the little finger's knuckle past the
    // index finger's knuckle (straight up when the fist stands upright).
    const radial = position(t.fingers[1][0]).sub(position(t.fingers[4][0])).normalize();
    // A bunched thumb aims at the fingertips of this frame, so it is placed after the fingers.
    // Khang's fisted thumb too, as it lies on the curled fingers.
    const order = shape?.bunch > 0 || (shape?.fist > 0 && avatar !== 'linh') ? [...digitsMap.slice(3), ...digitsMap.slice(0, 3)] : digitsMap;
    for (const { src, dst, offset } of order) {
      const absolute = orientation(src).multiply(offset);
      if (follow) absolute.premultiply(follow);
      if (shape && (shape.relaxed > 0 || shape.fist > 0 || shape.bunch > 0)) {
        // Linh's own relaxed hand, fist or bunched hand, blended over the source handshape.
        const own = handshape(t, digitRest, dst, shape);
        absolute.slerp(own, Math.min(1, shape.relaxed + shape.fist + (shape.bunch ?? 0)));
      }
      if (thumbUp > 0 && thumbAxis.has(dst)) {
        // A raised thumb is nearly straight; the source bend lands too strongly on the VRoid thumb. The
        // metacarpal turns part way toward the raised direction; the two phalanges point between the raised
        // direction and the metacarpal, so the base joint neither bends backwards nor leaves a wide web.
        const { axis: local, share } = thumbAxis.get(dst);
        const axis = local.clone().applyQuaternion(absolute);
        let goal = radial;
        if (dst !== t.fingers[0][0]) {
          const metacarpal = position(t.fingers[0][1]).sub(position(t.fingers[0][0])).normalize();
          goal = radial.clone().lerp(metacarpal, THUMB_PHALANX_FOLLOW).normalize();
          // Never bend the thumb backwards: measured in the plane of the hand's side (radial) and its
          // length (wrist to knuckles), each phalanx leans toward the knuckles at least THUMB_MIN_FLEX
          // degrees more than the segment before it.
          const along = position(t.fingers[2][0]).sub(position(t.hand));
          along.addScaledVector(radial, -along.dot(radial)).normalize();
          const lean = (d) => Math.atan2(d.dot(along), d.dot(radial));
          const index = t.fingers[0].indexOf(dst);
          const parent = position(t.fingers[0][index]).sub(position(t.fingers[0][index - 1])).normalize();
          const least = lean(parent) + THUMB_MIN_FLEX * Math.PI / 180;
          if (lean(goal) < least) goal.applyAxisAngle(new Vector3().crossVectors(radial, along).normalize(), least - lean(goal));
        }
        const straight = new Quaternion().setFromUnitVectors(axis, goal).multiply(absolute);
        absolute.slerp(straight, thumbUp * share);
        if (dst !== t.fingers[0][0]) {
          // Hold the no-backward-bend rule at full strength as soon as the thumb starts to rise, also in the
          // frames where the thumb is still on its way up.
          const along = position(t.fingers[2][0]).sub(position(t.hand));
          along.addScaledVector(radial, -along.dot(radial)).normalize();
          const lean = (d) => Math.atan2(d.dot(along), d.dot(radial));
          const index = t.fingers[0].indexOf(dst);
          const parent = position(t.fingers[0][index]).sub(position(t.fingers[0][index - 1])).normalize();
          const now = local.clone().applyQuaternion(absolute);
          const deficit = lean(parent) + THUMB_MIN_FLEX * Math.PI / 180 - lean(now);
          if (deficit > 0) {
            const turn = new Quaternion().setFromAxisAngle(new Vector3().crossVectors(radial, along).normalize(), deficit);
            absolute.premultiply(turn);
          }
        }
      }
      rotate(dst, absolute, record);
    }
  }
  function fistCentre(hand) {
    const joints = hand.fingers.slice(1).flat();
    return joints.reduce((sum, bone) => sum.add(position(bone)), new Vector3()).multiplyScalar(1 / joints.length);
  }
  function foodFingertips(hand) {
    const points = hand.fingers.slice(1, 4).map(([, middle, distal]) => {
      const tip = position(distal);
      return tip.addScaledVector(tip.clone().sub(position(middle)), 0.65);
    });
    return points.reduce((sum, tip) => sum.add(tip), new Vector3()).multiplyScalar(1 / points.length);
  }
  // Elbow for a wrist target: two-bone IK with the bend plane of the source arm, optionally swung toward
  // an elbow shift and then turned by mapping.swivel degrees about the shoulder-to-wrist axis.
  function armPose(mapping, wrist, elbowShift = null, swivel = mapping.swivel) {
    const { s, t, upperLength, lowerLength } = mapping;
    const start = position(t.upper);
    const ray = wrist.clone().sub(start);
    const length = Math.min(upperLength + lowerLength - 0.001, Math.max(Math.abs(upperLength - lowerLength) + 0.001, ray.length()));
    ray.normalize();
    const bend = position(s.lower).sub(position(s.upper));
    if (mapping.restWeight) {
      const hint = new Vector3(mapping.side === 0 ? -0.35 : 0.35, -0.2, 0).addScaledVector(forward, -1).normalize();
      bend.normalize().lerp(hint, mapping.restWeight);
    }
    if (mapping.elbowAim) {
      const aim = mapping.elbowTarget.clone().sub(start);
      const reachToTarget = aim.length();
      aim.addScaledVector(ray, -aim.dot(ray));
      // When the target lies almost on the shoulder-to-wrist line its sideways direction is undefined and
      // flips between frames, so the aim fades out there.
      const offLine = easeBetween(aim.length() / Math.max(reachToTarget, 1e-6), 0.10, 0.35);
      // Turn toward the aim by angle: a straight blend passed near zero and flipped the elbow in one frame
      // when the source bend pointed almost opposite the aim.
      if (aim.lengthSq() > 1e-8) {
        bend.normalize().applyQuaternion(new Quaternion().slerp(new Quaternion().setFromUnitVectors(bend, aim.normalize()), mapping.elbowAim * offLine));
      }
    }
    bend.addScaledVector(ray, -bend.dot(ray)).normalize();
    const along = (upperLength ** 2 + length ** 2 - lowerLength ** 2) / (2 * length);
    const reachOut = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
    if (elbowShift) {
      // Swing the elbow toward where it would sit if shifted by elbowShift, keeping the wrist target.
      const wanted = ray.clone().multiplyScalar(along).addScaledVector(bend, reachOut).add(elbowShift);
      wanted.addScaledVector(ray, -wanted.dot(ray));
      if (wanted.lengthSq() > 1e-10) bend.copy(wanted.normalize());
    }
    if (swivel) bend.applyAxisAngle(ray, swivel * Math.PI / 180);
    const elbow = ray.clone().multiplyScalar(along).addScaledVector(bend, reachOut);
    return { start, ray, length, elbow, bend };
  }
  function solveArm(mapping, wrist, hand, record, thumbUp = 0, elbowShift = null) {
    const { segments } = mapping;
    const { ray, length, elbow, bend } = armPose(mapping, wrist, elbowShift);
    const directions = [elbow.clone().normalize(), ray.multiplyScalar(length).sub(elbow).normalize()];
    segments.forEach(({ src, dst, direction, offset, rest }, index) => {
      if (index === 0 && mapping.hingeRoll) {
        // Roll the upper arm so the elbow hinges in the plane of shoulder, elbow and wrist. Taking the roll
        // from the source instead twisted Linh's shoulders where the elbow direction differs from Master's.
        const hinge = new Vector3().crossVectors(bend, directions[0]).normalize();
        const frame = (axis, side) => {
          const third = new Vector3().crossVectors(axis, side).normalize();
          return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(axis, new Vector3().crossVectors(third, axis), third));
        };
        rotate(dst, frame(directions[0], hinge).multiply(frame(direction, mapping.hingeRest).invert()).multiply(rest), record);
        return;
      }
      const basis = orientation(src).multiply(offset);
      const candidate = direction.clone().applyQuaternion(rest.clone().invert()).applyQuaternion(basis);
      const absolute = new Quaternion().setFromUnitVectors(candidate, directions[index]).multiply(basis);
      let distal = null;
      if (index === 1 && style) {
        // Linh has no forearm twist bones, so any twist between forearm and hand landed on the wrist and
        // collapsed it (70 to 150 degrees on S004 to S006). Turning the hand over happens along the forearm:
        // give the forearm FOREARM_TWIST of the hand's twist about the forearm axis, so the wrist only bends.
        // Khang's forearm takes half of it and his distal twist bone the other half.
        const axis = direction.clone().applyQuaternion(rest.clone().invert()).normalize();
        const relative = absolute.clone().invert().multiply(hand).multiply(mapping.handRestRelative.clone().invert());
        const along = axis.dot(new Vector3(relative.x, relative.y, relative.z));
        const twist = new Quaternion(axis.x * along, axis.y * along, axis.z * along, relative.w).normalize();
        const share = mapping.t.twist ? 0.5 : 1;
        absolute.multiply(new Quaternion().slerp(twist, FOREARM_TWIST * share));
        if (mapping.t.twist) distal = new Quaternion().slerp(twist, FOREARM_TWIST * (1 - share));
      }
      rotate(dst, absolute, record);
      if (distal) {
        mapping.t.twist.quaternion.copy(distal).multiply(mapping.twistRest);
        if (record) key(mapping.t.twist, 'rotation');
      }
    });
    placeHand(mapping, hand, record, thumbUp);
  }
  // Upper arm (lower 40%, below the armpit where sleeve and cardigan always meet), forearm and palm samples
  // of an arm pose, each kept one sleeve radius clear of the torso.
  function armSamples({ start, ray, length, elbow }) {
    const shoulder = start, elbowAt = start.clone().add(elbow), wristAt = start.clone().add(ray.clone().multiplyScalar(length));
    const out = [];
    for (let k = 6; k <= 10; k += 1) out.push(shoulder.clone().lerp(elbowAt, k / 10));
    // Forearm down to the wrist, then the palm about a quarter forearm beyond it.
    for (let k = 1; k <= 10; k += 1) out.push(elbowAt.clone().lerp(wristAt, k / 10));
    out.push(elbowAt.clone().lerp(wristAt, 1.25));
    return out;
  }
  // Elbow swing, within SWIVEL_LIMIT degrees of the source bend plane, that keeps Linh's arm out of her
  // torso; it prefers the source plane and the previous frame's swing, so the elbow does not flip.
  const SWIVEL_LIMIT = 45;
  function bestSwivel(mapping, wrist, elbowShift = null) {
    const previous = mapping.previousSwivel ?? 0;
    const cost = (angle) => {
      const depth = armSamples(armPose(mapping, wrist, elbowShift, angle)).reduce((sum, p) => sum + linhTorsoDepth(p, ARM_RADIUS), 0);
      return 1000 * depth + 0.3 * Math.abs(angle) + 0.03 * Math.abs(angle - previous);
    };
    let best = 0;
    for (let angle = -SWIVEL_LIMIT; angle <= SWIVEL_LIMIT; angle += 5) if (cost(angle) < cost(best)) best = angle;
    const coarse = best;
    for (let angle = Math.max(-SWIVEL_LIMIT, coarse - 4); angle <= Math.min(SWIVEL_LIMIT, coarse + 4); angle += 1) {
      if (cost(angle) < cost(best)) best = angle;
    }
    return best;
  }
  function torsoDepth(mapping, wrist, elbowShift = null) {
    return Math.max(...armSamples(armPose(mapping, wrist, elbowShift)).map((p) => linhTorsoDepth(p, ARM_RADIUS)));
  }
  // Turn the hand toward the forearm line until the wrist bends at most WRIST_BEND_GENERAL degrees.
  function limitWrist(mapping, wrist, hand, thumbUp = 0, elbowShift = null, limit = WRIST_BEND_GENERAL) {
    const { t } = mapping;
    for (let step = 0; step < (style?.wristLimit ? 30 : 8); step += 1) {
      solveArm(mapping, wrist, hand, false, thumbUp, elbowShift);
      const bend = wristBend(t);
      if (bend <= limit) break;
      const forearm = position(t.hand).sub(position(t.lower)).normalize();
      const axis = position(t.fingers[2][0]).sub(position(t.hand)).normalize();
      hand = new Quaternion().slerp(new Quaternion().setFromUnitVectors(axis, forearm), (bend - limit + 0.5) / bend).multiply(hand);
    }
    return hand;
  }
  // Closest points between two segments, sampled finely enough for forearm clearance.
  function closestBetween(a0, a1, b0, b1) {
    let best = { distance: Infinity };
    for (let i = 0; i <= 24; i += 1) {
      const a = a0.clone().lerp(a1, i / 24);
      for (let j = 0; j <= 24; j += 1) {
        const b = b0.clone().lerp(b1, j / 24);
        const distance = a.distanceTo(b);
        if (distance < best.distance) best = { distance, a, b };
      }
    }
    return best;
  }
  // Hand axis against forearm axis, in degrees: how far the wrist is bent.
  function wristBend(t) {
    const forearm = position(t.hand).sub(position(t.lower));
    return forearm.angleTo(position(t.fingers[2][0]).sub(position(t.hand))) * 180 / Math.PI;
  }
  // Linh's cardigan sleeves reach 3 cm from the forearm bone along most of the forearm and 5.5 cm at the
  // cuff. Keeping 8.5 cm between crossed forearm bones leaves at most two sleeve vertices inside the
  // other arm on her deformed mesh (7.5 cm: up to 4, 6.5 cm: up to 5; Nhật's draft: up to 68).
  // Khang's bare forearms are about 3 cm in radius near the wrist: 7 cm between the bones leaves 1 cm.
  const SLEEVE_CLEARANCE = avatar === 'linh' ? 0.085 : 0.07;
  // On Linh no wrist bends more than 25 degrees from the forearm line, at the mouth or anywhere else.
  const WRIST_BEND_LIMIT = 25;
  const WRIST_BEND_GENERAL = 25;
  // Sleeve radius of Linh's upper arm and forearm kept clear of her torso (median 3 to 4 cm on her mesh),
  // and the most a lowered wrist may move out to the side to get there.
  const ARM_RADIUS = 0.04;
  const MAX_PUSH = 0.25;
  // In a LINH_STYLES rest the wrist straightens to REST_WRIST degrees and the elbow points back and a little
  // out; elbows that bend early keep at least ELBOW_REST degrees at rest.
  const REST_WRIST = 8;
  // A sign can hold the wrists straighter than the general limit (S006: style.wristLimit 5 degrees).
  const mouthWristLimit = style?.wristLimit ?? WRIST_BEND_LIMIT;
  const ELBOW_REST = 15;
  // S006 on Linh: the least distance the rising hand keeps in front of her and to her right of the
  // midline, at the middle of the lift.
  const LIFT_ARC_FORWARD = Number(process.env.LIFT_ARC_FORWARD ?? 0.36);
  const LIFT_ARC_SIDE = Number(process.env.LIFT_ARC_SIDE ?? 0.18);
  // A hanging arm may rest against the cardigan: up to 1 cm into the proxy reads as touching on her mesh.
  const TOUCH = 0.01;
  let closest = Infinity;
  let contactError = 0;
  let uncorrectedError = 0;
  const report = { minForearmGap: Infinity, maxWristBend: 0, maxShift: 0, maxTorsoDepth: 0 };
  // Linh runs twice. The first pass picks, for every frame, the elbow swing that keeps each arm out of her
  // torso and (S005) the forward shift of the outer arm; both are smoothed over time before the second pass
  // records the keys, so the arms do not jump between neighbouring solutions.
  const separate = Boolean(style) && id === 'S005';
  const twoPass = Boolean(style) || (pilot && bodyProxy);
  const shifts = [];
  const swivels = mappings.map(() => []);
  const pushes = mappings.map(() => []);
  let smoothPushes = null;
  const sourceWrists = mappings.map(() => []);
  let smoothSourceWrists = null;
  let smoothShifts = null;
  let smoothSwivels = null;
  const smoothed = (values) => values.map((_, i) => {
    let sum = 0, weight = 0;
    for (let j = Math.max(0, i - 3); j <= Math.min(values.length - 1, i + 3); j += 1) {
      sum += values[j] * (4 - Math.abs(i - j)); weight += 4 - Math.abs(i - j);
    }
    return sum / weight;
  });
  for (const pass of twoPass ? [0, 1] : [1]) {
  // A LoopOnce action that reached its end stays paused; restart it so the second pass samples the clip again.
  action.reset().play();
  if (pass === 1 && twoPass) {
    smoothSwivels = swivels.map(smoothed);
    // Plain smoothing: widening first would carry the full sideways push into the frames where the hand
    // is already rising in front, swinging the elbow out to the side.
    smoothPushes = pushes.map(smoothed);
    smoothSourceWrists = sourceWrists.map((points) => {
      const axes = ['x', 'y', 'z'].map((axis) => smoothed(points.map((point) => point[axis])));
      return points.map((_, i) => new Vector3(axes[0][i], axes[1][i], axes[2][i]));
    });
  }
  if (pass === 1 && separate) {
    const widen = shifts.map((_, i) => Math.max(...shifts.slice(Math.max(0, i - 3), i + 4)));
    smoothShifts = widen.map((_, i) => {
      let sum = 0, weight = 0;
      for (let j = Math.max(0, i - 3); j <= Math.min(widen.length - 1, i + 3); j += 1) {
        sum += widen[j] * (4 - Math.abs(i - j)); weight += 4 - Math.abs(i - j);
      }
      return sum / weight;
    });
  }
  for (const [frameIndex, time] of times.entries()) {
    // Both drafts have a reset pose at the clip boundaries. Sample within
    // the relaxed lead-in/out to avoid a flick outward whenever playback loops.
    const sampleTime = id === 'S004' ? time : Math.max(0.20, Math.min(clip.duration - 0.20, time));
    mixer.setTime(sampleTime);
    const sourceCenter = center(source);
    const plan = [];
    for (const [side, mapping] of mappings.entries()) {
      const { s, t, handOffset, ratio } = mapping;
      mapping.swivel = twoPass && pass === 1 ? smoothSwivels[side][frameIndex] : 0;
      const wrist = position(s.hand).sub(sourceCenter);
      wrist.set(wrist.x * targetWidth / sourceWidth, wrist.y * ratio, wrist.z * ratio).add(targetCenter);
      if (twoPass) {
        // The source wrist path is smoothed over seven frames: a hand dropping 45 cm in four frames swung
        // Linh's forearm by up to 46 degrees between two frames.
        if (pass === 0) sourceWrists[side].push(wrist.clone());
        else wrist.copy(smoothSourceWrists[side][frameIndex]);
      }
      mapping.side = side;
      mapping.restWeight = 0;
      mapping.shape = null;
      mapping.elbowAim = 0;
      if (style && !style.rest) {
        // Khang: his own fist or bunched hand while signing, the source fingers before and after.
        const signing = easeBetween(time, ...style.shapeIn) * (1 - easeBetween(time, ...style.shapeOut));
        mapping.shape = { relaxed: 0, fist: style.fist ? signing : 0, bunch: style.bunch?.includes(side) ? signing : 0 };
      }
      if (style?.rest) {
        // S004 and S005 start and end on Master's reset pose (hands on the hips) and hang their hands in front
        // of the crotch, which Linh's wide cardigan only cleared with a 25 cm sideways push. Hold a natural
        // rest instead, measured on her mesh: wrists beside the thighs, elbows a little bent and back.
        mapping.restWeight = style.alwaysRest?.includes(side) ? 1
          : Math.max(1 - easeBetween(time, ...style.restIn), easeBetween(time, ...style.restOut));
        if (style.liftElbow && style.elbow.sides.includes(side)) {
          const [out, below, aheadLow, aheadHigh] = style.liftElbow;
          mapping.elbowAim = easeBetween(time, ...(style.liftElbowIn ?? style.elbow.in)) * (1 - easeBetween(time, ...style.elbow.out));
          const high = easeBetween(wrist.y, 0.95, 1.25);
          if (style.shoulderDrop) {
            const [down, back] = style.shoulderDrop;
            const weight = mapping.elbowAim * high;
            const moved = mapping.shoulderReach.clone().add(new Vector3(0, -down * weight, 0)).addScaledVector(forward, -back * weight);
            mapping.shoulderAbsolute = new Quaternion().setFromUnitVectors(mapping.shoulderReach.clone().normalize(), moved.normalize())
              .multiply(mapping.shoulderRest);
            rotate(t.upper.parent, mapping.shoulderAbsolute, false);
          }
          mapping.elbowTarget = position(t.upper).add(new Vector3(side === 0 ? -out : out, -below, 0))
            .addScaledVector(forward, aheadLow + (aheadHigh - aheadLow) * high);
        }
        const rest = new Vector3(side === 0 ? -style.rest[0] : style.rest[0], style.rest[1], 0).addScaledVector(forward, style.rest[2]);
        // Relaxed hand at rest; S005 signs with two fists the whole time in between.
        mapping.shape = { relaxed: mapping.restWeight, fist: style.fist ? 1 - mapping.restWeight : 0,
          bunch: style.bunch?.includes(side) ? 1 - mapping.restWeight : 0 };
        wrist.lerp(rest, mapping.restWeight);
      }
      let hand = palm(...s.palmNodes).multiply(handOffset);
      let reach = 0;
      let embraceWeight = 0;
      const lips = mouth ? mouth.clone() : null;
      if (avatar === 'linh' && mouth && t === target[1]) {
        // The S006 source keeps the rising hand close to the body plane (hand depth 0.3), so on Linh's wide
        // cardigan it slid over her belly with the elbow thrown out sideways. Mid-way between hanging (wrist
        // about 0.75 m up) and the mouth (about 1.29 m) the hand stays at least LIFT_ARC_FORWARD in front of
        // her and LIFT_ARC_SIDE to her right, so the elbow stays low and in front as in a real
        // hand-to-mouth move. The falling hand already passes further forward and is left as it is.
        const lift = Math.min(1, Math.max(0, (wrist.y - 0.70) / 0.58));
        const bulge = 4 * lift * (1 - lift);
        const ahead = wrist.dot(forward);
        if (ahead < LIFT_ARC_FORWARD * bulge) wrist.addScaledVector(forward, LIFT_ARC_FORWARD * bulge - ahead);
        // The side margin holds as soon as the hand leaves the rest pose, as in W00042 the hand rises in front
        // of the right side rather than across the belly; the mouth reach then takes it to the lips.
        wrist.x = Math.max(wrist.x, LIFT_ARC_SIDE * Math.max(bulge, 1 - mapping.restWeight));
      }
      const base = wrist.clone();
      if (id === 'S005' && style?.crossElbow) {
        // The two fists cross on the chest in W03373B, the left arm in front. Linh's neck is short: with the
        // source height the fists sat at her collarbones and the elbows rose to shoulder height, so the fists
        // drop by style.fistDrop and the elbows turn toward the floor. Their depth follows her measured chest,
        // the inner (right) fist resting on it and the outer (left) one on the right wrist.
        const embrace = easeBetween(time, 0.70, 0.95) * (1 - easeBetween(time, 2.05, 2.25));
        embraceWeight = embrace;
        mapping.elbowAim = embrace;
        const [out, below, ahead] = style.crossElbow;
        // Outward from the midline on the arm's own side (Linh's left is -x, Khang's +x).
        mapping.elbowTarget = position(t.upper).add(new Vector3(Math.sign(position(t.upper).x) * out, -below, 0))
          .addScaledVector(forward, ahead + (side === 0 ? style.outerAhead : 0));
        if (embrace > 0) {
          placeHand(mapping, hand, false);
          const fistOffset = fistCentre(t).sub(position(t.hand));
          const fist = wrist.clone().add(fistOffset);
          fist.y -= style.fistDrop;
          fist.z = forward.z * (chestFront(style.chest ?? LINH_CHEST, fist.x, fist.y) + style.chestGap + (t === target[0] ? style.outerFist ?? 0.04 : 0));
          wrist.lerp(fist.sub(fistOffset), embrace);
        }
      } else if (id === 'S005') {
        // The two fists cross close to the chest in W03373B.
        const embrace = easeBetween(time, 0.68, 1.02) * (1 - easeBetween(time, 1.95, 2.33));
        wrist.addScaledVector(forward, -embrace * 0.050);
        if (style?.chest && embrace > 0) {
          placeHand(mapping, hand, false);
          const fistOffset = fistCentre(t).sub(position(t.hand));
          const fist = wrist.clone().add(fistOffset);
          fist.y -= style.fistDrop * embrace;
          const lack = chestFront(style.chest, fist.x, fist.y) + style.chestGap - fist.dot(forward);
          if (lack > 0) fist.addScaledVector(forward, lack * embrace);
          wrist.copy(fist.sub(fistOffset));
        }
      }
      if (mouth && t === target[1]) {
        // S006 0.3 touches the lips from 2.05 to 2.25 s of the source, 0.82 to 1.02 s of the clip.
        reach = avatar === 'linh' ? easeBetween(time, 0.67, 0.82) * (1 - easeBetween(time, ...(style?.chin?.release ?? [1.02, 1.17])))
          : easeBetween(time, 0.67, 0.89) * (1 - easeBetween(time, 1.07, 1.20));
        if (style?.chin) lips.copy(mouth).y -= style.chin.drop * easeBetween(time, ...style.chin.in);
        if (reach > 0) {
          placeHand(mapping, hand, false);
          const fingerOffset = foodFingertips(t).sub(position(t.hand));
          wrist.lerp(lips.clone().sub(fingerOffset), reach);
        }
      }
      // Keep the source wrist relationship in the left palm's frame, scaled
      // by the avatar's palm size instead of its shoulder width or arm length.
      let contactGoal;
      const contactWeight = id === 'S004' && t === target[1] ? s004ContactWeight(time)
        : centeredPilot && id === 'S003' && t === target[1]
          ? easeBetween(time, 0.50, 0.67) * (1 - easeBetween(time, 1.82, 2.02)) : 0;
      if (contactWeight > 0) {
        const leftSource = source[0], leftTarget = target[0];
        contactGoal = position(s.hand).sub(position(leftSource.hand))
          .applyQuaternion(palm(...leftSource.palmNodes).invert()).multiplyScalar(contactScale)
          .applyQuaternion(palm(...leftTarget.palmNodes)).add(position(leftTarget.hand));
        if (contactWeight === 1) uncorrectedError = Math.max(uncorrectedError, wrist.distanceTo(contactGoal));
        wrist.lerp(contactGoal, contactWeight);
      }
      // The right elbow bends as soon as the hand starts to rise, instead of the arm reaching out nearly
      // straight and bending 90 degrees within four frames; a nearly straight arm also leaves the upper
      // arm's roll undefined. Least elbow bend: ELBOW_REST at rest, style.elbow.up while signing. Held
      // again after the sideways push, which would otherwise straighten the arm.
      const bendElbow = style?.elbow?.sides.includes(side) ? (point) => {
        const raise = easeBetween(time, ...style.elbow.in) * (1 - easeBetween(time, ...style.elbow.out));
        const least = (ELBOW_REST + (style.elbow.up - ELBOW_REST) * raise) * Math.PI / 180;
        const { upperLength: a, lowerLength: b } = mapping;
        const longest = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(least));
        const shoulder = position(t.upper);
        const distance = point.distanceTo(shoulder);
        if (distance > longest) point.sub(shoulder).multiplyScalar(longest / distance).add(shoulder);
        return point;
      } : (point) => point;
      bendElbow(wrist);
      if (bodyProxy) {
        // Hanging or lowered arms meet Linh's wide cardigan and hips: move the wrist out to the side, just
        // enough that the forearm and the lower 40% of the upper arm clear her torso. While the hand travels
        // to a contact (the other hand, the chest or the mouth) it moves forward instead, off her belly.
        const free = 1 - Math.max(reach, contactWeight, embraceWeight, id === 'S004' ? s004ContactWeight(time) : 0);
        // S004's left palm is the base the right fist lands on and rises late from hanging, so it keeps at
        // least 60% of the sideways move while the contact holds.
        const lateral = id === 'S004' && side === 0 ? Math.max(free, 0.6) : free;
        const outward = new Vector3(side === 0 ? -lateral : lateral, 0, 0).addScaledVector(forward, 1 - free).normalize();
        if (pass === 0) {
          const depthAt = (push) => {
            const moved = bendElbow(wrist.clone().addScaledVector(outward, push));
            mapping.swivel = bestSwivel(mapping, moved);
            return torsoDepth(mapping, moved);
          };
          let push = 0;
          if (depthAt(0) > TOUCH) {
            let low = 0, high = MAX_PUSH;
            for (let step = 0; step < 12; step += 1) {
              const middle = (low + high) / 2;
              if (depthAt(middle) > TOUCH) low = middle; else high = middle;
            }
            push = high;
          }
          push *= 1 - mapping.restWeight;
          pushes[side].push(push);
          bendElbow(wrist.addScaledVector(outward, push));
          mapping.swivel = bestSwivel(mapping, wrist);
        } else {
          bendElbow(wrist.addScaledVector(outward, smoothPushes[side][frameIndex]));
          report.maxPush = Math.max(report.maxPush ?? 0, smoothPushes[side][frameIndex]);
        }
      }
      // S004 raises the right thumb from 0.42 to 1.84 s of the clip (fist_thumb_up of the source).
      const thumbUp = avatar === 'linh' && id === 'S004' && t === target[1]
        ? easeBetween(time, 0.40, 0.55) * (1 - easeBetween(time, 1.80, 1.95)) : 0;
      if (style && reach > 0) {
        // Holding the source hand orientation while moving the fingertips onto Linh's lips bends the
        // wrist up to 75 degrees. Turn the hand toward the forearm until the bend is at most 45 degrees,
        // keeping the fingertips on the lips.
        for (let step = 0; step < (style?.wristLimit ? 40 : 10); step += 1) {
          if (bodyProxy && pass === 0) mapping.swivel = bestSwivel(mapping, wrist);
          solveArm(mapping, wrist, hand, false);
          const bend = wristBend(t);
          if (bend <= mouthWristLimit) break;
          const forearm = position(t.hand).sub(position(t.lower)).normalize();
          const axis = position(t.fingers[2][0]).sub(position(t.hand)).normalize();
          const turn = new Quaternion().slerp(new Quaternion().setFromUnitVectors(axis, forearm), (bend - mouthWristLimit + 0.5) / bend);
          hand = turn.multiply(hand);
          placeHand(mapping, hand, false);
          const fingerOffset = foodFingertips(t).sub(position(t.hand));
          wrist.copy(base).lerp(lips.clone().sub(fingerOffset), reach);
        }
      }
      if ((style || centeredPilot) && reach === 0) {
        const general = style?.wristLimit ?? WRIST_BEND_GENERAL;
        const limit = general + (Math.min(REST_WRIST, general) - general) * mapping.restWeight;
        hand = limitWrist(mapping, wrist, hand, thumbUp, null, limit);
      }
      if (bodyProxy && pass === 0) mapping.swivel = bestSwivel(mapping, wrist);
      solveArm(mapping, wrist, hand, false, thumbUp);
      plan.push({ side, mapping, wrist, hand, thumbUp, contactWeight, contactGoal });
    }
    if (centeredPilot) {
      // Keep the original left/right movement relative to the torso, but translate the pair so the
      // midpoint is centered in front of the target avatar during the main gesture.
      const centerWeight = easeBetween(time, 0.20, 0.50) * (1 - easeBetween(time, clip.duration - 0.35, clip.duration - 0.10));
      if (id === 'S003') {
        // The reference has the right palm above the left. Bring the palm centers close during the
        // contact phase while retaining a small part of their source-relative horizontal motion.
        const contact = easeBetween(time, 0.50, 0.67) * (1 - easeBetween(time, 1.82, 2.02));
        const [left, right] = plan;
        for (const item of plan) solveArm(item.mapping, item.wrist, item.hand, false);
        const palmCenter = (item) => position(item.mapping.t.hand).lerp(position(item.mapping.t.fingers[2][0]), 0.5);
        const leftPalm = palmCenter(left), rightPalm = palmCenter(right);
        const relative = rightPalm.clone().sub(leftPalm);
        const goal = leftPalm.clone().add(new Vector3(
          Math.max(-0.025, Math.min(0.025, relative.x)),
          0.018,
          Math.max(-0.025, Math.min(0.025, relative.z)),
        ));
        right.wrist.add(goal.sub(rightPalm).multiplyScalar(contact));
      }
      const midpointX = (plan[0].wrist.x + plan[1].wrist.x) / 2;
      const shiftX = (targetCenter.x - midpointX) * centerWeight;
      for (const item of plan) {
        item.wrist.x += shiftX;
      }
      if (bodyProxy) {
        // Translate both wrists together toward the camera to reduce sleeve/body intersection without
        // pulling the two hands apart. The torso is an approximate collision proxy, not the skin mesh.
        let bestPush = 0, bestDepth = Infinity;
        for (let push = 0; push <= 0.16; push += 0.01) {
          const depth = Math.max(...plan.map((item) => torsoDepth(item.mapping, item.wrist.clone().addScaledVector(forward, push))));
          if (depth < bestDepth) { bestDepth = depth; bestPush = push; }
          if (depth <= TOUCH) break;
        }
        for (const item of plan) item.wrist.addScaledVector(forward, bestPush * centerWeight);
      }
      for (const item of plan) item.hand = limitWrist(item.mapping, item.wrist, item.hand, item.thumbUp, null, 55);
    }
    if (separate) {
      // Move the whole outer (left) arm forward, wrist and elbow alike, so its forearm lies over the right
      // one; the smallest shift that clears the sleeves is found by bisection.
      const [outer, inner] = plan;
      const gapAt = (shift) => {
        solveArm(outer.mapping, outer.wrist.clone().addScaledVector(forward, shift), outer.hand, false, 0, forward.clone().multiplyScalar(shift));
        return closestBetween(position(outer.mapping.t.lower), position(outer.mapping.t.hand),
          position(inner.mapping.t.lower), position(inner.mapping.t.hand)).distance;
      };
      let shift = 0;
      if (pass === 0) {
        if (gapAt(0) < SLEEVE_CLEARANCE) {
          let low = 0, high = 0.16;
          for (let step = 0; step < 14; step += 1) {
            const middle = (low + high) / 2;
            if (gapAt(middle) < SLEEVE_CLEARANCE) low = middle; else high = middle;
          }
          shift = high;
        }
        shifts.push(shift);
        outer.wrist.addScaledVector(forward, shift);
        outer.elbowShift = forward.clone().multiplyScalar(shift);
        if (bodyProxy) outer.mapping.swivel = bestSwivel(outer.mapping, outer.wrist, outer.elbowShift);
      }
      if (pass === 1) {
      shift = smoothShifts[frameIndex];
      outer.wrist.addScaledVector(forward, shift);
      outer.elbowShift = forward.clone().multiplyScalar(shift);
      report.maxShift = Math.max(report.maxShift ?? 0, shift);
      // The shifted arm turns its forearm, so hold the wrist limit again.
      outer.hand = limitWrist(outer.mapping, outer.wrist, outer.hand, 0, outer.elbowShift);
      report.minForearmGap = Math.min(report.minForearmGap, gapAt(0) * 0 + (() => {
        solveArm(outer.mapping, outer.wrist, outer.hand, false, 0, outer.elbowShift);
        return closestBetween(position(outer.mapping.t.lower), position(outer.mapping.t.hand),
          position(inner.mapping.t.lower), position(inner.mapping.t.hand)).distance;
      })());
      }
    }
    if (twoPass && pass === 0) {
      plan.forEach(({ side, mapping }) => {
        mapping.swivel *= (1 - mapping.restWeight) * (1 - mapping.elbowAim);
        swivels[side].push(mapping.swivel);
        mapping.previousSwivel = mapping.swivel;
      });
      continue;
    }
    for (const { mapping, wrist, hand, thumbUp, contactWeight, contactGoal, elbowShift } of plan) {
      if (mapping.shoulderAbsolute) rotate(mapping.t.upper.parent, mapping.shoulderAbsolute, true);
      solveArm(mapping, wrist, hand, true, thumbUp, elbowShift);
      if (bodyProxy) report.maxTorsoDepth = Math.max(report.maxTorsoDepth, torsoDepth(mapping, wrist, elbowShift));
      if (contactWeight === 1) contactError = Math.max(contactError, position(mapping.t.hand).distanceTo(contactGoal));
      report.maxWristBend = Math.max(report.maxWristBend, wristBend(mapping.t));
    }
    if (posture) recordPosture(time);
    if (headFace) recordHeadFace(time);
    closest = Math.min(closest, position(target[0].hand).distanceTo(position(target[1].hand)));
  }
  }
  console.log(`${avatar} ${id}: ${tracks.size} channels, ${times.length} samples, minimum wrist separation ${closest.toFixed(3)} m`);
  if (id === 'S004') console.log(`  Maximum wrist offset from contact goal: ${(uncorrectedError * 100).toFixed(1)} → ${(contactError * 100).toFixed(1)} cm`);
  console.log(`  Maximum wrist bend ${report.maxWristBend.toFixed(1)}°` + (bodyProxy ? `, arm into torso proxy ${(report.maxTorsoDepth * 100).toFixed(1)} cm, largest outward push ${((report.maxPush ?? 0) * 100).toFixed(1)} cm` : '') + (Number.isFinite(report.minForearmGap)
    ? `, closest forearms ${(report.minForearmGap * 100).toFixed(1)} cm, largest outer-arm shift ${(report.maxShift * 100).toFixed(1)} cm` : ''));
  if (style) {
    // The web viewer loops clips by default. Linh's first and last frames come from different sample
    // times and fixes, so the seam popped (S005 fingers by up to 87 degrees). Ease every channel back to
    // its first-frame value over the last LOOP_CLOSE frames, so the last frame equals the first.
    const LOOP_CLOSE = 8;
    const last = times.length - 1;
    for (const [name, values] of tracks) {
      const size = name.endsWith(':rotation') ? 4 : name.endsWith(':weights') ? values.length / times.length : 3;
      for (let i = Math.max(1, last - LOOP_CLOSE + 1); i <= last; i += 1) {
        const weight = easeBetween(i, last - LOOP_CLOSE, last);
        if (size === 4) {
          const value = new Quaternion().fromArray(values, i * 4).slerp(new Quaternion().fromArray(values, 0), weight);
          const previous = new Quaternion().fromArray(values, (i - 1) * 4);
          if (value.dot(previous) < 0) value.set(-value.x, -value.y, -value.z, -value.w);
          value.toArray(values, i * 4);
        } else {
          for (let k = 0; k < size; k += 1) values[i * size + k] += (values[k] - values[i * size + k]) * weight;
        }
      }
    }
  }
  const scale = style?.timeScale ?? 1;
  if (scale !== 1) console.log(`  Key times stretched ${scale}x: ${clip.duration.toFixed(2)} s → ${(clip.duration * scale).toFixed(2)} s`);
  return { name: clip.name, times: scale === 1 ? times : times.map((time) => time * scale), tracks };
}

// Linh's materials are all KHR_materials_unlit, so a plain glTF viewer shows her skin as one flat bright
// tone and the fingers of a hand merge (review of 2026-12-05). Her body skin (hands, arms, neck, legs) is
// lit instead, warmed by SKIN_TINT, with SKIN_GLOW of its own colour added back as emission so it keeps
// the toon brightness; the face, eyes, hair and clothes stay unlit as drawn (lit, the face turned grey).
const SKIN_TINT = [1, 0.9, 0.82];
const SKIN_GLOW = 0.35;
function lightLinhSkin(json) {
  for (const material of json.materials.filter(({ name }) => name.includes('Body_00_SKIN'))) {
    delete material.extensions?.KHR_materials_unlit;
    if (material.extensions && !Object.keys(material.extensions).length) delete material.extensions;
    material.pbrMetallicRoughness.baseColorFactor = [...SKIN_TINT, 1];
    material.emissiveTexture = { ...material.pbrMetallicRoughness.baseColorTexture };
    material.emissiveFactor = SKIN_TINT.map((value) => value * SKIN_GLOW);
  }
}

function write(base, clips, output) {
  const { json, bin } = base;
  const chunks = [bin];
  let offset = bin.length;
  function append(values, type, count, bounds = type === 'SCALAR') {
    const data = Buffer.alloc(values.length * 4);
    values.forEach((v, i) => data.writeFloatLE(v, i * 4));
    const bufferView = json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length }) - 1;
    chunks.push(data);
    offset += data.length;
    return json.accessors.push({ bufferView, type, count, componentType: 5126,
      ...(bounds ? { min: [values[0]], max: [values.at(-1)] } : {}) }) - 1;
  }
  for (const { name, times, tracks } of clips) {
    const input = append(times, 'SCALAR', times.length);
    const animation = { name, samplers: [], channels: [] };
    for (const [target, values] of tracks) {
      const [node, channel] = target.split(':');
      // Morph weights: one scalar per target and frame.
      const output = channel === 'weights' ? append(values, 'SCALAR', values.length, false)
        : append(values, channel === 'rotation' ? 'VEC4' : 'VEC3', times.length);
      const sampler = animation.samplers.push({ input, output, interpolation: 'LINEAR' }) - 1;
      animation.channels.push({ sampler, target: { node: Number(node), path: channel } });
    }
    json.animations.push(animation);
  }
  json.buffers[0].byteLength = offset;
  const data = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([data, Buffer.alloc((4 - data.length % 4) % 4, 32)]);
  const header = Buffer.alloc(20), binHeader = Buffer.alloc(8);
  [0x46546c67, 2, 28 + padded.length + offset, padded.length, 0x4e4f534a].forEach((value, index) => header.writeUInt32LE(value, index * 4));
  binHeader.writeUInt32LE(offset);
  binHeader.writeUInt32LE(0x004e4942, 4);
  writeFileSync(output, Buffer.concat([header, padded, binHeader, ...chunks]));
}

mkdirSync(outputDir, { recursive: true });
for (const [avatar, file] of [['linh', 'S001-vroid.glb'], ['khang', 'S001-snow.glb']]) {
  const base = load(path.join(assetDir, 'staging', file));
  if (avatar === 'linh') lightLinhSkin(base.json);
  const clips = drafts.map((id) => retarget(load(path.join(assetDir, ...(pilot ? ['staging', id + '-technical-draft.glb'] : [id + '.glb']))), id, base, avatar));
  write(base, clips, path.join(outputDir, avatar + (centeredPilot ? '-s002-s003-centered.glb' : pilot ? '-s002-s003-pilot.glb' : '-drafts.glb')));
}
