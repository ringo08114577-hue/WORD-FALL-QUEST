import test from "node:test";
import assert from "node:assert/strict";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  isValidWeakWordEntries,
  normalizeWeakWordEntries,
  recordWeakWordMistake,
  removeWeakWordEntry,
  sortWeakWordEntries,
  loadWeakWordEntries,
  hasWeakWordStorage,
  saveWeakWordEntries,
  WEAK_WORDS_STORAGE_KEY,
  mergeWeakWordEntries,
  createWeakWordRepository,
} from "./weak-words.js";

const apple = WORD_CHALLENGES.find((word) => word.id === "apple");
const journey = WORD_CHALLENGES.find((word) => word.id === "journey");

test("苦手単語帳は最初は空で、空配列を有効な記録として扱う", () => {
  assert.deepEqual(normalizeWeakWordEntries(undefined), []);
  assert.equal(isValidWeakWordEntries([]), true);
});

test("同じ単語を間違えるたびに回数と最終日時を更新し、初回日時は維持する", () => {
  const first = recordWeakWordMistake([], apple, 100);
  const second = recordWeakWordMistake(first, apple, 250);
  assert.deepEqual(second, [{
    wordId: "apple",
    mistakes: 2,
    firstMissedAt: 100,
    lastMissedAt: 250,
  }]);
  assert.equal(isValidWeakWordEntries(second), true);
});

test("保存元が重複していても単語は1件に統合し、ミス回数を二重加算しない", () => {
  const localCopy = recordWeakWordMistake([], apple, 100);
  const saveCopy = recordWeakWordMistake([], apple, 250);
  const merged = mergeWeakWordEntries(localCopy, saveCopy);
  assert.deepEqual(merged, [{
    wordId: "apple",
    mistakes: 1,
    firstMissedAt: 100,
    lastMissedAt: 250,
  }]);
  assert.equal(merged.length, 1);
  const afterNextMistake = recordWeakWordMistake(merged, apple, 300);
  assert.equal(afterNextMistake.length, 1);
  assert.equal(afterNextMistake[0].mistakes, 2);
});

test("アカウント別リポジトリは単語を分離し、同じ単語は1件のまま回数を増やす", () => {
  const storage = memoryStorage();
  const accountA = createWeakWordRepository({ accountId: "account-a", storage });
  const accountB = createWeakWordRepository({ accountId: "account-b", storage });
  accountA.recordMistake(apple, 100);
  accountA.recordMistake(apple, 200);
  const oneMiss = accountB.recordMistake(journey, 300);

  assert.equal(oneMiss.saved, true);
  assert.equal(oneMiss.count, 1);
  assert.deepEqual(oneMiss.entries, [{
    wordId: "journey", mistakes: 1, firstMissedAt: 300, lastMissedAt: 300,
  }]);
  assert.deepEqual(accountB.load(), [{
    wordId: "journey", mistakes: 1, firstMissedAt: 300, lastMissedAt: 300,
  }]);

  // Reopening the notebook repository represents navigating away and back.
  const reopenedB = createWeakWordRepository({ accountId: "account-b", storage });
  assert.deepEqual(reopenedB.load(), [{
    wordId: "journey", mistakes: 1, firstMissedAt: 300, lastMissedAt: 300,
  }]);
  assert.equal(reopenedB.load().length, 1);

  assert.deepEqual(accountA.load(), [{
    wordId: "apple", mistakes: 2, firstMissedAt: 100, lastMissedAt: 200,
  }]);
  const reopenedA = createWeakWordRepository({ accountId: "account-a", storage });
  assert.equal(reopenedA.load()[0].mistakes, 2);
  assert.equal(reopenedA.merge(reopenedA.load()).entries[0].mistakes, 2);
  assert.equal(reopenedA.load().length, 1);
  assert.notEqual(accountA.storageKey, accountB.storageKey);
});

test("異なる単語をそれぞれ登録し、ミス回数の多い順に並べる", () => {
  let entries = recordWeakWordMistake([], apple, 100);
  entries = recordWeakWordMistake(entries, journey, 200);
  entries = recordWeakWordMistake(entries, journey, 300);
  const sorted = sortWeakWordEntries(entries);
  assert.deepEqual(sorted.map((entry) => entry.wordId), ["journey", "apple"]);
});

test("覚えた単語を苦手単語帳から取り除く", () => {
  const entries = [
    ...recordWeakWordMistake([], apple, 100),
    ...recordWeakWordMistake([], journey, 200),
  ];
  assert.deepEqual(removeWeakWordEntry(entries, "apple").map((entry) => entry.wordId), ["journey"]);
});

test("未知の単語・重複・不正な回数や日時を保存データとして受け付けない", () => {
  assert.equal(isValidWeakWordEntries([{ wordId: "unknown", mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 }]), false);
  assert.equal(isValidWeakWordEntries([
    { wordId: "apple", mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 },
    { wordId: "apple", mistakes: 2, firstMissedAt: 1, lastMissedAt: 2 },
  ]), false);
  assert.equal(isValidWeakWordEntries([{ wordId: "apple", mistakes: 0, firstMissedAt: 1, lastMissedAt: 1 }]), false);
  assert.equal(isValidWeakWordEntries([{ wordId: "apple", mistakes: 1, firstMissedAt: 2, lastMissedAt: 1 }]), false);
  assert.deepEqual(normalizeWeakWordEntries([
    { wordId: "unknown", mistakes: 1, firstMissedAt: 1, lastMissedAt: 1 },
    { wordId: "apple", mistakes: -1, firstMissedAt: 1, lastMissedAt: 1 },
  ]), []);
});

test("存在しない単語を追加しようとするとエラーになる", () => {
  assert.throws(() => recordWeakWordMistake([], { id: "unknown" }, 1), RangeError);
});


function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

test("苦手単語帳は専用保存先へ保存し、別ページから読み戻せる", () => {
  const storage = memoryStorage();
  const entries = recordWeakWordMistake([], apple, 1234);
  assert.equal(saveWeakWordEntries(entries, storage).saved, true);
  assert.deepEqual(loadWeakWordEntries(storage), entries);
  assert.deepEqual(JSON.parse(storage.getItem(WEAK_WORDS_STORAGE_KEY)), entries);
});

test("専用保存先に空リストが保存されている場合も有効な保存として判定する", () => {
  const storage = memoryStorage();
  assert.equal(hasWeakWordStorage(storage), false);
  assert.equal(saveWeakWordEntries([], storage).saved, true);
  assert.equal(hasWeakWordStorage(storage), true);
  assert.deepEqual(loadWeakWordEntries(storage), []);
});

test("苦手単語帳の保存データが壊れていてもページを開ける", () => {
  const storage = memoryStorage();
  storage.setItem(WEAK_WORDS_STORAGE_KEY, "{broken");
  assert.deepEqual(loadWeakWordEntries(storage), []);
});
