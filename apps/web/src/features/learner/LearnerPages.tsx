import { BookOpen, CircleHelp, ClipboardList, Hand, History, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../app/Account';
import { useLearning } from '../../app/LearningState';
import { usePreferences } from '../../app/Preferences';
import { dueEntries } from '../adaptive/history';
import { recognitionLabels } from '../quiz/draftQuestions';
import { learningStreak, useAnimeProgress } from '../anime/progress';
import { DataMessage } from '../lessons/LessonPage';

export function PracticeHub() {
  const { profile, entries, questions } = useLearning();
  const ready = dueEntries(entries, profile, new Date()).filter((entry) =>
    questions.some((question) => question.signId === entry.signId) || Boolean(recognitionLabels[entry.signId])).length;
  return <>
    <h1>Luyện tập</h1>
    <p>Chọn cách luyện theo mục tiêu của bạn.</p>
    <DataMessage />
    <div className="quest-grid">
      <section className="panel quest-panel">
        <ClipboardList aria-hidden="true" />
        <h2>Kiểm tra nhận biết</h2>
        <p>Xem ký hiệu và chọn nghĩa phù hợp.</p>
        <Link className="primary" to="/quiz">Bắt đầu kiểm tra</Link>
      </section>
      <section className="panel quest-panel">
        <History aria-hidden="true" />
        <h2>Ôn theo lịch của bạn</h2>
        <p>{ready ? `${ready} ký hiệu có câu hỏi đến hạn.` : 'Luyện lại câu đã trả lời sai hoặc câu đến hạn.'}</p>
        <Link className="primary" to="/review">Mở lịch ôn</Link>
      </section>
      <section className="panel quest-panel">
        <Hand aria-hidden="true" />
        <h2>Thử trình xem cùng Linh</h2>
        <p>Bản mẫu kỹ thuật. Tập tua, xem chậm và quan sát bàn tay từ nhiều góc.</p>
        <Link className="primary" to="/phieu-luu/luyen-cung-linh">Mở bản mẫu</Link>
      </section>
    </div>
  </>;
}

export function ProgressPage() {
  const { profile, entries, lessons, answerTimestamps } = useLearning();
  const { rows, stats } = useAnimeProgress(profile);
  const streak = learningStreak(answerTimestamps);
  const due = new Set(dueEntries(entries, profile, new Date()).map((row) => row.signId));
  const completed = new Set(rows.filter((row) => row.kind === 'lesson').map((row) => row.key));
  const visibleSigns = [
    ...lessons.map(lesson => ({ id: lesson.id, label: lesson.label, hasLesson: true })),
    ...Object.entries(recognitionLabels).filter(([id]) => !lessons.some(lesson => lesson.id === id))
      .map(([id, label]) => ({ id, label, hasLesson: false })),
  ];
  const studied = visibleSigns.filter((sign) => completed.has(sign.id) || entries.some((entry) => entry.signId === sign.id));
  return <>
    <h1>Tiến độ của bạn</h1>
    <DataMessage />
    <dl className="quest-grid quest-summary">
      <div className="panel quest-panel"><dt>Ký hiệu đã học</dt><dd>{studied.length}/{visibleSigns.length}</dd></div>
      <div className="panel quest-panel"><dt>Cần ôn hôm nay</dt><dd>{visibleSigns.filter((sign) => due.has(sign.id)).length}</dd></div>
      <div className="panel quest-panel"><dt>Phần thưởng</dt><dd>{stats.xp} XP</dd><p>Cấp {stats.level} · {streak} ngày liên tiếp</p></div>
    </dl>
    <section className="panel">
      <h2>Theo dõi từng ký hiệu</h2>
      {visibleSigns.length ? <ul className="quest-progress-list">{visibleSigns.map((sign) => {
        const entry = entries.find((row) => row.signId === sign.id);
        const status = due.has(sign.id) ? 'Cần ôn' : (entry?.correctStreak ?? 0) >= 2 ? 'Ghi nhớ tốt'
          : entry || completed.has(sign.id) ? 'Đã học' : 'Chưa học';
        return <li key={sign.id} className="listrow"><Link to={sign.hasLesson ? '/lessons/' + sign.id : '/quiz?sign=' + sign.id}>{sign.label}</Link><span>{status}</span></li>;
      })}</ul> : <p>Bạn chưa có tiến độ học.</p>}
    </section>
    <section className="panel quest-badges">
      <h2>Huy hiệu</h2>
      <ul className="anime-badges">
        <li><strong>Khởi đầu</strong><small>{stats.xp ? 'Đã đạt' : 'Hoàn thành hoạt động đầu tiên'}</small></li>
        <li><strong>Đều đặn</strong><small>{streak >= 3 ? 'Đã đạt' : 'Học 3 ngày liên tiếp'}</small></li>
        <li><strong>Cấp 2</strong><small>{stats.level >= 2 ? 'Đã đạt' : 'Tích lũy 100 XP'}</small></li>
      </ul>
    </section>
  </>;
}

export function SettingsPage() {
  const { preferences, update } = usePreferences();
  return <>
    <h1>Cài đặt</h1>
    <p>Điều chỉnh cách bạn đọc và xem ký hiệu. Cài đặt lưu trên thiết bị này.</p>
    <section className="panel quest-settings" aria-label="Tùy chọn học tập">
      <label><span><strong>Chữ lớn</strong><small>Tăng kích thước chữ trong giao diện.</small></span>
        <input type="checkbox" checked={preferences.largeText} onChange={(event) => update({ ...preferences, largeText: event.target.checked })} /></label>
      <label><span><strong>Giảm hiệu ứng</strong><small>Tắt chuyển động trang trí và tự động phát.</small></span>
        <input type="checkbox" checked={preferences.reduced} onChange={(event) => update({ ...preferences, reduced: event.target.checked })} /></label>
      <label><span><strong>Tốc độ ký hiệu mặc định</strong><small>Có thể đổi lại ngay trong trình xem.</small></span>
        <select value={preferences.speed} onChange={(event) => update({ ...preferences, speed: event.target.value === '0.5' ? 0.5 : 1 })}>
          <option value={1}>1×</option><option value={0.5}>0,5×</option>
        </select></label>
    </section>
    <div className="quest-links"><Link to="/profiles"><UserRound size={18} aria-hidden="true" /> Hồ sơ</Link>
      <Link to="/about"><CircleHelp size={18} aria-hidden="true" /> Hướng dẫn và nguồn</Link></div>
  </>;
}

export function LearnerProfile() {
  const { user } = useAccount();
  return <>
    <h1>Hồ sơ người học</h1>
    <section className="panel">
      <h2>{user ? 'Tài khoản đang dùng' : 'Phiên khách'}</h2>
      <p>{user ? user.email : 'Bạn có thể dùng bản mẫu kỹ thuật với Linh hoặc đăng nhập để học và ôn với hồ sơ riêng.'}</p>
      <Link className="primary" to={user ? '/progress' : '/login'}>{user ? 'Xem tiến độ' : 'Đăng nhập'}</Link>
    </section>
  </>;
}

export function AboutPage() {
  const { lessons } = useLearning();
  return <>
    <h1>Hướng dẫn và nguồn</h1>
    <div className="quest-grid">
      <section className="panel quest-panel"><Hand aria-hidden="true" /><h2>Quan sát ký hiệu</h2>
        <p>Phát rồi tạm dừng ở tư thế cần xem. Chọn 0,5× để xem chậm. Dùng mục Góc nhìn để xoay hoặc phóng to bàn tay.</p>
        <Link to="/phieu-luu/luyen-cung-linh">Thử trình xem của Linh</Link>
      </section>
      <section className="panel quest-panel"><BookOpen aria-hidden="true" /><h2>Nguồn học liệu</h2>
        {lessons.length ? <ul className="quest-progress-list">{lessons.map((lesson) =>
          <li key={lesson.id}>
            <Link to={'/lessons/' + lesson.id}>{lesson.label}</Link>
            {lesson.regionalVariant && <> · {lesson.regionalVariant}</>}
            {lesson.referenceSource && <> · {/^(https?):\/\//.test(lesson.referenceSource)
              ? <a href={lesson.referenceSource} target="_blank" rel="noreferrer">Nguồn tham khảo</a>
              : lesson.referenceSource}</>}
          </li>)}</ul>
          : <p>Chưa có bài học khả dụng.</p>}
      </section>
    </div>
  </>;
}
