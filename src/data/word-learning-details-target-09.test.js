import test from "node:test";
import assert from "node:assert/strict";

import { WORD_CHALLENGES } from "./words.js";
import { getContextSentencePrompt } from "../word-battle.js";

test("Target 1400の1001〜1100番はすべて文脈モード用の学習情報を持つ", () => {
  const entries = WORD_CHALLENGES.filter((entry) =>
    Number.isInteger(entry.targetNumber) &&
    entry.targetNumber >= 1001 &&
    entry.targetNumber <= 1100
  );

  assert.equal(entries.length, 100);

  for (const entry of entries) {
    assert.ok(entry.partOfSpeechLabel, entry.word + " 品詞表示");
    assert.ok(entry.meaningNote, entry.word + " 意味の補足");
    assert.ok(entry.pronunciation, entry.word + " 発音");
    assert.ok(entry.exampleSentence, entry.word + " 例文");
    assert.ok(entry.sentenceTranslation, entry.word + " 例文の日本語訳");
    assert.ok(Array.isArray(entry.relatedWords) && entry.relatedWords.length > 0,
      entry.word + " 関連語");
    assert.ok(getContextSentencePrompt(entry), entry.word + " 文脈モードの空欄問題");
  }
});
