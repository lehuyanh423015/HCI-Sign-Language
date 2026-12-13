import { describe, expect, it, vi } from 'vitest';
import { BufferGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Texture } from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { matchLinhSkin } from '../src/components/viewer/linhSkin';

function fixture() {
  const skin = new MeshBasicMaterial({ name: 'N00_000_00_Body_00_SKIN (Instance)', map: new Texture(), alphaTest: 0.5 });
  const face = new MeshBasicMaterial({ name: 'N00_000_00_Face_00_SKIN (Instance)' });
  const clothes = new MeshBasicMaterial({ name: 'N00_001_02_Bottoms_01_CLOTH (Instance)' });
  const mesh = new Mesh(new BufferGeometry(), [skin, face, clothes]);
  const scene = new Group(); scene.add(mesh);
  const normalMap = new Texture();
  const getDependency = vi.fn().mockResolvedValue(normalMap);
  const gltf = { scene, parser: { json: { materials: [{ name: skin.name, normalTexture: { index: 5 } }] }, getDependency } } as unknown as GLTF;
  return { skin, face, clothes, mesh, normalMap, getDependency, gltf };
}

describe('màu da Linh', () => {
  it.each(['s001-vroid.glb', 's002-linh-native.glb', 's003-linh-native.glb'])('áp dụng vật liệu S004 chỉ cho da cơ thể trong %s', async file => {
    const { skin, face, clothes, mesh, normalMap, getDependency, gltf } = fixture();
    await matchLinhSkin(gltf, `/models/technical/${file}`);
    const materials = mesh.material as Array<MeshBasicMaterial | MeshStandardMaterial>;
    const body = materials[0] as MeshStandardMaterial;
    expect(body).toBeInstanceOf(MeshStandardMaterial);
    expect(body.map).toBe(skin.map);
    expect(body.normalMap).toBe(normalMap);
    expect(body.emissiveMap).toBe(skin.map);
    expect(body.color.toArray()).toEqual([1, 0.9, 0.82]);
    expect(body.emissive.toArray()).toEqual([0.35, 0.315, 0.287]);
    expect([body.metalness, body.roughness, body.alphaTest]).toEqual([0, 0.9, 0.5]);
    expect(materials[1]).toBe(face);
    expect(materials[2]).toBe(clothes);
    expect(getDependency).toHaveBeenCalledWith('texture', 5);
  });
  it.each(['linh-drafts.glb', 's002-khang-native.glb', 'technical-hand-test.glb'])('không sửa model khác: %s', async file => {
    const { skin, mesh, getDependency, gltf } = fixture();
    await matchLinhSkin(gltf, `/models/technical/${file}`);
    expect((mesh.material as MeshBasicMaterial[])[0]).toBe(skin);
    expect(getDependency).not.toHaveBeenCalled();
  });
});
