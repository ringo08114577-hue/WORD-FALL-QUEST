import { sortWeakWordEntries } from "./weak-words.js";
import {
  WORD_LEARNING_MODE,
  getContextSentencePrompt,
} from "./word-battle.js";

const VALID_MODES = new Set(Object.values(WORD_LEARNING_MODE));

/**
 * Build a stable practice queue from the signed-in account's weak-word entries.
 * Context practice skips words that do not have a curated example sentence.
 */
export function createWeakPracticeQueue(
  entries,
  challenges,
  { mode = WORD_LEARNING_MODE.CHOICE, wordCode = null } = {},
) {
  if (!Array.isArray(challenges)) {
    throw new TypeError("challengesには単語配列が必要です。");
  }
  if (!VALID_MODES.has(mode)) {
    throw new RangeError("学習モードの指定が正しくありません。");
  }
  if (wordCode !== null &&
      (typeof wordCode !== "string" || wordCode.trim().length === 0)) {
    throw new TypeError("wordCodeは空でない文字列にしてください。");
  }

  const challengeIndexes = new Map();
  challenges.forEach((challenge, index) => {
    if (typeof challenge?.code === "string") {
      challengeIndexes.set(challenge.code, { challenge, index });
    }
  });

  return sortWeakWordEntries(entries).flatMap((entry) => {
    if (wordCode !== null && entry.wordCode !== wordCode) return [];
    const match = challengeIndexes.get(entry.wordCode);
    if (!match) return [];
    if (mode === WORD_LEARNING_MODE.CONTEXT &&
        getContextSentencePrompt(match.challenge) === null) return [];
    return [{
      wordCode: entry.wordCode,
      mistakes: entry.mistakes,
      challengeIndex: match.index,
    }];
  });
}

/** Normalize learner input to ASCII letters only, using uppercase spelling. */
export function normalizePracticeAnswer(value) {
  if (typeof value !== "string") return "";
  return value.toUpperCase().replace(/[^A-Z]/g, "");
}
