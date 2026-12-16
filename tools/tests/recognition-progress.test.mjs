import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApi } from '../../apps/server/api.mjs';
import { openStore } from '../../apps/server/store.mjs';
import { draftQuestions } from '../../apps/web/src/features/quiz/draftQuestions.ts';

test('recognition answers persist per account, retry safely, and drive review', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'hci-recognition-'));
  const dbPath = join(dir, 'progress.sqlite');
  let db = openStore(dbPath);
  let now = Date.parse('2026-12-14T03:00:00Z');
  const api = createApi({ db, now: () => now });
  const server = createServer((req, res) => api(req, res, () => res.writeHead(404).end()));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); if (db) db.close(); rmSync(dbPath, { force: true }); rmdirSync(dir); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function request(path, { method = 'GET', data, cookie } = {}) {
    const response = await fetch(`${origin}/api/${path}`, { method, headers: {
      Origin: origin, ...(cookie && { Cookie: cookie }), ...(data && { 'Content-Type': 'application/json' }),
    }, body: data && JSON.stringify(data) });
    const session = response.headers.get('set-cookie');
    return { status: response.status, body: await response.json(), cookie: session?.split(';')[0] };
  }
  const password = 'test-only-password';
  const register = email => request('register', { method: 'POST', data: { email, password } });
  const a = await register('a@example.test'); const b = await register('b@example.test');
  assert.equal(a.status, 201); assert.equal(b.status, 201);
  const catalogBefore = (await request('catalog')).body;
  const bankVersion = (await request('recognition-bank', { cookie: a.cookie })).body.version;
  const answer = (cookie, question, choice, review = false, attempt = randomUUID()) =>
    request('progress/recognition-answer', { method: 'POST', cookie, data: { question, choice, review, attempt, bankVersion } });
  assert.equal((await answer(undefined, 'Q001', 'A')).status, 401);
  assert.equal((await answer(a.cookie, 'Q999', 'A')).status, 400);
  assert.equal((await answer(a.cookie, 'Q001', 'Z')).status, 400);
  assert.equal((await answer(a.cookie, 'Q001', 'B', true)).status, 400);
  const attempt = randomUUID();
  const first = await answer(a.cookie, 'Q001', 'A', false, attempt);
  assert.equal(first.status, 200); assert.equal(first.body.correct, false); assert.equal(first.body.entry.wrongStreak, 1);
  assert.deepEqual((await answer(a.cookie, 'Q001', 'A', false, attempt)).body, first.body);
  const second = await answer(a.cookie, 'Q001', 'A');
  assert.equal(second.body.entry.wrongStreak, 2); assert.equal(second.body.entry.priority, 2);
  const other = await answer(b.cookie, 'Q001', 'B');
  assert.equal(other.body.correct, true); assert.equal(other.body.entry.wrongStreak, 0);
  now += 86400000;
  const r1 = await answer(a.cookie, 'Q001', 'B', true);
  assert.equal(r1.body.entry.correctStreak, 1); assert.equal(r1.body.entry.priority, 2);
  const retryId = randomUUID();
  const r2 = await answer(a.cookie, 'Q001', 'B', true, retryId);
  assert.equal(r2.body.entry.correctStreak, 2); assert.equal(r2.body.entry.priority, 0);
  assert.equal(Date.parse(r2.body.entry.nextReviewAt), now + 86400000);
  assert.deepEqual((await answer(a.cookie, 'Q001', 'B', true, retryId)).body, r2.body);
  assert.equal((await answer(a.cookie, 'Q001', 'B', true)).status, 400);
  const otherProgress = (await request('progress', { cookie: b.cookie })).body;
  assert.equal(otherProgress.entries[0].correctStreak, 0);
  assert.deepEqual(otherProgress.answerTimestamps, [other.body.entry.lastReviewedAt]);
  for (const q of draftQuestions) {
    const result = await answer(b.cookie, q.id, q.correctChoiceId);
    assert.equal(result.status, 200, q.id); assert.equal(result.body.correct, true, q.id); assert.equal(result.body.entry.signId, q.signId, q.id);
  }
  const reviewList = cookie => request('progress/review', { cookie });
  const reviewIds = async cookie => (await reviewList(cookie)).body.questions.map(q => q.id);
  const choice = (id, correct) => {
    const question = draftQuestions.find(q => q.id === id);
    return question.choices.find(c => (c.id === question.correctChoiceId) === correct).id;
  };
  for (const id of ['Q001', 'Q007', 'Q013', 'Q002']) {
    const result = await answer(b.cookie, id, choice(id, false));
    assert.equal(result.body.correct, false);
  }
  const legacyAttempt = randomUUID();
  assert.equal((await answer(b.cookie, 'Q010', choice('Q010', false), false, legacyAttempt)).status, 200);
  db.prepare("UPDATE answers SET result=json_remove(result, '$.recognition') WHERE account_id=? AND attempt_id=?")
    .run(b.body.user.id, legacyAttempt);
  assert.equal((await reviewList()).status, 401);
  assert.deepEqual(await reviewIds(a.cookie), []);
  const list = await reviewList(b.cookie);
  assert.deepEqual(list.body.questions.map(q => q.id), ['Q001', 'Q007', 'Q013', 'Q002', 'Q004']);
  assert.ok(list.body.questions.every(q => !('correctChoiceId' in q)));
  await answer(b.cookie, 'Q001', choice('Q001', true), true);
  const spaced = await answer(b.cookie, 'Q007', choice('Q007', true), true);
  assert.equal(Date.parse(spaced.body.entry.nextReviewAt), now + 86400000);
  assert.deepEqual(await reviewIds(b.cookie), ['Q002', 'Q004', 'Q013']);
  assert.equal((await answer(b.cookie, 'Q013', choice('Q013', true), true)).body.correct, true);
  assert.deepEqual(await reviewIds(b.cookie), ['Q002', 'Q004']);
  assert.deepEqual((await request('catalog')).body, catalogBefore);
  assert.equal((await request('logout', { method: 'POST', cookie: a.cookie })).status, 200);
  const again = await request('login', { method: 'POST', data: { email: 'a@example.test', password } });
  const stored = (await request('progress', { cookie: again.cookie })).body;
  assert.deepEqual(stored.entries, [r2.body.entry]);
  assert.deepEqual(stored.answerTimestamps, [first.body.entry.lastReviewedAt, r2.body.entry.lastReviewedAt]);
  server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  db.close(); db = null;
  const reopened = openStore(dbPath);
  try {
    const row = reopened.prepare('SELECT entry FROM progress WHERE account_id=? AND sign_id=?').get(a.body.user.id, 'S001');
    assert.deepEqual(JSON.parse(row.entry), r2.body.entry);
  } finally { reopened.close(); }
});
