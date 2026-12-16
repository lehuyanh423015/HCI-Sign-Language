import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TechnicalViewer } from '../../components/viewer/TechnicalViewer';
import { useLearning } from '../../app/LearningState';
import { api } from '../../services/api';
import { useAnimeProgress } from '../anime/progress';
import { shuffleQuestions } from './shuffleQuestions';

type Avatar = 'linh' | 'khang';
type DraftQuestion = {
  readonly id: string;
  readonly signId: string;
  readonly kind: 'recognition' | 'context' | 'comparison';
  readonly prompt: string;
  readonly choices: readonly { readonly id: string; readonly label: string }[];
  readonly clips?: readonly string[];
};

function modelUrl(sign: string, avatar: Avatar) {
  const file = sign === 'S001' ? (avatar === 'linh' ? 's001-vroid.glb' : 's001-snow.glb')
    : sign === 'S002' || sign === 'S003' ? `${sign.toLowerCase()}-${avatar}-native.glb`
    : `${avatar}-drafts.glb`;
  return `/models/technical/${file}`;
}

export function RecognitionQuestions({ review = false, signId }: { review?: boolean; signId?: string | null }) {
  const learning = useLearning();
  const { complete: saveCompletion, saved } = useAnimeProgress(learning.profile);
  const [reviewReward, setReviewReward] = useState<ReturnType<typeof saveCompletion>>(null);
  const [bank, setBank] = useState<{ questions: DraftQuestion[]; version: string } | null>(null);
  const [bankError, setBankError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const path = review ? 'progress/review' : 'recognition-bank';
    api<{ questions: DraftQuestion[]; version: string }>(path, { signal: controller.signal })
      .then(setBank).catch(e => { if (!controller.signal.aborted) setBankError(e.message); });
    return () => controller.abort();
  }, [review, refresh]);
  const [queue, setQueue] = useState<readonly DraftQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [avatar, setAvatar] = useState<Avatar>('linh');
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState('');
  const [answers, setAnswers] = useState<boolean[]>([]);
  const questions = bank?.questions ?? [];
  const available = review || !signId ? questions : questions.filter(q => q.signId === signId);
  const question = queue?.[index];
  const complete = !!queue && index === queue.length;
  function reset() {
    setQueue(null);
    setIndex(0);
    setChoice('');
    setChecked(false);
    setCorrect(false);
    setError('');
    setAttempt('');
    setAnswers([]);
    setReviewReward(null);
    if (review) {
      setBank(null);
      setBankError('');
      setRefresh(current => current + 1);
    }
  }
  async function confirm() {
    if (!choice || !question || checked || saving) return;
    const attemptId = attempt || crypto.randomUUID();
    setAttempt(attemptId);
    setError('');
    setSaving(true);
    try {
      setCorrect(await learning.answerRecognition(question.id, choice, review, attemptId, bank?.version ?? ''));
      if (review && queue && index === queue.length - 1) setReviewReward(saveCompletion('review'));
      setChecked(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa lưu được đáp án.');
    } finally { setSaving(false); }
  }
  function next() {
    setAnswers(previous => [...previous, correct]);
    setIndex(previous => previous + 1);
    setChoice('');
    setChecked(false);
    setCorrect(false);
    setAttempt('');
  }
  if (!bank) return <section className="panel">{bankError ? <p role="alert">{bankError}</p> : <p role="status">Đang tải câu hỏi…</p>}</section>;
  if (!queue) return <section className="panel">
    <h1>{review ? 'Ôn tập cá nhân' : 'Kiểm tra nhận biết'}</h1>
    {available.length ? <>
      <p>{review ? `${available.length} câu cần ôn.` : `${available.length} câu hỏi nhận biết, tình huống và so sánh hoạt ảnh.`}</p>
      <p>Kết quả được lưu vào lịch sử học tập của bạn.</p>
      {!review && <button type="button" aria-pressed={shuffle} onClick={() => setShuffle(value => !value)}>
        Trộn câu hỏi: {shuffle ? 'Bật' : 'Tắt'}
      </button>}{' '}
      <button className="primary" onClick={() => setQueue(shuffle && !review ? shuffleQuestions(available) : available)}>
        {review ? 'Bắt đầu ôn tập' : 'Bắt đầu'}
      </button>
    </> : <><p>{review ? 'Bạn chưa có câu nào cần ôn.' : 'Chưa có câu hỏi phù hợp.'}</p><Link to={review ? '/quiz' : '/review'}>{review ? 'Kiểm tra nhận biết' : 'Về lịch ôn'}</Link></>}
    {review && <div><Link className="textlink" to="/review/history">Xem lịch sử trả lời</Link></div>}
  </section>;
  if (complete) return <section className="panel">
    <h1>{review ? 'Kết quả ôn tập' : 'Kết quả kiểm tra'}</h1>
    <p>Đúng {answers.filter(Boolean).length} / {queue.length} câu.</p>
    {review && <p role="status">{reviewReward
      ? `+${reviewReward.xp} XP${reviewReward.levelUp ? ` · Lên cấp ${reviewReward.levelUp}!` : ''}`
      : 'Bạn đã nhận XP cho lượt ôn đầu tiên hôm nay.'}</p>}
    {!saved && <p role="status">Phần thưởng được lưu trong phiên này.</p>}
    <button className="primary" onClick={reset}>{review ? 'Xem câu cần ôn' : 'Làm lại'}</button>{' '}
    <Link className="textlink" to={review ? '/review/history' : '/review'}>{review ? 'Xem lịch sử trả lời' : 'Xem lịch ôn'}</Link>{' '}
    <Link className="textlink" to="/practice">Về luyện tập</Link>
  </section>;
  if (!question) return null;
  const clips = question.kind === 'comparison' ? question.clips ?? []
    : question.kind === 'recognition' ? [question.signId] : [];
  return <section className="panel recognition-quiz">
    <h1>{review ? 'Ôn tập' : 'Kiểm tra nhận biết'}</h1>
    <p>Câu {index + 1} / {queue.length}</p>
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
    <fieldset disabled={checked || saving || !!attempt}>
      <legend>Chọn một đáp án</legend>
      {question.choices.map(option => <label className="answer" key={option.id}>
        <input type="radio" name="recognition-answer" value={option.id} checked={choice === option.id}
          onChange={() => setChoice(option.id)} /> {option.label}
      </label>)}
    </fieldset>
    {error && <><p role="alert">{error}</p>{review && <button type="button" onClick={reset}>Tải lại lượt ôn</button>}</>}
    {checked ? <>
      <p role="status">{correct ? 'Đúng rồi.' : 'Chưa đúng.'}</p>
      <button className="primary" onClick={next}>{index + 1 === queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
    </> : <button className="primary" disabled={!choice || saving} onClick={confirm}>
      {saving ? 'Đang lưu…' : error ? 'Thử lưu lại' : 'Xác nhận'}
    </button>}
  </section>;
}
