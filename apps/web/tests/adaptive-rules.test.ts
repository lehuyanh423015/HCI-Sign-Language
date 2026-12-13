import { describe, expect, it } from 'vitest';
import { applyAnswer, buildReviewList, REVIEW_DAYS } from '../src/features/adaptive/history';
import type { ReviewHistoryEntry } from '../src/features/adaptive/types';

const now = new Date('2026-12-10T03:00:00Z');
const later = new Date(now.getTime() + 60_000);
const answer = (entry: ReviewHistoryEntry | undefined, result: 'correct' | 'wrong', review = true, time = now) =>
  applyAnswer(entry, 'a', 'S001', result, review, time);

describe('AD-01 đến AD-04', () => {
  it('AD-01: thêm khi sai, tăng mức sai và ngắt chuỗi đúng', () => {
    const first = answer(undefined, 'wrong', false);
    expect(first).toMatchObject({ userId: 'a', signId: 'S001', correctStreak: 0, wrongStreak: 1, nextReviewAt: now.toISOString() });
    const second = answer(first, 'wrong');
    expect(second.wrongStreak).toBe(2);
    const correct = answer(second, 'correct');
    expect(answer(correct, 'wrong')).toMatchObject({ correctStreak: 0, wrongStreak: 1, priority: 2, nextReviewAt: now.toISOString() });
    expect(first.wrongStreak).toBe(1);
  });

  it('AD-02 và AD-03: ưu tiên sai nhiều; giảm sau hai lần ôn đúng và giãn lịch', () => {
    const one = answer(undefined, 'wrong');
    const two = { ...answer(one, 'wrong'), signId: 'S002' };
    const before = buildReviewList([one, two], 'a', now);
    expect(before.map(x => x.signId)).toEqual(['S002', 'S001']);
    expect(before[0].priority).toBeGreaterThan(before[1].priority);
    const firstCorrect = applyAnswer(two, 'a', 'S002', 'correct', true, now);
    expect(firstCorrect).toMatchObject({ correctStreak: 1, wrongStreak: 0, priority: 2, nextReviewAt: now.toISOString() });
    const secondCorrect = applyAnswer(firstCorrect, 'a', 'S002', 'correct', true, later);
    expect(secondCorrect).toMatchObject({ correctStreak: 2, wrongStreak: 0, priority: 0 });
    expect(secondCorrect.nextReviewAt).toBe(new Date(later.getTime() + REVIEW_DAYS[0] * 86400000).toISOString());
    expect(buildReviewList([secondCorrect], 'a', later)).toEqual([]);
    expect(buildReviewList([secondCorrect], 'a', new Date(secondCorrect.nextReviewAt!))[0].priority).toBe(0);
    const third = applyAnswer(secondCorrect, 'a', 'S002', 'correct', true, later);
    expect(third.nextReviewAt).toBe(new Date(later.getTime() + REVIEW_DAYS[1] * 86400000).toISOString());
  });

  it('AD-03: đúng ngoài lượt ôn không xóa nhu cầu ôn; sai ngắt chuỗi đúng', () => {
    const first = answer(undefined, 'wrong');
    const regularCorrect = answer(first, 'correct', false);
    expect(regularCorrect).toMatchObject({ correctStreak: 0, wrongStreak: 0, priority: 1 });
    const once = answer(regularCorrect, 'correct');
    const interrupted = answer(once, 'wrong');
    expect(answer(interrupted, 'correct').correctStreak).toBe(1);
    expect(answer(undefined, 'correct', false).nextReviewAt).toBeNull();
    expect(buildReviewList([answer(undefined, 'correct', false)], 'a', now)).toEqual([]);
  });

  it('AD-04: đúng người, đến hạn kể cả biên, sắp xếp theo thời điểm thực', () => {
    const base = answer(undefined, 'wrong');
    const rows = [
      { ...base, signId: 'S001', nextReviewAt: '2026-12-10T09:00:00+07:00' },
      { ...base, signId: 'S002', nextReviewAt: '2026-12-10T03:00:00Z' },
      { ...base, signId: 'S003', nextReviewAt: '2026-12-10T11:00:00+07:00' },
      { ...base, signId: 'S004', userId: 'b', wrongStreak: 3, priority: 3 },
      { ...base, signId: 'S005', nextReviewAt: null },
      { ...base, signId: 'S006', nextReviewAt: '2026-12-09T23:00:00-04:00' },
    ];
    expect(buildReviewList(rows, 'a', now).map(x => x.signId)).toEqual(['S005', 'S001', 'S002', 'S006']);
    expect(buildReviewList(rows, 'b', now).map(x => x.signId)).toEqual(['S004']);
    expect(buildReviewList(rows, 'missing', now)).toEqual([]);
  });

  it('giữ tương thích với lịch sử cũ chưa có priority', () => {
    const legacy = answer(undefined, 'wrong');
    delete legacy.priority;
    expect(buildReviewList([legacy], 'a', now)[0].priority).toBe(1);
    const updated = answer(legacy, 'correct');
    expect(updated).toMatchObject({ wrongStreak: 0, priority: 1 });
  });

  it('từ chối dữ liệu kết quả và thời điểm không hợp lệ', () => {
    const entry = answer(undefined, 'wrong');
    expect(() => applyAnswer(entry, 'other', 'S001', 'wrong', true, now)).toThrow();
    expect(() => answer(entry, 'wrong', true, new Date('invalid'))).toThrow();
    expect(() => buildReviewList([entry], 'a', new Date('invalid'))).toThrow();
  });
});
