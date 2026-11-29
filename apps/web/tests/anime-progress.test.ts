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
});
