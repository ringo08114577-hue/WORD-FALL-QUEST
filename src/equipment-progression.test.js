import test from "node:test";
import assert from "node:assert/strict";
import {
  EQUIPMENT_BUILD_DEFINITIONS,
  EQUIPMENT_STAGE_CATALOG,
  EQUIPMENT_STAGE_COUNT,
  validateEquipmentStageCatalog,
} from "./equipment-progression.js";

test("装備進行は7段階で、第1段階に各部位3種類ずつ登録されている", () => {
  assert.equal(EQUIPMENT_STAGE_COUNT, 7);
  const tier = EQUIPMENT_STAGE_CATALOG[1];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
});

test("第1段階の装備ID・部位・5ビルドの割り当てがすべて有効", () => {
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.deepEqual(result.errors, []);
  assert.deepEqual(
    Object.keys(EQUIPMENT_BUILD_DEFINITIONS).sort(),
    ["attack", "combo", "defense", "magic", "sustain"],
  );
});

test("第2段階も各装備部位3種類、合計12種類で5ビルドを網羅する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[2];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第2段階の装備はすべて作成レシピと有効な素材を持つ", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[2]).flat()) {
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});

test("第3段階も各装備部位3種類、合計12種類で5ビルドを網羅する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[3];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第3段階装備はすべてレシピ付きで、素材と特殊能力が登録済み", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[3]).flat()) {
    const item = ITEM_DEFINITIONS[itemId];
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    if (item.specialAbility?.id) {
      assert.ok(EQUIPMENT_ABILITY_EFFECTS[item.specialAbility.id], itemId + "の特殊能力がありません");
    }
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});

test("第4段階は各装備部位3種類・合計12種類で5ビルドに対応する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[4];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第4段階装備には素材レシピと登録済み特殊能力がある", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[4]).flat()) {
    const item = ITEM_DEFINITIONS[itemId];
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    if (item.specialAbility?.id) {
      assert.ok(EQUIPMENT_ABILITY_EFFECTS[item.specialAbility.id], itemId + "の特殊能力がありません");
    }
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});

test("第5段階も各装備部位3種類・合計12種類で5ビルドを網羅する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[5];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第5段階装備はすべて高位素材のレシピと登録済み特殊能力を持つ", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[5]).flat()) {
    const item = ITEM_DEFINITIONS[itemId];
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    if (item.specialAbility?.id) {
      assert.ok(EQUIPMENT_ABILITY_EFFECTS[item.specialAbility.id], itemId + "の特殊能力がありません");
    }
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
    assert.ok(recipe.gold >= 17000, itemId + "は第5段階として作成費用が低すぎます");
  }
});

test("第6段階は各装備部位3種類・合計12種類で5ビルドを網羅する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[6];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第6段階装備はすべて世界樹の心核・精魂を使う最高難度レシピを持つ", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[6]).flat()) {
    const item = ITEM_DEFINITIONS[itemId];
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    assert.ok(recipe.materials["worldtree-heart"] >= 16, itemId + "の心核が少なすぎます");
    assert.ok(recipe.materials["worldtree-soul"] >= 3, itemId + "の精魂が少なすぎます");
    assert.ok(recipe.gold >= 30000, itemId + "の制作費が低すぎます");
    if (item.specialAbility?.id) {
      assert.ok(EQUIPMENT_ABILITY_EFFECTS[item.specialAbility.id], itemId + "の特殊能力がありません");
    }
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});

test("第7段階は各装備部位3種類・合計12種類で5ビルドを網羅する", () => {
  const tier = EQUIPMENT_STAGE_CATALOG[7];
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\\n"));
  assert.deepEqual(result.errors, []);
});

test("第7段階の全装備は世界樹の心核と希少な精魂を大量に使う最終レシピを持つ", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");
  for (const itemId of Object.values(EQUIPMENT_STAGE_CATALOG[7]).flat()) {
    const item = ITEM_DEFINITIONS[itemId];
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe, itemId + "のレシピがありません");
    assert.equal(recipe.itemId, itemId);
    assert.ok(recipe.materials["worldtree-heart"] >= 26, itemId + "の心核が少なすぎます");
    assert.ok(recipe.materials["worldtree-soul"] >= 5, itemId + "の精魂が少なすぎます");
    assert.ok(recipe.gold >= 42000, itemId + "の制作費が低すぎます");
    if (item.specialAbility?.id) {
      assert.ok(EQUIPMENT_ABILITY_EFFECTS[item.specialAbility.id], itemId + "の特殊能力がありません");
    }
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});
