/**
 * Stable equipment recipe ordering based on approximate farming effort.
 * Materials that drop from the same enemy are grouped because they can be
 * collected during the same run.
 */
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { EQUIPMENT_SLOTS, ITEM_DEFINITIONS } from "./items.js";

function expectedDropQuantity(drop) {
  const min = Number.isFinite(drop.minQuantity) ? drop.minQuantity : 1;
  const max = Number.isFinite(drop.maxQuantity) ? drop.maxQuantity : min;
  return Math.max(0, drop.chance) * (min + max) / 2;
}

function enemyDifficultyMultiplier(enemy) {
  if (enemy?.isBoss || enemy?.rank === "boss") return 2;
  if (enemy?.isMiniBoss || enemy?.rank === "miniBoss") return 1.5;
  return 1;
}

export function estimateCraftingDifficulty(recipe, {
  dropTables = ENEMY_DROP_TABLES,
  enemyDefinitions = ENEMY_DEFINITIONS,
} = {}) {
  if (!recipe || !recipe.materials || !Number.isFinite(recipe.gold)) {
    return Number.POSITIVE_INFINITY;
  }

  const effortByEnemy = new Map();
  let unknownMaterialEffort = 0;

  for (const [materialId, required] of Object.entries(recipe.materials)) {
    let bestSource = null;

    for (const [enemyId, drops] of Object.entries(dropTables)) {
      const drop = drops.find((entry) => entry.itemId === materialId);
      if (!drop) continue;

      const yieldPerWin = expectedDropQuantity(drop);
      if (yieldPerWin <= 0) continue;

      const enemy = enemyDefinitions[enemyId];
      const availabilityMultiplier = enemy?.encounter ? 1 : 2.5;
      const effort = required / yieldPerWin *
        enemyDifficultyMultiplier(enemy) * availabilityMultiplier;

      if (!bestSource || effort < bestSource.effort) {
        bestSource = { enemyId, effort };
      }
    }

    if (bestSource) {
      effortByEnemy.set(
        bestSource.enemyId,
        Math.max(effortByEnemy.get(bestSource.enemyId) ?? 0, bestSource.effort),
      );
    } else {
      // Keep recipes with materials that have no registered drop source last.
      unknownMaterialEffort += required * 25;
    }
  }

  const farmingEffort = [...effortByEnemy.values()]
    .reduce((total, effort) => total + effort, 0);

  // Gold is part of crafting effort too, but should not outweigh rare drops.
  const goldEffort = recipe.gold / 10000;
  const materialVarietyEffort = Object.keys(recipe.materials).length * 0.25;
  return farmingEffort + unknownMaterialEffort + goldEffort + materialVarietyEffort;
}

export function sortCraftingRecipesByEase(entries, options = {}) {
  return entries
    .map((entry, index) => ({
      entry,
      index,
      score: estimateCraftingDifficulty(entry[1], options),
      gold: entry[1]?.gold ?? Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) =>
      a.score - b.score ||
      a.gold - b.gold ||
      a.index - b.index
    )
    .map(({ entry }) => entry);
}


/**
 * Sort equipment in progression order. Untiered legacy items appear before
 * Tier I; within each tier, equipment follows weapon, shield, armor, accessory.
 * The original order is retained for items in the same tier and slot.
 */
export function sortCraftingRecipesByTier(entries, {
  itemDefinitions = ITEM_DEFINITIONS,
} = {}) {
  return entries
    .map((entry, index) => {
      const item = itemDefinitions?.[entry[0]];
      const tier = item
        ? (Number.isSafeInteger(item.equipmentTier) && item.equipmentTier > 0
          ? item.equipmentTier
          : 0)
        : Number.POSITIVE_INFINITY;
      const slotIndex = EQUIPMENT_SLOTS.indexOf(item?.slot);
      return {
        entry,
        index,
        tier,
        slotIndex: slotIndex === -1 ? Number.POSITIVE_INFINITY : slotIndex,
      };
    })
    .sort((a, b) =>
      a.tier - b.tier ||
      a.slotIndex - b.slotIndex ||
      a.index - b.index
    )
    .map(({ entry }) => entry);
}
