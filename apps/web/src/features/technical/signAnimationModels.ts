export function recognitionModelUrl(signId: string, avatar: 'linh' | 'khang') {
  const file = signId === 'S001' ? (avatar === 'linh' ? 's001-vroid.glb' : 's001-snow.glb')
    : signId === 'S002' || signId === 'S003' ? `${signId.toLowerCase()}-${avatar}-native.glb`
    : `${avatar}-drafts.glb`;
  return `/models/technical/${file}`;
}
