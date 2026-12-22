import test from "node:test";
import assert from "node:assert/strict";
import { ITEM_DEFINITIONS } from "./items.js";

import {
  createGameStore,
  createInitialGameState,
  gameReducer,
  isValidSavedGameState,
  GAME_ACTION,
  GAME_PHASE,
} from "./game-state.js";

const slime = { id: "slime", name: "スライム", maxHp: 3 };

function createTestGameState(options = {}) {
  return createInitialGameState({
    playerMaxHp: 3,
    playerAttackPower: 1,
    ...options,
  });
}

test("新しい冒険者の初期能力はHP100・攻撃力20", () => {
  const state = createInitialGameState();
  assert.equal(state.phase, GAME_PHASE.TITLE);
  assert.equal(state.player.hp, 100);
  assert.equal(state.player.maxHp, 100);
  assert.equal(state.player.attackPower, 20);
  assert.equal(state.player.magicPower, 20);
  assert.equal(state.player.startingMagicPower, 20);
  assert.equal(state.player.startingMaxHp, 100);
  assert.equal(state.enemy, null);
});

test("バトル開始で敵とバトル番号が設定される", () => {
  const initial = createTestGameState();
  const state = gameReducer(initial, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  assert.equal(state.phase, GAME_PHASE.BATTLE);
  assert.equal(state.enemy.name, "スライム");
  assert.equal(state.enemy.hp, 3);
  assert.equal(state.battle.number, 1);
});

test("敵へのダメージでHPが減り、0になると勝利になる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 2 });
  assert.equal(state.enemy.hp, 1);
  assert.equal(state.phase, GAME_PHASE.BATTLE);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  assert.equal(state.enemy.hp, 0);
  assert.equal(state.phase, GAME_PHASE.VICTORY);
  assert.equal(state.stats.enemiesDefeated, 1);
  assert.equal(state.lastBattleResult, "victory");
});

test("プレイヤーHPが0になると敗北になり、0未満にはならない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 99 });
  assert.equal(state.player.hp, 0);
  assert.equal(state.phase, GAME_PHASE.DEFEAT);
  assert.equal(state.lastBattleResult, "defeat");
});

test("一時停止中はダメージが適用されず、再開できる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  state = gameReducer(state, { type: GAME_ACTION.PAUSE_BATTLE });
  const pausedState = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_PLAYER,
    amount: 1,
  });
  assert.equal(pausedState, state);
  assert.equal(pausedState.player.hp, 3);

  state = gameReducer(state, { type: GAME_ACTION.RESUME_BATTLE });
  assert.equal(state.phase, GAME_PHASE.BATTLE);
});

test("回復は最大HPを超えない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 2 });
  state = gameReducer(state, { type: GAME_ACTION.HEAL_PLAYER, amount: 20 });
  assert.equal(state.player.hp, state.player.maxHp);
});

test("勝利後は次のバトルを開始できる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, maxHp: 1 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  assert.equal(state.phase, GAME_PHASE.BATTLE);
  assert.equal(state.battle.number, 2);
  assert.equal(state.stats.enemiesDefeated, 1);
});

test("敗北後の操作は無視され、リセットで初期状態に戻る", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 3 });
  const defeatedState = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_ENEMY,
    amount: 1,
  });

  assert.equal(defeatedState, state);

  state = gameReducer(state, { type: GAME_ACTION.RESET_GAME });
  assert.equal(state.phase, GAME_PHASE.TITLE);
  assert.equal(state.player.hp, 3);
  assert.equal(state.battle.number, 0);
  assert.equal(state.stats.enemiesDefeated, 0);
});

test("storeは状態変更時に通知し、状態を直接変更できない", () => {
  const store = createGameStore();
  let notifications = 0;
  store.subscribe(() => notifications++);

  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: slime });
  assert.equal(notifications, 1);
  assert.equal(Object.isFrozen(store.getState()), true);
  assert.equal(Object.isFrozen(store.getState().player), true);

  store.dispatch({ type: GAME_ACTION.PAUSE_BATTLE });
  assert.equal(notifications, 2);
});

test("見習いの杖は攻撃力を変えずに魔力を15上げる", () => {
  const store = createGameStore({ playerMaxHp: 5, playerAttackPower: 2, playerMagicPower: 7 });
  store.dispatch({ type: GAME_ACTION.ADD_ITEM, itemId: "apprentice-staff" });
  store.dispatch({ type: GAME_ACTION.PREPARE_EQUIPMENT, itemId: "apprentice-staff" });
  assert.equal(store.getState().player.attackPower, 2);
  assert.equal(store.getState().player.magicPower, 22);
  assert.equal(isValidSavedGameState(store.getState()), true);
});

test("プレイヤーと敵の攻撃力は正の整数で管理され、リセット後も維持される", () => {
  const store = createGameStore({ playerMaxHp: 5, playerAttackPower: 2 });
  store.dispatch({
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, attackPower: 3 },
  });

  assert.equal(store.getState().player.attackPower, 2);
  assert.equal(store.getState().enemy.attackPower, 3);

  store.dispatch({ type: GAME_ACTION.RESET_GAME });
  assert.equal(store.getState().player.maxHp, 5);
  assert.equal(store.getState().player.attackPower, 2);

  assert.throws(
    () => gameReducer(createTestGameState(), {
      type: GAME_ACTION.START_BATTLE,
      enemy: { ...slime, attackPower: 0 },
    }),
    TypeError,
  );
  assert.throws(
    () => createGameStore({ playerAttackPower: 0 }),
    TypeError,
  );
});


test("初期プレイヤーはレベル1で、次のレベルまで100EXP", () => {
  const state = createTestGameState();
  assert.equal(state.player.level, 1);
  assert.equal(state.player.experience, 0);
  assert.equal(state.player.nextLevelXp, 100);
  assert.equal(state.player.maxHp, 3);
  assert.equal(state.player.attackPower, 1);
  assert.equal(state.player.defensePower, 0);
  assert.equal(state.player.baseDefensePower, 0);
  assert.equal(state.stats.totalExperienceEarned, 0);
});

test("敵を倒したときだけEXPを獲得し、レベルアップで能力が上がる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, experienceReward: 100 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 2 });

  assert.equal(state.player.experience, 0);
  assert.equal(state.player.level, 1);
  assert.equal(state.stats.totalExperienceEarned, 0);
  assert.equal(state.phase, GAME_PHASE.BATTLE);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  assert.equal(state.phase, GAME_PHASE.VICTORY);
  assert.equal(state.player.level, 2);
  assert.equal(state.player.experience, 0);
  assert.equal(state.player.nextLevelXp, 200);
  assert.equal(state.player.maxHp, 83);
  assert.equal(state.player.hp, 82);
  assert.equal(state.player.attackPower, 11);
  assert.equal(state.player.magicPower, 30);
  assert.equal(state.player.baseMagicPower, 30);
  assert.equal(state.stats.totalExperienceEarned, 100);

  const afterVictory = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_ENEMY,
    amount: 99,
  });
  assert.equal(afterVictory, state);
  assert.equal(afterVictory.stats.totalExperienceEarned, 100);
});

test("余ったEXPを次のレベルに持ち越し、複数レベルも正しく上がる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, experienceReward: 350 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });

  assert.equal(state.player.level, 3);
  assert.equal(state.player.experience, 50);
  assert.equal(state.player.nextLevelXp, 300);
  assert.equal(state.player.maxHp, 163);
  assert.equal(state.player.hp, 163);
  assert.equal(state.player.attackPower, 21);
  assert.equal(state.player.magicPower, 40);
});

test("経験値報酬は0以上の整数で、リセットすると成長状態も初期化される", () => {
  assert.throws(
    () => gameReducer(createTestGameState(), {
      type: GAME_ACTION.START_BATTLE,
      enemy: { ...slime, experienceReward: -1 },
    }),
    TypeError,
  );
  assert.throws(
    () => gameReducer(createTestGameState(), {
      type: GAME_ACTION.START_BATTLE,
      enemy: { ...slime, experienceReward: 1.5 },
    }),
    TypeError,
  );

  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, experienceReward: 100 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });
  state = gameReducer(state, { type: GAME_ACTION.RESET_GAME });

  assert.equal(state.player.level, 1);
  assert.equal(state.player.experience, 0);
  assert.equal(state.player.nextLevelXp, 100);
  assert.equal(state.player.hp, 3);
  assert.equal(state.player.maxHp, 3);
  assert.equal(state.player.attackPower, 1);
  assert.equal(state.stats.totalExperienceEarned, 0);
});


test("勝利後に次の戦闘へ進んでもレベルと能力値を引き継ぐ", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, experienceReward: 100 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  assert.equal(state.phase, GAME_PHASE.BATTLE);
  assert.equal(state.player.level, 2);
  assert.equal(state.player.maxHp, 83);
  assert.equal(state.player.attackPower, 11);
  assert.equal(state.player.experience, 0);
});


test("初期所持品は回復薬2個と木の剣1本で、武器は未装備", () => {
  const state = createTestGameState();
  assert.deepEqual(state.inventory, {
    items: Object.fromEntries(Object.entries(ITEM_DEFINITIONS).map(([itemId, item]) => [
      itemId, item.startingQuantity ?? 0,
    ])),
    equipment: { weapon: null, shield: null, armor: null, accessory: null },
    gold: 0,
  });
});

test("回復薬はHPが減っているときだけ消費し、最大HPを超えて回復しない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  const fullHpState = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "small-potion",
  });
  assert.equal(fullHpState, state);
  assert.equal(fullHpState.inventory.items["small-potion"], 2);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  state = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "small-potion",
  });
  assert.equal(state.player.hp, 3);
  assert.equal(state.inventory.items["small-potion"], 1);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 2 });
  state = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "small-potion",
  });
  assert.equal(state.player.hp, 3);
  assert.equal(state.inventory.items["small-potion"], 0);

  const noPotionState = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "small-potion",
  });
  assert.equal(noPotionState, state);
});

test("武器装備は攻撃力を上げ、レベルアップ分と別々に計算する", () => {
  let state = gameReducer(createTestGameState({ playerAttackPower: 2 }), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, experienceReward: 100 },
  });
  state = gameReducer(state, {
    type: GAME_ACTION.EQUIP_WEAPON,
    itemId: "wooden-sword",
  });

  assert.equal(state.player.baseAttackPower, 2);
  assert.equal(state.player.attackPower, 12);
  assert.equal(state.inventory.items["wooden-sword"], 0);
  assert.equal(state.inventory.equipment.weapon, "wooden-sword");

  const duplicateEquip = gameReducer(state, {
    type: GAME_ACTION.EQUIP_WEAPON,
    itemId: "wooden-sword",
  });
  assert.equal(duplicateEquip, state);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });
  assert.equal(state.player.level, 2);
  assert.equal(state.player.baseAttackPower, 12);
  assert.equal(state.player.attackPower, 22);
});

test("アイテムはバトル中以外には使えず、敗北時のリセットで所持品と装備も戻る", () => {
  let state = createInitialGameState({ playerMaxHp: 4, playerAttackPower: 2 });
  const beforeBattle = state;
  state = gameReducer(state, {
    type: GAME_ACTION.EQUIP_WEAPON,
    itemId: "wooden-sword",
  });
  assert.equal(state, beforeBattle);

  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.EQUIP_WEAPON,
    itemId: "wooden-sword",
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 4 });
  state = gameReducer(state, { type: GAME_ACTION.RESET_GAME });

  assert.equal(state.player.maxHp, 4);
  assert.equal(state.player.attackPower, 2);
  assert.deepEqual(state.inventory.equipment, {
    weapon: null, shield: null, armor: null, accessory: null,
  });
  assert.equal(state.inventory.items["wooden-sword"], 1);
  assert.equal(state.inventory.gold, 0);
});

test("未登録アイテムや装備できない種類は無視される", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  const unknownItem = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "unknown",
  });
  const invalidWeapon = gameReducer(state, {
    type: GAME_ACTION.EQUIP_WEAPON,
    itemId: "small-potion",
  });
  assert.equal(unknownItem, state);
  assert.equal(invalidWeapon, state);
});


test("宝箱報酬で登録済みアイテムとゴールドを追加できる", () => {
  let state = createTestGameState();
  state = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "large-potion",
    quantity: 2,
  });
  state = gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: 15 });
  assert.equal(state.inventory.items["large-potion"], 2);
  assert.equal(state.inventory.gold, 15);

  const invalidItem = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "unknown",
    quantity: 1,
  });
  const invalidQuantity = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "small-potion",
    quantity: 0,
  });
  const invalidGold = gameReducer(state, {
    type: GAME_ACTION.ADD_GOLD,
    amount: -1,
  });
  assert.equal(invalidItem, state);
  assert.equal(invalidQuantity, state);
  assert.equal(invalidGold, state);
});


test("回復薬25・大きな回復薬50は最大HPに関係なく固定量だけ回復する", () => {
  let state = createInitialGameState({ playerMaxHp: 500, playerAttackPower: 20 });
  state = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 100 });
  state = gameReducer(state, { type: GAME_ACTION.USE_ITEM, itemId: "small-potion" });
  assert.equal(state.player.hp, 425); // 回復薬は常に25回復
  assert.equal(state.inventory.items["small-potion"], 1);

  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "large-potion" });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 300 });
  state = gameReducer(state, { type: GAME_ACTION.USE_ITEM, itemId: "large-potion" });
  assert.equal(state.player.hp, 175); // 大きな回復薬は常に50回復
  assert.equal(state.inventory.items["large-potion"], 0);
  assert.equal(ITEM_DEFINITIONS["small-potion"].healPercent, undefined);
  assert.equal(ITEM_DEFINITIONS["large-potion"].healPercent, undefined);
});

test("敵を倒した直後の次戦準備中は回復薬を使え、許可なしでは使えない", () => {
  let state = createInitialGameState({ playerMaxHp: 100, playerAttackPower: 20 });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, maxHp: 1 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 80 });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  assert.equal(state.phase, GAME_PHASE.VICTORY);
  assert.equal(state.player.hp, 20);

  const denied = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM, itemId: "small-potion",
  });
  assert.equal(denied, state);

  state = gameReducer(state, {
    type: GAME_ACTION.USE_ITEM,
    itemId: "small-potion",
    allowBetweenBattles: true,
  });
  assert.equal(state.phase, GAME_PHASE.VICTORY);
  assert.equal(state.player.hp, 45);
  assert.equal(state.inventory.items["small-potion"], 1);
});

test("大きな回復薬は定義された回復量だけHPを回復する", () => {
  let state = createTestGameState();
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "large-potion" });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 2 });
  state = gameReducer(state, { type: GAME_ACTION.USE_ITEM, itemId: "large-potion" });
  assert.equal(state.player.hp, 3);
  assert.equal(state.inventory.items["large-potion"], 0);
});


test("ショップ価格はゲーム状態側でも固定され、不正な商品キーを追加できない", () => {
  let state = createTestGameState();
  state = gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: 50 });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, maxHp: 1 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  const victoryState = state;

  const underpriced = gameReducer(state, {
    type: GAME_ACTION.BUY_ITEM,
    itemId: "large-potion",
    cost: 1,
  });
  assert.equal(underpriced, victoryState);

  state = gameReducer(state, {
    type: GAME_ACTION.BUY_ITEM,
    itemId: "large-potion",
    cost: 50,
  });
  assert.equal(state.inventory.gold, 0);
  assert.equal(state.inventory.items["large-potion"], 1);

  const invalidKey = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "toString",
    quantity: 1,
  });
  assert.equal(invalidKey, state);
});


test("木の盾を装備すると防御力が上がり、装備状態と所持数が更新される", () => {
  let state = createTestGameState();
  state = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "wooden-shield",
    quantity: 1,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SHIELD,
    itemId: "wooden-shield",
  });

  assert.equal(state.player.baseDefensePower, 0);
  assert.equal(state.player.defensePower, 10);
  assert.equal(state.inventory.items["wooden-shield"], 0);
  assert.equal(state.inventory.equipment.shield, "wooden-shield");

  const duplicate = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SHIELD,
    itemId: "wooden-shield",
  });
  assert.equal(duplicate, state);

  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });
  assert.equal(state.phase, GAME_PHASE.VICTORY);
  state = gameReducer(state, { type: GAME_ACTION.RESET_GAME });
  assert.equal(state.player.defensePower, 0);
  assert.equal(state.inventory.equipment.shield, null);
});

test("所持していない盾や防具以外は装備できない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  const noShield = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SHIELD,
    itemId: "wooden-shield",
  });
  const potionAsShield = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SHIELD,
    itemId: "small-potion",
  });
  assert.equal(noShield, state);
  assert.equal(potionAsShield, state);
});


test("盾を装備したままレベルアップしても防御力を維持する", () => {
  let state = createTestGameState();
  state = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "wooden-shield",
  });
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, maxHp: 1, experienceReward: 100 },
  });
  state = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SHIELD,
    itemId: "wooden-shield",
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 1 });
  assert.equal(state.player.level, 2);
  assert.equal(state.player.attackPower, 11);
  assert.equal(state.player.defensePower, 10);
});


test("汎用装備アクションで複数スロットの能力ボーナスを合算できる", () => {
  let state = createTestGameState();
  for (const itemId of ["iron-sword", "leather-armor", "copper-charm"]) {
    state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId });
  }
  state = gameReducer(state, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });

  state = gameReducer(state, { type: GAME_ACTION.EQUIP_ITEM, itemId: "iron-sword" });
  state = gameReducer(state, { type: GAME_ACTION.EQUIP_ITEM, itemId: "leather-armor" });
  state = gameReducer(state, { type: GAME_ACTION.EQUIP_ITEM, itemId: "copper-charm" });

  assert.deepEqual(state.inventory.equipment, {
    weapon: "iron-sword",
    shield: null,
    armor: "leather-armor",
    accessory: "copper-charm",
  });
  assert.equal(state.player.attackPower, 31);
  assert.equal(state.player.defensePower, 25);
  assert.equal(state.player.maxHp, 183);
  assert.equal(state.inventory.items["iron-sword"], 0);
  assert.equal(state.inventory.items["leather-armor"], 0);
  assert.equal(state.inventory.items["copper-charm"], 0);
});

test("同じ装備スロットの付け替えで旧装備が戻り、能力値を再計算する", () => {
  let state = createTestGameState();
  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "iron-sword" });
  state = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });
  state = gameReducer(state, { type: GAME_ACTION.EQUIP_ITEM, itemId: "iron-sword" });
  state = gameReducer(state, { type: GAME_ACTION.EQUIP_ITEM, itemId: "wooden-sword" });

  assert.equal(state.inventory.equipment.weapon, "wooden-sword");
  assert.equal(state.inventory.items["iron-sword"], 1);
  assert.equal(state.inventory.items["wooden-sword"], 0);
  assert.equal(state.player.attackPower, 11);
});

test("未所持・戦闘外の汎用装備アクションは状態を変更しない", () => {
  const titleState = createTestGameState();
  assert.equal(
    gameReducer(titleState, { type: GAME_ACTION.EQUIP_ITEM, itemId: "iron-sword" }),
    titleState,
  );
  let battleState = gameReducer(titleState, {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  assert.equal(
    gameReducer(battleState, { type: GAME_ACTION.EQUIP_ITEM, itemId: "iron-sword" }),
    battleState,
  );
});

test("冒険者ホームでは冒険前に装備を整え、同じ枠の旧装備を所持品へ戻せる", () => {
  let state = createTestGameState();

  state = gameReducer(state, {
    type: GAME_ACTION.PREPARE_EQUIPMENT,
    itemId: "wooden-sword",
  });
  assert.equal(state.phase, GAME_PHASE.TITLE);
  assert.equal(state.inventory.equipment.weapon, "wooden-sword");
  assert.equal(state.player.attackPower, 11);
  assert.equal(state.inventory.items["wooden-sword"], 0);

  state = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "iron-sword",
  });
  state = gameReducer(state, {
    type: GAME_ACTION.PREPARE_EQUIPMENT,
    itemId: "iron-sword",
  });
  assert.equal(state.inventory.equipment.weapon, "iron-sword");
  assert.equal(state.inventory.items["iron-sword"], 0);
  assert.equal(state.inventory.items["wooden-sword"], 1);
  assert.equal(state.player.attackPower, 21);
});

test("事前装備アクションは一時停止中に使え、敗北状態では使えない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  });
  state = gameReducer(state, { type: GAME_ACTION.PAUSE_BATTLE });
  const paused = gameReducer(state, {
    type: GAME_ACTION.PREPARE_EQUIPMENT,
    itemId: "wooden-sword",
  });
  assert.notEqual(paused, state);
  assert.equal(paused.inventory.equipment.weapon, "wooden-sword");
  assert.equal(paused.player.attackPower, 11);

  state = gameReducer(gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: slime,
  }), { type: GAME_ACTION.DAMAGE_PLAYER, amount: 3 });
  const defeated = gameReducer(state, {
    type: GAME_ACTION.PREPARE_EQUIPMENT,
    itemId: "wooden-sword",
  });
  assert.equal(defeated, state);
});


test("一時停止と再開を繰り返してもHP・敵・ダンジョン進行は変化しない", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { ...slime, maxHp: 7, attackPower: 2 },
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 2 });
  const beforePause = structuredClone(state);

  state = gameReducer(state, { type: GAME_ACTION.PAUSE_BATTLE });
  assert.equal(state.phase, GAME_PHASE.PAUSED);
  assert.equal(state.pausedFrom, GAME_PHASE.BATTLE);
  assert.equal(state.player.hp, beforePause.player.hp);
  assert.equal(state.enemy.hp, beforePause.enemy.hp);
  assert.equal(state.battle.number, beforePause.battle.number);

  state = gameReducer(state, { type: GAME_ACTION.RESUME_BATTLE });
  assert.equal(state.phase, GAME_PHASE.BATTLE);
  assert.equal(state.pausedFrom, null);
  assert.equal(state.player.hp, beforePause.player.hp);
  assert.equal(state.enemy.hp, beforePause.enemy.hp);
});


test("全キャラクターのスキルが初期化され、ゴールドで強化できる", () => {
  let state = createTestGameState();
  assert.ok(Object.values(state.skillLevels).every((level) => level === 1));
  assert.equal(state.skillLevels["gou-focus"], 1);
  state = gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: 50 });
  state = gameReducer(state, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "gou-focus" });
  assert.equal(state.skillLevels["gou-focus"], 2);
  assert.equal(state.skillLevels["regen-drain-slash"], 1);
  assert.equal(state.inventory.gold, 0);
});

test("スキル強化は50・100・200・400Gで上昇し、Lv.5が上限", () => {
  let state = gameReducer(createTestGameState(), { type: GAME_ACTION.ADD_GOLD, amount: 750 });
  for (let expectedLevel = 2; expectedLevel <= 5; expectedLevel += 1) {
    state = gameReducer(state, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "regen-drain-slash" });
    assert.equal(state.skillLevels["regen-drain-slash"], expectedLevel);
  }
  assert.equal(gameReducer(state, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "regen-drain-slash" }), state);
  assert.equal(state.inventory.gold, 0);
});

test("ゴールド不足・未登録スキル・戦闘中の強化は拒否する", () => {
  const poor = createTestGameState();
  assert.equal(gameReducer(poor, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "gou-focus" }), poor);
  const invalid = gameReducer(gameReducer(poor, { type: GAME_ACTION.ADD_GOLD, amount: 500 }),
    { type: GAME_ACTION.UPGRADE_SKILL, skillId: "unknown-skill" });
  assert.equal(invalid.inventory.gold, 500);
  let battle = gameReducer(gameReducer(poor, { type: GAME_ACTION.ADD_GOLD, amount: 500 }),
    { type: GAME_ACTION.START_BATTLE, enemy: slime });
  assert.equal(gameReducer(battle, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "gou-focus" }), battle);
});

test("ゲームをリセットすると4種類のスキルレベルも初期状態に戻る", () => {
  let state = gameReducer(gameReducer(createTestGameState(), { type: GAME_ACTION.ADD_GOLD, amount: 50 }),
    { type: GAME_ACTION.UPGRADE_SKILL, skillId: "shadow-basic" });
  assert.equal(state.skillLevels["shadow-basic"], 2);
  state = gameReducer(state, { type: GAME_ACTION.RESET_GAME });
  assert.equal(state.skillLevels["shadow-basic"], 1);
});

test("4キャラクターの専用技を初期装備し、他キャラの技は装備できない", () => {
  const state = createTestGameState();
  assert.deepEqual(state.equippedSkillIds, [
    "gou-focus", "gou-advance-cut", "gou-roaring-blade", "gou-collapse", "gou-resonance",
  ]);
  const duplicate = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 1, skillId: "gou-focus", characterId: "gou-swordsman",
  });
  assert.equal(duplicate, state);
  const wrongClass = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 0, skillId: "regen-drain-slash", characterId: "gou-swordsman",
  });
  assert.equal(wrongClass, state);
  const wrongLoadout = gameReducer(state, {
    type: GAME_ACTION.SET_EQUIPPED_SKILLS,
    skillIds: ["regen-drain-slash", null, null, null, null],
    characterId: "gou-swordsman",
  });
  assert.equal(wrongLoadout, state);
  const regenSkills = [
    "regen-drain-slash", "regen-life-breaker", "regen-prayer", "regen-aegis",
    "regen-eternal-vessel",
  ];
  const regenLoadout = gameReducer(state, {
    type: GAME_ACTION.SET_EQUIPPED_SKILLS,
    skillIds: regenSkills,
    characterId: "regen-knight",
  });
  assert.deepEqual(regenLoadout.equippedSkillIds, regenSkills);
  const withPassive = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 4, skillId: "gou-destruction", characterId: "gou-swordsman",
  });
  assert.deepEqual(withPassive.equippedSkillIds, [
    "gou-focus", "gou-advance-cut", "gou-roaring-blade", "gou-collapse", "gou-destruction",
  ]);
  const passiveInActiveSlot = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 0, skillId: "gou-destruction", characterId: "gou-swordsman",
  });
  assert.equal(passiveInActiveSlot, state);
  const activeInPassiveSlot = gameReducer(state, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 4, skillId: "gou-heavy-blow", characterId: "gou-swordsman",
  });
  assert.equal(activeInPassiveSlot, state);
  const withoutPassive = gameReducer(withPassive, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 4, skillId: null, characterId: "gou-swordsman",
  });
  assert.deepEqual(withoutPassive.equippedSkillIds, [
    "gou-focus", "gou-advance-cut", "gou-roaring-blade", "gou-collapse", null,
  ]);

  const battle = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });
  assert.equal(gameReducer(battle, {
    type: GAME_ACTION.EQUIP_SKILL, slotIndex: 1, skillId: "gou-focus", characterId: "gou-swordsman",
  }), battle);
});

test("保存データの攻撃力はレベルに応じた成長値と一致する必要がある", () => {
  const valid = createTestGameState();
  assert.equal(isValidSavedGameState(valid), true);

  const invalid = structuredClone(valid);
  invalid.player.baseAttackPower += 1;
  invalid.player.attackPower += 1;
  assert.equal(isValidSavedGameState(invalid), false);
});

test("所持品数とゴールドが安全な整数の上限を超える加算は拒否する", () => {
  let state = createTestGameState();
  state = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "large-potion",
    quantity: Number.MAX_SAFE_INTEGER,
  });
  assert.equal(state.inventory.items["large-potion"], Number.MAX_SAFE_INTEGER);
  const itemOverflow = gameReducer(state, {
    type: GAME_ACTION.ADD_ITEM,
    itemId: "large-potion",
    quantity: 1,
  });
  assert.equal(itemOverflow, state);

  state = gameReducer(state, {
    type: GAME_ACTION.ADD_GOLD,
    amount: Number.MAX_SAFE_INTEGER,
  });
  assert.equal(state.inventory.gold, Number.MAX_SAFE_INTEGER);
  const goldOverflow = gameReducer(state, {
    type: GAME_ACTION.ADD_GOLD,
    amount: 1,
  });
  assert.equal(goldOverflow, state);
});


test("型が不正な所持品・ゴールド加算は例外を出さず無視する", () => {
  const state = createTestGameState();
  assert.equal(
    gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "large-potion", quantity: Symbol("bad") }),
    state,
  );
  assert.equal(
    gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: Symbol("bad") }),
    state,
  );
});


test("有効な行動は内容と時刻を行動ログへ記録する", () => {
  const store = createGameStore({ playerMaxHp: 3, playerAttackPower: 1 });
  store.dispatch({
    type: GAME_ACTION.ADD_GOLD, amount: 25, sourceLabel: "宝箱から", timestamp: 1000,
  });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: slime, timestamp: 2000 });
  store.dispatch({
    type: GAME_ACTION.DAMAGE_PLAYER,
    amount: 1,
    logReason: "時間攻撃",
    timestamp: 3000,
  });
  store.dispatch({ type: GAME_ACTION.DAMAGE_ENEMY, amount: 3, timestamp: 4000 });

  const log = store.getState().actionLog;
  assert.equal(log.length, 4);
  assert.equal(log[0].message, "宝箱から：25Gを手に入れた！");
  assert.equal(log[1].message, "スライムに遭遇した！");
  assert.equal(log[2].message, "時間攻撃でHP -1（残り 2）");
  assert.match(log[3].message, /スライムを撃破！ EXP/);
  assert.deepEqual(log.map((entry) => entry.timestamp), [1000, 2000, 3000, 4000]);
});

test("明示的なログ追加と全消去ができ、無効な行動は記録しない", () => {
  const store = createGameStore();
  store.dispatch({ type: GAME_ACTION.DAMAGE_PLAYER, amount: 1 });
  assert.equal(store.getState().actionLog.length, 0);

  store.dispatch({
    type: GAME_ACTION.LOG_EVENT,
    category: "skill",
    message: "強力な斬撃を選択",
    timestamp: 5000,
  });
  assert.equal(store.getState().actionLog[0].message, "強力な斬撃を選択");
  store.dispatch({ type: GAME_ACTION.CLEAR_ACTION_LOG });
  assert.deepEqual(store.getState().actionLog, []);
});


test("行動ログは最大200件に制限され、新しい記録を優先する", () => {
  const store = createGameStore();
  for (let index = 1; index <= 210; index += 1) {
    store.dispatch({
      type: GAME_ACTION.LOG_EVENT,
      category: "system",
      message: "記録 " + index,
      timestamp: index,
    });
  }
  const log = store.getState().actionLog;
  assert.equal(log.length, 200);
  assert.equal(log[0].message, "記録 11");
  assert.equal(log.at(-1).message, "記録 210");
});


test("戦闘中の一時効果は敵への攻撃・被攻撃で回数を消費する", () => {
  let state = createTestGameState();
  assert.deepEqual(state.battleEffects, {
    attackMultiplier: 1, attackUsesRemaining: 0,
    defenseBonus: 0, defenseHitsRemaining: 0,
  });
  state = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });
  state = gameReducer(state, {
    type: GAME_ACTION.APPLY_ATTACK_BUFF, multiplier: 1.4, uses: 2,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.APPLY_DEFENSE_BUFF, bonus: 2, hits: 2,
  });
  assert.equal(isValidSavedGameState(state), true);
  assert.equal(state.battleEffects.attackMultiplier, 1.4);
  assert.equal(state.battleEffects.defenseBonus, 2);

  state = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_ENEMY, amount: 1, consumeAttackBuff: true,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_PLAYER, amount: 1, consumeDefenseBuff: true,
  });
  assert.equal(state.battleEffects.attackUsesRemaining, 1);
  assert.equal(state.battleEffects.defenseHitsRemaining, 1);
  assert.equal(isValidSavedGameState(state), true);
});

test("勝利または街への帰還で戦闘中だけの一時効果を解除する", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE, enemy: slime,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.APPLY_ATTACK_BUFF, multiplier: 1.2, uses: 2,
  });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_ENEMY, amount: 3 });
  assert.deepEqual(state.battleEffects, {
    attackMultiplier: 1, attackUsesRemaining: 0,
    defenseBonus: 0, defenseHitsRemaining: 0,
  });
  state = gameReducer(state, { type: GAME_ACTION.RETURN_TO_TOWN });
  assert.deepEqual(state.battleEffects, {
    attackMultiplier: 1, attackUsesRemaining: 0,
    defenseBonus: 0, defenseHitsRemaining: 0,
  });
});


test("鉄壁の構えは0ダメージで攻撃を防いだ場合も回数を消費する", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE, enemy: slime,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.APPLY_DEFENSE_BUFF, bonus: 2, hits: 2,
  });
  state = gameReducer(state, {
    type: GAME_ACTION.DAMAGE_PLAYER, amount: 0, consumeDefenseBuff: true,
  });
  assert.equal(state.player.hp, 3);
  assert.equal(state.battleEffects.defenseHitsRemaining, 1);
  assert.equal(state.battleEffects.defenseBonus, 2);
  assert.equal(isValidSavedGameState(state), true);
});


test("Lv.5スキルは対応素材と200Gを消費して1回だけ進化できる", () => {
  let state = createTestGameState();
  state = gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: 950 });
  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "forest-dragon-seal", quantity: 1 });
  for (let i = 0; i < 4; i += 1) state = gameReducer(state, { type: GAME_ACTION.UPGRADE_SKILL, skillId: "gou-focus" });
  assert.equal(state.skillLevels["gou-focus"], 5);
  const evolved = gameReducer(state, { type: GAME_ACTION.EVOLVE_SKILL, skillId: "gou-focus" });
  assert.notEqual(evolved, state);
  assert.deepEqual(evolved.evolvedSkillIds, ["gou-focus"]);
  assert.equal(evolved.inventory.items["forest-dragon-seal"], 0);
  assert.equal(evolved.inventory.gold, 0);
  assert.equal(isValidSavedGameState(evolved), true);
  assert.equal(gameReducer(evolved, { type: GAME_ACTION.EVOLVE_SKILL, skillId: "gou-focus" }), evolved);
});

test("進化はLv.5未満・素材不足・ゴールド不足・バトル中には実行できない", () => {
  let state = createTestGameState();
  state = gameReducer(state, { type: GAME_ACTION.ADD_GOLD, amount: 1000 });
  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "forest-dragon-seal", quantity: 1 });
  assert.equal(gameReducer(state, { type: GAME_ACTION.EVOLVE_SKILL, skillId: "gou-focus" }), state);
  state = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });
  assert.equal(gameReducer(state, { type: GAME_ACTION.EVOLVE_SKILL, skillId: "gou-focus" }), state);
});


test("轟剣士が破壊したボスのguard能力はバトル状態から取り除かれる", () => {
  let state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { id: "guard-boss", name: "ガードボス", maxHp: 100, attackPower: 10,
      isBoss: true, abilities: ["guard"] },
  });
  state = gameReducer(state, { type: GAME_ACTION.BREAK_ENEMY_GUARD });
  assert.deepEqual(state.enemy.abilities, []);
  assert.equal(isValidSavedGameState(state), true);
});

test("通常敵にはボス専用のguard破壊を適用できない", () => {
  const state = gameReducer(createTestGameState(), {
    type: GAME_ACTION.START_BATTLE,
    enemy: { id: "guard-slime", name: "ガードスライム", maxHp: 100, attackPower: 5,
      isBoss: false, abilities: ["guard"] },
  });
  assert.equal(gameReducer(state, { type: GAME_ACTION.BREAK_ENEMY_GUARD }), state);
});


test("新装備追加前のセーブデータも新素材を0個として読み込める", () => {
  const current = createTestGameState();
  const legacy = structuredClone(current);
  delete legacy.inventory.items["morgal-blade"];
  delete legacy.inventory.items["worldtree-soul"];
  delete legacy.inventory.items["forest-overlord-heart"];
  assert.equal(isValidSavedGameState(legacy), true);

  const store = createGameStore();
  assert.equal(store.restoreState(legacy), true);
  assert.equal(store.getState().inventory.items["morgal-blade"], 0);
  assert.equal(store.getState().inventory.items["worldtree-soul"], 0);
  assert.equal(store.getState().inventory.items["forest-overlord-heart"], 0);
});

test("古樹の生命を持つ装備は回復行動を25%強化する", () => {
  let state = createTestGameState({ playerMaxHp: 100 });
  state = gameReducer(state, { type: GAME_ACTION.ADD_ITEM, itemId: "loggar-armor" });
  state = gameReducer(state, { type: GAME_ACTION.PREPARE_EQUIPMENT, itemId: "loggar-armor" });
  state = gameReducer(state, { type: GAME_ACTION.START_BATTLE, enemy: slime });
  state = gameReducer(state, { type: GAME_ACTION.DAMAGE_PLAYER, amount: 50 });
  const beforeHeal = state.player.hp;
  state = gameReducer(state, { type: GAME_ACTION.HEAL_PLAYER, amount: 20 });
  assert.equal(state.player.hp - beforeHeal, 25);
});


test("元素術師の旧スキルレベルと進化情報は4魔法へ整理して読み込める", () => {
  const legacy = structuredClone(createTestGameState());
  legacy.skillLevels["elemental-fire-ring"] = 5;
  legacy.skillLevels["elemental-heaven-thunder"] = 4;
  legacy.skillLevels["elemental-flame-remnant"] = 5;
  legacy.evolvedSkillIds = ["elemental-fire-ring"];
  legacy.equippedSkillIds = [
    "elemental-fire-ring", "elemental-water-shot", "elemental-wind-blade",
    "elemental-rock-spear", "elemental-flame-remnant",
  ];
  assert.equal(isValidSavedGameState(legacy), true);

  const store = createGameStore();
  assert.equal(store.restoreState(legacy), true);
  assert.equal(store.getState().skillLevels["elemental-basic"], 1);
  assert.equal(store.getState().skillLevels["elemental-water-shot"], 1);
  assert.equal(Object.hasOwn(store.getState().skillLevels, "elemental-fire-ring"), false);
  assert.equal(Object.hasOwn(store.getState().skillLevels, "elemental-heaven-thunder"), false);
  assert.deepEqual(store.getState().evolvedSkillIds, []);
  assert.deepEqual(store.getState().equippedSkillIds, [
    "elemental-basic", "elemental-water-shot", "elemental-wind-blade",
    "elemental-rock-spear", "elemental-resonance",
  ]);
});

test("学習復習などから追加する経験値も通常のレベル成長へ反映される", () => {
  let state = createTestGameState();
  state = gameReducer(state, { type: GAME_ACTION.ADD_EXPERIENCE, amount: 60 });

  assert.equal(state.player.level, 1);
  assert.equal(state.player.experience, 60);
  assert.equal(state.player.nextLevelXp, 100);
  assert.equal(state.stats.totalExperienceEarned, 60);

  state = gameReducer(state, { type: GAME_ACTION.ADD_EXPERIENCE, amount: 50 });
  assert.equal(state.player.level, 2);
  assert.equal(state.player.experience, 10);
  assert.equal(state.player.nextLevelXp, 200);
  assert.equal(state.stats.totalExperienceEarned, 110);
  assert.equal(state.player.maxHp, 83);
  assert.equal(state.player.attackPower, 11);
});

