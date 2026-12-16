import { Link } from "react-router-dom";
import { useLearning } from "../../app/LearningState";
import { recognitionLabels } from "../quiz/draftQuestions";
import { DataMessage } from "../lessons/LessonPage";
import { RecognitionQuestions } from "../quiz/RecognitionQuestions";

export function ReviewPage() {
  return <RecognitionQuestions review />;
}

export function ReviewHistoryPage() {
  const s = useLearning();
  const history = s.entries.filter((e) =>
    s.signs.some((x) => x.id === e.signId) || Boolean(recognitionLabels[e.signId]),
  );
  const name = (id: string) =>
    s.signs.find((x) => x.id === id)?.label ?? recognitionLabels[id];
  return (
    <>
      <h1>Lịch sử trả lời</h1>
      <Link to="/review">Về ôn tập</Link>
      <DataMessage />
      {history.length ? (
        <section className="panel">
          {[...history]
            .sort((a, b) =>
              (b.lastReviewedAt ?? "").localeCompare(a.lastReviewedAt ?? ""),
            )
            .map((e) => (
              <div className="listrow" key={e.signId}>
                <div>
                  <b>{name(e.signId)}</b>
                  <p>
                    Lần gần nhất:{" "}
                    {e.lastResult === "correct" ? "Đúng" : "Chưa đúng"} ·{" "}
                    {e.lastReviewedAt ? new Date(e.lastReviewedAt).toLocaleString("vi-VN") : "Chưa có"}
                  </p>
                </div>
                <span>
                  Hẹn ôn:{" "}
                  {e.nextReviewAt ? new Date(e.nextReviewAt).toLocaleDateString("vi-VN")
                    : (e.priority ?? e.wrongStreak) > 0 || e.lastResult === "wrong"
                      ? "Ngay khi có thể" : "Chưa có lịch ôn"}
                </span>
              </div>
            ))}
        </section>
      ) : !s.loading && !s.error && <p>Bạn chưa có lịch sử trả lời.</p>}
    </>
  );
}
