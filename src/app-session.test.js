import test from "node:test";
import assert from "node:assert/strict";
import {
  createAppSession,
  getWeakWordMasteryExperienceReward,
} from "./app-session.js";
import { WORD_CHALLENGES } from "./data/words.js";
import { getDailyMoneyQuestDefinitions } from "./money-quests.js";
import { ITEM_DEFINITIONS } from "./items.js";

const APPLE_CODE = WORD_CHALLENGES.find((word) => word.id === "apple").code;
const JOURNEY_CODE = WORD_CHALLENGES.find((word) => word.id === "journey").code;

test("日替わり金策クエストは達成報酬を一度だけ渡し、セーブから受取状況を復元する", () => {
  const storage = memoryStorage();
  const session = createAppSession({ storage });
  const now = new Date("2026-12-14T12:00:00+09:00");
  const quest = session.getDailyMoneyQuestState(now).quests[0];
  const timestamp = Date.parse("2026-12-14T12:00:00+09:00");
  const material = Object.values(ITEM_DEFINITIONS).find((item) => item.type === "material");
  let message = "";
  let category = "";

  if (quest.type === "defeat") {
    category = "combat";
    message = "スライムを撃破！ EXP +1";
  } else if (quest.type === "materials") {
    category = "reward";
    message = material.name + " ×" + quest.goal + "を手に入れた！";
  } else if (quest.type === "gold") {
    category = "reward";
    message = quest.goal + "Gを手に入れた！";
  } else if (quest.type === "sell") {
    category = "item";
    message = material.name + "を売却（+" + quest.goal + "G）";
  } else {
    category = "progress";
    message = "はじまりの森 2階が解放された";
  }

  session.store.dispatch({
    type: GAME_ACTION.LOG_EVENT,
    category,
    message,
    timestamp,
  });
  const beforeGold = session.store.getState().inventory.gold;
  const claimed = session.claimDailyMoneyQuest(quest.id, now);
  assert.equal(claimed.claimed, true);
  assert.equal(claimed.saved, true);
  assert.equal(session.store.getState().inventory.gold, beforeGold + quest.reward);

  const duplicate = session.claimDailyMoneyQuest(quest.id, now);
  assert.deepEqual(duplicate, { claimed: false, reason: "already-claimed" });

  const restored = createAppSession({ storage });
  const restoredQuest = restored.getDailyMoneyQuestState(now).quests.find((item) => item.id === quest.id);
  assert.equal(restoredQuest.claimed, true);
  assert.equal(restored.store.getState().inventory.gold, beforeGold + quest.reward);
});
import { GAME_ACTION, GAME_PHASE, createInitialGameState } from "./game-state.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

test("新規冒険者には木の剣・木の盾・革の鎧が装備済みで支給される", () => {
  const session = createAppSession({ storage: memoryStorage() });
  const state = session.store.getState();

  assert.deepEqual(state.inventory.equipment, {
    weapon: "wooden-sword",
    shield: "wooden-shield",
    armor: "leather-armor",
    accessory: null,
  });
  assert.equal(state.player.maxHp, 220);
  assert.equal(state.player.hp, 220);
  assert.equal(state.player.attackPower, 30);
  assert.equal(state.player.defensePower, 25);
  assert.equal(state.inventory.items["wooden-sword"], 0);
  assert.equal(state.inventory.items["wooden-shield"], 0);
  assert.equal(state.inventory.items["leather-armor"], 0);
});

test("未進行のレベル1セーブには初期装備を一度だけ補う", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  first.save();
  const saved = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  saved.gameState = createInitialGameState();
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(saved));

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.store.getState().inventory.equipment.weapon, "wooden-sword");
  assert.equal(restored.store.getState().inventory.equipment.shield, "wooden-shield");
  assert.equal(restored.store.getState().inventory.equipment.armor, "leather-armor");
  assert.equal(restored.store.getState().player.maxHp, 220);
  assert.equal(restored.store.getState().player.attackPower, 30);
  assert.equal(restored.store.getState().player.defensePower, 25);
});

test("新規冒険では職業を選ぶまで未選択で、決定後は保存して引き継ぐ", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  assert.equal(first.getSelectedJobId(), null);
  assert.equal(first.getSelectedJob(), null);

  const selected = first.selectJob("swordsman");
  assert.equal(selected.selected, true);
  assert.equal(selected.changed, true);
  assert.equal(selected.saved, true);
  assert.equal(first.getSelectedJob().name, "轟剣士");

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedJobId(), "swordsman");
  assert.equal(restored.getSelectedJob().name, "轟剣士");
});

test("4つの職業を選ぶと対応する戦闘スタイルも設定される", () => {
  const cases = [
    ["swordsman", "gou-swordsman", "轟剣士"],
    ["regen-knight", "regen-knight", "再生騎士"],
    ["shadow-blade", "shadow-blade", "影刃"],
    ["elemental-mage", "elemental-mage", "元素術師"],
  ];
  for (const [jobId, characterId, name] of cases) {
    const session = createAppSession({ storage: memoryStorage() });
    const result = session.selectJob(jobId);
    assert.equal(result.selected, true);
    assert.equal(result.saved, true);
    assert.equal(session.getSelectedJob().name, name);
    assert.equal(session.getSelectedCharacterId(), characterId);
    assert.equal(session.getSelectedCharacter().name, name);
  }
});

test("職業選択は未実装の職業や冒険中の変更を受け付けない", () => {
  const session = createAppSession({ storage: memoryStorage() });
  assert.equal(session.selectJob("cleric").reason, "invalid-job");
  session.dungeon.start();
  assert.equal(session.selectJob("swordsman").reason, "not-in-town");
  assert.equal(session.getSelectedJobId(), null);
});

test("共通セッションはホームと施設ページで同じ保存データを読み書きできる", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  assert.equal(first.initialLoad.reason, "save-not-found");
  first.store.dispatch({ type: GAME_ACTION.ADD_GOLD, amount: 42 });
  assert.equal(first.save().saved, true);

  const second = createAppSession({ storage });
  assert.equal(second.initialLoad.loaded, true);
  assert.equal(second.store.getState().inventory.gold, 42);
  assert.equal(second.store.getState().phase, GAME_PHASE.TITLE);
});

test("初回アカウントでもダンジョン選択の保存データからバトルを開始できる", () => {
  const storage = memoryStorage();
  const townSession = createAppSession({ storage });
  assert.equal(townSession.initialLoad.reason, "save-not-found");
  assert.equal(townSession.selectJob("swordsman").saved, true);
  townSession.returnToTown();
  assert.equal(townSession.dungeon.selectDungeon("forest-ruins").selected, true);
  assert.equal(townSession.dungeon.selectFloor(1).selected, true);
  assert.equal(townSession.saves.save().saved, true);

  const battleSession = createAppSession({ storage });
  assert.equal(battleSession.initialLoad.loaded, true);
  const started = battleSession.dungeon.start();
  assert.equal(started.started, true);
  assert.equal(battleSession.store.getState().phase, GAME_PHASE.BATTLE);
  assert.ok(battleSession.store.getState().enemy);
});

test("共通セッションからホームへ戻ると挑戦中の階層をリセットしHPを全回復する", () => {
  const storage = memoryStorage();
  const session = createAppSession({ storage });
  session.dungeon.start();
  session.store.dispatch({ type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  session.store.dispatch({ type: GAME_ACTION.PAUSE_BATTLE });

  const result = session.returnToTown();
  assert.equal(result.phase, GAME_PHASE.TITLE);
  assert.equal(session.store.getState().player.hp, session.store.getState().player.maxHp);
  assert.equal(session.store.getState().enemy, null);
  assert.equal(session.dungeon.getProgress().started, false);
  assert.equal(session.dungeon.getProgress().enemyNumber, 1);
  assert.equal(session.saves.save().saved, true);

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.store.getState().phase, GAME_PHASE.TITLE);
  assert.equal(restored.dungeon.getProgress().enemyNumber, 1);
});

test("ホームへ戻ると轟気と次回獲得倍率が0・初期値に戻って保存される", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  assert.equal(first.save().saved, true);

  const saved = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  saved.extra.goukiState = { stacks: 125, nextGainMultiplier: 3 };
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(saved));

  const returning = createAppSession({ storage });
  assert.equal(returning.initialLoad.loaded, true);
  returning.returnToTown();

  const afterReturn = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  assert.deepEqual(afterReturn.extra.goukiState, {
    stacks: 0,
    nextGainMultiplier: 1,
  });

  const reopened = createAppSession({ storage });
  assert.equal(reopened.initialLoad.loaded, true);
  assert.deepEqual(reopened.initialLoad.extra.goukiState, {
    stacks: 0,
    nextGainMultiplier: 1,
  });
});

test("苦手単語帳はバトルの記録を施設ページ間で保存し、覚えた単語を削除できる", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage, weakWordAccountId: "account-a" });
  first.receiveWeakWordCode(APPLE_CODE, 100);
  first.receiveWeakWordCode(APPLE_CODE, 200);
  assert.equal(first.getWeakWords()[0].mistakes, 2);

  const second = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.equal(second.initialLoad.loaded, true);
  assert.equal(second.getWeakWords()[0].wordCode, APPLE_CODE);
  assert.equal(second.getWeakWords()[0].mistakes, 2);
  assert.equal(
    second.markWeakWordMastered(APPLE_CODE).reason,
    "mastery-reward-not-claimed",
  );
  for (const [index, mode] of ["choice", "spelling", "context"].entries()) {
    second.recordWeakPracticeResult(APPLE_CODE, mode, true, 300 + index);
  }
  const masteryReward = second.claimWeakWordMasteryExperience(APPLE_CODE, 12);
  assert.equal(masteryReward.awarded, 12);

  const removed = second.markWeakWordMastered(APPLE_CODE);
  assert.equal(removed.removed, true);
  assert.equal(removed.saved, true);
  const third = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.deepEqual(third.getWeakWords(), []);
});

test("苦手単語帳は古いセーブデータに苦手単語の項目がなくても読み込める", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  first.save();
  const raw = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  delete raw.extra.weakWords;
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(raw));

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.deepEqual(restored.getWeakWords(), []);
});


test("アカウント別セーブの苦手単語は古い共有ブラウザーキャッシュより優先する", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage, weakWordAccountId: "account-a" });
  first.receiveWeakWordCode(APPLE_CODE, 1234);

  // Simulate another account's stale, empty dedicated cache on the same device.
  storage.setItem("word-quest-infinity.weak-words.v1", "[]");

  const restored = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.equal(restored.initialLoad.loaded, true);
  assert.deepEqual(restored.getWeakWords(), [{
    wordCode: APPLE_CODE,
    mistakes: 1,
    firstMissedAt: 1234,
    lastMissedAt: 1234,
  }]);
  for (const [index, mode] of ["choice", "spelling", "context"].entries()) {
    restored.recordWeakPracticeResult(APPLE_CODE, mode, true, 1400 + index);
  }
  assert.equal(restored.claimWeakWordMasteryExperience(APPLE_CODE, 12).awarded, 12);
  assert.equal(restored.markWeakWordMastered(APPLE_CODE).removed, true);
  const reopened = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.deepEqual(reopened.getWeakWords(), []);
});

test("苦手単語は共通セーブ1か所に保存し、別アカウントでは読み込まない", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({ storage, weakWordAccountId: "account-a" });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);
  accountA.receiveWeakWordCode(APPLE_CODE, 200);

  const saved = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  assert.equal(saved.extra.weakWordsAccountId, "account-a");
  assert.deepEqual(saved.extra.weakWords, [{
    wordCode: APPLE_CODE, mistakes: 2, firstMissedAt: 100, lastMissedAt: 200,
  }]);
  assert.equal(storage.getItem("word-quest-infinity.weak-words.account.v2.account-a"), null);

  const accountB = createAppSession({ storage, weakWordAccountId: "account-b" });
  assert.deepEqual(accountB.getWeakWords(), []);
  accountB.receiveWeakWordCode(JOURNEY_CODE, 300);

  const reopenedB = createAppSession({ storage, weakWordAccountId: "account-b" });
  assert.deepEqual(reopenedB.getWeakWords(), [{
    wordCode: JOURNEY_CODE, mistakes: 1, firstMissedAt: 300, lastMissedAt: 300,
  }]);
  const reopenedA = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.deepEqual(reopenedA.getWeakWords(), []);
});

test("アカウント未確認時は別アカウントの苦手単語を隠し、ローカル保存でも消さない", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({ storage, weakWordAccountId: "account-a" });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);

  const unidentified = createAppSession({ storage });
  assert.deepEqual(unidentified.getWeakWords(), []);
  assert.equal(
    unidentified.receiveWeakWordCode(JOURNEY_CODE, 200).reason,
    "weak-word-account-unverified",
  );
  assert.equal(unidentified.save().saved, true);

  const restoredA = createAppSession({ storage, weakWordAccountId: "account-a" });
  assert.deepEqual(restoredA.getWeakWords().map((entry) => entry.wordCode), [APPLE_CODE]);
});

test("アカウントID未確認でも、本人IDで取得したクラウドセーブの苦手単語は復元できる", () => {
  const source = createAppSession({ storage: memoryStorage(), weakWordAccountId: "account-a" });
  source.receiveWeakWordCode(APPLE_CODE, 100);
  const exported = source.saves.exportSnapshot();
  assert.equal(exported.exported, true);

  const destination = createAppSession({ storage: memoryStorage() });
  const restored = destination.saves.restoreSnapshot(exported.snapshot, {
    source: "cloud",
    accountId: "account-a",
  });
  assert.equal(restored.restored, true);
  assert.deepEqual(destination.getWeakWords().map((entry) => entry.wordCode), [APPLE_CODE]);
});

test("選択したキャラクターは共通セーブに保存され、別ページでも引き継がれる", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  assert.equal(first.getSelectedCharacterId(), "gou-swordsman");
  assert.equal(first.getSelectedCharacter().name, "轟剣士");
  const changed = first.selectCharacter("shadow-blade");
  assert.equal(changed.selected, true);
  assert.equal(changed.changed, true);
  assert.equal(changed.saved, true);
  assert.equal(first.getSelectedJobId(), "shadow-blade");
  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedCharacterId(), "shadow-blade");
  assert.equal(restored.getSelectedCharacter().name, "影刃");
  assert.equal(restored.getSelectedJobId(), "shadow-blade");
});

test("キャラクターは町にいるときだけ変更できる", () => {
  const session = createAppSession({ storage: memoryStorage() });
  session.dungeon.start();
  const result = session.selectCharacter("regen-knight");
  assert.equal(result.selected, false);
  assert.equal(result.reason, "not-in-town");
  assert.equal(session.getSelectedCharacterId(), "gou-swordsman");
});

test("旧セーブにキャラクターIDがなくても初期キャラクターを補完する", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  first.save();
  const raw = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  delete raw.extra.characterId;
  delete raw.extra.jobId;
  raw.version = 16;
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(raw));
  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedCharacterId(), "gou-swordsman");
  assert.equal(restored.getSelectedJobId(), "swordsman");
});


test("職業IDがない旧セーブでも選択済みキャラクターから職業を復元する", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  assert.equal(first.selectJob("elemental-mage").selected, true);
  const snapshot = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  delete snapshot.extra.jobId;
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(snapshot));

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedCharacterId(), "elemental-mage");
  assert.equal(restored.getSelectedJobId(), "elemental-mage");
  assert.equal(restored.getSelectedJob().name, "元素術師");
});

test("職業選択画面に戻った古い進行中セーブは街へ戻せば選び直せる", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  first.dungeon.start();
  first.store.dispatch({ type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  assert.equal(first.save().saved, true);

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedJobId(), null);
  assert.notEqual(restored.store.getState().phase, GAME_PHASE.TITLE);

  const returned = restored.returnToTown();
  assert.equal(returned.phase, GAME_PHASE.TITLE);
  assert.equal(restored.store.getState().player.hp, restored.store.getState().player.maxHp);

  const selected = restored.selectJob("elemental-mage");
  assert.equal(selected.selected, true);
  assert.equal(selected.saved, true);
  assert.equal(restored.getSelectedJobId(), "elemental-mage");
  assert.equal(restored.getSelectedCharacterId(), "elemental-mage");
});

test("キャラクターごとのスキル装備は切り替え後も別々に保存される", () => {
  const storage = memoryStorage();
  const session = createAppSession({ storage });
  assert.deepEqual(session.store.getState().equippedSkillIds, [
    "gou-focus", "gou-advance-cut", "gou-roaring-blade", "gou-collapse", "gou-resonance",
  ]);

  const passiveEquipped = session.store.dispatch({
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 4, skillId: "gou-destruction", characterId: "gou-swordsman",
  });
  assert.equal(passiveEquipped.equippedSkillIds[4], "gou-destruction");

  const switched = session.selectCharacter("regen-knight");
  assert.equal(switched.selected, true);
  assert.deepEqual(session.store.getState().equippedSkillIds, ["regen-drain-slash", "regen-life-breaker", "regen-prayer", "regen-aegis", "regen-eternal-vessel"]);

  session.store.dispatch({ type: GAME_ACTION.ADD_GOLD, amount: 50 });
  session.store.dispatch({ type: GAME_ACTION.UPGRADE_SKILL, skillId: "regen-drain-slash" });
  assert.equal(session.store.getState().skillLevels["regen-drain-slash"], 2);
  assert.equal(session.save().saved, true);

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.equal(restored.getSelectedCharacterId(), "regen-knight");
  assert.deepEqual(restored.store.getState().equippedSkillIds, ["regen-drain-slash", "regen-life-breaker", "regen-prayer", "regen-aegis", "regen-eternal-vessel"]);

  restored.selectCharacter("gou-swordsman");
  assert.deepEqual(restored.store.getState().equippedSkillIds, [
    "gou-focus", "gou-advance-cut", "gou-roaring-blade", "gou-collapse", "gou-destruction",
  ]);
  restored.selectCharacter("regen-knight");
  assert.deepEqual(restored.store.getState().equippedSkillIds, ["regen-drain-slash", "regen-life-breaker", "regen-prayer", "regen-aegis", "regen-eternal-vessel"]);
  assert.equal(restored.store.getState().skillLevels["regen-drain-slash"], 2);
});


test("共通セーブに苦手単語の項目がなければ別の保存先から補わない", () => {
  const storage = memoryStorage();
  const first = createAppSession({ storage });
  first.receiveWeakWordCode(APPLE_CODE, 1234);
  const snapshot = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  delete snapshot.extra.weakWords;
  storage.setItem("word-fall-quest.save.v1", JSON.stringify(snapshot));

  const restored = createAppSession({ storage });
  assert.equal(restored.initialLoad.loaded, true);
  assert.deepEqual(restored.getWeakWords(), []);
});


test("アカウント確認前の保存は既存セーブと所有者情報を変更しない", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({ storage, weakWordAccountId: "account-a" });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);
  const before = storage.getItem("word-fall-quest.save.v1");

  const pending = createAppSession({
    storage,
    holdWeakWordsUntilAccountVerified: true,
    autoCloudSync: false,
  });

  assert.deepEqual(pending.save(), {
    saved: false,
    reason: "weak-word-account-unverified",
  });
  // Also guard direct access through the exposed save controller.
  assert.deepEqual(pending.saves.save(), {
    saved: false,
    reason: "weak-word-account-unverified",
  });
  assert.equal(storage.getItem("word-fall-quest.save.v1"), before);
  const preserved = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  assert.equal(preserved.extra.weakWordsAccountId, "account-a");
  assert.deepEqual(preserved.extra.weakWords.map((entry) => entry.wordCode), [APPLE_CODE]);
});

test("苦手単語帳はアカウント確認中でも画面用セッションを先に作れる", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({ storage, weakWordAccountId: "account-a" });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);

  const pending = createAppSession({
    storage,
    holdWeakWordsUntilAccountVerified: true,
    autoCloudSync: false,
  });
  assert.equal(pending.initialLoad.loaded, true);
  assert.deepEqual(pending.getWeakWords(), []);
  assert.equal(pending.setWeakWordAccountId("account-a").preserved, true);
  assert.deepEqual(pending.getWeakWords().map((entry) => entry.wordCode), [APPLE_CODE]);
});

test("遅れて確認した別アカウントには前の利用者の苦手単語を引き継がない", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({ storage, weakWordAccountId: "account-a" });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);

  const pending = createAppSession({
    storage,
    holdWeakWordsUntilAccountVerified: true,
    autoCloudSync: false,
  });
  assert.deepEqual(pending.getWeakWords(), []);
  const identity = pending.setWeakWordAccountId("account-b");
  assert.equal(identity.updated, true);
  assert.equal(identity.preserved, false);
  assert.deepEqual(pending.getWeakWords(), []);

  assert.equal(pending.save().saved, true);
  const saved = JSON.parse(storage.getItem("word-fall-quest.save.v1"));
  assert.equal(saved.extra.weakWordsAccountId, "account-b");
  assert.deepEqual(saved.extra.weakWords, []);
});

test("所有者不明の古い苦手単語はアカウント確認後に表示しない", () => {
  const storage = memoryStorage();
  const legacy = createAppSession({ storage });
  legacy.receiveWeakWordCode(APPLE_CODE, 100);

  const pending = createAppSession({
    storage,
    holdWeakWordsUntilAccountVerified: true,
    autoCloudSync: false,
  });
  assert.deepEqual(pending.getWeakWords(), []);
  const identity = pending.setWeakWordAccountId("new-account");
  assert.equal(identity.preserved, false);
  assert.deepEqual(pending.getWeakWords(), []);
});

test("苦手単語の復習成績と日次EXP報酬はアカウント別セーブに保存される", () => {
  const storage = memoryStorage();
  const session = createAppSession({
    storage,
    weakWordAccountId: "account-a",
    autoCloudSync: false,
  });

  const wrong = session.recordWeakPracticeResult(APPLE_CODE, "choice", false, 100);
  const right = session.recordWeakPracticeResult(APPLE_CODE, "choice", true, 200);
  assert.equal(wrong.recorded, true);
  assert.equal(right.recorded, true);
  assert.deepEqual(session.getWeakWordMasteryProgress(APPLE_CODE), {
    streak: 1,
    required: 3,
    ready: false,
    rewardClaimed: false,
  });
  assert.deepEqual(session.getWeakPracticeStats(APPLE_CODE, "choice"), {
    attempts: 2,
    correct: 1,
    incorrect: 1,
    lastPracticedAt: 200,
    streak: 1,
    bestStreak: 1,
  });

  const reward = session.awardWeakPracticeExperience(APPLE_CODE, 3, "2026-12-15");
  assert.equal(reward.awarded, 3);
  assert.equal(session.store.getState().player.experience, 3);
  assert.equal(session.store.getState().stats.totalExperienceEarned, 3);
  assert.equal(
    session.awardWeakPracticeExperience(APPLE_CODE, 3, "2026-12-15").reason,
    "already-rewarded",
  );

  const restored = createAppSession({
    storage,
    weakWordAccountId: "account-a",
    autoCloudSync: false,
  });
  assert.deepEqual(restored.getWeakPracticeStats(APPLE_CODE, "choice"), {
    attempts: 2,
    correct: 1,
    incorrect: 1,
    lastPracticedAt: 200,
    streak: 1,
    bestStreak: 1,
  });
  assert.equal(restored.store.getState().player.experience, 3);

  const otherAccount = createAppSession({
    storage,
    weakWordAccountId: "account-b",
    autoCloudSync: false,
  });
  assert.deepEqual(otherAccount.getWeakPracticeStats(APPLE_CODE, "choice"), {
    attempts: 0,
    correct: 0,
    incorrect: 0,
    lastPracticedAt: 0,
    streak: 0,
    bestStreak: 0,
  });
  assert.equal(otherAccount.awardWeakPracticeExperience(APPLE_CODE, 3, "2026-12-15").awarded, 3);
});

test("苦手単語の克服条件は3モード共通の連続正解で進み、誤答でリセットされる", () => {
  const storage = memoryStorage();
  const session = createAppSession({
    storage,
    weakWordAccountId: "account-mastery",
    autoCloudSync: false,
  });

  const first = session.recordWeakPracticeResult(APPLE_CODE, "choice", true, 100);
  assert.equal(first.masteryProgress.streak, 1);
  const second = session.recordWeakPracticeResult(APPLE_CODE, "spelling", true, 200);
  assert.equal(second.masteryProgress.streak, 2);
  const third = session.recordWeakPracticeResult(APPLE_CODE, "context", true, 300);
  assert.deepEqual(third.masteryProgress, {
    streak: 3,
    required: 3,
    ready: true,
    rewardClaimed: false,
  });

  const restored = createAppSession({
    storage,
    weakWordAccountId: "account-mastery",
    autoCloudSync: false,
  });
  assert.equal(restored.getWeakWordMasteryProgress(APPLE_CODE).ready, true);
  const wrong = restored.recordWeakPracticeResult(APPLE_CODE, "choice", false, 400);
  assert.equal(wrong.masteryProgress.streak, 0);
  assert.equal(wrong.masteryProgress.ready, false);
});

test("克服報酬は3連続正解後に一度だけ付与され、アカウントごとに独立する", () => {
  const storage = memoryStorage();
  const accountA = createAppSession({
    storage,
    weakWordAccountId: "account-a",
    autoCloudSync: false,
  });
  accountA.receiveWeakWordCode(APPLE_CODE, 100);
  for (const [index, mode] of ["choice", "spelling", "context"].entries()) {
    accountA.recordWeakPracticeResult(APPLE_CODE, mode, true, 200 + index);
  }

  const amount = getWeakWordMasteryExperienceReward(5);
  assert.equal(amount, 20);
  assert.equal(getWeakWordMasteryExperienceReward(1), 12);
  assert.equal(getWeakWordMasteryExperienceReward(10), 30);
  assert.equal(getWeakWordMasteryExperienceReward(0), 0);
  const claim = accountA.claimWeakWordMasteryExperience(APPLE_CODE, amount);
  assert.equal(claim.claimed, true);
  assert.equal(claim.awarded, 20);
  assert.equal(accountA.store.getState().player.experience, 20);
  assert.equal(accountA.getWeakWordMasteryProgress(APPLE_CODE).rewardClaimed, true);
  const duplicateClaim = accountA.claimWeakWordMasteryExperience(APPLE_CODE, amount);
  assert.equal(duplicateClaim.reason, "already-claimed");
  assert.equal(duplicateClaim.awarded, 0);
  assert.equal(accountA.getWeakWordMasteryProgress(APPLE_CODE).streak, 3);
  assert.equal(accountA.markWeakWordMastered(APPLE_CODE).removed, true);
  assert.equal(accountA.getWeakWordMasteryProgress(APPLE_CODE).streak, 0);

  // Re-learning a word that was already mastered can remove it again, but
  // cannot grant a second permanent mastery bonus.
  accountA.receiveWeakWordCode(APPLE_CODE, 500);
  for (const [index, mode] of ["choice", "spelling", "context"].entries()) {
    accountA.recordWeakPracticeResult(APPLE_CODE, mode, true, 600 + index);
  }
  const repeatClaim = accountA.claimWeakWordMasteryExperience(APPLE_CODE, amount);
  assert.equal(repeatClaim.claimed, true);
  assert.equal(repeatClaim.awarded, 0);
  assert.equal(repeatClaim.reason, "already-claimed");
  assert.equal(accountA.store.getState().player.experience, 20);
  assert.equal(accountA.markWeakWordMastered(APPLE_CODE).removed, true);

  const restored = createAppSession({
    storage,
    weakWordAccountId: "account-a",
    autoCloudSync: false,
  });
  assert.equal(restored.getWeakWordMasteryProgress(APPLE_CODE).rewardClaimed, true);
  assert.equal(restored.store.getState().player.experience, 20);

  const accountB = createAppSession({
    storage,
    weakWordAccountId: "account-b",
    autoCloudSync: false,
  });
  assert.deepEqual(accountB.getWeakWordMasteryProgress(APPLE_CODE), {
    streak: 0,
    required: 3,
    ready: false,
    rewardClaimed: false,
  });
  assert.equal(
    accountB.claimWeakWordMasteryExperience(APPLE_CODE, amount).reason,
    "mastery-not-ready",
  );
});

test("復習EXPは1日20単語までで、日付が変わると再び受け取れる", () => {
  const session = createAppSession({
    storage: memoryStorage(),
    weakWordAccountId: "account-a",
    autoCloudSync: false,
  });
  for (let index = 0; index < 20; index += 1) {
    const result = session.awardWeakPracticeExperience("WQI-TEST-" + index, 1, "2026-12-15");
    assert.equal(result.awarded, 1);
  }
  assert.equal(
    session.awardWeakPracticeExperience("WQI-TEST-20", 1, "2026-12-15").reason,
    "daily-limit",
  );
  assert.equal(
    session.awardWeakPracticeExperience("WQI-TEST-20", 1, "2026-12-16").awarded,
    1,
  );
});

