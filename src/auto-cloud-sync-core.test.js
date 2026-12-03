import test from "node:test";
import assert from "node:assert/strict";
import { chooseAutoSyncAction } from "./auto-cloud-sync-core.js";

test("クラウドがないときはローカルデータを初回アップロードする", () => {
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: "2026-11-16T00:00:00.000Z" },
    cloud: { available: true, exists: false },
  }), "upload");
});

test("ローカルデータがない別端末ではクラウドから復元する", () => {
  assert.equal(chooseAutoSyncAction({
    local: { exists: false },
    cloud: { available: true, exists: true, updatedAt: "2026-11-16T00:00:00.000Z" },
  }), "download");
});

test("新しい方のセーブを残す", () => {
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: "2026-11-16T10:00:00.000Z" },
    cloud: { available: true, exists: true, updatedAt: "2026-11-16T09:00:00.000Z" },
  }), "upload");
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: "2026-11-16T09:00:00.000Z" },
    cloud: { available: true, exists: true, updatedAt: "2026-11-16T10:00:00.000Z" },
  }), "download");
});

test("別アカウントまたは旧形式の端末セーブで現在アカウントのクラウドを上書きしない", () => {
  const cloud = { available: true, exists: true, updatedAt: "2026-11-16T09:00:00.000Z" };
  assert.equal(chooseAutoSyncAction({
    local: {
      exists: true,
      savedAt: "2026-11-16T11:00:00.000Z",
      weakWordsAccountId: "other-account",
    },
    cloud,
    currentUserId: "current-account",
  }), "download");
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: "2026-11-16T11:00:00.000Z", weakWordsAccountId: null },
    cloud,
    currentUserId: "current-account",
  }), "download");
  assert.equal(chooseAutoSyncAction({
    local: {
      exists: true,
      savedAt: "2026-11-16T11:00:00.000Z",
      weakWordsAccountId: "current-account",
    },
    cloud,
    currentUserId: "current-account",
  }), "upload");
});

test("別アカウント所有のローカルセーブはクラウドが空でも自動アップロードしない", () => {
  assert.equal(chooseAutoSyncAction({
    local: {
      exists: true,
      savedAt: "2026-11-16T11:00:00.000Z",
      weakWordsAccountId: "account-a",
    },
    cloud: { available: true, exists: false },
    currentUserId: "account-b",
  }), "wait");
});

test("所有者不明の旧セーブはクラウドが空でも自動アップロードしない", () => {
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: "2026-11-16T11:00:00.000Z", weakWordsAccountId: null },
    cloud: { available: true, exists: false },
    currentUserId: "current-account",
  }), "wait");
});

test("日時が不明な場合は危険な上書きを避けて競合扱いにする", () => {
  assert.equal(chooseAutoSyncAction({
    local: { exists: true, savedAt: null },
    cloud: { available: true, exists: true, updatedAt: null },
  }), "conflict");
  assert.equal(chooseAutoSyncAction({
    local: { exists: false },
    cloud: { available: false, exists: false },
  }), "wait");
});
