import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApi } from '../../apps/server/api.mjs';
import { createAccount, openStore } from '../../apps/server/store.mjs';

test('admin thay cả bộ, kiểm tra quyền, dữ liệu, phiên bản và lưu tiến độ', async t => {
  const db = openStore(':memory:');
  const api = createApi({ db });
  const server = createServer((req, res) => api(req, res, () => res.writeHead(404).end()));
  await createAccount(db, 'admin@example.test', 'test-only-password', 'admin');
  await createAccount(db, 'user@example.test', 'test-only-password', 'learner');
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); db.close(); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function req(path, method = 'GET', data, cookie) {
    const r = await fetch(`${origin}/api/${path}`, { method, headers: {Origin:origin, ...(data && {'Content-Type':'application/json'}), ...(cookie && {Cookie:cookie})}, body:data && JSON.stringify(data) });
    return {status:r.status, body:await r.json(), cookie:r.headers.get('set-cookie')?.split(';')[0]};
  }
  const login = email => req('login', 'POST', {email, password:'test-only-password'});
  const admin = await login('admin@example.test'); const user = await login('user@example.test');
  const initial = await req('admin/recognition-bank', 'GET', undefined, admin.cookie);
  assert.equal(initial.body.questions.length, 18);
  const comparison = initial.body.questions.find(q => q.id === 'Q017');
  const recognition = initial.body.questions.find(q => q.id === 'Q005');
  assert.match(comparison.prompt, /“Thương yêu”/);
  assert.equal(recognition.choices.find(c => c.id === recognition.correctChoiceId).label, 'Thương yêu');

  const savedBeforeRename = structuredClone(initial.body.questions);
  for (const question of savedBeforeRename) {
    question.prompt = question.prompt.replaceAll('“Thương yêu”', '“Yêu”');
    for (const choice of question.choices) {
      if (choice.label === 'Thương yêu') choice.label = 'Yêu';
    }
  }
  db.prepare('INSERT INTO recognition_bank(id, questions) VALUES (1, ?)').run(JSON.stringify(savedBeforeRename));
  assert.deepEqual((await req('admin/recognition-bank', 'GET', undefined, admin.cookie)).body, initial.body);
  const publicBank = await req('recognition-bank', 'GET', undefined, user.cookie);
  assert.deepEqual(publicBank.body.questions, initial.body.questions.map(({ correctChoiceId, ...question }) => question));
  const contextQuestion = initial.body.questions.find(q => q.id === 'Q007');
  const miss = {attempt:randomUUID(), question:contextQuestion.id,
    choice:contextQuestion.choices.find(c => c.id !== contextQuestion.correctChoiceId).id, review:false, bankVersion:initial.body.version};
  assert.equal((await req('progress/recognition-answer', 'POST', miss, user.cookie)).body.correct, false);
  const reviewIds = async () => (await req('progress/review', 'GET', undefined, user.cookie)).body.questions.map(q => q.id);
  assert.deepEqual(await reviewIds(), ['Q007']);
  assert.equal((await req('admin/recognition-bank', 'GET', undefined, user.cookie)).status, 403);
  const questions = structuredClone(initial.body.questions);
  questions[0].prompt = 'Câu hỏi thay thế';
  const payload = {questions, expectedVersion:initial.body.version};
  assert.equal((await req('admin/recognition-bank', 'PUT', payload, user.cookie)).status, 403);
  assert.equal((await req('admin/recognition-bank', 'PUT', {...payload, questions:[]}, admin.cookie)).status, 400);
  const noRecognition = questions.filter(q => !(q.signId === 'S001' && q.kind === 'recognition'));
  assert.equal((await req('admin/recognition-bank', 'PUT', {...payload, questions:noRecognition}, admin.cookie)).status, 400);
  const duplicate = [...questions, {...questions[0], id: 'Q099'}];
  assert.equal((await req('admin/recognition-bank', 'PUT', {...payload, questions:duplicate}, admin.cookie)).status, 400);
  assert.equal((await req('admin/recognition-bank', 'GET', undefined, admin.cookie)).body.version, initial.body.version);
  assert.equal((await req('admin/recognition-bank', 'PUT', payload, admin.cookie)).status, 200);
  assert.equal((await req('admin/recognition-bank', 'PUT', payload, admin.cookie)).status, 409);
  const updated = await req('recognition-bank', 'GET', undefined, user.cookie);
  assert.equal(updated.body.questions[0].prompt, 'Câu hỏi thay thế');
  assert.deepEqual(await reviewIds(), ['Q001']);
  const answer = {attempt:randomUUID(), question:questions[0].id, choice:questions[0].correctChoiceId, review:false};
  assert.equal((await req('progress/recognition-answer', 'POST', {...answer, bankVersion:initial.body.version}, user.cookie)).status, 409);
  const result = await req('progress/recognition-answer', 'POST', {...answer, bankVersion:updated.body.version}, user.cookie);
  assert.equal(result.status, 200); assert.equal(result.body.correct, true);
  assert.equal((await req('progress', 'GET', undefined, user.cookie)).body.entries[0].signId, questions[0].signId);
});
