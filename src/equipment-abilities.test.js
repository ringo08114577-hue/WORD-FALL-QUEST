import test from "node:test";
import assert from "node:assert/strict";
import { getEquipmentSpecialEffects, EQUIPMENT_BUILD_SYNERGIES } from "./equipment-abilities.js";
import { ITEM_DEFINITIONS } from "./items.js";

test("中ボスと大ボスの装備は個別の特殊能力を持つ", () => {
  const effects = getEquipmentSpecialEffects({ weapon: "morgal-blade" });
  assert.ok(effects.abilityIds.includes("morgal"));
  assert.equal(effects.damageMultiplier, 1.06);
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
  assert.equal(streak.damageMultiplier, 1.125);
});

test("対応する装備を同時に装備すると共鳴効果が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    shield: "grandvel-shield",
    armor: "spirit-guardian-armor",
  });
  assert.ok(effects.activeSynergies.includes("大地の共鳴"));
  assert.ok(effects.damageReduction >= 0.12);
  assert.equal(EQUIPMENT_BUILD_SYNERGIES.length, 16);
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
    frostwing: "frostwing-twinblades",
    snowlight: "snowlight-talisman",
    frosttail: "frosttail-cloak",
    "glacier-edge": "glacier-edge",
    "eternal-frost": "eternal-frost-armor",
    "aurora-crown": "aurora-crown-charm",
    "frost-prism": "frost-prism-staff",
    "glacier-ward": "glacier-titan-aegis",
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
  assert.ok(effects.damageMultiplier >= 1.06);
  assert.ok(effects.criticalRateBonus >= 3);
});

test("第5段階の古亀と森霊守護者を組み合わせると古森守護の共鳴が発動する", () => {
  const effects = getEquipmentSpecialEffects({
    shield: "root-tortoise-wall",
    armor: "spirit-guardian-armor",
  });
  assert.ok(effects.activeSynergies.includes("古森守護の共鳴"));
  assert.ok(effects.damageReduction >= 0.20);
  assert.ok(effects.healMultiplier >= 1.16);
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
  assert.ok(effects.damageMultiplier > 1.33);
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


test("氷結の洞窟の新装備は会心・回避・回復・属性の各効果を持つ", () => {
  const attack = getEquipmentSpecialEffects({ weapon: "frostwing-twinblades" });
  assert.equal(attack.criticalRateBonus, 8);
  assert.equal(attack.criticalDamageBonus, 0.15);

  const evade = getEquipmentSpecialEffects({ armor: "frosttail-cloak" });
  assert.equal(evade.evadeChance, 0.10);
  assert.equal(evade.evadeDamageMultiplier, 0.45);

  const sustain = getEquipmentSpecialEffects({ accessory: "snowlight-talisman" });
  assert.equal(sustain.healMultiplier, 1.10);
  assert.equal(sustain.wordHealRatio, 0.015);

  const magic = getEquipmentSpecialEffects({ weapon: "frost-prism-staff" });
  assert.equal(magic.elementalDamageBonus, 0.09);
  assert.equal(magic.weaknessDamageBonus, 0.07);
});

test("氷装備を組み合わせると氷狼・雪明かり・絶冬の共鳴が発動する", () => {
  const hunt = getEquipmentSpecialEffects({
    weapon: "frostwing-twinblades",
    armor: "frosttail-cloak",
  });
  assert.ok(hunt.activeSynergies.includes("氷狼狩りの共鳴"));
  assert.equal(hunt.criticalRateBonus, 13);

  const snow = getEquipmentSpecialEffects({
    accessory: "snowlight-talisman",
    weapon: "frost-prism-staff",
  });
  assert.ok(snow.activeSynergies.includes("雪明かりの共鳴"));
  assert.ok(Math.abs(snow.elementalDamageBonus - 0.14) < 1e-9);
  assert.ok(Math.abs(snow.wordHealRatio - 0.025) < 1e-9);

  const winter = getEquipmentSpecialEffects({
    weapon: "glacier-edge",
    armor: "eternal-frost-armor",
    accessory: "aurora-crown-charm",
  });
  assert.ok(winter.activeSynergies.includes("絶冬三宝の共鳴"));
  assert.ok(Math.abs(winter.damageMultiplier - 1.14) < 1e-9);
  assert.ok(Math.abs(winter.elementalDamageBonus - 0.22) < 1e-9);
  assert.equal(winter.damageReduction, 0.10);
});


test("氷結の洞窟T3装備は森T3と同程度の固有効果に調整されている", () => {
  const combo = getEquipmentSpecialEffects({ weapon: "roc-tempest-edge" }, { wordStreak: 8 });
  assert.equal(combo.damageMultiplier, 1.20);

  const counter = getEquipmentSpecialEffects({ shield: "ice-bison-counter-shield" });
  assert.equal(counter.counterChance, 0.16);
  assert.equal(counter.counterDamageRatio, 0.60);

  const evade = getEquipmentSpecialEffects({ armor: "rime-ghost-robe" });
  assert.equal(evade.evadeChance, 0.12);
  assert.equal(evade.evadeDamageMultiplier, 0.45);

  const guard = getEquipmentSpecialEffects({ armor: "frozen-mammoth-armor" });
  assert.equal(guard.damageReduction, 0.12);

  const healing = getEquipmentSpecialEffects({ accessory: "frost-hermit-prayer-ring" });
  assert.equal(healing.healMultiplier, 1.12);
  assert.equal(healing.wordHealRatio, 0.012);

  const magicOrb = getEquipmentSpecialEffects({ accessory: "crystal-colossus-orb" });
  assert.equal(magicOrb.elementalDamageBonus, 0.10);
  assert.equal(magicOrb.weaknessDamageBonus, 0.08);
});
