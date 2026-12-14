import { describe, expect, it } from 'vitest';
import { shuffleQuestions } from '../src/features/quiz/shuffleQuestions';

describe('trộn câu hỏi', () => {
  it('đổi thứ tự, giữ đủ câu và không sửa mảng ban đầu', () => {
    const original = ['Q1', 'Q2', 'Q3', 'Q4'];
    const shuffled = shuffleQuestions(original, () => 0);
    expect(shuffled).toEqual(['Q2', 'Q3', 'Q4', 'Q1']);
    expect(original).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
    expect([...shuffled].sort()).toEqual([...original].sort());
  });
});
