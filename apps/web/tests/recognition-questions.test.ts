import { describe, expect, it } from 'vitest';
import { draftQuestions } from '../src/features/quiz/draftQuestions';

describe('bộ câu hỏi nhận biết', () => {
  it('có đủ ba dạng cho từng ký hiệu với đáp án hợp lệ', () => {
    expect(draftQuestions).toHaveLength(18);
    expect(new Set(draftQuestions.map(question => question.id)).size).toBe(18);
    for (const sign of ['S001', 'S002', 'S003', 'S004', 'S005', 'S006']) {
      const questions = draftQuestions.filter(question => question.signId === sign);
      expect(questions.map(question => question.kind).sort()).toEqual(['comparison', 'context', 'recognition']);
      for (const question of questions) {
        expect(question.choices).toHaveLength(4);
        expect(new Set(question.choices.map(choice => choice.id)).size).toBe(4);
        expect(question.choices.some(choice => choice.id === question.correctChoiceId)).toBe(true);
        if (question.kind === 'comparison') {
          expect(question.clips).toHaveLength(2);
          expect(question.clips).toContain(sign);
          expect(new Set(question.clips).size).toBe(2);
          expect(question.clips[question.correctChoiceId === 'A' ? 0 : 1]).toBe(sign);
        }
      }
    }
  });
});
