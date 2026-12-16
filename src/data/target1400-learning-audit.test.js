import test from "node:test";
import assert from "node:assert/strict";

import { WORD_CHALLENGES } from "./words.js";
import { getContextSentencePrompt } from "../word-battle.js";

test("Target 1400の全1400語に学習情報と文脈問題がそろっている", () => {
  const entries = WORD_CHALLENGES.filter((entry) =>
    Number.isInteger(entry.targetNumber) &&
    entry.targetNumber >= 1 &&
    entry.targetNumber <= 1400
  ).sort((a, b) => a.targetNumber - b.targetNumber);

  assert.equal(entries.length, 1400, "Target 1400の単語数");
  assert.equal(new Set(entries.map((entry) => entry.targetNumber)).size, 1400,
    "Target番号に重複がないこと");

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    const label = `Target ${entry.targetNumber} ${entry.word}`;

    assert.equal(entry.targetNumber, index + 1, label + " 番号に欠番がないこと");
    assert.ok(entry.id, label + " ID");
    assert.equal(entry.code, "WQI-" + entry.id.toUpperCase(), label + " 単語コード");
    assert.ok(entry.japanese && !/[?？�]/.test(entry.japanese),
      label + " 日本語訳に文字化けがないこと");
    assert.ok(entry.partOfSpeech, label + " 品詞");
    assert.ok(entry.partOfSpeechLabel, label + " 品詞表示");
    assert.ok(entry.meaningNote, label + " 意味の補足");
    assert.match(entry.pronunciation, /^\/.+\/$/, label + " 発音記号");
    assert.ok(entry.exampleSentence, label + " 例文");
    assert.ok(entry.sentenceTranslation, label + " 例文の日本語訳");
    assert.ok(Array.isArray(entry.relatedWords) && entry.relatedWords.length > 0,
      label + " 関連語");
    assert.ok(entry.relatedWords.every((word) =>
      typeof word === "string" && word.trim().length > 0
    ), label + " 関連語の内容");

    const headwordPattern = new RegExp("\\\\b" + entry.word + "\\\\b", "i");
    assert.match(entry.exampleSentence, headwordPattern,
      label + " 例文に見出し語が原形で含まれること");

    const prompt = getContextSentencePrompt(entry);
    assert.ok(prompt, label + " 文脈問題");
    assert.ok(prompt.includes("＿＿＿"), label + " 空欄表示");
    assert.ok(!headwordPattern.test(prompt), label + " 問題文に正解が残らないこと");
  }
});
