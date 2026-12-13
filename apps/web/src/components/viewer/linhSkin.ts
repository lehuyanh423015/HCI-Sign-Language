import { Color, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Material, type Texture } from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';

// The three original Linh GLBs use an unlit body material. S004–S006 use
// this same skin texture with a lit material and warm color factors instead.
const linhModels = new Set([
  '/models/technical/s001-vroid.glb',
  '/models/technical/s002-linh-native.glb',
  '/models/technical/s003-linh-native.glb',
]);
const bodyName = 'N00_000_00_Body_00_SKIN';

export async function matchLinhSkin(gltf: GLTF, modelUrl: string) {
  if (!linhModels.has(modelUrl.split(/[?#]/, 1)[0])) return;
  const definitions = gltf.parser.json.materials as Array<{ name?: string; normalTexture?: { index: number } }> | undefined;
  const normalIndex = definitions?.find(material => material.name?.includes(bodyName))?.normalTexture?.index;
  if (normalIndex === undefined) return;
  const normalMap = await gltf.parser.getDependency('texture', normalIndex) as Texture;
  const replaced = new Map<Material, MeshStandardMaterial>();
  gltf.scene.traverse(object => {
    if (!(object instanceof Mesh)) return;
    const convert = (material: Material) => {
      if (!(material instanceof MeshBasicMaterial) || !material.name.includes(bodyName)) return material;
      const existing = replaced.get(material);
      if (existing) return existing;
      const replacement = new MeshStandardMaterial({
        name: material.name,
        color: new Color().setRGB(1, 0.9, 0.82),
        map: material.map,
        normalMap,
        emissive: new Color().setRGB(0.35, 0.315, 0.287),
        emissiveMap: material.map,
        metalness: 0,
        roughness: 0.9,
        alphaTest: material.alphaTest,
        side: material.side,
        transparent: material.transparent,
        opacity: material.opacity,
      });
      replaced.set(material, replacement);
      return replacement;
    };
    object.material = Array.isArray(object.material) ? object.material.map(convert) : convert(object.material);
  });
  replaced.forEach((_, original) => original.dispose());
}
