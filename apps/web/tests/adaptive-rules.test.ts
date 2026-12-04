import { describe, expect, it } from "vitest";
import { applyAnswer, dueEntries, REVIEW_DAYS } from "../src/features/adaptive/history";

const now = new Date("2026-12-10T03:00:00Z");
const wrong = (user: string, sign: string) => applyAnswer(undefined, user, sign, "wrong", false, now);

describe("bốn luật adaptive", () => {
  it("AD-01: trả lời sai tạo lịch ôn ngay, tăng số lần sai và ngắt chuỗi đúng", () => {
    const first = wrong("a", "S001");
    expect(first).toMatchObject({ userId: "a", signId: "S001", wrongStreak: 1, correctStreak: 0, lastResult: "wrong", lastReviewedAt: now.toISOString(), nextReviewAt: now.toISOString() });
    const previous = { ...first, correctStreak: 1 };
    const second = applyAnswer(previous, "a", "S001", "wrong", true, now);
    expect(second).toMatchObject({ wrongStreak: 2, correctStreak: 0 });
    expect(previous.correctStreak).toBe(1);
  });

  it("AD-02: ưu tiên ký hiệu sai hai lần hơn sai một lần", () => {
    const first = wrong("a", "S001");
    const once = wrong("a", "S002");
    const twice = applyAnswer(once, "a", "S002", "wrong", true, now);
    expect(dueEntries([first, twice], "a", now).map((e) => e.signId)).toEqual(["S002", "S001"]);
  });

  it("AD-03: chỉ giảm số lần sai và giãn lịch sau hai lần ôn đúng liên tiếp", () => {
    const firstWrong = wrong("a", "S001");
    const twiceWrong = applyAnswer(firstWrong, "a", "S001", "wrong", true, now);
    const firstCorrect = applyAnswer(twiceWrong, "a", "S001", "correct", true, now);
    expect(firstCorrect).toMatchObject({ wrongStreak: 2, correctStreak: 1, nextReviewAt: now.toISOString() });
    const secondCorrect = applyAnswer(firstCorrect, "a", "S001", "correct", true, now);
    expect(secondCorrect).toMatchObject({ wrongStreak: 0, correctStreak: 2 });
    expect(Date.parse(secondCorrect.nextReviewAt!)).toBe(now.getTime() + REVIEW_DAYS[0] * 86400000);
    const interrupted = applyAnswer(firstCorrect, "a", "S001", "wrong", true, now);
    expect(applyAnswer(interrupted, "a", "S001", "correct", true, now).correctStreak).toBe(1);
  });

  it("AD-04: lọc theo hồ sơ, tính biên đến hạn và sắp xếp thời gian thực", () => {
    const base = wrong("a", "S001");
    const early = { ...base, signId: "S002", nextReviewAt: "2026-12-10T09:00:00+07:00" };
    const boundary = { ...base, nextReviewAt: "2026-12-10T03:00:00Z" };
    const future = { ...base, signId: "S003", nextReviewAt: "2026-12-10T04:00:00Z" };
    const other = { ...base, userId: "b", signId: "S004" };
    expect(dueEntries([boundary, future, other, early], "a", now).map((e) => e.signId)).toEqual(["S002", "S001"]);
    expect(dueEntries([boundary, future, other, early], "b", now).map((e) => e.signId)).toEqual(["S004"]);
  });
});
