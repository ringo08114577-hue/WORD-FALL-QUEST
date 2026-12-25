import test from "node:test";
import assert from "node:assert/strict";
import {
  EQUIPMENT_BUILD_DEFINITIONS,
  EQUIPMENT_STAGE_CATALOG,
  EQUIPMENT_STAGE_COUNT,
  EQUIPMENT_TIER_CATALOG,
  EQUIPMENT_TIER_COUNT,
  getEquipmentPowerScore,
  validateEquipmentStageCatalog,
} from "./equipment-progression.js";
import { EQUIPMENT_SLOTS, ITEM_DEFINITIONS } from "./items.js";
import { CRAFTING_RECIPES } from "./data/crafting-recipes.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";

const EXPECTED_SLOT_COUNTS = Object.freeze({
  1: Object.freeze({ weapon: 6, shield: 4, armor: 5, accessory: 3 }),
  2: Object.freeze({ weapon: 4, shield: 3, armor: 4, accessory: 4 }),
  3: Object.freeze({ weapon: 6, shield: 6, armor: 6, accessory: 6 }),
  4: Object.freeze({ weapon: 3, shield: 3, armor: 3, accessory: 3 }),
  5: Object.freeze({ weapon: 3, shield: 3, armor: 3, accessory: 3 }),
  6: Object.freeze({ weapon: 3, shield: 3, armor: 3, accessory: 3 }),
  7: Object.freeze({ weapon: 3, shield: 3, armor: 3, accessory: 3 }),
});

function getExclusiveBossMaterials() {
  const ranksByMaterial = new Map();

  for (const [enemyId, drops] of Object.entries(ENEMY_DROP_TABLES)) {
    const rank = ENEMY_DEFINITIONS[enemyId]?.rank ?? "normal";
    for (const entry of drops) {
      const ranks = ranksByMaterial.get(entry.itemId) ?? new Set();
      ranks.add(rank);
      ranksByMaterial.set(entry.itemId, ranks);
    }
  }

  return new Set(
    [...ranksByMaterial.entries()]
      .filter(([, ranks]) =>
        [...ranks].some(rank => rank === "miniBoss" || rank === "boss") &&
        ![...ranks].some(rank => rank !== "miniBoss" && rank !== "boss")
      )
      .map(([materialId]) => materialId)
  );
}

const EXCLUSIVE_BOSS_MATERIALS = getExclusiveBossMaterials();

function recipeRequiresExclusiveBossMaterial(itemId) {
  return Object.keys(CRAFTING_RECIPES[itemId]?.materials ?? {})
    .some(materialId => EXCLUSIVE_BOSS_MATERIALS.has(materialId));
}

test("T1〜T7の全装備が共通Tランクカタログに登録されている", () => {
  assert.equal(EQUIPMENT_TIER_COUNT, 7);
  assert.equal(EQUIPMENT_STAGE_COUNT, EQUIPMENT_TIER_COUNT);
  assert.strictEqual(EQUIPMENT_STAGE_CATALOG, EQUIPMENT_TIER_CATALOG);

  const allIds = [];
  for (let tier = 1; tier <= EQUIPMENT_TIER_COUNT; tier += 1) {
    const slots = EQUIPMENT_TIER_CATALOG[tier];
    assert.ok(slots, "T" + tier + "のカタログがありません");

    const counts = Object.fromEntries(
      EQUIPMENT_SLOTS.map(slot => [slot, slots[slot].length])
    );
    assert.deepEqual(counts, EXPECTED_SLOT_COUNTS[tier]);
    allIds.push(...Object.values(slots).flat());

    for (const slot of EQUIPMENT_SLOTS) {
      const scores = slots[slot].map(itemId =>
        getEquipmentPowerScore(ITEM_DEFINITIONS[itemId])
      );
      assert.deepEqual(scores, [...scores].sort((a, b) => a - b),
        "T" + tier + "の" + slot + "が性能順に並んでいません");
    }
  }

  assert.equal(allIds.length, 105);
  assert.equal(new Set(allIds).size, allIds.length);
});

test("装備カタログのID・部位・Tランク・特殊能力・5ビルドが有効", () => {
  const result = validateEquipmentStageCatalog();
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.deepEqual(result.errors, []);
  assert.deepEqual(
    Object.keys(EQUIPMENT_BUILD_DEFINITIONS).sort(),
    ["attack", "combo", "defense", "magic", "sustain"],
  );
});

test("すべてのTランクで、同じ装備枠なら前のTより基礎性能が高い", () => {
  for (let tier = 2; tier <= EQUIPMENT_TIER_COUNT; tier += 1) {
    for (const slot of EQUIPMENT_SLOTS) {
      const previousScores = EQUIPMENT_TIER_CATALOG[tier - 1][slot]
        .map(itemId => getEquipmentPowerScore(ITEM_DEFINITIONS[itemId]));
      const currentScores = EQUIPMENT_TIER_CATALOG[tier][slot]
        .map(itemId => getEquipmentPowerScore(ITEM_DEFINITIONS[itemId]));
      const previousMax = Math.max(...previousScores);
      const currentMin = Math.min(...currentScores);

      assert.ok(
        currentMin > previousMax,
        "T" + tier + "の" + slot + "はT" + (tier - 1) + "より強くしてください。" +
        " (T" + tier + "最小 " + currentMin + " / 前T最大 " + previousMax + ")"
      );
    }
  }
});

test("中ボス・大ボス限定素材を使う装備は、同じT・同じ部位の通常素材装備より強い", () => {
  assert.ok(EXCLUSIVE_BOSS_MATERIALS.has("frost-witch-orb"));
  assert.ok(EXCLUSIVE_BOSS_MATERIALS.has("ice-dragon-heart"));
  assert.ok(EXCLUSIVE_BOSS_MATERIALS.has("forest-overlord-heart"));
  assert.ok(EXCLUSIVE_BOSS_MATERIALS.has("worldtree-heart"));

  for (let tier = 1; tier <= EQUIPMENT_TIER_COUNT; tier += 1) {
    for (const slot of EQUIPMENT_SLOTS) {
      const ids = EQUIPMENT_TIER_CATALOG[tier][slot]
        .filter(itemId => CRAFTING_RECIPES[itemId]);
      const bossItems = ids.filter(recipeRequiresExclusiveBossMaterial);
      const ordinaryItems = ids.filter(itemId => !recipeRequiresExclusiveBossMaterial(itemId));
      if (bossItems.length === 0 || ordinaryItems.length === 0) continue;

      const weakestBossItem = Math.min(...bossItems.map(itemId =>
        getEquipmentPowerScore(ITEM_DEFINITIONS[itemId])
      ));
      const strongestOrdinaryItem = Math.max(...ordinaryItems.map(itemId =>
        getEquipmentPowerScore(ITEM_DEFINITIONS[itemId])
      ));

      assert.ok(
        weakestBossItem > strongestOrdinaryItem,
        "T" + tier + "の" + slot + "でボス素材装備が通常素材装備を上回っていません。" +
        " (ボス素材最小 " + weakestBossItem + " / 通常素材最大 " + strongestOrdinaryItem + ")"
      );
    }
  }
});

test("T4以上の全装備レシピに中ボス・大ボス限定素材が必要", () => {
  for (let tier = 4; tier <= EQUIPMENT_TIER_COUNT; tier += 1) {
    for (const itemId of Object.values(EQUIPMENT_TIER_CATALOG[tier]).flat()) {
      const recipe = CRAFTING_RECIPES[itemId];
      assert.ok(recipe, itemId + "のレシピがありません");
      assert.ok(
        recipeRequiresExclusiveBossMaterial(itemId),
        itemId + "は中ボス・大ボス限定素材を必要にしてください"
      );
    }
  }
});

test("鍛冶レシピの素材定義が有効で、作成可能な全装備がTランク登録済み", () => {
  const catalogIds = new Set(
    Object.values(EQUIPMENT_TIER_CATALOG)
      .flatMap(slots => Object.values(slots).flat())
  );
  const equipmentIds = Object.entries(ITEM_DEFINITIONS)
    .filter(([, item]) => EQUIPMENT_SLOTS.includes(item?.slot))
    .map(([itemId]) => itemId);
  const nonCraftableStarterIds = new Set([
    "wooden-sword",
    "apprentice-staff",
    "wooden-shield",
    "iron-sword",
    "leather-armor",
    "copper-charm",
  ]);

  for (const itemId of equipmentIds) {
    assert.ok(catalogIds.has(itemId), itemId + "がTランクカタログにありません");
    if (!nonCraftableStarterIds.has(itemId)) {
      assert.ok(CRAFTING_RECIPES[itemId], itemId + "の鍛冶レシピがありません");
    }
  }

  for (const [itemId, recipe] of Object.entries(CRAFTING_RECIPES)) {
    assert.ok(ITEM_DEFINITIONS[itemId]?.slot, itemId + "の装備定義がありません");
    assert.equal(recipe.itemId, itemId);
    assert.ok(Number.isSafeInteger(recipe.gold) && recipe.gold >= 0);
    assert.ok(Object.keys(recipe.materials).length > 0);
    for (const [materialId, quantity] of Object.entries(recipe.materials)) {
      assert.equal(ITEM_DEFINITIONS[materialId]?.type, "material", itemId + " -> " + materialId);
      assert.ok(Number.isSafeInteger(quantity) && quantity > 0);
    }
  }
});

test("T2の雪明かりの護符は霜魔女の素材を必須にする", () => {
  assert.equal(CRAFTING_RECIPES["snowlight-talisman"].materials["frost-witch-orb"], 1);
  assert.equal(ENEMY_DEFINITIONS["frost-witch"]?.rank, "miniBoss");
  assert.ok(ENEMY_DROP_TABLES["frost-witch"].some(drop =>
    drop.itemId === "frost-witch-orb"
  ));
});

test("T5の装備素材数と制作費は高位周回に見合う", () => {
  for (const itemId of Object.values(EQUIPMENT_TIER_CATALOG[5]).flat()) {
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe.gold >= 6000 && recipe.gold <= 7500,
      itemId + "のT5レシピ費用は6,000〜7,500Gにしてください");
  }
});

test("T6・T7装備は世界樹の心核と精魂を必要とする", () => {
  for (const itemId of Object.values(EQUIPMENT_TIER_CATALOG[6]).flat()) {
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe.materials["worldtree-heart"] >= 16, itemId + "の心核が少なすぎます");
    assert.ok(recipe.materials["worldtree-soul"] >= 3, itemId + "の精魂が少なすぎます");
    assert.ok(recipe.gold >= 30000, itemId + "の制作費が低すぎます");
  }
  for (const itemId of Object.values(EQUIPMENT_TIER_CATALOG[7]).flat()) {
    const recipe = CRAFTING_RECIPES[itemId];
    assert.ok(recipe.materials["worldtree-heart"] >= 26, itemId + "の心核が少なすぎます");
    assert.ok(recipe.materials["worldtree-soul"] >= 5, itemId + "の精魂が少なすぎます");
    assert.ok(recipe.gold >= 42000, itemId + "の制作費が低すぎます");
  }
});

test("中盤装備の素材量を維持し、過度な周回量に戻していない", () => {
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

test("氷結の洞窟T3装備12種類はそれぞれ正しい枠・ビルド・レシピを持つ", () => {
  const frozenTier3 = {
    weapon: ["glacier-edge", "frost-prism-staff", "roc-tempest-edge"],
    shield: ["glacier-titan-aegis", "ice-bison-counter-shield", "azure-crystal-wall"],
    armor: ["eternal-frost-armor", "rime-ghost-robe", "frozen-mammoth-armor"],
    accessory: ["aurora-crown-charm", "crystal-colossus-orb", "frost-hermit-prayer-ring"],
  };

  for (const [slot, ids] of Object.entries(frozenTier3)) {
    for (const itemId of ids) {
      const item = ITEM_DEFINITIONS[itemId];
      assert.equal(item?.equipmentTier, 3, itemId);
      assert.equal(item?.slot, slot, itemId);
      assert.ok(item.equipmentBuilds?.length, itemId + "のビルドがありません");
      assert.ok(CRAFTING_RECIPES[itemId], itemId + "の鍛冶レシピがありません");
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
