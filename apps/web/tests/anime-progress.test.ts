import { describe, expect, it } from 'vitest';
import { localDay, summarize } from '../src/features/anime/progress';

describe('Anime rewards', () => {
  it('tallies completions and retains a streak from yesterday across a month boundary', () => {
    const now = new Date(2026, 10, 1, 0, 5);
    expect(localDay(now)).toBe('2026-11-01');
    expect(summarize([
      { kind: 'lesson', key: 'S001', day: '2026-10-30' },
      { kind: 'lesson', key: 'S002', day: '2026-10-31' },
      { kind: 'practice', key: '2026-10-31', day: '2026-10-31' },
    ], now)).toEqual({ xp: 120, level: 2, streak: 2, today: '2026-11-01' });
  });

  it('resets a streak after a day with no activity', () => {
    expect(summarize([
      { kind: 'practice', key: '2026-11-27', day: '2026-11-27' },
    ], new Date(2026, 10, 29, 12)).streak).toBe(0);
  });

  it('joins saved answers and completions by local day without adding XP', () => {
    const now = new Date(2026, 11, 16, 18);
    const answers = [
      new Date(2026, 11, 14, 23, 55).toISOString(),
      new Date(2026, 11, 15, 0, 5).toISOString(),
      new Date(2026, 11, 15, 18).toISOString(),
      new Date(2026, 11, 16, 0, 5).toISOString(),
    ];
    expect(summarize([], now, answers)).toEqual({ xp: 0, level: 1, streak: 3, today: '2026-12-16' });
    expect(summarize([{ kind: 'lesson', key: 'S001', day: '2026-12-15' }], now, answers))
      .toEqual({ xp: 50, level: 1, streak: 3, today: '2026-12-16' });
  });
});
