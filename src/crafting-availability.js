/**
 * Show only recipes whose every material can drop from enemies in floors
 * already unlocked by the player. This is based on reachable sources, not
 * current inventory, so repeated farming remains possible.
 */
import { DUNGEON_DEFINITIONS } from "./data/dungeons.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";

function enemyCanAppearOnFloor(enemy, floor, dungeonId) {
  const rule = enemy?.encounter;
  if (!rule || rule.dungeonIds?.includes(dungeonId) !== true) return false;
  if (!Number.isFinite(rule.weight ?? 1) || (rule.weight ?? 1) <= 0) return false;

  if (rule.type === "normal") {
    return Number.isSafeInteger(rule.minFloor) &&
      Number.isSafeInteger(rule.maxFloor) &&
      floor >= rule.minFloor &&
      floor <= rule.maxFloor;
  }

  if (Array.isArray(rule.floors)) return rule.floors.includes(floor);
  return Number.isSafeInteger(rule.minFloor) &&
    floor >= rule.minFloor &&
    (rule.maxFloor === undefined ||
      (Number.isSafeInteger(rule.maxFloor) && floor <= rule.maxFloor));
}

/**
 * @param {Record<string, { materials: Record<string, number> }>} recipes
 * @param {Record<string, { unlockedFloor?: number }>} progressByDungeon
 * @param {object} [options] Test overrides for game catalogs.
 * @returns {Record<string, { materials: Record<string, number> }>}
 */
export function getCraftingRecipesAvailableByUnlockedFloors(
  recipes,
  progressByDungeon,
  {
    dungeonDefinitions = DUNGEON_DEFINITIONS,
    enemyDefinitions = ENEMY_DEFINITIONS,
    dropTables = ENEMY_DROP_TABLES,
  } = {},
) {
  const reachableEnemies = new Set();

  for (const [dungeonId, dungeon] of Object.entries(dungeonDefinitions)) {
    const unlockedFloor = progressByDungeon?.[dungeonId]?.unlockedFloor;
    if (!Number.isSafeInteger(unlockedFloor) || unlockedFloor < 1) continue;
    const maxFloor = Math.min(unlockedFloor, dungeon.floorCount ?? 0);

    for (let floor = 1; floor <= maxFloor; floor += 1) {
      if (!dungeon.encounterPlan) {
        for (const enemyId of dungeon.encounterSets?.[floor - 1] ?? []) {
          reachableEnemies.add(enemyId);
        }
        continue;
      }

      for (const [enemyId, enemy] of Object.entries(enemyDefinitions)) {
        if (enemyCanAppearOnFloor(enemy, floor, dungeonId)) {
          reachableEnemies.add(enemyId);
        }
      }
    }
  }

  const reachableMaterials = new Set();
  for (const enemyId of reachableEnemies) {
    for (const drop of dropTables[enemyId] ?? []) {
      if (typeof drop.itemId === "string") reachableMaterials.add(drop.itemId);
    }
  }

  return Object.fromEntries(Object.entries(recipes).filter(([, recipe]) => {
    const requiredMaterials = Object.keys(recipe?.materials ?? {});
    return requiredMaterials.length > 0 &&
      requiredMaterials.every((materialId) => reachableMaterials.has(materialId));
  }));
}
