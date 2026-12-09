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
 * Chests give bonus materials from every normal enemy and the floor's boss.
 * Normal-enemy chances are 75% of their usual rate; boss chances are 150%.
 * These are independent rolls, so several different materials can drop.
 */
export function resolveChestMaterialDrops(normalEnemyIds, bossEnemyId = null, random = Math.random) {
  if (!Array.isArray(normalEnemyIds)) {
    throw new TypeError("宝箱には雑魚敵IDの配列が必要です。");
  }
  if (bossEnemyId !== null && typeof bossEnemyId !== "string") {
    throw new TypeError("宝箱のボス敵IDが正しくありません。");
  }
  if (typeof random !== "function") {
    throw new TypeError("宝箱のドロップ抽選には乱数関数が必要です。");
  }

  const results = [];
  const roll = () => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("乱数関数は0以上1未満の数値を返してください。");
    }
    return value;
  };
  const addEnemyMaterials = (enemyId, chanceMultiplier) => {
    const table = typeof enemyId === "string" && Object.hasOwn(ENEMY_DROP_TABLES, enemyId)
      ? ENEMY_DROP_TABLES[enemyId]
      : [];
    for (const entry of table) {
      if (roll() >= Math.min(1, entry.chance * chanceMultiplier)) continue;
      const quantityRange = entry.maxQuantity - entry.minQuantity + 1;
      const quantity = entry.minQuantity + Math.floor(roll() * quantityRange);
      results.push({ itemId: entry.itemId, quantity });
    }
  };

  for (const enemyId of normalEnemyIds) {
    addEnemyMaterials(enemyId, 0.75);
  }
  if (bossEnemyId !== null) addEnemyMaterials(bossEnemyId, 1.5);
  return results;
}
