import { useState, type CSSProperties } from 'react';
import { ArrowRight, BookOpen, Check, Flame, History, Play, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLearning } from '../../app/LearningState';
import { learningStreak, useAnimeProgress } from './progress';
import { dueEntries } from '../adaptive/history';
import { recognitionLabels } from '../quiz/draftQuestions';

export function AnimeHome() {
  const { profile, lessons, entries, answerTimestamps, resume, loading, error } = useLearning();
  const { rows, stats } = useAnimeProgress(profile);
  const streak = learningStreak(answerTimestamps);
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const due = dueEntries(entries, profile, new Date()).filter((entry) => lessonIds.has(entry.signId) || Boolean(recognitionLabels[entry.signId]));
  const next = lessons.find((lesson) => lesson.id === resume) ?? lessons.find((lesson) =>
    !rows.some((row) => row.kind === 'lesson' && row.key === lesson.id)) ?? lessons[0];
  const action = due.length ? { to: '/review', label: 'Ôn ký hiệu đến hạn' }
    : next ? { to: '/lessons/' + next.id, label: resume === next.id ? 'Tiếp tục bài học' : 'Bắt đầu học' }
      : null;
  const done = lessons.filter((lesson) => rows.some((row) => row.kind === 'lesson' && row.key === lesson.id)).length;
  const progress = (value: number, max: number, label: string) => (
    <div className="anime-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ '--progress': (value / max * 100) + '%' } as CSSProperties} />
    </div>
  );
  return <div className="anime-home">
    <section className="anime-hero" aria-labelledby="anime-title">
      <div className="anime-hero-copy">
        <span className="anime-kicker"><Sparkles size={17} aria-hidden="true" /> Phiêu lưu cùng Linh</span>
        <h1 id="anime-title">Học ký hiệu<em>qua thế giới 3D.</em></h1>
        <div className="anime-dialogue">
          <strong>Linh</strong>
          <p>{due.length ? `Có ${due.length} ký hiệu đang chờ ôn. Mình cùng xem lại nhé!`
            : next ? `Hôm nay mình học “${next.label}” nhé!`
              : loading ? 'Mình đang tải danh mục học liệu.'
                : error ? 'Danh mục tạm thời chưa tải được.'
                  : <><span className="sr-only">Chào bạn! Hiện chưa có bài học khả dụng.</span>
                    <span className="anime-typewriter" aria-hidden="true">Chào bạn! Hiện chưa có bài học khả dụng.</span></>}</p>
        </div>
        <div className="anime-actions">
          {action && <Link className="primary" to={action.to}><Play size={17} aria-hidden="true" /> {action.label}</Link>}
          <Link className={action ? 'anime-secondary' : 'primary'} to="/lessons"><BookOpen size={17} aria-hidden="true" /> Bài học</Link>
        </div>
      </div>
      <div className="anime-portrait">
        <Sparkles className="anime-portrait-star" aria-hidden="true" />
        <Star className="anime-portrait-star adventure-star-small" aria-hidden="true" />
        <img src="/images/linh-preview.webp" width="640" height="640" alt="Linh, nhân vật hướng dẫn 3D, đang chào bằng hai tay" />
      </div>
    </section>

    <h2 className="quest-home-heading">Hành trình học</h2>
    <div className="anime-dashboard">
      <section className="anime-card">
        <h3><BookOpen size={20} aria-hidden="true" /> Học ký hiệu</h3>
        <p>{next ? next.label : 'Chưa có bài học khả dụng.'}</p>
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
        <p><Flame size={17} aria-hidden="true" /> {streak} ngày liên tiếp</p>
        <div className="anime-stat"><strong>Bài học</strong><span>{lessons.length ? `${done}/${lessons.length} hoàn thành` : 'Chưa có bài học'}</span></div>
        {lessons.length > 0 && progress(done, lessons.length, 'Tiến độ bài học')}
        <Link className="quest-inline" to="/progress">Xem tiến độ <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </div>
  </div>;
}

export function AnimeCompletion({ id, viewed }: { id: string; viewed: boolean }) {
  const { profile } = useLearning();
  const { rows, complete, saved } = useAnimeProgress(profile);
  const [reward, setReward] = useState<ReturnType<typeof complete>>(null);
  const completed = rows.some((row) => row.kind === 'lesson' && row.key === id);
  return <div className="anime-completion">
    <button type="button" className="primary" disabled={!viewed || completed} onClick={() => setReward(complete('lesson', id))}>
      <Check size={18} aria-hidden="true" /> {completed ? 'Đã hoàn thành' : 'Hoàn thành bài học'}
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
