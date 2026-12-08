import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { AnimationMixer, Matrix4, Object3D, Quaternion, Vector3, VectorKeyframeTrack, QuaternionKeyframeTrack, AnimationClip, LoopOnce, InterpolateDiscrete } from 'three';

const [assetDir, outputDir] = process.argv.slice(2);
if (!assetDir || !outputDir) throw new Error('Usage: node tools/retarget-sign-drafts.mjs <sign asset directory> <output directory>');
const digits = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const sides = ['L', 'R'];
const drafts = {
  S004: 'S004.glb',
  S005: 'S005.glb',
  S006: 'S006.glb',
  S002: 'staging/S002-technical-draft.glb',
  S003: 'staging/S003-technical-draft.glb',
};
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
  // The arm transfer uses only skeletal channels. Facial morph targets belong to the source mesh.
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
  return { upper, lower, hand, fingers, palmNodes, carpals };
}

// The baked QIPEDC W01497B draft starts at source time 0.15 s.
// Ease into the existing hand-contact window and release with the source motion.
function s004ContactWeight(time) {
  const progress = Math.max(0, Math.min(1, (time - 0.30) / 0.15, (1.62 - time) / 0.15));
  return progress * progress * (3 - 2 * progress);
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
    : position(to.get('J_Adj_L_FaceEye')).lerp(position(to.get('J_Adj_R_FaceEye')), 0.5)
      .add(new Vector3(0, -0.033, -0.050));
  const sourceWidth = position(source[0].upper).distanceTo(position(source[1].upper));
  const targetWidth = position(target[0].upper).distanceTo(position(target[1].upper));
  const palmSpan = ({ palmNodes: [, index, pinky] }) => position(index).distanceTo(position(pinky));
  const contactScale = palmSpan(target[0]) / palmSpan(source[0]);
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
    return { s, t, roots, segments, digitsMap, handOffset: targetPalm.invert().multiply(orientation(t.hand)),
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
  function placeHand({ t, roots, digitsMap }, hand, record) {
    rotate(t.hand, hand, record);
    const origin = position(t.hand);
    for (const { bone, offset, rotation } of roots) {
      bone.position.copy(bone.parent.worldToLocal(offset.clone().applyQuaternion(hand).add(origin)));
      if (record) key(bone, 'translation');
      if (t.carpals.includes(bone)) rotate(bone, hand.clone().multiply(rotation), record);
    }
    for (const { src, dst, offset } of digitsMap) rotate(dst, orientation(src).multiply(offset), record);
  }
  function foodFingertips(hand) {
    const points = hand.fingers.slice(1, 4).map(([, middle, distal]) => {
      const tip = position(distal);
      return tip.addScaledVector(tip.clone().sub(position(middle)), 0.65);
    });
    return points.reduce((sum, tip) => sum.add(tip), new Vector3()).multiplyScalar(1 / points.length);
  }
  let closest = Infinity;
  let contactError = 0;
  let uncorrectedError = 0;
  for (const time of times) {
    // Both drafts have a reset pose at the clip boundaries. Sample within
    // the relaxed lead-in/out to avoid a flick outward whenever playback loops.
    const sampleTime = id === 'S005' || id === 'S006'
      ? Math.max(0.20, Math.min(clip.duration - 0.20, time))
      : time;
    mixer.setTime(sampleTime);
    const sourceCenter = center(source);
    for (const mapping of mappings) {
      const { s, t, segments, handOffset, upperLength, lowerLength, ratio } = mapping;
      const start = position(t.upper);
      const wrist = position(s.hand).sub(sourceCenter);
      wrist.set(wrist.x * targetWidth / sourceWidth, wrist.y * ratio, wrist.z * ratio).add(targetCenter);
      const hand = palm(...s.palmNodes).multiply(handOffset);
      if (id === 'S005') {
        // The two fists cross close to the chest in W03373B.
        const embrace = easeBetween(time, 0.68, 1.02) * (1 - easeBetween(time, 1.95, 2.33));
        wrist.addScaledVector(forward, -embrace * (avatar === 'linh' ? 0.075 : 0.050));
      }
      if (mouth && t === target[1]) {
        const reach = easeBetween(time, 0.67, 0.89) * (1 - easeBetween(time, 1.07, 1.20));
        if (reach > 0) {
          placeHand(mapping, hand, false);
          const fingerOffset = foodFingertips(t).sub(position(t.hand));
          wrist.lerp(mouth.clone().sub(fingerOffset), reach);
        }
      }
      // Keep the source wrist relationship in the left palm's frame, scaled
      // by the avatar's palm size instead of its shoulder width or arm length.
      let contactGoal;
      const contactWeight = id === 'S004' && t === target[1] ? s004ContactWeight(time) : 0;
      if (contactWeight > 0) {
        const leftSource = source[0], leftTarget = target[0];
        contactGoal = position(s.hand).sub(position(leftSource.hand))
          .applyQuaternion(palm(...leftSource.palmNodes).invert()).multiplyScalar(contactScale)
          .applyQuaternion(palm(...leftTarget.palmNodes)).add(position(leftTarget.hand));
        if (contactWeight === 1) uncorrectedError = Math.max(uncorrectedError, wrist.distanceTo(contactGoal));
        wrist.lerp(contactGoal, contactWeight);
      }
      const ray = wrist.sub(start);
      const length = Math.min(upperLength + lowerLength - 0.001, Math.max(Math.abs(upperLength - lowerLength) + 0.001, ray.length()));
      ray.normalize();
      const bend = position(s.lower).sub(position(s.upper));
      bend.addScaledVector(ray, -bend.dot(ray)).normalize();
      const along = (upperLength ** 2 + length ** 2 - lowerLength ** 2) / (2 * length);
      const elbow = ray.clone().multiplyScalar(along).addScaledVector(bend, Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2)));
      const directions = [elbow.clone().normalize(), ray.multiplyScalar(length).sub(elbow).normalize()];
      segments.forEach(({ src, dst, direction, offset, rest }, index) => {
        const basis = orientation(src).multiply(offset);
        const candidate = direction.clone().applyQuaternion(rest.clone().invert()).applyQuaternion(basis);
        rotate(dst, new Quaternion().setFromUnitVectors(candidate, directions[index]).multiply(basis));
      });
      placeHand(mapping, hand, true);
      if (contactWeight === 1) contactError = Math.max(contactError, position(t.hand).distanceTo(contactGoal));
    }
    closest = Math.min(closest, position(target[0].hand).distanceTo(position(target[1].hand)));
  }
  console.log(`${avatar} ${id}: ${tracks.size} channels, ${times.length} samples, minimum wrist separation ${closest.toFixed(3)} m`);
  if (id === 'S004') console.log(`  Maximum wrist offset from contact goal: ${(uncorrectedError * 100).toFixed(1)} → ${(contactError * 100).toFixed(1)} cm`);
  return { name: clip.name, times, tracks };
}

function write(base, clips, output) {
  const { json, bin } = base;
  const chunks = [bin];
  let offset = bin.length;
  function append(values, type, count) {
    const data = Buffer.alloc(values.length * 4);
    values.forEach((v, i) => data.writeFloatLE(v, i * 4));
    const bufferView = json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length }) - 1;
    chunks.push(data);
    offset += data.length;
    return json.accessors.push({ bufferView, type, count, componentType: 5126,
      ...(type === 'SCALAR' ? { min: [values[0]], max: [values.at(-1)] } : {}) }) - 1;
  }
  for (const { name, times, tracks } of clips) {
    const input = append(times, 'SCALAR', times.length);
    const animation = { name, samplers: [], channels: [] };
    for (const [target, values] of tracks) {
      const [node, channel] = target.split(':');
      const output = append(values, channel === 'rotation' ? 'VEC4' : 'VEC3', times.length);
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
  const clips = Object.entries(drafts).map(([id, source]) => retarget(load(path.join(assetDir, source)), id, base, avatar));
  write(base, clips, path.join(outputDir, avatar + '-drafts.glb'));
}
