import { useState } from 'react';
import { TechnicalViewer } from '../../components/viewer/TechnicalViewer';

const avatars = {
  snow: { name: 'Khang', subtitle: 'Phong cách hoạt hình', model: 'Snow v4.2', file: 's001-snow.glb', drafts: 'khang-drafts.glb' },
  vroid: { name: 'Linh', subtitle: 'Phong cách anime', model: 'AvatarSample_A (VRoid)', file: 's001-vroid.glb', drafts: 'linh-drafts.glb' },
};

const builds = {
  S001: { label: 'Xin chào', variant: 'Hà Nội' },
  S002: { label: 'Cảm ơn', variant: 'Chờ xác nhận' },
  S003: { label: 'Xin lỗi', variant: 'Chờ xác nhận' },
  S004: { label: 'Giúp đỡ', variant: 'Miền Bắc theo nhãn nguồn, chờ xác nhận' },
  S005: { label: 'Thương yêu', variant: 'Miền Bắc theo nhãn nguồn, chờ xác nhận' },
  S006: { label: 'Ăn', variant: 'Chưa xác định' },
};

export function SignAnimationPreviewPage() {
  const [selection, setSelection] = useState<keyof typeof avatars>('snow');
  const [build, setBuild] = useState<keyof typeof builds>('S001');
  const avatar = avatars[selection];
  const greeting = build === 'S001';
  const nativePreview = build === 'S002' || build === 'S003';
  const clip = build + '_MAIN';
  const file = nativePreview
    ? `${build.toLowerCase()}-${selection === 'vroid' ? 'linh' : 'khang'}-native.glb`
    : greeting ? avatar.file : avatar.drafts;
  return (
    <article>
      <div className="page-heading technical-heading">
        <h1>{builds[build].label}</h1>
        <p className="technical-warning">Bản mẫu · Chờ xác minh ngôn ngữ</p>
      </div>
      <div className="preview-picker">
        <label className="preview-animation-select preview-build-select">
          Ký hiệu
          <select value={build} onChange={(event) => setBuild(event.target.value as keyof typeof builds)}>
            {Object.entries(builds).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <fieldset className="preview-avatar-picker">
          <legend>Nhân vật</legend>
          <div className="preview-avatar-options">
            {(Object.keys(avatars) as (keyof typeof avatars)[]).map((id) => (
              <label className="preview-avatar-card" key={id}>
                <input type="radio" name="preview-avatar" value={id} checked={selection === id}
                  onChange={() => setSelection(id)} />
                <span className={`preview-avatar-initial preview-avatar-initial--${id}`} aria-hidden="true">{avatars[id].name[0]}</span>
                <span><strong>{avatars[id].name}</strong><small>{avatars[id].subtitle}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <TechnicalViewer
        key={`${build}:${selection}`}
        modelUrl={`/models/technical/${file}`}
        clipName={clip}
        classification="SIGN_PRODUCTION_CANDIDATE · technical draft · linguistic NOT YET TESTED"
        technicalDetails={
          <dl className="preview-review-status" data-testid="sign-preview-review-status">
            <div><dt>Mã ký hiệu</dt><dd>{build}</dd></div>
            <div><dt>Biến thể</dt><dd>{builds[build].variant}</dd></div>
            <div><dt>Nhân vật</dt><dd>{avatar.name} · {avatar.model}</dd></div>
            <div><dt>Tệp mô hình</dt><dd>{file}</dd></div>
            <div><dt>Clip đang phát</dt><dd>{clip}</dd></div>
            <div><dt>Chuyển động</dt><dd>{nativePreview ? 'Bản dựng trực tiếp trên nhân vật' : greeting ? 'Bản chuyển từ clip kỹ thuật S001 phiên bản 4' : 'Bản chuyển rig để rà soát tư thế tay và điểm chạm'}</dd></div>
            <div><dt>Xuất bản</dt><dd>LOCAL STAGING ONLY — educational publication NOT APPROVED</dd></div>
            <div><dt>Nguồn nhân vật</dt><dd>{selection === 'snow'
              ? <>Snow Rig (CC) Blender Foundation | <a href="https://studio.blender.org/characters/snow/v4/">studio.blender.org</a></>
              : 'VRoid Project'}</dd></div>
          </dl>
        }
      />
    </article>
  );
}
