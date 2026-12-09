import test from "node:test";
import assert from "node:assert/strict";
import { GAME_CONFIG, getDungeonFloorReward, getEnemyGoldReward } from "./game-config.js";

test("ゲームバランス設定は読み取り専用で管理される", () => {
  assert.equal(Object.isFrozen(GAME_CONFIG), true);
  assert.equal(Object.isFrozen(GAME_CONFIG.player), true);
  assert.equal(Object.isFrozen(GAME_CONFIG.progression), true);
  assert.equal(Object.isFrozen(GAME_CONFIG.enemyScaling), true);
  assert.equal(Object.isFrozen(GAME_CONFIG.dungeon), true);
});

test("初期能力と成長・敵強化の既存バランスを維持する", () => {
  assert.deepEqual(GAME_CONFIG.player, {
    startingMaxHp: 100,
    startingAttackPower: 20,
    startingMagicPower: 20,
  });
  assert.deepEqual(GAME_CONFIG.progression, {
    experiencePerLevel: 100,
    hpPerLevel: 80,
    attackPowerPerLevel: 10,
    magicPowerPerLevel: 10,
  });
  assert.equal(GAME_CONFIG.enemyScaling.hpMultiplierPerFloor, 1.12);
  assert.equal(GAME_CONFIG.enemyScaling.attackPowerMultiplierPerFloor, 1.08);
  assert.equal(GAME_CONFIG.enemyScaling.experiencePerFloor, 5);
});

test("奇数階と偶数階で既存どおりの宝箱報酬を生成する", () => {
  assert.deepEqual(getDungeonFloorReward(1), {
    itemId: "small-potion",
    quantity: 1,
    gold: 30,
  });
  assert.deepEqual(getDungeonFloorReward(2), {
    itemId: "large-potion",
    quantity: 1,
    gold: 40,
  });
  assert.deepEqual(getDungeonFloorReward(3), {
    itemId: "small-potion",
    quantity: 1,
    gold: 50,
  });
});

test("無効な階層では報酬を生成しない", () => {
  for (const floor of [0, -1, 1.5, NaN, Infinity, "1"]) {
    assert.throws(() => getDungeonFloorReward(floor), TypeError);
  }
});


test("敵のランクと経験値に応じてゴールド報酬が増える", () => {
  assert.equal(getEnemyGoldReward({ experienceReward: 10 }), 4);
  assert.equal(getEnemyGoldReward({ experienceReward: 30 }), 6);
  assert.equal(getEnemyGoldReward({ experienceReward: 80, isMiniBoss: true }), 22);
  assert.equal(getEnemyGoldReward({ experienceReward: 120, isBoss: true }), 42);
  assert.equal(getEnemyGoldReward({ experienceReward: 0 }), 0);
  assert.equal(getEnemyGoldReward(null), 0);
});
