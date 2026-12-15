import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX } from "lucide-react";
import { useLearning } from "../../app/LearningState";
import { DataMessage } from "../lessons/LessonPage";
import { RecognitionQuestions } from "./RecognitionQuestions";

type Result = { question: string; sign: string; correct: boolean };

export function QuizPage() {
  const { loading, error } = useLearning();
  const [params] = useSearchParams();
  if (loading || error) {
    return (
      <>
        <h1>Kiểm tra nhận biết</h1>
        <DataMessage />
      </>
    );
  }
  return <RecognitionQuestions key={params.toString()} review={params.get("review") === "1"} signId={params.get("sign")} />;
}

export function ResultsPage() {
  const s = useLearning();
  const { state } = useLocation();
  const rows: Result[] = state?.profile === s.profile ? state.results : [];
  return (
    <>
      <h1>Kết quả</h1>
      <div className="panel">
        <h2>
          {rows.length
            ? "Đúng " +
              rows.filter((x) => x.correct).length +
              " / " +
              rows.length +
              " câu"
            : "Chưa có kết quả trong lượt này"}
        </h2>
        {rows.map((r) => (
          <div className="listrow" key={r.question}>
            {r.correct ? <CircleCheck /> : <CircleX />}
            <b>
              {s.signs.find((x) => x.id === r.sign)?.label}
            </b>
            <span>{r.correct ? "Đúng" : "Cần ôn"}</span>
            {!r.correct && (
              <Link to={"/lessons/" + r.sign}>
                Xem lại động tác
              </Link>
            )}
          </div>
        ))}
        <Link className="primary" to="/review">
          Xem lịch ôn
        </Link>
      </div>
    </>
  );
}
