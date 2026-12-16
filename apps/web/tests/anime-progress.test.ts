import { describe, expect, it } from 'vitest';
import { learningStreak, summarizeRewards } from '../src/features/anime/progress';

describe('Anime rewards', () => {
  it('awards XP and levels from completions', () => {
    expect(summarizeRewards([
      { kind: 'lesson', key: 'S001', day: '2026-10-30' },
      { kind: 'lesson', key: 'S002', day: '2026-10-31' },
      { kind: 'practice', key: '2026-10-31', day: '2026-10-31' },
    ])).toEqual({ xp: 120, level: 2 });
  });

  it('adds review XP alongside Linh practice XP on the same day', () => {
    expect(summarizeRewards([
      { kind: 'practice', key: '2026-12-16', day: '2026-12-16' },
      { kind: 'review', key: '2026-12-16', day: '2026-12-16' },
    ])).toEqual({ xp: 40, level: 1 });
  });
});

describe('Learning streak', () => {
  it('has no streak before the first answer', () => {
    expect(learningStreak([], new Date(2026, 11, 16, 12))).toBe(0);
  });

  it('counts distinct consecutive local days and keeps yesterday’s streak through today', () => {
    const answers = [new Date(2026, 9, 30, 23, 55), new Date(2026, 9, 31, 0, 5), new Date(2026, 9, 31, 18)]
      .map(date => date.toISOString());
    expect(learningStreak(answers, new Date(2026, 10, 1, 23, 59))).toBe(2);
    const today = new Date(2026, 10, 1, 23, 59).toISOString();
    expect(learningStreak([...answers, today], new Date(today))).toBe(3);
  });

  it('resets after a full day without an answer and starts over on the next answer', () => {
    const past = new Date(2026, 10, 30, 12).toISOString();
    const now = new Date(2026, 11, 2, 0, 0);
    expect(learningStreak([past], now)).toBe(0);
    expect(learningStreak([past, now.toISOString()], now)).toBe(1);
  });
});
