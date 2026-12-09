import test from "node:test";
import assert from "node:assert/strict";
import {
  FIRST_TIME_TUTORIAL_PENDING_KEY,
  getPostJobSelectionUrl,
  isFirstTimePlayerLoad,
  markFirstTimeTutorialPending,
} from "./tutorial-onboarding.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

test("新規プレイヤーは職業決定後にウェルカムチュートリアルへ進む", () => {
  const initialLoad = { loaded: false, reason: "save-not-found" };
  assert.equal(isFirstTimePlayerLoad(initialLoad), true);
  assert.equal(getPostJobSelectionUrl(initialLoad), "./tutorial.html?mode=welcome");
});

test("既存セーブの職業未選択ユーザーはホームへ進み、初回案内を繰り返さない", () => {
  const initialLoad = { loaded: true, reason: "loaded" };
  assert.equal(isFirstTimePlayerLoad(initialLoad), false);
  assert.equal(getPostJobSelectionUrl(initialLoad), "./index.html");
  assert.equal(getPostJobSelectionUrl(null), "./index.html");
});

test("チュートリアル開始フラグは保存成功後に設定される", () => {
  const storage = memoryStorage();
  assert.equal(markFirstTimeTutorialPending(storage), true);
  assert.equal(storage.getItem(FIRST_TIME_TUTORIAL_PENDING_KEY), "1");
});

test("ブラウザー保存が使えなくてもチュートリアル遷移を妨げない", () => {
  const unavailableStorage = {
    setItem() { throw new Error("storage unavailable"); },
  };
  assert.equal(markFirstTimeTutorialPending(unavailableStorage), false);
  assert.equal(getPostJobSelectionUrl({ reason: "save-not-found" }), "./tutorial.html?mode=welcome");
});
