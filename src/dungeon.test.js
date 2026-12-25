import test from "node:test";
import assert from "node:assert/strict";
import { createGameStore, GAME_ACTION, GAME_PHASE } from "./game-state.js";
import { createDungeonController, MAX_DUNGEON_FLOORS } from "./dungeon.js";
import { ENEMY_DEFINITIONS, createEnemy, getEnemyImagePath } from "./enemies.js";

function winCurrentEnemy(store) {
  store.dispatch({
    type: GAME_ACTION.DAMAGE_ENEMY,
    amount: store.getState().enemy.hp,
  });
}
function createTestDungeon(store, options = {}) {
  return createDungeonController(store, { random: () => 0, ...options });
}

function clearCurrentFloor(store, dungeon) {
  for (let index = 0; index < dungeon.getProgress().enemiesPerFloor; index += 1) {
    winCurrentEnemy(store);
    if (index < dungeon.getProgress().enemiesPerFloor - 1) dungeon.advance();
  }
  const reward = dungeon.claimFloorReward();
  return reward;
}

test("はじまりの森は15階構成で、最初の敵から開始する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  const result = dungeon.start();
  assert.equal(MAX_DUNGEON_FLOORS, 15);
  assert.equal(dungeon.getProgress().maxFloors, 15);
  assert.equal(result.started, true);
  assert.equal(result.floor, 1);
  assert.equal(store.getState().phase, GAME_PHASE.BATTLE);
  assert.equal(store.getState().enemy.id, "slime");
  assert.equal(dungeon.getProgress().unlockedFloor, 1);
  assert.equal(dungeon.start().reason, "already-started");
});

test("街へ戻った後に古い開始フラグが残っていても再出発できる", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);

  assert.equal(dungeon.start().started, true);
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
  assert.equal(store.getState().phase, GAME_PHASE.TITLE);

  const restarted = dungeon.start();
  assert.equal(restarted.started, true);
  assert.equal(store.getState().phase, GAME_PHASE.BATTLE);
  assert.equal(restarted.enemy.id, "slime");
});

test("森の各階は通常敵4体と通常ランクの強敵または大ボスで構成される", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  const result = dungeon.start();
  assert.equal(result.enemy.id, "slime");
  assert.equal(dungeon.getProgress().enemiesPerFloor, 5);
  const roster = [result.enemy.id];
  for (let index = 1; index < 5; index += 1) {
    winCurrentEnemy(store);
    const next = dungeon.advance();
    roster.push(next.enemy.id);
  }
  assert.equal(roster.length, 5);
  assert.equal(roster.at(-1), "grandvel");
  assert.equal(ENEMY_DEFINITIONS[store.getState().enemy.id].rank, "normal");
  assert.equal(store.getState().enemy.isMiniBoss, undefined);
  assert.equal(store.getState().enemy.isBoss, false);
  assert.equal(getEnemyImagePath(store.getState().enemy), "assets/enemies/grandvel.webp");
});

test("階層を全員倒して報酬を受け取ると次の階が解放される", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  dungeon.start();
  const reward = clearCurrentFloor(store, dungeon);
  assert.equal(reward.claimed, true);
  assert.ok(store.getState().actionLog.some((entry) =>
    entry.message.startsWith("宝箱から："),
  ));
  assert.equal(dungeon.getUnlockedFloor("forest-ruins"), 2);
  assert.equal(dungeon.getProgress().floorCleared, true);
  assert.equal(dungeon.claimFloorReward().reason, "already-claimed");

  const next = dungeon.advance();
  assert.equal(next.started, true);
  assert.equal(next.floor, 2);
  assert.equal(store.getState().enemy.id, "slime");
});

test("未解放の階層は選べず、解放済みの好きな階層は選んで周回できる", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.selectFloor(2).reason, "floor-locked");

  dungeon.start();
  clearCurrentFloor(store, dungeon);
  dungeon.advance();
  clearCurrentFloor(store, dungeon);
  dungeon.exitToTown();
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });

  assert.equal(dungeon.selectFloor(2).selected, true);
  assert.equal(dungeon.start().floor, 2);
  assert.equal(store.getState().enemy.id, "slime");
  assert.equal(dungeon.selectFloor(3).reason, "adventure-already-started");
});

test("途中退出すると現在階層の敵進行だけリセットし、階層解放は残る", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  dungeon.start();
  winCurrentEnemy(store);
  dungeon.advance();
  assert.equal(dungeon.getProgress().enemyNumber, 2);

  dungeon.exitToTown();
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
  assert.equal(dungeon.getProgress().floor, 1);
  assert.equal(dungeon.getProgress().enemyNumber, 1);
  assert.equal(dungeon.getProgress().started, false);
  assert.equal(store.getState().phase, GAME_PHASE.TITLE);
  assert.equal(store.getState().player.hp, store.getState().player.maxHp);
  assert.equal(dungeon.start().enemy.id, "slime");
});

test("森5階を突破すると氷結の洞窟が解放され、各ダンジョンの進行状況を別々に保存する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.getAllProgress()["frozen-cavern"].unlocked, false);
  assert.equal(dungeon.selectDungeon("frozen-cavern").reason, "dungeon-locked");

  dungeon.start();
  for (let floor = 1; floor <= 5; floor += 1) {
    clearCurrentFloor(store, dungeon);
    if (floor < 5) dungeon.advance();
  }
  assert.equal(dungeon.getUnlockedFloor("forest-ruins"), 6);
  assert.equal(dungeon.getAllProgress()["frozen-cavern"].unlocked, true);

  dungeon.exitToTown();
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
  assert.equal(dungeon.selectDungeon("frozen-cavern").selected, true);
  assert.equal(dungeon.getUnlockedFloor("frozen-cavern"), 1);
  assert.equal(dungeon.selectFloor(2).reason, "floor-locked");
  dungeon.start();
  assert.equal(store.getState().enemy.id, "ice-wolf");
  const saved = dungeon.getSaveData();

  const secondStore = createGameStore();
  const secondDungeon = createDungeonController(secondStore);
  secondStore.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
  assert.equal(secondDungeon.restoreSaveData({
    ...saved,
    started: false,
    enemyIndex: 0,
    rewardClaimed: false,
  }), true);
  assert.equal(secondDungeon.getUnlockedFloor("forest-ruins"), 6);
  assert.equal(secondDungeon.getUnlockedFloor("frozen-cavern"), 1);
  assert.equal(secondDungeon.getAllProgress()["frozen-cavern"].unlocked, true);
});

test("以前のセーブデータはダンジョン解放条件の追加後も既存の探索先を維持する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  const oldSave = {
    dungeonId: "frozen-cavern",
    floor: 1,
    enemyIndex: 0,
    started: false,
    rewardClaimed: false,
    encounterSetVersion: 5,
    unlockedFloors: { "forest-ruins": 1, "frozen-cavern": 1 },
    completedDungeons: { "forest-ruins": false, "frozen-cavern": false },
  };
  assert.equal(dungeon.isValidSaveData(oldSave), true);
  assert.equal(dungeon.restoreSaveData(oldSave), true);
  assert.equal(dungeon.selectDungeon("frozen-cavern").selected, true);
});

test("森の5・10・15階だけ大ボスが登場し、それ以外は通常ランクの強敵が5体目に登場する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  const expectedFinal = [
    "grandvel", "morgal", "loggar", "volgrif", "forest-dragon",
    "elder-ent", "thorn-queen", "crystal-mantis", "mist-serpent", "forest-overlord",
    "moon-stag", "shadow-wolf", "root-tortoise", "spirit-guardian", "worldtree-guardian",
  ];
  for (let floor = 1; floor <= 15; floor += 1) {
    if (floor === 1) dungeon.start();
    else assert.equal(dungeon.getProgress().floor, floor);
    const ids = [];
    const count = dungeon.getProgress().enemiesPerFloor;
    for (let index = 0; index < count; index += 1) {
      ids.push(store.getState().enemy.id);
      winCurrentEnemy(store);
      if (index < count - 1) dungeon.advance();
    }
    assert.equal(ids.length, 5);
    assert.equal(ids.at(-1), expectedFinal[floor - 1]);
    assert.equal(dungeon.getProgress().floorCleared, true);
    if (floor % 5 !== 0) {
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].rank, "normal");
      assert.equal(store.getState().enemy.isMiniBoss, undefined);
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].encounter.featured, true);
    } else {
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].rank, "boss");
      assert.equal(store.getState().enemy.isBoss, true);
    }
    dungeon.claimFloorReward();
    if (floor < 15) {
      assert.equal(dungeon.getUnlockedFloor(), floor + 1);
      dungeon.advance();
    }
  }
  assert.equal(dungeon.getProgress().dungeonCleared, true);
  assert.equal(dungeon.advance().reason, "dungeon-cleared");
});

function unlockIceThroughForest(store, dungeon) {
  dungeon.start();
  for (let floor = 1; floor <= 5; floor += 1) {
    clearCurrentFloor(store, dungeon);
    if (floor < 5) dungeon.advance();
  }
  dungeon.exitToTown();
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
}

test("氷結の洞窟は15階構成で、5・10・15階に大ボスが登場する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  unlockIceThroughForest(store, dungeon);
  assert.equal(dungeon.selectDungeon("frozen-cavern").selected, true);
  assert.equal(dungeon.getProgress().maxFloors, 15);
  dungeon.start();
  assert.equal(store.getState().enemy.id, "ice-wolf");
  const bosses = { 5: "ice-dragon", 10: "ancient-frost-dragon", 15: "eternal-frost-king" };
  for (let floor = 1; floor <= 15; floor += 1) {
    const count = dungeon.getProgress().enemiesPerFloor;
    for (let index = 0; index < count; index += 1) {
      const current = store.getState().enemy;
      winCurrentEnemy(store);
      if (index < count - 1) dungeon.advance();
      else {
        if (bosses[floor]) assert.equal(current.id, bosses[floor]);
        assert.equal(dungeon.claimFloorReward().claimed, true);
        if (floor < 15) dungeon.advance();
      }
    }
  }
  assert.equal(dungeon.getProgress().dungeonCleared, true);
});

test("初心者補正の追加前に保存した1階の戦闘もそのまま復元できる", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  dungeon.start();

  const previousSave = structuredClone(store.getState());
  previousSave.enemy = createEnemy("slime", { floor: 1 });
  assert.equal(
    dungeon.isValidSaveData(dungeon.getSaveData(), previousSave),
    true,
  );
});

test("通常敵へ降格する前に保存した森の中ボス戦もそのまま復元できる", () => {
  const store = createGameStore();
  const oldEnemy = createEnemy("grandvel", { floor: 1, beginnerMode: true });
  oldEnemy.maxHp = 434;
  oldEnemy.attackPower = 23;
  oldEnemy.isMiniBoss = true;
  store.dispatch({
    type: GAME_ACTION.START_BATTLE,
    enemy: oldEnemy,
    context: { dungeonName: "はじまりの森", floor: 1, enemyNumber: 5 },
  });
  const dungeon = createTestDungeon(store);
  const oldSave = {
    dungeonId: "forest-ruins",
    floor: 1,
    enemyIndex: 4,
    started: true,
    rewardClaimed: false,
    encounterSetVersion: 5,
    encounterIds: ["slime", "plain-slime", "bat", "goblin", "grandvel"],
    unlockedFloors: { "forest-ruins": 1, "frozen-cavern": 1 },
    completedDungeons: { "forest-ruins": false, "frozen-cavern": false },
  };
  assert.equal(dungeon.isValidSaveData(oldSave, store.getState()), true);
});

test("旧バージョン2の途中階層セーブは旧敵編成で検証できる", () => {
  const store = createGameStore();
  store.dispatch({
    type: GAME_ACTION.START_BATTLE,
    enemy: createEnemy("forest-dragon", { floor: 3 }),
  });
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.isValidSaveData({
    dungeonId: "forest-ruins",
    floor: 3,
    enemyIndex: 2,
    started: true,
    rewardClaimed: false,
    encounterSetVersion: 2,
  }), true);
});

test("旧バージョン3のセーブも旧敵編成として検証できる", () => {
  const store = createGameStore();
  store.dispatch({
    type: GAME_ACTION.START_BATTLE,
    enemy: createEnemy("moss-golem", { floor: 3 }),
  });
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.isValidSaveData({
    dungeonId: "forest-ruins",
    floor: 3,
    enemyIndex: 2,
    started: true,
    rewardClaimed: false,
    encounterSetVersion: 3,
  }), true);
});

test("旧バージョン4の固定編成セーブも引き続き復元できる", () => {
  const store = createGameStore();
  store.dispatch({
    type: GAME_ACTION.START_BATTLE,
    enemy: createEnemy("bat", { floor: 2 }),
  });
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.isValidSaveData({
    dungeonId: "forest-ruins",
    floor: 2,
    enemyIndex: 0,
    started: true,
    rewardClaimed: false,
    encounterSetVersion: 4,
  }), true);
});

test("ランダム抽選した編成はセーブ・復元後も同じ順番で続く", () => {
  const firstStore = createGameStore();
  const firstDungeon = createDungeonController(firstStore, { random: () => 0.99 });
  firstDungeon.start();
  winCurrentEnemy(firstStore);
  firstDungeon.advance();
  const savedDungeon = firstDungeon.getSaveData();
  const expectedCurrentId = savedDungeon.encounterIds[1];
  const expectedNextId = savedDungeon.encounterIds[2];

  const secondStore = createGameStore();
  assert.equal(secondStore.restoreState(firstStore.getState()), true);
  const secondDungeon = createDungeonController(secondStore, { random: () => 0 });
  assert.equal(secondDungeon.restoreSaveData(savedDungeon), true);
  assert.equal(secondDungeon.getSaveData().encounterIds[1], expectedCurrentId);
  assert.equal(secondStore.getState().enemy.id, expectedCurrentId);
  winCurrentEnemy(secondStore);
  assert.equal(secondDungeon.advance().enemy.id, expectedNextId);
});

test("無効なダンジョンや階層選択は拒否する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  assert.equal(dungeon.selectDungeon("missing").reason, "unknown-dungeon");
  assert.equal(dungeon.selectFloor(0).reason, "invalid-floor");
  assert.throws(() => createDungeonController(store, { dungeonId: "unknown" }), RangeError);
});


test("はじまりの森15階を初回制覇した時だけ特別素材と追加ゴールドを獲得する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  dungeon.start();

  for (let floor = 1; floor <= 15; floor += 1) {
    const reward = clearCurrentFloor(store, dungeon);
    if (floor < 15) {
      assert.equal(reward.firstClearReward, null);
      dungeon.advance();
    } else {
      assert.deepEqual(reward.firstClearReward, {
        itemId: "forest-dragon-seal",
        quantity: 1,
        gold: 100,
      });
      assert.ok(store.getState().actionLog.some((entry) =>
        entry.message.startsWith("初回制覇報酬："),
      ));
    }
  }

  assert.equal(dungeon.isDungeonCleared("forest-ruins"), true);
  assert.equal(store.getState().inventory.items["forest-dragon-seal"], 1);
  assert.equal(store.getState().inventory.gold, 1600);

  dungeon.exitToTown();
  store.dispatch({ type: GAME_ACTION.RETURN_TO_TOWN });
  assert.equal(dungeon.selectFloor(15).selected, true);
  dungeon.start();
  const repeatReward = clearCurrentFloor(store, dungeon);

  assert.equal(repeatReward.firstClearReward, null);
  assert.equal(repeatReward.gold, 170);
  assert.equal(store.getState().inventory.items["forest-dragon-seal"], 1);
  assert.equal(store.getState().inventory.gold, 1770);
});

test("5階で制覇済みの旧氷結の洞窟セーブは6階解放状態へ移行する", () => {
  const store = createGameStore();
  const dungeon = createDungeonController(store);
  const legacySave = {
    dungeonId: "frozen-cavern",
    floor: 5,
    enemyIndex: 0,
    started: false,
    rewardClaimed: false,
    encounterSetVersion: 5,
    unlockedFloors: { "forest-ruins": 1, "frozen-cavern": 5 },
    completedDungeons: { "forest-ruins": false, "frozen-cavern": true },
    unlockedDungeons: { "forest-ruins": true, "frozen-cavern": true },
  };
  assert.equal(dungeon.restoreSaveData(legacySave), true);
  assert.equal(dungeon.getUnlockedFloor("frozen-cavern"), 6);
  assert.equal(dungeon.isDungeonCleared("frozen-cavern"), false);
  assert.equal(dungeon.getSaveData().dungeonContentVersion, 2);
});

test("氷結の洞窟の初回制覇では専用の氷竜の結晶を獲得する", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  unlockIceThroughForest(store, dungeon);
  assert.equal(dungeon.selectDungeon("frozen-cavern").selected, true);
  dungeon.start();

  for (let floor = 1; floor <= 15; floor += 1) {
    const reward = clearCurrentFloor(store, dungeon);
    if (floor < 15) {
      assert.equal(reward.firstClearReward, null);
      dungeon.advance();
    } else {
      assert.deepEqual(reward.firstClearReward, {
        itemId: "ice-dragon-core",
        quantity: 1,
        gold: 150,
      });
    }
  }

  assert.equal(store.getState().inventory.items["ice-dragon-core"], 1);
  assert.equal(store.getState().inventory.items["forest-dragon-seal"], 0);
});


test("森の宝箱からその階の通常敵5体分の素材を追加獲得できる", () => {
  const store = createGameStore();
  const dungeon = createTestDungeon(store);
  dungeon.start();
  const reward = clearCurrentFloor(store, dungeon);

  assert.equal(reward.claimed, true);
  assert.deepEqual(reward.bonusDrops, [
    { itemId: "slime-gel", quantity: 1 },
    { itemId: "green-slime-moss-mucus", quantity: 1 },
    { itemId: "slime-core", quantity: 1 },
    { itemId: "plain-slime-gel", quantity: 1 },
    { itemId: "plain-slime-mucus", quantity: 1 },
    { itemId: "plain-slime-magic-core", quantity: 1 },
    { itemId: "bat-wing", quantity: 1 },
    { itemId: "bat-silk", quantity: 1 },
    { itemId: "bat-dark-crystal", quantity: 1 },
    { itemId: "goblin-cloth", quantity: 1 },
    { itemId: "goblin-fang", quantity: 1 },
    { itemId: "goblin-medal", quantity: 1 },
    { itemId: "grandvel-giant-horn", quantity: 1 },
    { itemId: "grandvel-guardian-fur", quantity: 1 },
    { itemId: "grandvel-deep-green-crystal", quantity: 1 },
  ]);
  assert.equal(store.getState().inventory.items["slime-gel"], 1);
  assert.equal(store.getState().inventory.items["grandvel-giant-horn"], 1);
  assert.ok(store.getState().actionLog.some((entry) =>
    entry.message.includes("宝箱から：グランヴェルの巨角"),
  ));
});
