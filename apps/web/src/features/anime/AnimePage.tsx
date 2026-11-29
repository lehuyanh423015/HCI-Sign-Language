import { useState, type CSSProperties } from 'react';
import { ArrowRight, BookOpen, Check, Flame, History, Play, Sparkles, Star, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLearning } from '../../app/LearningState';
import { TechnicalViewer } from '../../components/viewer/TechnicalViewer';
import { useAnimeProgress } from './progress';
import { dueEntries } from '../adaptive/history';

export function AnimeHome() {
  const { profile, signs, entries, resume, loading, error } = useLearning();
  const { rows, stats } = useAnimeProgress(profile);
  const approvedIds = new Set(signs.map((sign) => sign.id));
  const due = dueEntries(entries, profile, new Date()).filter((entry) => approvedIds.has(entry.signId));
  const next = signs.find((sign) => sign.id === resume) ?? signs.find((sign) =>
    !rows.some((row) => row.kind === 'lesson' && row.key === sign.id)) ?? signs[0];
  const action = due.length ? { to: '/review', label: 'Ôn ký hiệu đến hạn' }
    : next ? { to: '/lessons/' + next.id, label: resume === next.id ? 'Tiếp tục bài học' : 'Bắt đầu học' }
      : { to: '/anime/practice', label: 'Thử trình xem 3D' };
  const done = signs.filter((sign) => rows.some((row) => row.kind === 'lesson' && row.key === sign.id)).length;
  const practiced = rows.some((row) => row.kind === 'practice' && row.day === stats.today);
  const progress = (value: number, max: number, label: string) => (
    <div className="anime-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ '--progress': (value / max * 100) + '%' } as CSSProperties} />
    </div>
  );
  return <div className="anime-home">
    <section className="anime-hero" aria-labelledby="anime-title">
      <div className="anime-hero-copy">
        <span className="anime-kicker"><Sparkles size={17} aria-hidden="true" /> Học cùng Linh</span>
        <h1 id="anime-title">Học ký hiệu<em>qua thế giới 3D.</em></h1>
        <div className="anime-dialogue">
          <strong>Linh</strong>
          <p>{due.length ? `Có ${due.length} ký hiệu đang chờ ôn. Mình cùng xem lại nhé!`
            : next ? `Hôm nay mình học “${next.label}” nhé!`
              : loading ? 'Mình đang tải danh mục học liệu.'
                : error ? 'Danh mục tạm thời chưa tải được. Bạn vẫn có thể thử trình xem.'
                  : <><span className="sr-only">Chào bạn! Mình cùng khám phá trình xem nhé.</span>
                    <span className="anime-typewriter" aria-hidden="true">Chào bạn! Mình cùng khám phá trình xem nhé.</span></>}</p>
        </div>
        <div className="anime-actions">
          <Link className="primary" to={action.to}><Play size={17} aria-hidden="true" /> {action.label}</Link>
          <Link className="anime-secondary" to="/lessons"><BookOpen size={17} aria-hidden="true" /> Bài học</Link>
        </div>
      </div>
      <div className="anime-portrait">
        <Sparkles className="anime-portrait-star" aria-hidden="true" />
        <img src="/images/linh-preview.webp" width="640" height="640" alt="Linh, nhân vật hướng dẫn 3D, đang chào bằng hai tay" />
      </div>
    </section>

    <h2 className="quest-home-heading">Hành trình học</h2>
    <div className="anime-dashboard">
      <section className="anime-card">
        <h3><BookOpen size={20} aria-hidden="true" /> Học ký hiệu</h3>
        <p>{next ? next.label : 'Học liệu cơ bản đang được kiểm chứng.'}</p>
        <Link className="quest-inline" to="/lessons">Mở thư viện <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
      <section className="anime-card">
        <h3><History size={20} aria-hidden="true" /> Ôn tập</h3>
        <p>{due.length ? `${due.length} ký hiệu đến hạn` : 'Chưa có ký hiệu đến hạn.'}</p>
        <Link className="quest-inline" to="/review">Xem lịch ôn <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
      <section className="anime-card">
        <h3><Star size={20} aria-hidden="true" /> Tiến độ</h3>
        <div className="anime-stat"><strong>Cấp {stats.level}</strong><span>{stats.xp} XP</span></div>
        {progress(stats.xp % 100, 100, 'XP đến cấp tiếp theo')}
        <p><Flame size={17} aria-hidden="true" /> {stats.streak} ngày liên tiếp</p>
        <div className="anime-stat"><strong>Bài học</strong><span>{signs.length ? `${done}/${signs.length} hoàn thành` : 'Chưa có bài đã duyệt'}</span></div>
        {signs.length > 0 && progress(done, signs.length, 'Tiến độ bài học')}
        <Link className="quest-inline" to="/progress">Xem tiến độ <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </div>
    <Link className="quest-today" to="/practice"><Target size={19} aria-hidden="true" />
      {practiced ? 'Đã luyện cùng Linh hôm nay' : 'Nhiệm vụ hôm nay · Luyện cùng Linh'} <ArrowRight size={17} aria-hidden="true" /></Link>
  </div>;
}

export function AnimeCompletion({ kind, id, viewed }: {
  kind: 'lesson' | 'practice'; id: string; viewed: boolean;
}) {
  const { profile } = useLearning();
  const { rows, stats, complete, saved } = useAnimeProgress(profile);
  const [reward, setReward] = useState<ReturnType<typeof complete>>(null);
  const completed = rows.some((row) => row.kind === kind && row.key === (kind === 'lesson' ? id : stats.today));
  return <div className="anime-completion">
    <button type="button" className="primary" disabled={!viewed || completed} onClick={() => setReward(complete(kind, id))}>
      <Check size={18} aria-hidden="true" /> {completed ? 'Đã hoàn thành' : kind === 'lesson' ? 'Hoàn thành bài học' : 'Hoàn thành luyện tập'}
    </button>
    {!viewed && !completed && <p>Xem hết một lượt để hoàn thành.</p>}
    {reward && <div className="anime-reward" role="status">
      <Sparkles aria-hidden="true" size={22} />
      <strong>+{reward.xp} XP{reward.levelUp ? ` · Lên cấp ${reward.levelUp}!` : ' · Hoàn thành!'}</strong>
      <span className="anime-confetti" aria-hidden="true">{Array.from({ length: 8 }, (_, index) =>
        <i key={index} style={{ '--i': index } as CSSProperties} />)}</span>
    </div>}
    {!saved && <p role="status">Phần thưởng được lưu trong phiên này.</p>}
  </div>;
}

export function AnimePractice() {
  const [viewed, setViewed] = useState(false);
  return <>
    <div className="page-heading">
      <h1>Luyện cùng Linh</h1>
      <p>S001 — Xin chào · Bản xem trước kỹ thuật, chờ xác minh ngôn ngữ.</p>
    </div>
    <TechnicalViewer modelUrl="/models/technical/s001-vroid.glb" clipName="S001_MAIN" vrmGuide onViewed={setViewed} />
    <AnimeCompletion kind="practice" id="S001" viewed={viewed} />
  </>;
}
