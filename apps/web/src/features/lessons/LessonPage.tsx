import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  ChevronRight,
  History,
  Play,
  Scan,
  Repeat2,
  SlidersHorizontal,
} from "lucide-react";
import { TechnicalViewer } from "../../components/viewer/TechnicalViewer";
import { useLearning } from "../../app/LearningState";
import { dueEntries } from "../adaptive/history";
import { recognitionLabels } from "../quiz/draftQuestions";
import { AnimeCompletion } from '../anime/AnimePage';
import { useAnimeProgress } from '../anime/progress';
import type { Lesson } from './catalog';

export function DataMessage() {
  const s = useLearning();
  return (
    <>
      {s.loading && <p role="status">Đang tải học liệu…</p>}
      {s.error && (
        <p role="alert">
          Không tải được học liệu. <button onClick={s.retry}>Thử lại</button>
        </p>
      )}
      {s.notice && <p role="status">{s.notice}</p>}
    </>
  );
}
export function Home() {
  const s = useLearning();
  const due = dueEntries(s.entries, s.profile, new Date()).filter((e) =>
    s.signs.some((x) => x.id === e.signId) || Boolean(recognitionLabels[e.signId]),
  );
  const resume = s.lessons.find((x) => x.id === s.resume);
  const target = due.length
    ? "/review"
    : resume
      ? "/lessons/" + resume.id
      : s.lessons.length
        ? "/lessons/" + s.lessons[0].id
        : "/technical-sign-preview";
  const action = due.length
    ? "Ôn hôm nay"
    : resume
      ? "Tiếp tục học"
      : s.lessons.length
        ? "Bắt đầu học"
        : "Xem bản mẫu 3D";
  return (
    <>
      <div className="intro">
        <h1>Không gian học tập</h1>
        <p>Học Ngôn ngữ Ký hiệu Việt Nam qua chuyển động 3D.</p>
      </div>
      <DataMessage />
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-label">
            <Box size={16} /> {s.lessons.length ? "Bài học 3D" : "Trải nghiệm 3D"}
          </span>
          <h2>
            {due.length
              ? "Đến giờ ôn tập"
              : resume
                ? "Tiếp tục bài học"
                : "Quan sát từng chuyển động"}
          </h2>
          <p>
            {due.length
              ? due.length + " ký hiệu đã đến hạn ôn."
              : resume
                ? resume.label
                : "Xoay nhân vật, xem chậm và lặp lại để theo dõi bàn tay và nét mặt từ nhiều góc nhìn."}
          </p>
          <Link className="primary" to={target}>
            <Play size={17} />
            {action}
          </Link>
        </div>
        <div className="hero-art">
          <div className="orbit" />
          <img
            src="/images/linh-preview.webp"
            alt="Nhân vật 3D Linh đang vẫy tay"
          />
          <span>
            <Box size={14} /> Linh · Avatar 3D
          </span>
        </div>
      </section>
      <h2 className="section-title">Học và luyện tập</h2>
      <div className="tiles">
        <Link to="/lessons" className="tile">
          <span className="tile-icon">
            <BookOpen />
          </span>
          <div>
            <h3>Thư viện bài học</h3>
            <p>
              {s.lessons.length
                ? s.lessons.length + " bài học 3D"
                : "Khám phá ký hiệu theo chủ đề"}
            </p>
          </div>
          <ChevronRight />
        </Link>
        <Link to="/review" className="tile">
          <span className="tile-icon violet">
            <History />
          </span>
          <div>
            <h3>Ôn tập cá nhân</h3>
            <p>Xem lịch ôn và lịch sử trả lời</p>
          </div>
          <ChevronRight />
        </Link>
      </div>
      <section className="guide">
        <h2>Làm quen với trình xem</h2>
        <div className="tips">
          {([
            [Scan, "Quan sát", "Giữ mặt và hai tay trong khung."],
            [SlidersHorizontal, "Xem chậm", "Chọn tốc độ 0,5× để theo dõi."],
            [Repeat2, "Lặp lại", "Xem lại chuyển động theo nhịp riêng."],
          ] as const).map(([Icon, title, desc]) => {
            return (
              <div key={title}>
                <Icon />
                <div>
                  <strong>{title}</strong>
                  <p>{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
export function Library() {
  const s = useLearning();
  const { rows } = useAnimeProgress(s.profile);
  return (
    <>
      <h1>Thư viện bài học</h1>
      <DataMessage />
      {s.lessons.length ? (
        <section className="panel">
          <h2>Ký hiệu cơ bản</h2>
          <p>Hoàn thành mỗi bài lần đầu để nhận 50 XP.</p>
          {s.lessons.map((sign) => {
            const entry = s.entries.find((e) => e.signId === sign.id);
            const completed = rows.some(row => row.kind === 'lesson' && row.key === sign.id);
            return (
              <Link
                className="listrow"
                key={sign.id}
                to={"/lessons/" + sign.id}
              >
                <b>{sign.label}</b>
                <span>
                  {completed ? "Đã hoàn thành" : entry?.wrongStreak ? "Cần ôn" : entry ? "Đã học" : "Chưa học"}
                </span>
              </Link>
            );
          })}
        </section>
      ) : (
        !s.loading &&
        !s.error && (
          <div className="panel empty">
            <BookOpen />
            <h2>Chưa có bài học khả dụng</h2>
            <Link className="primary" to="/technical-sign-preview">
              Xem bản mẫu 3D
            </Link>
          </div>
        )
      )}
    </>
  );
}
export function LessonPage() {
  const { id } = useParams();
  const s = useLearning();
  const sign = s.lessons.find((x) => x.id === id);
  const remember = s.remember;
  useEffect(() => {
    if (sign && s.resume !== sign.id) remember(sign.id);
  }, [sign, s.resume, remember]);
  if (!sign)
    return (
      <>
        <DataMessage />
        {!s.loading && <Link to="/lessons">Về thư viện bài học</Link>}
      </>
    );
  const position = s.lessons.indexOf(sign);
  const previous = s.lessons[position - 1];
  const next = s.lessons[position + 1];
  const hasQuiz = Object.hasOwn(recognitionLabels, sign.id) || s.questions.some((q) => q.signId === sign.id);
  return (
    <LessonContent key={sign.id} sign={sign} hasQuiz={hasQuiz} previous={previous} next={next} />
  );
}

function LessonContent({ sign, hasQuiz, previous, next }: {
  sign: Lesson;
  hasQuiz: boolean;
  previous?: Lesson;
  next?: Lesson;
}) {
  const [selected, setSelected] = useState(0);
  const [viewed, setViewed] = useState(false);
  const model = sign.models[selected] ?? sign.models[0];
  return (
    <>
      <h1>{sign.label}</h1>
      {sign.models.length > 1 && <div className="preview-picker">
        <div className="preview-animation-select">
          <label htmlFor="lesson-avatar">Nhân vật</label>
          <select id="lesson-avatar" value={selected} onChange={event => setSelected(Number(event.target.value))}>
            {sign.models.map((item, index) => <option key={item.url} value={index}>{item.name}</option>)}
          </select>
        </div>
      </div>}
      <div className="lesson-grid">
        <div>
          <TechnicalViewer
            key={model.url}
            learner
            modelUrl={model.url}
            clipName={sign.animationClip}
            onViewed={setViewed}
          />
          <AnimeCompletion kind="lesson" id={sign.id} viewed={viewed} />
        </div>
        <div className="lesson-sidebar">
          <aside className="panel">
            <h2>Thông tin ký hiệu</h2>
            {sign.description && <p>{sign.description}</p>}
            {sign.regionalVariant && <p>{sign.verified ? 'Biến thể: ' : 'Biến thể theo nguồn tham khảo: '}{sign.regionalVariant}</p>}
            {sign.referenceSource && <p>{/^https?:\/\//.test(sign.referenceSource)
              ? <a href={sign.referenceSource} target="_blank" rel="noreferrer">Mở nguồn tham khảo</a>
              : sign.referenceSource}</p>}
            {hasQuiz && (
              <Link className="primary" to={"/quiz?sign=" + sign.id}>
                Kiểm tra nhận biết
              </Link>
            )}
          </aside>
          <nav aria-label="Chuyển bài học" className="lesson-navigation">
            {next && (
              <Link className="primary" to={'/lessons/' + next.id}>
                <span>Bài tiếp theo · {next.label}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
            <Link className="lesson-secondary" to="/lessons">
              <BookOpen size={18} aria-hidden="true" />
              Về thư viện
            </Link>
            {previous && (
              <Link className="lesson-secondary" to={'/lessons/' + previous.id}>
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Bài trước · {previous.label}</span>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
