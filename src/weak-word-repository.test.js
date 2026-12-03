import test from "node:test";
import assert from "node:assert/strict";
import { WORD_CHALLENGES } from "./data/words.js";
import { createWeakWordRepository } from "./weak-word-repository.js";

const apple = WORD_CHALLENGES.find((word) => word.id === "apple");
const journey = WORD_CHALLENGES.find((word) => word.id === "journey");

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

test("アカウントごとに独立した端末内苦手単語帳を持つ", () => {
  const storage = memoryStorage();
  const a = createWeakWordRepository({ accountId: "account-a", storage });
  const b = createWeakWordRepository({ accountId: "account-b", storage });
  a.record(apple.code, 100);
  assert.equal(a.getEntries().length, 1);
  assert.deepEqual(b.getEntries(), []);
  const reopened = createWeakWordRepository({ accountId: "account-a", storage });
  assert.deepEqual(reopened.getEntries(), a.getEntries());
});

test("同じ単語のミスは一件に集約し、回数だけ増やす", () => {
  const repo = createWeakWordRepository({
    accountId: "account-a",
    storage: memoryStorage(),
    createEventId: (() => { let n = 0; return () => "event-" + (++n); })(),
  });
  repo.record(apple.code, 100);
  repo.record(apple.code, 200);
  repo.record(journey.code, 300);
  assert.deepEqual(repo.getEntries(), [
    { wordCode: apple.code, mistakes: 2, firstMissedAt: 100, lastMissedAt: 200 },
    { wordCode: journey.code, mistakes: 1, firstMissedAt: 300, lastMissedAt: 300 },
  ]);
  assert.equal(repo.getPendingCount(), 4);
});

test("覚えた単語を削除し、削除要求をオフラインキューに保持する", () => {
  const repo = createWeakWordRepository({ accountId: "account-a", storage: memoryStorage() });
  repo.record(apple.code, 100);
  const result = repo.markMastered(apple.code);
  assert.equal(result.removed, true);
  assert.deepEqual(repo.getEntries(), []);
  assert.equal(repo.getPendingCount(), 2);
});

test("覚えた直後に再び間違えた場合、削除後の新しい1回として扱う", () => {
  const repo = createWeakWordRepository({
    accountId: "account-a",
    storage: memoryStorage(),
    createEventId: (() => { let n = 0; return () => "event-" + (++n); })(),
  });
  repo.record(apple.code, 100);
  repo.markMastered(apple.code);
  repo.record(apple.code, 200);
  assert.deepEqual(repo.getEntries(), [{
    wordCode: apple.code, mistakes: 1, firstMissedAt: 200, lastMissedAt: 200,
  }]);
  assert.equal(repo.getPendingCount(), 3);
});

test("未知の単語コードを拒否する", () => {
  const repo = createWeakWordRepository({ accountId: "account-a", storage: memoryStorage() });
  assert.throws(() => repo.record("WQI-NOT-IN-CATALOG", 100), RangeError);
});

test("クラウド同期は確認済みのイベントだけキューから外す", async () => {
  const storage = memoryStorage();
  const calls = [];
  const rows = [];
  const client = {
    async rpc(name, args) {
      calls.push({ name, args });
      if (name === "record_player_weak_word_mistake") {
        const exists = calls.filter((call) =>
          call.name === name && call.args.p_event_id === args.p_event_id).length > 1;
        if (!exists) {
          const current = rows.find((row) => row.word_code === args.p_word_code);
          if (current) {
            current.mistakes += 1;
            current.last_missed_at = Math.max(current.last_missed_at, args.p_occurred_at);
          } else {
            rows.push({
              word_code: args.p_word_code,
              mistakes: 1,
              first_missed_at: args.p_occurred_at,
              last_missed_at: args.p_occurred_at,
            });
          }
        }
      }
      return { error: null };
    },
    from(table) {
      const query = { operation: "select", filters: [] };
      const api = {
        select() { query.operation = "select"; return api; },
        delete() { query.operation = "delete"; return api; },
        eq(key, value) {
          query.filters.push([key, value]);
          if (query.operation === "delete") {
            const [wordCode] = query.filters.find(([field]) => field === "word_code") ?? [];
            const valueToDelete = query.filters.find(([field]) => field === "word_code")?.[1];
            const index = rows.findIndex((row) => row.word_code === valueToDelete);
            if (index >= 0) rows.splice(index, 1);
            return Promise.resolve({ error: null });
          }
          return api;
        },
        then(resolve, reject) {
          const selected = rows.filter((row) => query.filters.every(([key, value]) =>
            key === "user_id" || row[key] === value));
          return Promise.resolve({ data: selected, error: null }).then(resolve, reject);
        },
      };
      return api;
    },
  };
  const repo = createWeakWordRepository({
    accountId: "account-a",
    storage,
    client,
    createEventId: () => "event-once",
  });
  repo.record(apple.code, 100);
  assert.equal(repo.getPendingCount(), 2);
  const result = await repo.sync();
  assert.equal(result.synced, true);
  assert.equal(repo.getPendingCount(), 0);
  assert.equal(repo.getEntries()[0].mistakes, 1);
  assert.equal(calls.filter((call) => call.name === "record_player_weak_word_mistake").length, 1);
});

test("クラウドが削除済みの単語を再表示しない", async () => {
  const storage = memoryStorage();
  const rows = [];
  const client = {
    async rpc() { return { error: null }; },
    from() {
      const query = { deleting: false, filters: [] };
      const api = {
        select() { return api; },
        delete() { query.deleting = true; return api; },
        eq(key, value) {
          query.filters.push([key, value]);
          if (query.deleting && key === "word_code") {
            const index = rows.findIndex((row) => row.word_code === value);
            if (index >= 0) rows.splice(index, 1);
            return Promise.resolve({ error: null });
          }
          return api;
        },
        then(resolve, reject) {
          return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
        },
      };
      return api;
    },
  };
  const repo = createWeakWordRepository({ accountId: "account-a", storage, client });
  repo.record(apple.code, 100);
  repo.markMastered(apple.code);
  rows.push({ word_code: journey.code, mistakes: 1, first_missed_at: 200, last_missed_at: 200 });
  const result = await repo.sync();
  assert.equal(result.synced, true);
  assert.deepEqual(repo.getEntries().map((entry) => entry.wordCode), [journey.code]);
});
