import test from "node:test";
import assert from "node:assert/strict";

import { WORD_CHALLENGES } from "./words.js";
import { getContextSentencePrompt } from "../word-battle.js";

test("Target 1400の1301〜1400番はすべて文脈モード用の学習情報を持つ", () => {
  const entries = WORD_CHALLENGES.filter((entry) =>
    Number.isInteger(entry.targetNumber) &&
    entry.targetNumber >= 1301 &&
    entry.targetNumber <= 1400
  );

  assert.equal(entries.length, 100);

  for (const entry of entries) {
    assert.ok(entry.partOfSpeechLabel, entry.word + " 品詞表示");
    assert.ok(entry.meaningNote, entry.word + " 意味の補足");
    assert.match(entry.pronunciation, /^\/.+\/$/, entry.word + " 発音");
    assert.ok(entry.exampleSentence, entry.word + " 例文");
    assert.ok(entry.sentenceTranslation, entry.word + " 例文の日本語訳");
    assert.ok(Array.isArray(entry.relatedWords) && entry.relatedWords.length > 0,
      entry.word + " 関連語");
    const prompt = getContextSentencePrompt(entry);
    assert.ok(prompt, entry.word + " 文脈モードの空欄問題");
    assert.ok(prompt.includes("＿＿＿"), entry.word + " 空欄表示");
    assert.ok(!prompt.toUpperCase().includes(entry.word), entry.word + " 答えが隠れていること");
  }
});
