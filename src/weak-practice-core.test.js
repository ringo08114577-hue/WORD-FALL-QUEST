import test from "node:test";
import assert from "node:assert/strict";
import { WORD_CHALLENGES } from "./data/words.js";
import { getContextSentencePrompt, WORD_LEARNING_MODE } from "./word-battle.js";
import {
  createWeakPracticeQueue,
  normalizePracticeAnswer,
} from "./weak-practice-core.js";

const byWord = new Map(WORD_CHALLENGES.map((challenge, index) => [challenge.code, { challenge, index }]));
const withContext = WORD_CHALLENGES.find((challenge) => getContextSentencePrompt(challenge));
const withoutContext = WORD_CHALLENGES.find((challenge) => !getContextSentencePrompt(challenge));

function entry(wordCode, mistakes, timestamp) {
  return {
    wordCode,
    mistakes,
    firstMissedAt: timestamp,
    lastMissedAt: timestamp,
  };
}

test("queue is sorted by mistake count and maps word codes to challenge indexes", () => {
  const easy = WORD_CHALLENGES[0];
  const harder = WORD_CHALLENGES[1];
  const queue = createWeakPracticeQueue([
    entry(easy.code, 2, 100),
    entry(harder.code, 5, 200),
  ], WORD_CHALLENGES);
  assert.deepEqual(queue.map((item) => item.wordCode), [harder.code, easy.code]);
  assert.equal(queue[0].challengeIndex, byWord.get(harder.code).index);
});

test("queue can be restricted to one selected word", () => {
  const first = WORD_CHALLENGES[0];
  const second = WORD_CHALLENGES[1];
  const queue = createWeakPracticeQueue([
    entry(first.code, 1, 100),
    entry(second.code, 4, 200),
  ], WORD_CHALLENGES, { mode: WORD_LEARNING_MODE.SPELLING, wordCode: first.code });
  assert.deepEqual(queue.map((item) => item.wordCode), [first.code]);
});

test("context mode excludes entries without a curated example sentence", () => {
  if (!withContext || !withoutContext) {
    assert.ok(WORD_CHALLENGES.length > 0);
    return;
  }
  const queue = createWeakPracticeQueue([
    entry(withoutContext.code, 9, 200),
    entry(withContext.code, 1, 100),
  ], WORD_CHALLENGES, { mode: WORD_LEARNING_MODE.CONTEXT });
  assert.deepEqual(queue.map((item) => item.wordCode), [withContext.code]);
  assert.ok(getContextSentencePrompt(withContext));
});

test("invalid modes are rejected", () => {
  assert.throws(
    () => createWeakPracticeQueue([], WORD_CHALLENGES, { mode: "unknown" }),
    RangeError,
  );
});

test("answer normalization keeps ASCII letters and uppercases them", () => {
  assert.equal(normalizePracticeAnswer(" applé - 123 "), "APPL");
  assert.equal(normalizePracticeAnswer(null), "");
});
