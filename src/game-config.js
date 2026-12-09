/**
 * Global gameplay balance. Dungeon-specific encounter and reward values are
 * stored with each dungeon in ./data/dungeons.js.
 */
import { DEFAULT_DUNGEON_ID, DUNGEON_DEFINITIONS } from "./data/dungeons.js";

const defaultReward = DUNGEON_DEFINITIONS[DEFAULT_DUNGEON_ID].reward;

export const GAME_CONFIG = Object.freeze({
  player: Object.freeze({
    startingMaxHp: 100,
    startingAttackPower: 20,
    startingMagicPower: 20,
  }),
  progression: Object.freeze({
    experiencePerLevel: 100,
    hpPerLevel: 80,
    attackPowerPerLevel: 10,
    magicPowerPerLevel: 10,
  }),
  enemyScaling: Object.freeze({
    // Floor 1 is the baseline. Growth stays gradual so player progression
    // and equipment can keep pace through the 15-floor Forest Ruins.
    hpMultiplierPerFloor: 1.12,
    attackPowerMultiplierPerFloor: 1.08,
    experiencePerFloor: 5,
  }),
  // Compatibility view for existing balance screens/tests. The source of
  // truth is the selected dungeon's reward block, not this derived object.
  dungeon: Object.freeze({
    baseFloorGold: defaultReward.baseGold,
    goldPerFloor: defaultReward.goldPerFloor,
    floorRewardQuantity: defaultReward.itemQuantity,
    oddFloorRewardItemId: defaultReward.oddFloorItemId,
    evenFloorRewardItemId: defaultReward.evenFloorItemId,
  }),
});

export function getDungeonFloorReward(floor, dungeonId = DEFAULT_DUNGEON_ID) {
  if (!Number.isSafeInteger(floor) || floor < 1) {
    throw new TypeError("floorは1以上の整数にしてください。");
  }
  const dungeon = Object.hasOwn(DUNGEON_DEFINITIONS, dungeonId)
    ? DUNGEON_DEFINITIONS[dungeonId]
    : null;
  if (!dungeon) throw new RangeError("登録されていないダンジョンです: " + dungeonId);

  const reward = dungeon.reward;
  return Object.freeze({
    itemId: floor % 2 === 1 ? reward.oddFloorItemId : reward.evenFloorItemId,
    quantity: reward.itemQuantity,
    gold: reward.baseGold + floor * reward.goldPerFloor,
  });
}

/** Calculate a one-time gold reward when an enemy is defeated. */
export function getEnemyGoldReward(enemy) {
  const experience = enemy?.experienceReward;
  if (!Number.isSafeInteger(experience) || experience <= 0) return 0;
  const goldMultiplier = 1.25;
  if (enemy.isBoss === true) return Math.ceil((15 + experience * 0.15) * goldMultiplier);
  if (enemy.isMiniBoss === true) return Math.ceil((8 + experience * 0.12) * goldMultiplier);
  return Math.ceil((2 + experience * 0.08) * goldMultiplier);
}
