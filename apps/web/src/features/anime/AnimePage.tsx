import { useState, type CSSProperties } from 'react';
import { Award, BookOpen, Check, ChevronRight, Flame, Hand, Play, Sparkles, Star, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLearning } from '../../app/LearningState';
import { TechnicalViewer } from '../../components/viewer/TechnicalViewer';
import { useAnimeProgress } from './progress';

export function AnimeHome() {
  const { profile, signs } = useLearning();
  const { rows, stats } = useAnimeProgress(profile);
  const done = signs.filter((sign) => rows.some((row) => row.kind === 'lesson' && row.key === sign.id)).length;
  const practiced = rows.some((row) => row.kind === 'practice' && row.day === stats.today);
  const lessonToday = rows.some((row) => row.kind === 'lesson' && row.day === stats.today);
  const progress = (value: number, max: number, label: string) => (
    <div className="anime-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ '--progress': (value / max * 100) + '%' } as CSSProperties} />
    </div>
  );
  return <div className="anime-home">
    <section className="anime-hero" aria-labelledby="anime-title">
      <div className="anime-hero-copy">
        <span className="anime-kicker"><Sparkles size={17} aria-hidden="true" /> Học cùng Linh</span>
        <h1 id="anime-title">Mỗi cử chỉ,<br /> một lời muốn nói.</h1>
        <div className="anime-dialogue">
          <strong>Linh</strong>
          <p><span className="sr-only">Chào bạn! Mình cùng luyện ký hiệu nhé.</span>
            <span className="anime-typewriter" aria-hidden="true">Chào bạn! Mình cùng luyện ký hiệu nhé.</span></p>
        </div>
        <div className="anime-actions">
          <Link className="primary" to="/anime/practice"><Play size={17} aria-hidden="true" /> Luyện cùng Linh</Link>
          <Link className="anime-secondary" to="/lessons"><BookOpen size={17} aria-hidden="true" /> Bài học</Link>
        </div>
      </div>
      <div className="anime-portrait">
        <Sparkles className="anime-portrait-star" aria-hidden="true" />
        <img src="/images/linh-preview.webp" width="640" height="640" alt="Linh, nhân vật hướng dẫn 3D, đang chào bằng hai tay" />
      </div>
    </section>

    <div className="anime-dashboard">
      <section className="anime-card">
        <h2><Star size={20} aria-hidden="true" /> Hành trình của bạn</h2>
        <div className="anime-stat"><strong>Cấp {stats.level}</strong><span>{stats.xp} XP</span></div>
        {progress(stats.xp % 100, 100, 'XP đến cấp tiếp theo')}
        <p><Flame size={17} aria-hidden="true" /> {stats.streak} ngày liên tiếp</p>
        <div className="anime-stat"><strong>Bài học</strong><span>{signs.length ? `${done}/${signs.length} hoàn thành` : 'Chưa có bài đã duyệt'}</span></div>
        {signs.length > 0 && progress(done, signs.length, 'Tiến độ bài học')}
      </section>
      <section className="anime-card">
        <h2><Target size={20} aria-hidden="true" /> Nhiệm vụ hôm nay</h2>
        <Link className="anime-quest" to="/anime/practice"><Hand size={18} aria-hidden="true" />
          <span>Luyện cùng Linh<small>{practiced ? 'Đã hoàn thành' : '+20 XP'}</small></span>
          {practiced ? <Check size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
        </Link>
        <Link className="anime-quest" to="/lessons"><BookOpen size={18} aria-hidden="true" />
          <span>Hoàn thành một bài học<small>{lessonToday ? 'Đã hoàn thành' : '+50 XP cho bài mới'}</small></span>
          {lessonToday ? <Check size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
        </Link>
      </section>
      <section className="anime-card">
        <h2><Award size={20} aria-hidden="true" /> Huy hiệu</h2>
        <ul className="anime-badges">
          <li><strong>Khởi đầu</strong><small>{stats.xp ? 'Đã đạt' : 'Hoàn thành hoạt động đầu tiên'}</small></li>
          <li><strong>Đều đặn</strong><small>{stats.streak >= 3 ? 'Đã đạt' : 'Học 3 ngày liên tiếp'}</small></li>
          <li><strong>Cấp 2</strong><small>{stats.level >= 2 ? 'Đã đạt' : 'Tích lũy 100 XP'}</small></li>
        </ul>
      </section>
    </div>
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
