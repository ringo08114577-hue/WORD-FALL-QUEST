import { WORD_CHALLENGES } from "./data/words.js";

const WORD_IDS = new Set(WORD_CHALLENGES.map((challenge) => challenge.id));
const MAX_ENTRIES = WORD_CHALLENGES.length;
const WEAK_WORD_DEBUG_STORAGE_PREFIX = "word-quest-infinity.weak-word-debug.account.v2.";

function isTimestamp(value) {
  return Number.isSafeInteger(value) && value >= 0;
}
function toValidEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const { wordId, mistakes, firstMissedAt, lastMissedAt } = entry;
  if (!WORD_IDS.has(wordId) || !Number.isSafeInteger(mistakes) || mistakes < 1 ||
      !isTimestamp(firstMissedAt) || !isTimestamp(lastMissedAt) ||
      firstMissedAt > lastMissedAt) return null;
  return { wordId, mistakes, firstMissedAt, lastMissedAt };
}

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
    wordId: challenge.id,
    mistakes: 1,
    firstMissedAt: timestamp,
    lastMissedAt: timestamp,
  }];
}

export function removeWeakWordEntry(entries, wordId) {
  return normalizeWeakWordEntries(entries).filter((entry) => entry.wordId !== wordId);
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
