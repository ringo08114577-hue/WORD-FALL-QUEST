import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDailyMoneyQuestState,
  createDefaultMoneyQuestClaims,
  getDailyMoneyQuestDefinitions,
  getDailyMoneyQuestProgress,
  getTokyoDateKey,
  isValidMoneyQuestClaims,
  normalizeMoneyQuestClaims,
} from "./money-quests.js";

const dateKey = "2026-12-14";
const startAt = Date.parse(dateKey + "T00:00:00+09:00");

function entry(id, timestamp, category, message) {
  return { id, timestamp, category, message };
}

test("日本時間の日付を使い、同じ日付の依頼は固定される", () => {
  assert.equal(getTokyoDateKey(new Date("2026-12-13T15:30:00.000Z")), dateKey);
  assert.deepEqual(getDailyMoneyQuestDefinitions(dateKey), getDailyMoneyQuestDefinitions(dateKey));
  assert.notDeepEqual(getDailyMoneyQuestDefinitions(dateKey), getDailyMoneyQuestDefinitions("2026-12-15"));
  assert.equal(getDailyMoneyQuestDefinitions(dateKey).length, 3);
});

test("日替わり依頼は重複せず、目標と報酬が正の整数になる", () => {
  for (let offset = 0; offset < 15; offset += 1) {
    const current = new Date(Date.parse(dateKey + "T00:00:00+09:00") + offset * 86_400_000);
    const key = getTokyoDateKey(current);
    const quests = getDailyMoneyQuestDefinitions(key);
    assert.equal(new Set(quests.map((quest) => quest.id)).size, 3);
    for (const quest of quests) {
      assert.ok(Number.isSafeInteger(quest.goal) && quest.goal > 0);
      assert.ok(Number.isSafeInteger(quest.reward) && quest.reward > 0);
    }
  }
});

test("敵討伐・素材収集・ゴールド獲得・売却・階層攻略を当日分だけ数える", () => {
  const questsByType = new Map();
  for (let offset = 0; offset < 10; offset += 1) {
    const key = getTokyoDateKey(new Date(startAt + offset * 86_400_000));
    for (const quest of getDailyMoneyQuestDefinitions(key)) questsByType.set(quest.type, { key, quest });
  }
  const actions = [];
  const types = [...questsByType.entries()];
  for (const [index, [type, data]] of types.entries()) {
    const timestamp = Date.parse(data.key + "T12:00:00+09:00");
    if (type === "defeat") actions.push(entry(index + 1, timestamp, "combat", "スライムを撃破！ EXP +1"));
    if (type === "materials") actions.push(entry(index + 1, timestamp, "reward", "グリーンスライムのゼリー ×2を手に入れた！"));
    if (type === "gold") actions.push(entry(index + 1, timestamp, "reward", "冒険報酬：120Gを手に入れた！"));
    if (type === "sell") actions.push(entry(index + 1, timestamp, "item", "素材 ×1を売却（+90G）"));
    if (type === "floor") actions.push(entry(index + 1, timestamp, "progress", "はじまりの森 2階が解放された"));
    assert.ok(getDailyMoneyQuestProgress(data.quest, actions, data.key) > 0, type);
  }
  const defeat = questsByType.get("defeat");
  const old = entry(99, Date.parse("2026-12-13T12:00:00+09:00"), "combat", "スライムを撃破！ EXP +1");
  assert.equal(getDailyMoneyQuestProgress(defeat.quest, [old], defeat.key), 0);
});

test("金策クエスト報酬そのものはゴールド獲得依頼に加算しない", () => {
  const quest = getDailyMoneyQuestDefinitions(dateKey).find((item) => item.type === "gold") ??
    getDailyMoneyQuestDefinitions("2026-12-15").find((item) => item.type === "gold");
  if (!quest) return;
  const questDate = getDailyMoneyQuestDefinitions(dateKey).some((item) => item.id === quest.id)
    ? dateKey
    : "2026-12-15";
  const actions = [
    entry(1, Date.parse(questDate + "T12:00:00+09:00"), "reward", "金策クエスト報酬：" + quest.reward + "Gを手に入れた！"),
    entry(2, Date.parse(questDate + "T12:01:00+09:00"), "reward", "討伐報酬：40Gを手に入れた！"),
  ];
  assert.equal(getDailyMoneyQuestProgress(quest, actions, questDate), 40);
});

test("当日の進行状況と受け取り済み状態を表示できる", () => {
  const quests = getDailyMoneyQuestDefinitions(dateKey);
  const quest = quests[0];
  const state = buildDailyMoneyQuestState({
    dateKey,
    actionLog: [
      entry(1, startAt + 1000, "combat", "スライムを撃破！ EXP +1"),
      entry(2, startAt + 2000, "combat", "コウモリを撃破！ EXP +1"),
    ],
    claimedQuestIds: [quest.id],
  });
  assert.equal(state.dateKey, dateKey);
  const selected = state.quests.find((item) => item.id === quest.id);
  assert.equal(selected.claimed, true);
  if (quest.type === "defeat") assert.equal(selected.progress, 2);
});

test("金策クエスト受取データを安全に検証・正規化する", () => {
  assert.equal(isValidMoneyQuestClaims(createDefaultMoneyQuestClaims()), true);
  assert.equal(isValidMoneyQuestClaims({ dateKey, claimedQuestIds: ["defeat"] }), true);
  assert.equal(isValidMoneyQuestClaims({ dateKey, claimedQuestIds: ["defeat", "defeat"] }), false);
  assert.equal(isValidMoneyQuestClaims({ dateKey: null, claimedQuestIds: ["gold"] }), false);
  assert.deepEqual(normalizeMoneyQuestClaims({ invalid: true }), createDefaultMoneyQuestClaims());
});
