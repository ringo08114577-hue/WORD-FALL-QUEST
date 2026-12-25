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

test("序盤ボス装備は段階1相当の性能と周回量に調整されている", async () => {
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const { EQUIPMENT_ABILITY_EFFECTS } = await import("./data/equipment-abilities.js");

  assert.equal(ITEM_DEFINITIONS["grandvel-shield"].defenseBonus, 20);
  assert.equal(ITEM_DEFINITIONS["grandvel-shield"].maxHpBonus, 50);
  assert.equal(EQUIPMENT_ABILITY_EFFECTS.grandvel.damageReduction, 0.05);
  assert.equal(EQUIPMENT_ABILITY_EFFECTS.grandvel.lowHpDamageReduction, 0.03);

  assert.equal(ITEM_DEFINITIONS["morgal-blade"].attackBonus, 30);
  assert.equal(EQUIPMENT_ABILITY_EFFECTS.morgal.damageBonus, 0.06);

  assert.equal(ITEM_DEFINITIONS["loggar-armor"].defenseBonus, 26);
  assert.equal(ITEM_DEFINITIONS["loggar-armor"].maxHpBonus, 160);
  assert.equal(EQUIPMENT_ABILITY_EFFECTS.loggar.healBonus, 0.08);

  assert.deepEqual(CRAFTING_RECIPES["forest-dragon-sword"].materials, {
    "forest-dragon-scale": 6,
    "forest-dragon-heart": 1,
  });
  assert.equal(CRAFTING_RECIPES["forest-dragon-sword"].gold, 350);
  for (const itemId of ["grandvel-shield", "morgal-blade", "loggar-armor", "volgrif-charm"]) {
    assert.ok(CRAFTING_RECIPES[itemId], itemId + "のレシピがありません");
    const totalMaterials = Object.values(CRAFTING_RECIPES[itemId].materials)
      .reduce((sum, quantity) => sum + quantity, 0);
    assert.ok(totalMaterials <= 20, itemId + "の素材必要数が多すぎます");
  }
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
    assert.ok(recipe.gold >= 6000 && recipe.gold <= 7500,
      itemId + "の第5段階レシピ費用は6,000〜7,500Gにしてください");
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


test("段階2〜4の装備素材は中盤の周回負担を抑え、段階5以降の素材量は維持する", async () => {
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");

  assert.equal(CRAFTING_RECIPES["wolfstep-mantle"].materials["ice-wolf-fur"], 12);
  assert.equal(CRAFTING_RECIPES["wolfstep-mantle"].materials["frozen-ore"], 6);
  assert.equal(CRAFTING_RECIPES["ice-dragon-aegis"].materials["ice-wolf-fur"], 10);

  assert.equal(CRAFTING_RECIPES["crystal-mantis-blade"].materials["crystal-mantis-shell"], 10);
  assert.equal(CRAFTING_RECIPES["crystal-mantis-ward"].materials["crystal-mantis-shell"], 15);
  assert.equal(CRAFTING_RECIPES["mist-serpent-charm"].materials["mist-serpent-scale"], 10);
  assert.equal(CRAFTING_RECIPES["thornfang-greatblade"].materials["ancient-forest-bark"], 12);

  assert.equal(CRAFTING_RECIPES["overlord-edge"].materials["forest-overlord-scale"], 8);
  assert.equal(CRAFTING_RECIPES["astral-seed-staff"].materials["spirit-guardian-cloth"], 12);
  assert.equal(CRAFTING_RECIPES["worldroot-plate"].materials["root-tortoise-shell"], 14);

  assert.equal(CRAFTING_RECIPES["moonflare-lance"].materials["ancient-forest-bark"], 55);
  assert.equal(CRAFTING_RECIPES["root-tortoise-wall"].materials["root-tortoise-shell"], 45);
  assert.equal(CRAFTING_RECIPES["spirit-star-staff"].materials["spirit-guardian-cloth"], 50);
});


test("氷結の洞窟T3も各装備部位3種類ずつ、合計12種類のレシピを持つ", async () => {
  const { ITEM_DEFINITIONS } = await import("./items.js");
  const { CRAFTING_RECIPES } = await import("./data/crafting-recipes.js");
  const tier = {
    weapon: ["glacier-edge", "frost-prism-staff", "roc-tempest-edge"],
    shield: ["glacier-titan-aegis", "ice-bison-counter-shield", "azure-crystal-wall"],
    armor: ["eternal-frost-armor", "rime-ghost-robe", "frozen-mammoth-armor"],
    accessory: ["aurora-crown-charm", "crystal-colossus-orb", "frost-hermit-prayer-ring"],
  };
  assert.deepEqual(
    Object.fromEntries(Object.entries(tier).map(([slot, ids]) => [slot, ids.length])),
    { weapon: 3, shield: 3, armor: 3, accessory: 3 },
  );
  assert.equal(Object.values(tier).flat().length, 12);

  for (const [slot, ids] of Object.entries(tier)) {
    for (const itemId of ids) {
      const item = ITEM_DEFINITIONS[itemId];
      const recipe = CRAFTING_RECIPES[itemId];
      assert.equal(item?.equipmentTier, 3, itemId);
      assert.equal(item?.slot, slot, itemId);
      assert.ok(item.equipmentBuilds?.length, itemId + "のビルドがありません");
      assert.ok(recipe, itemId + "の鍛冶レシピがありません");
      for (const [materialId, quantity] of Object.entries(recipe.materials)) {
        assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
        assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
      }
    }
  }

  const newMaterials = [
    "frost-hermit-shell", "blizzard-harpy-feather", "ice-bison-horn", "rime-ghost-veil",
    "azure-golem-core", "frozen-mammoth-tusk", "ice-storm-roc-feather", "crystal-colossus-heart",
  ];
  for (const materialId of newMaterials) {
    assert.ok(Object.values(CRAFTING_RECIPES).some(recipe =>
      Object.hasOwn(recipe.materials, materialId)
    ), materialId + "がどのレシピにも使われていません");
  }
});
