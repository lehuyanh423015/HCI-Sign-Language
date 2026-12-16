import { AnimationClip, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';
import thumbMotion from './linhS002Thumb.json';

export function correctLinhS002Thumb(modelUrl: string, clip: AnimationClip): AnimationClip {
  if (modelUrl.split(/[?#]/, 1)[0] !== '/models/technical/s002-linh-native.glb' || clip.name !== 'S002_MAIN') {
    return clip;
  }

  const corrections = new Map(Object.entries(thumbMotion.tracks));
  // Leave an incompatible export untouched instead of applying a partial pose.
  if (Math.abs(clip.duration - thumbMotion.times.at(-1)!) > 0.001 ||
      [...corrections.keys()].some(name => !clip.tracks.some(track => track.name === name))) {
    return clip;
  }

  const tracks = clip.tracks.map(track => {
    const values = corrections.get(track.name);
    if (!values) return track;
    return track.name.endsWith('.quaternion')
      ? new QuaternionKeyframeTrack(track.name, thumbMotion.times, values)
      : new VectorKeyframeTrack(track.name, thumbMotion.times, values);
  });
  return new AnimationClip(clip.name, clip.duration, tracks, clip.blendMode);
}
