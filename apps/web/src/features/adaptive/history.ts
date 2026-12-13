import type { AnswerResult, ReviewCandidate, ReviewHistoryEntry } from "./types";

// Khoảng giãn lịch minh họa, chưa phải khuyến nghị sư phạm.
export const REVIEW_DAYS = [1, 3, 7] as const;
export function applyAnswer(
  previous: ReviewHistoryEntry | undefined,
  userId: string,
  signId: string,
  result: AnswerResult,
  review: boolean,
  now: Date,
): ReviewHistoryEntry {
  if (!userId || !signId || !Number.isFinite(now.getTime()) ||
      (result !== "correct" && result !== "wrong") ||
      (previous && (previous.userId !== userId || previous.signId !== signId))) {
    throw new Error("Kết quả học không hợp lệ");
  }
  const correctStreak =
    result === "correct" && review ? (previous?.correctStreak ?? 0) + 1 : 0;
  const wrongStreak = result === "wrong" ? (previous?.wrongStreak ?? 0) + 1 : 0;
  // Preserve priority until two consecutive correct review answers; old records
  // without priority start from their existing wrongStreak.
  const previousPriority = previous?.priority ?? previous?.wrongStreak ?? 0;
  const priority = correctStreak >= 2 ? 0 : Math.max(previousPriority, wrongStreak);
  const days =
    correctStreak >= 2
      ? REVIEW_DAYS[Math.min(correctStreak - 2, REVIEW_DAYS.length - 1)]
      : 0;
  return {
    userId,
    signId,
    correctStreak,
    wrongStreak,
    priority,
    lastResult: result,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: result === "wrong" || review
      ? new Date(now.getTime() + days * 86400000).toISOString()
      : previous?.nextReviewAt ?? null,
  };
}
// AD-04: a missing date is due only for an entry that still needs review.
export function buildReviewList(
  entries: ReviewHistoryEntry[],
  user: string,
  now: Date,
): ReviewCandidate[] {
  const time = now.getTime();
  if (!Number.isFinite(time)) throw new Error("Thời điểm ôn không hợp lệ");
  const dueTime = (entry: ReviewHistoryEntry) =>
    entry.nextReviewAt === null ? Number.NEGATIVE_INFINITY : Date.parse(entry.nextReviewAt);
  return entries
    .filter((entry) => entry.userId === user &&
      (entry.nextReviewAt === null
        ? (entry.priority ?? entry.wrongStreak) > 0 || entry.lastResult === "wrong"
        : Number.isFinite(dueTime(entry)) && dueTime(entry) <= time))
    .map((entry) => ({ ...entry, priority: Math.max(0, entry.priority ?? entry.wrongStreak), due: true }))
    .sort((a, b) => b.priority - a.priority ||
      (dueTime(a) === dueTime(b) ? 0 : dueTime(a) < dueTime(b) ? -1 : 1) ||
      a.signId.localeCompare(b.signId));
}
export const dueEntries = buildReviewList;
const validDate = (v: unknown) =>
  v === null || (typeof v === "string" && Number.isFinite(Date.parse(v)));
export function readEntries(
  raw: string | null,
  user: string,
): ReviewHistoryEntry[] {
  if (!raw) return [];
  const value = JSON.parse(raw);
  if (
    value.version !== 1 ||
    !Array.isArray(value.entries) ||
    !value.entries.every(
      (e: ReviewHistoryEntry) =>
        e &&
        e.userId === user &&
        typeof e.signId === "string" &&
        ["wrong", "correct", null].includes(e.lastResult) &&
        Number.isInteger(e.correctStreak) &&
        e.correctStreak >= 0 &&
        Number.isInteger(e.wrongStreak) &&
        e.wrongStreak >= 0 &&
        (e.priority === undefined || (Number.isInteger(e.priority) && e.priority >= 0)) &&
        validDate(e.nextReviewAt) &&
        validDate(e.lastReviewedAt),
    )
  )
    throw new Error("Lịch sử sai định dạng");
  return value.entries;
}
