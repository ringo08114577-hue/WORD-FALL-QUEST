import test from "node:test";
import assert from "node:assert/strict";
import {
  estimateCraftingDifficulty,
  sortCraftingRecipesByEase,
} from "./crafting-order.js";

const dropTables = {
  slime: [
    { itemId: "soft-gel", chance: 1, minQuantity: 1, maxQuantity: 2 },
    { itemId: "green-thread", chance: 1, minQuantity: 1, maxQuantity: 2 },
  ],
  wolf: [
    { itemId: "wolf-fang", chance: 0.5, minQuantity: 1, maxQuantity: 1 },
  ],
  dragon: [
    { itemId: "dragon-heart", chance: 0.1, minQuantity: 1, maxQuantity: 1 },
  ],
};

const enemyDefinitions = {
  slime: { rank: "normal", encounter: { dungeonIds: ["forest"] } },
  wolf: { rank: "miniBoss", isMiniBoss: true, encounter: { dungeonIds: ["forest"] } },
  dragon: { rank: "boss", isBoss: true, encounter: { dungeonIds: ["forest"] } },
};

test("素材集めとゴールドの負担が小さいレシピから並べる", () => {
  const recipes = [
    ["dragon-gear", { materials: { "dragon-heart": 2 }, gold: 20000 }],
    ["starter-gear", { materials: { "soft-gel": 5 }, gold: 50 }],
    ["wolf-gear", { materials: { "wolf-fang": 3 }, gold: 500 }],
  ];

  const sorted = sortCraftingRecipesByEase(recipes, { dropTables, enemyDefinitions });

  assert.deepEqual(sorted.map(([itemId]) => itemId), [
    "starter-gear",
    "wolf-gear",
    "dragon-gear",
  ]);
});

test("同じ敵から集まる複数素材は同じ周回にまとめて評価する", () => {
  const sameEnemy = {
    materials: { "soft-gel": 6, "green-thread": 6 },
    gold: 100,
  };
  const separateEnemies = {
    materials: { "soft-gel": 6, "wolf-fang": 6 },
    gold: 100,
  };

  assert.ok(
    estimateCraftingDifficulty(sameEnemy, { dropTables, enemyDefinitions }) <
    estimateCraftingDifficulty(separateEnemies, { dropTables, enemyDefinitions }),
  );
});

test("ドロップ先が登録されていない素材を使うレシピは後ろに並ぶ", () => {
  const known = { materials: { "soft-gel": 1 }, gold: 100 };
  const unknown = { materials: { "lost-relic": 1 }, gold: 100 };

  assert.ok(
    estimateCraftingDifficulty(known, { dropTables, enemyDefinitions }) <
    estimateCraftingDifficulty(unknown, { dropTables, enemyDefinitions }),
  );
});

test("並べ替えは元のレシピ配列を変更しない", () => {
  const recipes = [
    ["hard", { materials: { "dragon-heart": 1 }, gold: 1000 }],
    ["easy", { materials: { "soft-gel": 1 }, gold: 100 }],
  ];
  const originalOrder = recipes.map(([itemId]) => itemId);

  sortCraftingRecipesByEase(recipes, { dropTables, enemyDefinitions });

  assert.deepEqual(recipes.map(([itemId]) => itemId), originalOrder);
});
