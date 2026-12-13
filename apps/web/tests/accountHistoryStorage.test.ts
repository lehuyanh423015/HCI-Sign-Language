import { describe, expect, it } from 'vitest';
import { applyAnswer } from '../src/features/adaptive/history';
import { accountHistoryKey, loadAccountHistory, saveAccountHistory } from '../src/features/adaptive/accountHistoryStorage';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => Array.from(values.keys())[index] ?? null,
    removeItem: key => { values.delete(key); },
    setItem: (key, value) => { values.set(key, value); },
  };
}

describe('lưu lịch sử tài khoản trên thiết bị', () => {
  it('khôi phục dữ liệu riêng cho nhiều tài khoản và không lẫn hồ sơ demo', () => {
    const storage = memoryStorage();
    const now = new Date('2026-12-13T00:00:00Z');
    const ids = ['user-a', 'user-b', 'user-c', 'demo-a'];
    for (const id of ids) {
      const entry = applyAnswer(undefined, id, `sign-${id}`, 'wrong', false, now);
      expect(saveAccountHistory(storage, id, [entry])).toBe(true);
    }
    storage.setItem('hci-vsl:adaptive:v1:demo-a', 'demo data');
    for (const id of ids) {
      expect(loadAccountHistory(storage, id)).toMatchObject([{ userId: id, signId: `sign-${id}`, wrongStreak: 1 }]);
    }
    expect(storage.getItem('hci-vsl:adaptive:v1:demo-a')).toBe('demo data');
    expect(loadAccountHistory(storage, 'unknown')).toEqual([]);
  });

  it('bỏ qua dữ liệu hỏng hoặc sai tài khoản và không ghi đè dữ liệu khác', () => {
    const storage = memoryStorage();
    storage.setItem(accountHistoryKey('a'), '{');
    expect(loadAccountHistory(storage, 'a')).toEqual([]);
    const entry = applyAnswer(undefined, 'b', 'S001', 'wrong', false, new Date());
    expect(saveAccountHistory(storage, 'a', [entry])).toBe(false);
    expect(storage.getItem(accountHistoryKey('a'))).toBe('{');
    storage.setItem(accountHistoryKey('a'), JSON.stringify({ version: 1, entries: [entry] }));
    expect(loadAccountHistory(storage, 'a')).toEqual([]);
  });

  it('xử lý khi trình duyệt không cho lưu', () => {
    const storage = memoryStorage();
    storage.setItem = () => { throw new Error('storage unavailable'); };
    expect(saveAccountHistory(storage, 'a', [])).toBe(false);
  });
});
