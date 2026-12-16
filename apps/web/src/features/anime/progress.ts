import { useState } from 'react';

type Completion = { kind: 'lesson' | 'practice' | 'review'; key: string; day: string };

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

function readProgress(key: string): Completion[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(rows) ? rows.filter((row) => row &&
      (row.kind === 'lesson' || row.kind === 'practice' || row.kind === 'review') &&
      typeof row.key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.day)) : [];
  } catch {
    return [];
  }
}

export function learningStreak(answerTimestamps: readonly string[], now = new Date()) {
  const days = new Set(answerTimestamps.map(timestamp => localDay(new Date(timestamp))));
  const today = localDay(now);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!days.has(today)) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localDay(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function summarizeRewards(rows: Completion[]) {
  const xp = rows.reduce((sum, row) => sum + (row.kind === 'lesson' ? 50 : 20), 0);
  return { xp, level: 1 + Math.floor(xp / 100) };
}

export function useAnimeProgress(profile: string) {
  const storageKey = 'hci-vsl:anime:v1:' + profile;
  const [rows, setRows] = useState(() => readProgress(storageKey));
  const [saved, setSaved] = useState(true);
  const stats = { ...summarizeRewards(rows), today: localDay() };
  function complete(kind: Completion['kind'], id?: string) {
    const day = localDay();
    const key = kind === 'lesson' ? id : day;
    if (!key) return null;
    const latest = new Map([...rows, ...readProgress(storageKey)].map((row) => [row.kind + ':' + row.key, row]));
    const entryKey = kind + ':' + key;
    if (latest.has(entryKey)) {
      setRows([...latest.values()]);
      return null;
    }
    const before = summarizeRewards([...latest.values()]);
    const entry = { kind, key, day };
    const next = [...latest.values(), entry];
    setRows(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setSaved(false);
    }
    const after = summarizeRewards(next);
    return { xp: after.xp - before.xp, levelUp: after.level > before.level ? after.level : null };
  }
  return { rows, stats, complete, saved };
}
