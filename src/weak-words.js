/**
 * Account-scoped weak-word repository and pure vocabulary review helpers.
 * Mirrored copies merge by max count, so merging the same save twice never
 * inflates a word's mistake counter.
 */
import { WORD_CHALLENGES } from "./data/words.js";

export const WEAK_WORDS_STORAGE_KEY = "word-quest-infinity.weak-words.v1";
export const WEAK_WORDS_ACCOUNT_STORAGE_PREFIX = "word-quest-infinity.weak-words.account.v2.";
export const WEAK_WORD_DEBUG_STORAGE_PREFIX = "word-quest-infinity.weak-word-debug.account.v2.";

const WORD_IDS = new Set(WORD_CHALLENGES.map((challenge) => challenge.id));
const MAX_ENTRIES = WORD_CHALLENGES.length;

function isTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0;
}
function getStorage(storage) {
  try { return storage ?? globalThis.localStorage ?? null; } catch { return null; }
}
function toValidEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const { wordId, mistakes, firstMissedAt, lastMissedAt } = entry;
  if (!WORD_IDS.has(wordId) || !Number.isSafeInteger(mistakes) || mistakes < 1 ||
      !isTimestamp(firstMissedAt) || !isTimestamp(lastMissedAt) ||
      firstMissedAt > lastMissedAt) return null;
  return { wordId, mistakes, firstMissedAt, lastMissedAt };
}

/** Merge mirrored snapshots by word ID without adding their counters together. */
export function mergeWeakWordEntries(...collections) {
  const merged = new Map();
  for (const collection of collections) {
    if (!Array.isArray(collection)) continue;
    for (const rawEntry of collection) {
      const entry = toValidEntry(rawEntry);
      if (!entry) continue;
      const previous = merged.get(entry.wordId);
      merged.set(entry.wordId, previous ? {
        wordId: entry.wordId,
        mistakes: Math.max(previous.mistakes, entry.mistakes),
        firstMissedAt: Math.min(previous.firstMissedAt, entry.firstMissedAt),
        lastMissedAt: Math.max(previous.lastMissedAt, entry.lastMissedAt),
      } : entry);
    }
  }
  return [...merged.values()].slice(0, MAX_ENTRIES);
}
export function isValidWeakWordEntries(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) return false;
  const seen = new Set();
  for (const entry of entries) {
    const valid = toValidEntry(entry);
    if (!valid || seen.has(valid.wordId)) return false;
    seen.add(valid.wordId);
  }
  return true;
}
export function normalizeWeakWordEntries(entries) {
  return mergeWeakWordEntries(entries);
}
export function sortWeakWordEntries(entries) {
  return [...normalizeWeakWordEntries(entries)].sort((a, b) =>
    b.mistakes - a.mistakes || b.lastMissedAt - a.lastMissedAt ||
    a.wordId.localeCompare(b.wordId));
}

/** Legacy unscoped storage helpers are retained only for pre-repository saves. */
export function hasWeakWordStorage(storage) {
  const target = getStorage(storage);
  if (!target || typeof target.getItem !== "function") return false;
  try {
    const raw = target.getItem(WEAK_WORDS_STORAGE_KEY);
    return raw !== null && isValidWeakWordEntries(JSON.parse(raw));
  } catch { return false; }
}
export function loadWeakWordEntries(storage) {
  const target = getStorage(storage);
  if (!target) return [];
  try {
    const raw = target.getItem(WEAK_WORDS_STORAGE_KEY);
    return raw ? normalizeWeakWordEntries(JSON.parse(raw)) : [];
  } catch { return []; }
}
export function saveWeakWordEntries(entries, storage) {
  const target = getStorage(storage);
  if (!target || typeof target.setItem !== "function") {
    return { saved: false, reason: "storage-unavailable" };
  }
  try {
    const normalized = normalizeWeakWordEntries(entries);
    target.setItem(WEAK_WORDS_STORAGE_KEY, JSON.stringify(normalized));
    return { saved: true, count: normalized.length };
  } catch { return { saved: false, reason: "storage-write-failed" }; }
}

export function recordWeakWordMistake(entries, challenge, timestamp = Date.now()) {
  if (!challenge || typeof challenge !== "object" || !WORD_IDS.has(challenge.id)) {
    throw new RangeError("登録されていない単語です。");
  }
  if (!isTimestamp(timestamp)) {
    throw new RangeError("timestampは0以上の安全な整数にしてください。");
  }
  const current = normalizeWeakWordEntries(entries);
  const existing = current.find((entry) => entry.wordId === challenge.id);
  if (existing) {
    return current.map((entry) => entry.wordId === challenge.id ? {
      ...entry,
      mistakes: existing.mistakes + 1,
      lastMissedAt: Math.max(existing.lastMissedAt, timestamp),
    } : entry);
  }
  return [...current, {
    wordId: challenge.id, mistakes: 1,
    firstMissedAt: timestamp, lastMissedAt: timestamp,
  }];
}
export function removeWeakWordEntry(entries, wordId) {
  return normalizeWeakWordEntries(entries).filter((entry) => entry.wordId !== wordId);
}
export function getWeakWordAccountStorageKey(accountId) {
  if (typeof accountId !== "string" || accountId.trim().length === 0) {
    throw new TypeError("苦手単語の保存にはアカウントIDが必要です。");
  }
  return WEAK_WORDS_ACCOUNT_STORAGE_PREFIX + encodeURIComponent(accountId);
}
export function getWeakWordDebugStorageKey(accountId) {
  if (typeof accountId !== "string" || accountId.trim().length === 0) {
    throw new TypeError("苦手単語ログの保存にはアカウントIDが必要です。");
  }
  return WEAK_WORD_DEBUG_STORAGE_PREFIX + encodeURIComponent(accountId);
}

/** The one account-specific local repository used by battles and the notebook. */
export function createWeakWordRepository({ accountId, storage } = {}) {
  const target = getStorage(storage);
  const storageKey = getWeakWordAccountStorageKey(accountId);
  const debugStorageKey = getWeakWordDebugStorageKey(accountId);
  function load() {
    if (!target || typeof target.getItem !== "function") return [];
    try {
      const raw = target.getItem(storageKey);
      return raw ? normalizeWeakWordEntries(JSON.parse(raw)) : [];
    } catch { return []; }
  }
  function save(entries) {
    if (!target || typeof target.setItem !== "function") {
      return { saved: false, reason: "storage-unavailable" };
    }
    try {
      const normalized = normalizeWeakWordEntries(entries);
      target.setItem(storageKey, JSON.stringify(normalized));
      return { saved: true, count: normalized.length };
    } catch { return { saved: false, reason: "storage-write-failed" }; }
  }
  function merge(...collections) {
    const entries = mergeWeakWordEntries(load(), ...collections);
    return { ...save(entries), entries };
  }
  function recordMistake(challenge, timestamp = Date.now(), snapshotEntries = []) {
    const current = mergeWeakWordEntries(load(), snapshotEntries);
    const entries = recordWeakWordMistake(current, challenge, timestamp);
    return { ...save(entries), entries };
  }
  function remove(wordId, snapshotEntries = []) {
    const current = mergeWeakWordEntries(load(), snapshotEntries);
    const entries = removeWeakWordEntry(current, wordId);
    return { ...save(entries), entries, removed: entries.length !== current.length };
  }
  return Object.freeze({
    accountId, storageKey, debugStorageKey, load, save, merge, recordMistake, remove,
    clear() { return save([]); },
  });
}

/** Resolve the current Supabase player before opening a page repository. */
export async function createWeakWordRepositoryForCurrentUser({
  storage, fallbackAccountId = "local-guest",
} = {}) {
  let accountId = fallbackAccountId;
  try {
    const { getCurrentUser, startGuestSession } = await import("./supabase-auth.js");
    let user = await getCurrentUser();
    if (!user) {
      const guest = await startGuestSession();
      user = guest?.user ?? null;
    }
    if (typeof user?.id === "string" && user.id.length > 0) accountId = user.id;
  } catch (error) {
    console.warn("苦手単語のアカウント確認に失敗しました。端末内ゲスト領域を使います。", error);
  }
  return createWeakWordRepository({ accountId, storage });
}
