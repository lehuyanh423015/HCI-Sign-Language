import { Link, useSearchParams } from "react-router-dom";
import { History } from "lucide-react";
import { useLearning } from "../../app/LearningState";
import { dueEntries } from "../adaptive/history";
import { demoQuestions, demoTitle } from "../lessons/catalog";
import { recognitionLabels } from "../quiz/draftQuestions";
import { DataMessage } from "../lessons/LessonPage";
export function ReviewPage() {
  const s = useLearning();
  const [p] = useSearchParams();
  const demo = p.get("demo") === "1";
  const suffix = demo ? "&demo=1" : "";
  const history = s.entries.filter((e) =>
    demo
      ? demoQuestions.some((q) => q.signId === e.signId)
      : s.signs.some((x) => x.id === e.signId) || Boolean(recognitionLabels[e.signId]),
  );
  const due = dueEntries(history, s.profile, new Date());
  const name = (id: string) =>
    demo ? demoTitle(id) : s.signs.find((x) => x.id === id)?.label ?? recognitionLabels[id];
  return (
    <>
      <h1>{demo ? "Lịch ôn minh họa" : "Ôn tập cá nhân"}</h1>
      <p>
        {demo
          ? `Lịch ôn được lưu riêng trên thiết bị cho hồ sơ ${s.profile === "demo-b" ? "B" : "A"}.`
          : s.account
            ? "Lịch ôn được lưu theo tài khoản của bạn."
            : "Đăng nhập để lưu lịch ôn theo tài khoản của bạn."}
      </p>
      <DataMessage />
      <section className="panel">
        <History />
        <h2>
          {due.length
            ? "Đến hạn hôm nay"
            : history.length
              ? "Bạn đã ôn xong hôm nay"
              : "Bạn chưa có lịch sử học"}
        </h2>
        {due.map((e) => (
          <div className="listrow" key={e.signId}>
            <div>
              <b>{name(e.signId)}</b>
              <p>
                {e.wrongStreak
                  ? "Bạn cần củng cố ký hiệu này (mức ưu tiên " + e.priority + ")."
                  : "Ôn lại để củng cố lần trả lời đúng."}
              </p>
            </div>
            <Link
              className="primary"
              to={
                "/quiz?review=1&sign=" + encodeURIComponent(e.signId) + suffix
              }
            >
              Ôn ngay
            </Link>
          </div>
        ))}
        {!history.length && (
          <Link to={demo ? "/demo" : "/lessons"}>
            {demo ? "Thử mô phỏng" : "Đến thư viện bài học"}
          </Link>
        )}
      </section>
      {!!history.length && (
        <section className="panel">
          <h2>Lịch sử trả lời</h2>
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
      )}
      {!demo && (
        <Link className="textlink" to="/demo">
          Thử mô phỏng với hồ sơ A/B
        </Link>
      )}
    </>
  );
}
