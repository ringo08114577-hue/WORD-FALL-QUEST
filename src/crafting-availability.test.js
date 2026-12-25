import test from "node:test";
import assert from "node:assert/strict";
import { getCraftingRecipesAvailableByUnlockedFloors } from "./crafting-availability.js";

const dungeonDefinitions = {
  forest: { floorCount: 4, encounterPlan: { enemiesPerFloor: 3 } },
  ice: {
    floorCount: 2,
    encounterSets: [
      ["ice-wolf", "ice-golem"],
      ["ice-dragon"],
    ],
  },
};

const enemyDefinitions = {
  slime: {
    encounter: {
      type: "normal", dungeonIds: ["forest"],
      minFloor: 1, maxFloor: 2, weight: 1,
    },
  },
  goblin: {
    encounter: {
      type: "normal", dungeonIds: ["forest"],
      minFloor: 1, maxFloor: 4, weight: 1,
    },
  },
  orc: {
    encounter: {
      type: "normal", dungeonIds: ["forest"],
      minFloor: 3, maxFloor: 4, weight: 1,
    },
  },
  guardian: {
    encounter: {
      type: "miniBoss", dungeonIds: ["forest"],
      floors: [2], weight: 1,
    },
  },
};

const dropTables = {
  slime: [{ itemId: "slime-gel", chance: 1 }],
  goblin: [{ itemId: "goblin-cloth", chance: 1 }],
  orc: [{ itemId: "orc-fang", chance: 1 }],
  guardian: [{ itemId: "guardian-core", chance: 1 }],
  "ice-wolf": [{ itemId: "ice-wolf-fang", chance: 1 }],
  "ice-golem": [{ itemId: "frozen-ore", chance: 1 }],
  "ice-dragon": [{ itemId: "ice-dragon-scale", chance: 1 }],
};

const recipes = {
  "starter-charm": {
    materials: { "slime-gel": 1, "goblin-cloth": 1 },
  },
  "floor-two-ward": {
    materials: { "slime-gel": 1, "guardian-core": 1 },
  },
  "floor-three-blade": {
    materials: { "orc-fang": 1, "goblin-cloth": 1 },
  },
  "ice-wolf-boots": {
    materials: { "ice-wolf-fang": 1, "frozen-ore": 1 },
  },
  "ice-dragon-armor": {
    materials: { "ice-wolf-fang": 1, "ice-dragon-scale": 1 },
  },
  "unknown-material-gear": {
    materials: { "slime-gel": 1, "missing-relic": 1 },
  },
};

test("unlocked floors control which normal and mini-boss materials can appear in recipes", () => {
  const available = getCraftingRecipesAvailableByUnlockedFloors(
    recipes,
    { forest: { unlockedFloor: 2 }, ice: { unlockedFloor: 1 } },
    { dungeonDefinitions, enemyDefinitions, dropTables },
  );

  assert.deepEqual(Object.keys(available), [
    "starter-charm",
    "floor-two-ward",
    "ice-wolf-boots",
  ]);
});

test("unlocking a later floor reveals recipes that need that floor's enemy materials", () => {
  const available = getCraftingRecipesAvailableByUnlockedFloors(
    recipes,
    { forest: { unlockedFloor: 3 }, ice: { unlockedFloor: 2 } },
    { dungeonDefinitions, enemyDefinitions, dropTables },
  );

  assert.deepEqual(Object.keys(available), [
    "starter-charm",
    "floor-two-ward",
    "floor-three-blade",
    "ice-wolf-boots",
    "ice-dragon-armor",
  ]);
});

test("unknown materials and dungeons without unlocked progress do not unlock recipes", () => {
  const available = getCraftingRecipesAvailableByUnlockedFloors(
    recipes,
    {},
    { dungeonDefinitions, enemyDefinitions, dropTables },
  );

  assert.deepEqual(available, {});
});


test("氷結の洞窟は解放階層に応じて新装備レシピを鍛冶屋に表示する", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const early = getCraftingRecipesAvailableByUnlockedFloors(
    CRAFTING_RECIPES,
    { "frozen-cavern": { unlockedFloor: 3 } },
  );
  assert.ok(early["frostwing-twinblades"]);
  assert.ok(early["snowlight-talisman"]);
  assert.equal(early["frosttail-cloak"], undefined);

  const mid = getCraftingRecipesAvailableByUnlockedFloors(
    CRAFTING_RECIPES,
    { "frozen-cavern": { unlockedFloor: 8 } },
  );
  assert.ok(mid["frosttail-cloak"]);
  assert.ok(mid["glacier-edge"]);
  assert.equal(mid["frost-prism-staff"], undefined);

  const deep = getCraftingRecipesAvailableByUnlockedFloors(
    CRAFTING_RECIPES,
    { "frozen-cavern": { unlockedFloor: 15 } },
  );
  assert.ok(deep["frost-prism-staff"]);
  assert.ok(deep["glacier-titan-aegis"]);
});
