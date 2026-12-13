import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TechnicalViewer } from '../../components/viewer/TechnicalViewer';
import { draftQuestions } from './draftQuestions';

type Avatar = 'linh' | 'khang';
type DraftQuestion = {
  readonly id: string;
  readonly signId: string;
  readonly kind: 'recognition' | 'context' | 'comparison';
  readonly prompt: string;
  readonly choices: readonly { readonly id: string; readonly label: string }[];
  readonly correctChoiceId: string;
  readonly clips?: readonly string[];
};

function modelUrl(sign: string, avatar: Avatar) {
  const file = sign === 'S001' ? (avatar === 'linh' ? 's001-vroid.glb' : 's001-snow.glb')
    : sign === 'S002' || sign === 'S003' ? `${sign.toLowerCase()}-${avatar}-native.glb`
    : `${avatar}-drafts.glb`;
  return `/models/technical/${file}`;
}

export function RecognitionQuestions() {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [avatar, setAvatar] = useState<Avatar>('linh');
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const question: DraftQuestion | undefined = draftQuestions[index];
  const complete = index === draftQuestions.length;
  function reset() {
    setStarted(false);
    setIndex(0);
    setChoice('');
    setChecked(false);
    setAnswers([]);
  }
  function next() {
    setAnswers(previous => [...previous, choice === question?.correctChoiceId]);
    setIndex(previous => previous + 1);
    setChoice('');
    setChecked(false);
  }
  if (!started) return <section className="panel">
    <h1>Kiểm tra nhận biết</h1>
    <p>18 câu hỏi nhận biết, tình huống và so sánh hoạt ảnh.</p>
    <p>Kết quả được tính trong lượt này và chưa lưu vào lịch sử ôn tập.</p>
    <button className="primary" onClick={() => setStarted(true)}>Bắt đầu</button>
  </section>;
  if (complete) return <section className="panel">
    <h1>Kết quả kiểm tra</h1>
    <p>Đúng {answers.filter(Boolean).length} / {draftQuestions.length} câu.</p>
    <button className="primary" onClick={reset}>Làm lại</button>{' '}
    <Link className="textlink" to="/practice">Về luyện tập</Link>
  </section>;
  if (!question) return null;
  const clips = question.kind === 'comparison' ? question.clips ?? []
    : question.kind === 'recognition' ? [question.signId] : [];
  return <section className="panel recognition-quiz">
    <h1>Kiểm tra nhận biết</h1>
    <p>Câu {index + 1} / {draftQuestions.length}</p>
    <h2>{question.prompt}</h2>
    {clips.length > 0 && <>
      <label>Nhân vật{' '}<select value={avatar} onChange={event => setAvatar(event.target.value as Avatar)}>
        <option value="linh">Linh</option><option value="khang">Khang</option>
      </select></label>
      <div className="recognition-viewers">
        {clips.map((sign, clipIndex) => <div key={`${question.id}-${clipIndex}-${avatar}`} className="recognition-viewer">
          {clips.length > 1 && <h3>Hoạt ảnh {clipIndex + 1}</h3>}
          <TechnicalViewer learner modelUrl={modelUrl(sign, avatar)} clipName={`${sign}_MAIN`} />
        </div>)}
      </div>
    </>}
    <fieldset disabled={checked}>
      <legend>Chọn một đáp án</legend>
      {question.choices.map(option => <label className="answer" key={option.id}>
        <input type="radio" name="recognition-answer" value={option.id} checked={choice === option.id}
          onChange={() => setChoice(option.id)} /> {option.label}
      </label>)}
    </fieldset>
    {checked ? <>
      <p role="status">{choice === question.correctChoiceId ? 'Đúng rồi.' : 'Chưa đúng.'}</p>
      <button className="primary" onClick={next}>{index + 1 === draftQuestions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
    </> : <button className="primary" disabled={!choice} onClick={() => setChecked(true)}>Xác nhận</button>}
  </section>;
}
