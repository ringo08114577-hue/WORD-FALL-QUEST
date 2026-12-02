import { WORD_CHALLENGES } from "./data/words.js";

const WORDS_BY_CODE = new Map(WORD_CHALLENGES.map((challenge) => [challenge.code, challenge]));
const WORDS_BY_ID = new Map(WORD_CHALLENGES.map((challenge) => [challenge.id, challenge]));
const MAX_ENTRIES = WORD_CHALLENGES.length;
const WEAK_WORD_DEBUG_STORAGE_PREFIX = "word-quest-infinity.weak-word-debug.account.v2.";

function isTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

// Old wordId saves are converted to the new code-only shape on load.
function toValidEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const wordCode = typeof entry.wordCode === "string"
    ? entry.wordCode
    : typeof entry.wordId === "string"
      ? WORDS_BY_ID.get(entry.wordId)?.code
      : null;
  const { mistakes, firstMissedAt, lastMissedAt } = entry;
  if (!wordCode || !WORDS_BY_CODE.has(wordCode) ||
      !Number.isSafeInteger(mistakes) || mistakes < 1 ||
      !isTimestamp(firstMissedAt) || !isTimestamp(lastMissedAt) ||
      firstMissedAt > lastMissedAt) return null;
  return { wordCode, mistakes, firstMissedAt, lastMissedAt };
}

export function mergeWeakWordEntries(...collections) {
  const merged = new Map();
  for (const collection of collections) {
    if (!Array.isArray(collection)) continue;
    for (const rawEntry of collection) {
      const entry = toValidEntry(rawEntry);
      if (!entry) continue;
      const previous = merged.get(entry.wordCode);
      merged.set(entry.wordCode, previous ? {
        wordCode: entry.wordCode,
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
  for (const rawEntry of entries) {
    const entry = toValidEntry(rawEntry);
    if (!entry || seen.has(entry.wordCode)) return false;
    seen.add(entry.wordCode);
  }
  return true;
}

export function normalizeWeakWordEntries(entries) {
  return mergeWeakWordEntries(entries);
}

export function sortWeakWordEntries(entries) {
  return [...normalizeWeakWordEntries(entries)].sort((a, b) =>
    b.mistakes - a.mistakes || b.lastMissedAt - a.lastMissedAt ||
    a.wordCode.localeCompare(b.wordCode));
}

/** Receive only a stable word code; repeat codes update one existing row. */
export function receiveWeakWordCode(entries, wordCode, timestamp = Date.now()) {
  if (typeof wordCode !== "string" || !WORDS_BY_CODE.has(wordCode)) {
    throw new RangeError("登録されていない単語コードです。");
  }
  if (!isTimestamp(timestamp)) {
    throw new RangeError("timestampは0以上の安全な整数にしてください。");
  }

  const current = normalizeWeakWordEntries(entries);
  const existing = current.find((entry) => entry.wordCode === wordCode);
  if (existing) {
    return current.map((entry) => entry.wordCode === wordCode ? {
      ...entry,
      mistakes: existing.mistakes + 1,
      lastMissedAt: Math.max(existing.lastMissedAt, timestamp),
    } : entry);
  }
  return [...current, {
    wordCode,
    mistakes: 1,
    firstMissedAt: timestamp,
    lastMissedAt: timestamp,
  }];
}

export function removeWeakWordEntry(entries, wordCode) {
  return normalizeWeakWordEntries(entries).filter((entry) => entry.wordCode !== wordCode);
}

export function getWeakWordDebugStorageKey(accountId = "local") {
  if (typeof accountId !== "string" || accountId.trim().length === 0) {
    throw new TypeError("苦手単語ログの保存にはアカウントIDが必要です。");
  }
  return WEAK_WORD_DEBUG_STORAGE_PREFIX + encodeURIComponent(accountId);
}

/** Resolve the same Supabase identity used by game cloud saves. */
export async function resolveWeakWordAccountId() {
  try {
    const { getCurrentUser, startGuestSession } = await import("./supabase-auth.js");
    let user = await getCurrentUser();
    if (!user) {
      const guest = await startGuestSession();
      user = guest?.user ?? null;
    }
    if (typeof user?.id === "string" && user.id.trim().length > 0) return user.id;
    console.warn("苦手単語のアカウントIDを確認できませんでした。共通ローカルセーブを使います。");
  } catch (error) {
    console.warn("苦手単語のアカウント確認に失敗しました。共通ローカルセーブを使います。", error);
  }
  return null;
}
