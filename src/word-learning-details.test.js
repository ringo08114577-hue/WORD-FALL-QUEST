import test from "node:test";
import assert from "node:assert/strict";

import { WORD_CHALLENGES } from "./data/words.js";
import { WORD_LEARNING_DETAILS } from "./data/word-learning-details.js";
import { getContextSentencePrompt } from "./word-battle.js";

test("curated learning details attach to existing vocabulary without changing word indices", () => {
  const wordsById = new Map(WORD_CHALLENGES.map((challenge) => [challenge.id, challenge]));
  for (const [wordId, details] of Object.entries(WORD_LEARNING_DETAILS)) {
    const challenge = wordsById.get(wordId);
    assert.ok(challenge, wordId + " must exist in the main vocabulary");
    assert.equal(challenge.code, "WQI-" + wordId.toUpperCase());
    assert.equal(challenge.partOfSpeech, details.partOfSpeech);
    assert.equal(challenge.partOfSpeechLabel, details.partOfSpeechLabel);
    assert.equal(challenge.exampleSentence, details.exampleSentence);
  }
});

test("each curated vocabulary entry has a usable meaning, pronunciation and original example", () => {
  for (const [wordId, details] of Object.entries(WORD_LEARNING_DETAILS)) {
    assert.ok(details.partOfSpeech, wordId + " part of speech");
    assert.ok(details.partOfSpeechLabel, wordId + " learner-facing part of speech");
    assert.ok(details.meaningNote, wordId + " usage note");
    assert.match(details.pronunciation, /^\/.+\/$/, wordId + " IPA notation");
    assert.ok(details.exampleSentence, wordId + " example sentence");
    assert.ok(details.sentenceTranslation, wordId + " Japanese translation");
    assert.ok(Array.isArray(details.relatedWords) && details.relatedWords.length > 0, wordId + " related words");
    const challenge = WORD_CHALLENGES.find((item) => item.id === wordId);
    const prompt = getContextSentencePrompt(challenge);
    assert.ok(prompt, wordId + " sentence must contain the vocabulary word as a whole word");
    assert.ok(prompt.includes("＿＿＿"), wordId + " sentence must become a fill-in-the-blank prompt");
    assert.ok(!prompt.toUpperCase().includes(challenge.word), wordId + " answer must be hidden in the prompt");
  }
});

test("similar Japanese meanings are distinguished by usage notes and example sentences", () => {
  const include = WORD_CHALLENGES.find((challenge) => challenge.id === "include");
  const contain = WORD_CHALLENGES.find((challenge) => challenge.id === "contain");
  assert.ok(include && contain);
  assert.notEqual(include.meaningNote, contain.meaningNote);
  assert.notEqual(include.exampleSentence, contain.exampleSentence);
  assert.match(include.meaningNote, /全体の一部/);
  assert.match(contain.meaningNote, /中に入っている状態/);
});


test("Target 1400 entries 1-400 all have contextual learning details", () => {
  const targetWords = WORD_CHALLENGES.filter((challenge) =>
    Number.isInteger(challenge.targetNumber) && challenge.targetNumber >= 1 && challenge.targetNumber <= 400,
  );
  assert.equal(targetWords.length, 400);
  const missing = targetWords.filter((challenge) =>
    !challenge.exampleSentence || !challenge.sentenceTranslation || !challenge.pronunciation,
  );
  assert.deepEqual(missing.map((challenge) => challenge.targetNumber), []);
});
