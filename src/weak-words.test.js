import test from "node:test";
import assert from "node:assert/strict";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  isValidWeakWordEntries,
  normalizeWeakWordEntries,
  receiveWeakWordCode,
  removeWeakWordEntry,
  sortWeakWordEntries,
  mergeWeakWordEntries,
  resolveWeakWordAccountId,
} from "./weak-words.js";

const apple = WORD_CHALLENGES.find((word) => word.id === "apple");
const journey = WORD_CHALLENGES.find((word) => word.id === "journey");

test("単語コードは全単語に割り当てられ、重複しない", () => {
  const codes = WORD_CHALLENGES.map((word) => word.code);
  assert.equal(codes.length, WORD_CHALLENGES.length);
  assert.ok(codes.every((code) => typeof code === "string" && code.startsWith("WQI-")));
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(apple.code, "WQI-APPLE");
  assert.equal(journey.code, "WQI-JOURNEY");
});

test("苦手単語帳は最初は空で、空配列を有効な記録として扱う", () => {
  assert.deepEqual(normalizeWeakWordEntries(undefined), []);
  assert.equal(isValidWeakWordEntries([]), true);
});

test("アカウントIDはネットワーク確認ではなく保存済みセッションから取得する", async () => {
  assert.equal(await resolveWeakWordAccountId({
    readUser: async () => ({ id: "cached-account" }),
    timeoutMs: 50,
  }), "cached-account");
  assert.equal(await resolveWeakWordAccountId({
    readUser: async () => null,
    timeoutMs: 50,
  }), null);
});

test("アカウント確認が応答しない場合もタイムアウトして先へ進む", async () => {
  const startedAt = Date.now();
  const result = await resolveWeakWordAccountId({
    readUser: () => new Promise(() => {}),
    timeoutMs: 15,
  });
  assert.equal(result, null);
  assert.ok(Date.now() - startedAt < 500);
});

test("同じコードを受信するたびに同じ1件のミス回数を更新する", () => {
  let entries = receiveWeakWordCode([], apple.code, 100);
  entries = receiveWeakWordCode(entries, apple.code, 250);
  entries = receiveWeakWordCode(entries, apple.code, 300);
  assert.deepEqual(entries, [{
    wordCode: apple.code, mistakes: 3, firstMissedAt: 100, lastMissedAt: 300,
  }]);
  assert.equal(entries.length, 1);
  assert.equal(isValidWeakWordEntries(entries), true);
});

test("受信処理はコード文字列だけを受け付け、未知のコードを拒否する", () => {
  assert.throws(() => receiveWeakWordCode([], "WQI-UNKNOWN", 1), RangeError);
  assert.throws(() => receiveWeakWordCode([], apple, 1), RangeError);
  assert.throws(() => receiveWeakWordCode([], null, 1), RangeError);
});

test("古いwordId形式の保存データを固定コード形式へ変換する", () => {
  assert.deepEqual(normalizeWeakWordEntries([{
    wordId: "apple", mistakes: 2, firstMissedAt: 50, lastMissedAt: 90,
  }]), [{
    wordCode: apple.code, mistakes: 2, firstMissedAt: 50, lastMissedAt: 90,
  }]);
});

test("重複したコードのデータを統合してもミス回数を二重加算しない", () => {
  const merged = mergeWeakWordEntries(
    receiveWeakWordCode([], apple.code, 100),
    receiveWeakWordCode([], apple.code, 250),
  );
  assert.deepEqual(merged, [{
    wordCode: apple.code, mistakes: 1, firstMissedAt: 100, lastMissedAt: 250,
  }]);
  assert.equal(merged.length, 1);
});

test("異なるコードを登録し、ミス回数の多い順に並べる", () => {
  let entries = receiveWeakWordCode([], apple.code, 100);
  entries = receiveWeakWordCode(entries, journey.code, 200);
  entries = receiveWeakWordCode(entries, journey.code, 300);
  assert.deepEqual(sortWeakWordEntries(entries).map((entry) => entry.wordCode), [journey.code, apple.code]);
});

test("覚えたコードを苦手単語帳から取り除く", () => {
  const entries = [
    ...receiveWeakWordCode([], apple.code, 100),
    ...receiveWeakWordCode([], journey.code, 200),
  ];
  assert.deepEqual(removeWeakWordEntry(entries, apple.code).map((entry) => entry.wordCode), [journey.code]);
});

test("未知のコード・重複・不正な回数や日時を保存データとして受け付けない", () => {
  assert.equal(isValidWeakWordEntries([{ wordCode: "WQI-UNKNOWN", mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 }]), false);
  assert.equal(isValidWeakWordEntries([
    { wordCode: apple.code, mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 },
    { wordCode: apple.code, mistakes: 2, firstMissedAt: 1, lastMissedAt: 2 },
  ]), false);
  assert.equal(isValidWeakWordEntries([{ wordCode: apple.code, mistakes: 0, firstMissedAt: 1, lastMissedAt: 1 }]), false);
  assert.equal(isValidWeakWordEntries([{ wordCode: apple.code, mistakes: 1, firstMissedAt: 2, lastMissedAt: 1 }]), false);
  assert.deepEqual(normalizeWeakWordEntries([
    { wordCode: "WQI-UNKNOWN", mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 },
    { wordCode: apple.code, mistakes: -1, firstMissedAt: 1, lastMissedAt: 1 },
  ]), []);
});
