import test from "node:test";
import assert from "node:assert/strict";
import { getEquipmentSpecialEffects, EQUIPMENT_BUILD_SYNERGIES } from "./equipment-abilities.js";
import { ITEM_DEFINITIONS } from "./items.js";

test("中ボスと大ボスの装備は個別の特殊能力を持つ", () => {
  const effects = getEquipmentSpecialEffects({ weapon: "morgal-blade" });
  assert.ok(effects.abilityIds.includes("morgal"));
  assert.equal(effects.damageMultiplier, 1.18);
});

test("条件付き能力はHPと連続正解数に応じて変化する", () => {
  const lowHp = getEquipmentSpecialEffects(
    { accessory: "moon-stag-talisman" }, { hp: 30, maxHp: 100 },
  );
  assert.ok(lowHp.damageMultiplier > 1);
  assert.ok(lowHp.healMultiplier > 1);

  const streak = getEquipmentSpecialEffects(
    { weapon: "shadow-wolf-edge" }, { wordStreak: 5 },
  );
  assert.equal(streak.damageMultiplier, 1.2);
});

test("対応する装備を同時に装備すると共鳴効果が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    shield: "grandvel-shield",
    armor: "spirit-guardian-armor",
  });
  assert.ok(effects.activeSynergies.includes("大地の共鳴"));
  assert.ok(effects.damageReduction >= 0.26);
  assert.equal(EQUIPMENT_BUILD_SYNERGIES.length, 13);
});

test("全ての数値効果は安全な上限に制限される", () => {
  const effects = getEquipmentSpecialEffects({
    weapon: "volgrif-charm",
    shield: "thorn-queen-aegis",
    armor: "worldtree-guardian-charm",
    accessory: "mist-serpent-charm",
  });
  assert.ok(effects.damageReduction <= 0.65);
  assert.ok(effects.counterChance <= 0.60);
  assert.ok(effects.evadeChance <= 0.60);
  assert.ok(effects.healMultiplier <= 2);
});


test("全ての装備共鳴は異なる装備枠の組み合わせで発動できる", () => {
  const representativeItems = {
    grandvel: "grandvel-shield",
    morgal: "morgal-blade",
    loggar: "loggar-armor",
    volgrif: "volgrif-charm",
    "elder-ent": "elder-ent-robe",
    "thorn-queen": "thorn-queen-aegis",
    "crystal-mantis": "crystal-mantis-blade",
    "mist-serpent": "mist-serpent-charm",
    "moon-stag": "moon-stag-talisman",
    "shadow-wolf": "shadow-wolf-edge",
    "root-tortoise": "root-tortoise-wall",
    "spirit-guardian": "spirit-guardian-armor",
    "forest-dragon": "forest-dragon-sword",
    "forest-overlord": "forest-overlord-armor",
    "worldtree-guardian": "worldtree-guardian-charm",
    "worldtree-oracle": "worldtree-oracle-staff",
    "worldtree-aegis": "worldtree-aegis",
    "eternal-root-mail": "eternal-root-mail",
    "origin-worldtree-blade": "origin-worldtree-blade",
    "genesis-root-aegis": "genesis-root-aegis",
    "life-blossom-robe": "life-blossom-robe",
    "origin-core-diadem": "origin-core-diadem",
    "endless-worldtree-glaive": "endless-worldtree-glaive",
    "infinite-world-seal": "infinite-world-seal",
  };
  for (const synergy of EQUIPMENT_BUILD_SYNERGIES) {
    const slots = synergy.requires.map((abilityId) =>
      ITEM_DEFINITIONS[representativeItems[abilityId]].slot
    );
    assert.equal(new Set(slots).size, slots.length, synergy.name + " は同じ枠を要求している");
  }
});

test("第5段階の魔狼と月光聖獣を組み合わせると月影狩猟の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    weapon: "shadow-wolf-edge",
    accessory: "moon-stag-talisman",
  });
  assert.ok(effects.activeSynergies.includes("月影狩猟の共鳴"));
  assert.ok(effects.damageMultiplier >= 1.10);
  assert.ok(effects.criticalRateBonus >= 5);
});

test("第5段階の古亀と森霊守護者を組み合わせると古森守護の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    shield: "root-tortoise-wall",
    armor: "spirit-guardian-armor",
  });
  assert.ok(effects.activeSynergies.includes("古森守護の共鳴"));
  assert.ok(effects.damageReduction >= 0.30);
  assert.ok(effects.healMultiplier >= 1.25);
});

test("第6段階の世界樹武器と核飾りで世界樹の託宣共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    weapon: "worldtree-oracle-staff",
    accessory: "worldtree-guardian-charm",
  });
  assert.ok(effects.activeSynergies.includes("世界樹の託宣共鳴"));
  assert.ok(effects.elementalDamageBonus >= 0.32);
  assert.ok(effects.weaknessDamageBonus >= 0.26);
});

test("第6段階の世界樹盾と核飾りで世界樹の聖域共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    shield: "worldtree-aegis",
    accessory: "worldtree-guardian-charm",
  });
  assert.ok(effects.activeSynergies.includes("世界樹の聖域共鳴"));
  assert.ok(effects.damageReduction >= 0.23);
  assert.ok(effects.wordHealRatio >= 0.065);
});

test("第6段階の神樹鎧と核飾りで永劫森羅の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    armor: "eternal-root-mail",
    accessory: "worldtree-guardian-charm",
  });
  assert.ok(effects.activeSynergies.includes("永劫森羅の共鳴"));
  assert.ok(effects.damageReduction >= 0.43);
  assert.ok(effects.healMultiplier >= 1.37);
});

test("第7段階の神剣と創世盾で世界樹創世の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    weapon: "origin-worldtree-blade",
    shield: "genesis-root-aegis",
  });
  assert.ok(effects.activeSynergies.includes("世界樹創世の共鳴"));
  assert.ok(effects.damageMultiplier >= 1.34);
  assert.ok(effects.damageReduction >= 0.29);
});

test("第7段階の生命法衣と原初冠飾りで永遠生命の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    armor: "life-blossom-robe",
    accessory: "origin-core-diadem",
  });
  assert.ok(effects.activeSynergies.includes("永遠生命の共鳴"));
  assert.ok(effects.healMultiplier >= 1.39);
  assert.ok(effects.wordHealRatio >= 0.06);
});

test("第7段階の雷嵐刃と無限連環印で無限雷嵐の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    weapon: "endless-worldtree-glaive",
    accessory: "infinite-world-seal",
  }, { wordStreak: 8 });
  assert.ok(effects.activeSynergies.includes("無限雷嵐の共鳴"));
  assert.ok(effects.damageMultiplier >= 1.80);
});
