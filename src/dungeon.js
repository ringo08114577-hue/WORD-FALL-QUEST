/**
 * Dungeon progression engine.
 * Each dungeon keeps its own unlocked floor and clear record.
 */
import { GAME_ACTION, GAME_PHASE } from "./game-state.js";
import {
  createEnemy, getFloorEnemyIds, getLegacyFloorEnemyIds,
  getLegacyFloorV4EnemyIds, isValidFloorEncounterIds, ENEMY_DEFINITIONS,
} from "./enemies.js";
import { GAME_CONFIG, getDungeonFloorReward } from "./game-config.js";
import { resolveChestMaterialDrops } from "./enemy-drops.js";
import { DEFAULT_DUNGEON_ID, DUNGEON_DEFINITIONS } from "./data/dungeons.js";

export const CURRENT_ENCOUNTER_SET_VERSION = 5;
// Compatibility export: derive this from registered dungeons instead of
// using a hard-coded global limit for dungeon progression.
export const MAX_DUNGEON_FLOORS = Math.max(
  0,
  ...Object.values(DUNGEON_DEFINITIONS).map((dungeon) => dungeon.floorCount ?? 0),
);

const dungeonIds = Object.keys(DUNGEON_DEFINITIONS);

const LEGACY_FOREST_MINI_BOSS_STATS = Object.freeze({
  grandvel: Object.freeze({ maxHp: 620, attackPower: 30, experienceReward: 80 }),
  morgal: Object.freeze({ maxHp: 520, attackPower: 40, experienceReward: 80 }),
  loggar: Object.freeze({ maxHp: 760, attackPower: 30, experienceReward: 90 }),
  volgrif: Object.freeze({ maxHp: 470, attackPower: 46, experienceReward: 85 }),
  "elder-ent": Object.freeze({ maxHp: 880, attackPower: 40, experienceReward: 180 }),
  "thorn-queen": Object.freeze({ maxHp: 760, attackPower: 48, experienceReward: 175 }),
  "moon-stag": Object.freeze({ maxHp: 1250, attackPower: 55, experienceReward: 280 }),
  "shadow-wolf": Object.freeze({ maxHp: 1100, attackPower: 65, experienceReward: 290 }),
  "crystal-mantis": Object.freeze({ maxHp: 980, attackPower: 62, experienceReward: 220 }),
  "mist-serpent": Object.freeze({ maxHp: 1080, attackPower: 58, experienceReward: 235 }),
  "root-tortoise": Object.freeze({ maxHp: 1520, attackPower: 52, experienceReward: 330 }),
  "spirit-guardian": Object.freeze({ maxHp: 1420, attackPower: 72, experienceReward: 360 }),
});

function createLegacyForestMiniBossEnemy(enemyId, floor) {
  const stats = LEGACY_FOREST_MINI_BOSS_STATS[enemyId];
  const definition = ENEMY_DEFINITIONS[enemyId];
  if (!stats || !definition) return null;
  const dungeon = DUNGEON_DEFINITIONS["forest-ruins"];
  const scaling = dungeon.enemyScaling ?? GAME_CONFIG.enemyScaling;
  const difficulty = floor - 1;
  const beginnerScaling = floor === 1 ? dungeon.beginnerFloorScaling : null;
  return {
    id: definition.id,
    name: definition.name,
    maxHp: Math.round(
      stats.maxHp * scaling.hpMultiplierPerFloor ** difficulty *
      (beginnerScaling?.hpMultiplier ?? 1),
    ),
    attackPower: Math.round(
      stats.attackPower * scaling.attackPowerMultiplierPerFloor ** difficulty *
      (beginnerScaling?.attackPowerMultiplier ?? 1),
    ),
    experienceReward: stats.experienceReward + difficulty * GAME_CONFIG.enemyScaling.experiencePerFloor,
    abilities: [...definition.abilities],
    isBoss: false,
    isMiniBoss: true,
    ...(definition.attackElement ? { attackElement: definition.attackElement } : {}),
    ...(definition.elementalWeakness ? { elementalWeakness: definition.elementalWeakness } : {}),
    ...(definition.elementalResistance ? { elementalResistance: definition.elementalResistance } : {}),
  };
}
const isRecord = (value) => Boolean(value && typeof value === "object" && !Array.isArray(value));

function getFloorCount(dungeonId) {
  const floorCount = DUNGEON_DEFINITIONS[dungeonId]?.floorCount;
  if (!Number.isSafeInteger(floorCount) || floorCount < 1) {
    throw new Error("ダンジョンのfloorCountが正しく設定されていません: " + dungeonId);
  }
  return floorCount;
}

function initialUnlockedFloors() {
  return Object.fromEntries(dungeonIds.map((id) => [id, 1]));
}

function initialCompletedDungeons() {
  return Object.fromEntries(dungeonIds.map((id) => [id, false]));
}

function initialUnlockedDungeons() {
  return Object.fromEntries(dungeonIds.map((id) => [
    id, !DUNGEON_DEFINITIONS[id].unlockRequirement,
  ]));
}

/**
 * Old saves did not track dungeon locks because every registered dungeon
 * used to be selectable. Preserve that access when migrating those saves.
 */
function normalizedUnlockedDungeons(raw) {
  if (raw === undefined) {
    return Object.fromEntries(dungeonIds.map((id) => [id, true]));
  }
  if (!isRecord(raw) ||
      Object.keys(raw).some((id) => !Object.hasOwn(DUNGEON_DEFINITIONS, id))) {
    return null;
  }
  const unlocked = initialUnlockedDungeons();
  for (const id of dungeonIds) {
    const value = raw[id] ?? unlocked[id];
    if (typeof value !== "boolean") return null;
    unlocked[id] = value;
  }
  return unlocked;
}

function getLegacyV2EncounterIds(floor, dungeonId) {
  const dungeonInfo = DUNGEON_DEFINITIONS[dungeonId];
  const sets = dungeonInfo?.legacyEncounterSetsV2;
  if (!Array.isArray(sets) || sets.length === 0) {
    throw new RangeError("旧編成に対応していないダンジョンです: " + dungeonId);
  }
  return [...sets[(floor - 1) % sets.length]];
}

function getLegacyV3EncounterIds(floor, dungeonId) {
  const dungeonInfo = DUNGEON_DEFINITIONS[dungeonId];
  const sets = dungeonInfo?.legacyEncounterSetsV3;
  if (!Array.isArray(sets) || !sets[floor - 1]) {
    throw new RangeError("旧編成バージョン3に対応していないダンジョンです: " + dungeonId);
  }
  return [...sets[floor - 1]];
}

function normalizedProgressMap(raw, fallbackFactory, validateValue) {
  const fallback = fallbackFactory();
  if (raw === undefined) return fallback;
  if (!isRecord(raw) || Object.keys(raw).some((id) => !Object.hasOwn(DUNGEON_DEFINITIONS, id))) {
    return null;
  }
  for (const id of dungeonIds) {
    const value = raw[id] ?? fallback[id];
    if (!validateValue(value, id)) return null;
    fallback[id] = value;
  }
  return fallback;
}

export function createDungeonController(
  store,
  { dungeonId: initialDungeonId = DEFAULT_DUNGEON_ID, random = Math.random } = {},
) {
  if (!store || typeof store.getState !== "function" ||
      typeof store.dispatch !== "function") {
    throw new TypeError("dungeon controllerにはgame storeが必要です。");
  }
  if (!Object.hasOwn(DUNGEON_DEFINITIONS, initialDungeonId)) {
    throw new RangeError("登録されていないダンジョンです: " + initialDungeonId);
  }
  if (typeof random !== "function") throw new TypeError("乱数関数を指定してください。");

  let dungeonId = initialDungeonId;
  let floor = 1;
  let enemyIndex = 0;
  let started = false;
  let rewardClaimed = false;
  let encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
  let currentEncounterIds = null;
  let unlockedFloors = initialUnlockedFloors();
  let completedDungeons = initialCompletedDungeons();
  let unlockedDungeons = initialUnlockedDungeons();

  const refreshDungeonUnlocks = () => {
    for (const [targetId, definition] of Object.entries(DUNGEON_DEFINITIONS)) {
      if (unlockedDungeons[targetId] === true) continue;
      const alternatives = definition.unlockRequirement?.anyOf ?? [];
      const requirementMet = alternatives.some(({ dungeonId: sourceId, clearedFloor }) => {
        if (!Object.hasOwn(DUNGEON_DEFINITIONS, sourceId) ||
            !Number.isSafeInteger(clearedFloor) || clearedFloor < 1) return false;
        const sourceFloorCount = getFloorCount(sourceId);
        return unlockedFloors[sourceId] >= clearedFloor + 1 ||
          (completedDungeons[sourceId] === true && clearedFloor === sourceFloorCount);
      });
      if (requirementMet) unlockedDungeons[targetId] = true;
    }
  };

  const getEncounterIds = (targetFloor = floor, version = encounterSetVersion, targetId = dungeonId, savedIds = null) => {
    if (version === 1) return getLegacyFloorEnemyIds(targetId);
    if (version === 2) return getLegacyV2EncounterIds(targetFloor, targetId);
    if (version === 3) return getLegacyV3EncounterIds(targetFloor, targetId);
    if (version === 4) return getLegacyFloorV4EnemyIds(targetFloor, targetId);
    if (Array.isArray(savedIds)) return [...savedIds];
    if (targetFloor === floor && targetId === dungeonId && Array.isArray(currentEncounterIds)) {
      return [...currentEncounterIds];
    }
    return getFloorEnemyIds(targetFloor, targetId, { random });
  };

  function startCurrentEnemy() {
    const state = store.getState();
    if (![GAME_PHASE.TITLE, GAME_PHASE.VICTORY].includes(state.phase)) {
      return { started: false, reason: "invalid-phase" };
    }
    const ids = getEncounterIds();
    if (enemyIndex < 0 || enemyIndex >= ids.length) {
      return { started: false, reason: "invalid-enemy-index" };
    }
    const battleState = store.dispatch({
      type: GAME_ACTION.START_BATTLE,
      enemy: createEnemy(ids[enemyIndex], { floor, dungeonId, beginnerMode: true }),
      context: {
        dungeonName: DUNGEON_DEFINITIONS[dungeonId].name,
        floor,
        enemyNumber: enemyIndex + 1,
      },
    });
    if (battleState.phase !== GAME_PHASE.BATTLE || !battleState.enemy) {
      started = false;
      return { started: false, reason: "invalid-phase" };
    }
    started = true;
    return {
      started: true,
      floor,
      enemyNumber: enemyIndex + 1,
      enemy: battleState.enemy,
      dungeonId,
    };
  }

  return {
    start() {
      // A previous return-to-town transition may have changed the store phase
      // without clearing this controller's in-memory started flag.
      if (started && store.getState().phase === GAME_PHASE.TITLE) {
        started = false;
        enemyIndex = 0;
        rewardClaimed = false;
        encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
        currentEncounterIds = null;
      }
      if (started) return { started: false, reason: "already-started" };
      if (floor > unlockedFloors[dungeonId]) {
        return { started: false, reason: "floor-locked" };
      }
      enemyIndex = 0;
      rewardClaimed = false;
      encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
      currentEncounterIds = getFloorEnemyIds(floor, dungeonId, { random });
      return startCurrentEnemy();
    },

    advance() {
      if (!started || store.getState().phase !== GAME_PHASE.VICTORY) {
        return { started: false, reason: "battle-not-won" };
      }
      const ids = getEncounterIds();
      const floorCleared = enemyIndex === ids.length - 1;
      if (floorCleared && !rewardClaimed) {
        return { started: false, reason: "reward-not-claimed" };
      }
      if (floorCleared) {
        if (floor >= getFloorCount(dungeonId)) {
          completedDungeons[dungeonId] = true;
          store.dispatch({
            type: GAME_ACTION.LOG_EVENT,
            category: "progress",
            message: DUNGEON_DEFINITIONS[dungeonId].name + "を制覇！",
          });
          return { started: false, reason: "dungeon-cleared", floor, dungeonId };
        }
        floor += 1;
        unlockedFloors[dungeonId] = Math.max(unlockedFloors[dungeonId], floor);
        store.dispatch({
          type: GAME_ACTION.LOG_EVENT,
          category: "progress",
          message: DUNGEON_DEFINITIONS[dungeonId].name + " " + floor + "階が解放された",
        });
        enemyIndex = 0;
        rewardClaimed = false;
        encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
        currentEncounterIds = getFloorEnemyIds(floor, dungeonId, { random });
      } else {
        enemyIndex += 1;
      }
      return { ...startCurrentEnemy(), floorCleared, floor, enemyNumber: enemyIndex + 1 };
    },

    selectDungeon(nextDungeonId) {
      const state = store.getState();
      if (state.phase !== GAME_PHASE.TITLE || started) {
        return { selected: false, reason: "adventure-already-started" };
      }
      if (!Object.hasOwn(DUNGEON_DEFINITIONS, nextDungeonId)) {
        return { selected: false, reason: "unknown-dungeon" };
      }
      if (unlockedDungeons[nextDungeonId] !== true) {
        return { selected: false, reason: "dungeon-locked" };
      }
      dungeonId = nextDungeonId;
      floor = 1;
      enemyIndex = 0;
      rewardClaimed = false;
      encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
      currentEncounterIds = null;
      store.dispatch({
        type: GAME_ACTION.LOG_EVENT,
        category: "progress",
        message: DUNGEON_DEFINITIONS[dungeonId].name + "を探索先に選択",
      });
      return { selected: true, dungeonId, dungeon: DUNGEON_DEFINITIONS[dungeonId] };
    },

    selectFloor(nextFloor) {
      const state = store.getState();
      if (state.phase !== GAME_PHASE.TITLE || started) {
        return { selected: false, reason: "adventure-already-started" };
      }
      if (!Number.isSafeInteger(nextFloor) || nextFloor < 1 ||
          nextFloor > getFloorCount(dungeonId)) {
        return { selected: false, reason: "invalid-floor" };
      }
      if (nextFloor > unlockedFloors[dungeonId]) {
        return { selected: false, reason: "floor-locked" };
      }
      floor = nextFloor;
      enemyIndex = 0;
      rewardClaimed = false;
      encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
      currentEncounterIds = null;
      store.dispatch({
        type: GAME_ACTION.LOG_EVENT,
        category: "progress",
        message: DUNGEON_DEFINITIONS[dungeonId].name + " " + floor + "階を選択",
      });
      return { selected: true, dungeonId, floor };
    },

    /**
     * Leaving for town abandons only the current floor attempt.
     * The selected floor and each dungeon's unlocked progress remain intact.
     */
    exitToTown() {
      const previous = { started, floor, enemyIndex, rewardClaimed };
      started = false;
      enemyIndex = 0;
      rewardClaimed = false;
      encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
      currentEncounterIds = null;
      if (floor > getFloorCount(dungeonId)) floor = getFloorCount(dungeonId);
      if (previous.started) {
        store.dispatch({
          type: GAME_ACTION.LOG_EVENT,
          category: "progress",
          message: DUNGEON_DEFINITIONS[dungeonId].name + " " + previous.floor + "階への挑戦を中断",
        });
      }
      return { exited: true, ...previous, dungeonId, floor };
    },

    reset() {
      // Used after a defeat: retry the selected floor from its first enemy.
      started = false;
      enemyIndex = 0;
      rewardClaimed = false;
      encounterSetVersion = CURRENT_ENCOUNTER_SET_VERSION;
      currentEncounterIds = null;
    },

    claimFloorReward() {
      const progress = this.getProgress();
      if (!progress.floorCleared) {
        return { claimed: false, reason: "floor-not-cleared" };
      }
      if (rewardClaimed) return { claimed: false, reason: "already-claimed" };
      const { itemId, quantity, gold } = getDungeonFloorReward(floor, dungeonId);
      const encounterIds = getEncounterIds();
      const bossEnemyId = encounterIds.find((enemyId) => {
        const definition = ENEMY_DEFINITIONS[enemyId];
        return definition?.isBoss === true || definition?.isMiniBoss === true;
      }) ?? null;
      const normalEnemyIds = bossEnemyId === null
        ? encounterIds
        : encounterIds.filter((enemyId) => enemyId !== bossEnemyId);
      const bonusDrops = resolveChestMaterialDrops(normalEnemyIds, bossEnemyId, random);
      for (const drop of bonusDrops) {
        store.dispatch({
          type: GAME_ACTION.ADD_ITEM,
          itemId: drop.itemId,
          quantity: drop.quantity,
          sourceLabel: "宝箱から",
        });
      }
      store.dispatch({
        type: GAME_ACTION.ADD_ITEM, itemId, quantity, sourceLabel: "宝箱から",
      });
      store.dispatch({
        type: GAME_ACTION.ADD_GOLD, amount: gold, sourceLabel: "宝箱から",
      });

      // The dungeon clear bonus is awarded once per dungeon, after the final
      // floor's boss treasure is claimed. Ordinary floor rewards remain repeatable.
      const isFirstDungeonClear = floor === getFloorCount(dungeonId) &&
        completedDungeons[dungeonId] !== true;
      const clearReward = isFirstDungeonClear
        ? DUNGEON_DEFINITIONS[dungeonId].clearReward ?? null
        : null;
      if (clearReward) {
        store.dispatch({
          type: GAME_ACTION.ADD_ITEM,
          itemId: clearReward.itemId,
          quantity: clearReward.quantity,
          sourceLabel: "初回制覇報酬",
        });
        if (clearReward.gold > 0) {
          store.dispatch({
            type: GAME_ACTION.ADD_GOLD,
            amount: clearReward.gold,
            sourceLabel: "初回制覇報酬",
          });
        }
      }

      rewardClaimed = true;
      if (floor < getFloorCount(dungeonId)) {
        unlockedFloors[dungeonId] = Math.max(unlockedFloors[dungeonId], floor + 1);
      } else {
        completedDungeons[dungeonId] = true;
      }
      refreshDungeonUnlocks();
      return {
        claimed: true, floor, itemId, quantity, gold, dungeonId,
        bonusDrops,
        firstClearReward: clearReward ? { ...clearReward } : null,
      };
    },

    getSaveData() {
      return {
        dungeonContentVersion: 2,
        dungeonId, floor, enemyIndex, started, rewardClaimed, encounterSetVersion,
        encounterIds: Array.isArray(currentEncounterIds) ? [...currentEncounterIds] : null,
        unlockedFloors: { ...unlockedFloors },
        completedDungeons: { ...completedDungeons },
        unlockedDungeons: { ...unlockedDungeons },
      };
    },

    isValidSaveData(data, savedGameState = store.getState()) {
      if (!isRecord(data)) return false;
      const savedDungeonId = data.dungeonId ?? DEFAULT_DUNGEON_ID;
      if (!Object.hasOwn(DUNGEON_DEFINITIONS, savedDungeonId)) return false;
      const version = data.encounterSetVersion ?? 1;
      const contentVersion = data.dungeonContentVersion ?? 1;
      if (![1, 2].includes(contentVersion)) return false;
      if (!Number.isSafeInteger(data.floor) || data.floor < 1 ||
          !Number.isSafeInteger(data.enemyIndex) || data.enemyIndex < 0 ||
          ![1, 2, 3, 4, CURRENT_ENCOUNTER_SET_VERSION].includes(version) ||
          typeof data.started !== "boolean" || typeof data.rewardClaimed !== "boolean") {
        return false;
      }

      const floors = normalizedProgressMap(
        data.unlockedFloors,
        initialUnlockedFloors,
        (value, id) => Number.isSafeInteger(value) && value >= 1 &&
          value <= getFloorCount(id),
      );
      const cleared = normalizedProgressMap(
        data.completedDungeons,
        initialCompletedDungeons,
        (value) => typeof value === "boolean",
      );
      const unlocked = normalizedUnlockedDungeons(data.unlockedDungeons);
      if (!floors || !cleared || !unlocked) return false;
      if (data.started && unlocked[savedDungeonId] !== true) return false;
      if (version === CURRENT_ENCOUNTER_SET_VERSION &&
          data.floor > getFloorCount(savedDungeonId)) return false;
      if (data.floor > floors[savedDungeonId] && version === CURRENT_ENCOUNTER_SET_VERSION) return false;

      let ids;
      try {
        if (version === CURRENT_ENCOUNTER_SET_VERSION && data.started) {
          if (!isValidFloorEncounterIds(data.floor, savedDungeonId, data.encounterIds)) return false;
          ids = [...data.encounterIds];
        } else if (version === CURRENT_ENCOUNTER_SET_VERSION) {
          if (data.encounterIds !== undefined && data.encounterIds !== null &&
              !isValidFloorEncounterIds(data.floor, savedDungeonId, data.encounterIds)) return false;
          ids = getFloorEnemyIds(data.floor, savedDungeonId, { random: () => 0 });
        } else {
          ids = getEncounterIds(data.floor, version, savedDungeonId);
        }
      } catch {
        return false;
      }
      if (data.enemyIndex >= ids.length) return false;
      if (!data.started) {
        return data.enemyIndex === 0 && !data.rewardClaimed &&
          savedGameState.phase === GAME_PHASE.TITLE &&
          savedGameState.enemy === null &&
          data.floor <= floors[savedDungeonId];
      }
      if (savedGameState.phase === GAME_PHASE.TITLE || !savedGameState.enemy) return false;

      const expected = createEnemy(ids[data.enemyIndex], {
        floor: data.floor,
        dungeonId: savedDungeonId,
        beginnerMode: version === CURRENT_ENCOUNTER_SET_VERSION,
      });
      const actual = savedGameState.enemy;
      const matchesEnemyStats = (candidate) =>
        actual.id === candidate.id &&
        actual.maxHp === candidate.maxHp &&
        actual.attackPower === candidate.attackPower &&
        actual.experienceReward === candidate.experienceReward;
      // Accept an in-progress floor-one battle saved before the beginner
      // modifier shipped; it can finish normally, and later encounters use
      // the new balance.
      const previousFloorOneStats = version === CURRENT_ENCOUNTER_SET_VERSION &&
        data.floor === 1 &&
        DUNGEON_DEFINITIONS[savedDungeonId].beginnerFloorScaling
        ? createEnemy(ids[data.enemyIndex], {
          floor: data.floor, dungeonId: savedDungeonId,
        })
        : null;
      // Keep boss battles saved before the milestone-boss tuning playable.
      const previousBossFloorStats = version === CURRENT_ENCOUNTER_SET_VERSION &&
        expected.isBoss === true
        ? createEnemy(ids[data.enemyIndex], {
          floor: data.floor,
          dungeonId: savedDungeonId,
          beginnerMode: true,
          applyBossFloorScaling: false,
        })
        : null;
      // Former Forest Ruins mini-bosses now appear as normal-rank featured
      // enemies. Preserve an already-running battle saved before that change.
      const previousForestMiniBossStats = version === CURRENT_ENCOUNTER_SET_VERSION &&
        savedDungeonId === "forest-ruins" &&
        data.enemyIndex === ids.length - 1 &&
        data.floor % DUNGEON_DEFINITIONS[savedDungeonId].encounterPlan.majorBossEveryFloors !== 0
        ? createLegacyForestMiniBossEnemy(ids[data.enemyIndex], data.floor)
        : null;
      const candidates = [
        expected, previousFloorOneStats, previousBossFloorStats, previousForestMiniBossStats,
      ].filter(Boolean);
      const matchedExpected = candidates.find(matchesEnemyStats);
      if (!matchedExpected) return false;
      if (version === CURRENT_ENCOUNTER_SET_VERSION &&
          (actual.isBoss !== matchedExpected.isBoss ||
           Boolean(actual.isMiniBoss) !== Boolean(matchedExpected.isMiniBoss) ||
           actual.attackElement !== matchedExpected.attackElement ||
           actual.elementalWeakness !== matchedExpected.elementalWeakness ||
           actual.elementalResistance !== matchedExpected.elementalResistance ||
           JSON.stringify(actual.abilities) !== JSON.stringify(matchedExpected.abilities))) return false;
      if (data.rewardClaimed &&
          (data.enemyIndex !== ids.length - 1 || savedGameState.phase !== GAME_PHASE.VICTORY)) {
        return false;
      }
      return true;
    },

    restoreSaveData(data) {
      if (!this.isValidSaveData(data)) return false;
      dungeonId = data.dungeonId ?? DEFAULT_DUNGEON_ID;
      floor = data.floor;
      enemyIndex = data.enemyIndex;
      started = data.started;
      rewardClaimed = data.rewardClaimed;
      encounterSetVersion = data.encounterSetVersion ?? 1;
      currentEncounterIds = encounterSetVersion === CURRENT_ENCOUNTER_SET_VERSION &&
        Array.isArray(data.encounterIds) ? [...data.encounterIds] : null;
      unlockedFloors = normalizedProgressMap(
        data.unlockedFloors,
        initialUnlockedFloors,
        (value, id) => Number.isSafeInteger(value) && value >= 1 &&
          value <= getFloorCount(id),
      ) ?? initialUnlockedFloors();
      completedDungeons = normalizedProgressMap(
        data.completedDungeons,
        initialCompletedDungeons,
        (value) => typeof value === "boolean",
      ) ?? initialCompletedDungeons();
      unlockedDungeons = normalizedUnlockedDungeons(data.unlockedDungeons) ??
        initialUnlockedDungeons();
      // Before version 2 the cave ended at floor 5. Continue cleared legacy
      // saves from the first newly-added floor instead of marking it complete.
      if ((data.dungeonContentVersion ?? 1) < 2 &&
          completedDungeons["frozen-cavern"] === true) {
        unlockedFloors["frozen-cavern"] = Math.max(unlockedFloors["frozen-cavern"], 6);
        completedDungeons["frozen-cavern"] = false;
      }
      refreshDungeonUnlocks();
      if (started && encounterSetVersion !== CURRENT_ENCOUNTER_SET_VERSION &&
          floor <= getFloorCount(dungeonId)) {
        unlockedFloors[dungeonId] = Math.max(unlockedFloors[dungeonId], floor);
      }
      return true;
    },

    getDungeonInfo() {
      return DUNGEON_DEFINITIONS[dungeonId];
    },

    getUnlockedFloor(targetDungeonId = dungeonId) {
      return Object.hasOwn(unlockedFloors, targetDungeonId)
        ? unlockedFloors[targetDungeonId]
        : null;
    },

    isDungeonCleared(targetDungeonId = dungeonId) {
      return completedDungeons[targetDungeonId] === true;
    },

    getAllProgress() {
      refreshDungeonUnlocks();
      return Object.fromEntries(dungeonIds.map((id) => [id, {
        unlocked: unlockedDungeons[id] === true,
        unlockedFloor: unlockedFloors[id],
        maxFloors: getFloorCount(id),
        cleared: completedDungeons[id],
      }]));
    },

    getProgress() {
      const ids = getEncounterIds();
      const floorCleared = started &&
        store.getState().phase === GAME_PHASE.VICTORY &&
        enemyIndex === ids.length - 1;
      return {
        floor,
        enemyNumber: enemyIndex + 1,
        enemiesPerFloor: ids.length,
        floorCleared,
        started,
        rewardClaimed,
        unlockedFloor: unlockedFloors[dungeonId],
        maxFloors: getFloorCount(dungeonId),
        dungeonCleared: completedDungeons[dungeonId],
      };
    },
  };
}
