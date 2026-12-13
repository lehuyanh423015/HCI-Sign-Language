import { readEntries } from './history';
import type { ReviewHistoryEntry } from './types';

// Account caches are separate from demo profiles, even if their IDs happen to match.
export function accountHistoryKey(userId: string) {
  return `hci-vsl:account-history:v1:${encodeURIComponent(userId)}`;
}

export function loadAccountHistory(storage: Storage, userId: string): ReviewHistoryEntry[] {
  try {
    return readEntries(storage.getItem(accountHistoryKey(userId)), userId);
  } catch {
    // The server remains authoritative if the browser copy is unavailable or damaged.
    return [];
  }
}

export function saveAccountHistory(storage: Storage, userId: string, entries: ReviewHistoryEntry[]): boolean {
  try {
    const raw = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), entries });
    readEntries(raw, userId);
    storage.setItem(accountHistoryKey(userId), raw);
    return true;
  } catch {
    return false;
  }
}
