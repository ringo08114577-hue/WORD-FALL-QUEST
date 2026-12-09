/**
 * Resolve monster material drops. A random source is injectable for tests.
 */
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";

export function resolveEnemyDrops(enemyId, random = Math.random, {
  isBoss = false,
  isMiniBoss = false,
} = {}) {
  if (typeof random !== "function") {
    throw new TypeError("ドロップ抽選には乱数関数が必要です。");
  }
  const table = typeof enemyId === "string" && Object.hasOwn(ENEMY_DROP_TABLES, enemyId)
    ? ENEMY_DROP_TABLES[enemyId]
    : [];
  const results = [];

  const roll = () => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("乱数関数は0以上1未満の数値を返してください。");
    }
    return value;
  };

  // Keep material rolls unchanged. Recovery items use two independent extra
  // rolls, so they never replace or reduce the existing crafting-material drops.
  for (const entry of table) {
    if (roll() >= entry.chance) continue;
    const quantityRange = entry.maxQuantity - entry.minQuantity + 1;
    const quantity = entry.minQuantity + Math.floor(roll() * quantityRange);
    results.push({ itemId: entry.itemId, quantity });
  }

  if (table.length > 0) {
    const recoveryChances = isBoss
      ? { small: 0.30, large: 0.15 }
      : isMiniBoss
        ? { small: 0.20, large: 0.10 }
        : { small: 0.10, large: 0.05 };

    if (roll() < recoveryChances.small) {
      results.push({ itemId: "small-potion", quantity: 1 });
    }
    if (roll() < recoveryChances.large) {
      results.push({ itemId: "large-potion", quantity: 1 });
    }
  }

  return results;
}


/**
 * Chests have an additional material roll based on the floor's final enemy.
 * Each material keeps its original relative rarity, at 60% of its normal rate.
 */
export function resolveChestMaterialDrops(enemyId, random = Math.random) {
  if (typeof random !== "function") {
    throw new TypeError("宝箱のドロップ抽選には乱数関数が必要です。");
  }
  const table = typeof enemyId === "string" && Object.hasOwn(ENEMY_DROP_TABLES, enemyId)
    ? ENEMY_DROP_TABLES[enemyId]
    : [];
  const results = [];
  for (const entry of table) {
    const chanceRoll = random();
    if (!Number.isFinite(chanceRoll) || chanceRoll < 0 || chanceRoll >= 1) {
      throw new RangeError("乱数関数は0以上1未満の数値を返してください。");
    }
    if (chanceRoll >= entry.chance * 0.6) continue;
    const quantityRoll = random();
    if (!Number.isFinite(quantityRoll) || quantityRoll < 0 || quantityRoll >= 1) {
      throw new RangeError("乱数関数は0以上1未満の数値を返してください。");
    }
    const quantityRange = entry.maxQuantity - entry.minQuantity + 1;
    const quantity = entry.minQuantity + Math.floor(quantityRoll * quantityRange);
    results.push({ itemId: entry.itemId, quantity });
  }
  return results;
}
