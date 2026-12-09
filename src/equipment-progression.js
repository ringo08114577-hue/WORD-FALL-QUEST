/**
 * Seven-stage equipment progression and the five supported build directions.
 * Add three item IDs for every slot when a new tier is introduced.
 */
import { EQUIPMENT_SLOTS, ITEM_DEFINITIONS } from "./items.js";
import { EQUIPMENT_ABILITY_EFFECTS } from "./data/equipment-abilities.js";

export const EQUIPMENT_STAGE_COUNT = 7;

export const EQUIPMENT_BUILD_DEFINITIONS = Object.freeze({
  attack: Object.freeze({ id: "attack", name: "攻撃・会心型", description: "攻撃力や会心性能を伸ばして大ダメージを狙う。" }),
  magic: Object.freeze({ id: "magic", name: "魔法・属性型", description: "魔力や属性攻撃を伸ばして弱点を突く。" }),
  sustain: Object.freeze({ id: "sustain", name: "回復・持久型", description: "回復や最大HPを活かして長く戦う。" }),
  defense: Object.freeze({ id: "defense", name: "防御・反撃型", description: "被ダメージを抑え、反撃の機会を作る。" }),
  combo: Object.freeze({ id: "combo", name: "コンボ・連続正解型", description: "正解を重ねて攻撃を伸ばす。" }),
});

export const EQUIPMENT_STAGE_CATALOG = Object.freeze({
  1: Object.freeze({
    weapon: Object.freeze(["traveler-short-sword", "apprentice-staff", "orc-fang-blade"]),
    shield: Object.freeze(["traveler-round-shield", "slime-buckler", "grandvel-shield"]),
    armor: Object.freeze(["traveler-light-armor", "bat-cloak", "moss-guardian-armor"]),
    accessory: Object.freeze(["traveler-charm", "copper-charm", "woodland-mana-charm"]),
  }),
  2: Object.freeze({
    weapon: Object.freeze(["forest-dragon-sword", "wolf-fang-sword", "ice-arcana-staff"]),
    shield: Object.freeze(["frostwolf-shield", "crystal-ward-shield", "ice-dragon-aegis"]),
    armor: Object.freeze(["ice-dragon-armor", "snowveil-robe", "wolfstep-mantle"]),
    accessory: Object.freeze(["volgrif-charm", "ice-crystal-charm", "snowmelt-pendant"]),
  }),
  3: Object.freeze({
    weapon: Object.freeze(["crystal-mantis-blade", "thornfang-greatblade", "elder-ent-spellstaff"]),
    shield: Object.freeze(["thorn-queen-aegis", "crystal-mantis-ward", "elder-ent-rootwall"]),
    armor: Object.freeze(["elder-ent-robe", "thornwood-barkplate", "mistweave-robe"]),
    accessory: Object.freeze(["mist-serpent-charm", "prism-heart-orb", "moonroot-talisman"]),
  }),
  4: Object.freeze({
    weapon: Object.freeze(["overlord-edge", "moonfire-brand", "astral-seed-staff"]),
    shield: Object.freeze(["overlord-aegis", "spirit-counter-shield", "moonveil-guard"]),
    armor: Object.freeze(["forest-overlord-armor", "worldroot-plate", "spirit-cadence-robe"]),
    accessory: Object.freeze(["overlord-core-pendant", "spirit-guardian-sigil", "endless-combo-ring"]),
  }),
  5: Object.freeze({
    weapon: Object.freeze(["shadow-wolf-edge", "moonflare-lance", "spirit-star-staff"]),
    shield: Object.freeze(["root-tortoise-wall", "shadowfang-aegis", "spirit-lumen-buckler"]),
    armor: Object.freeze(["spirit-guardian-armor", "worldroot-bastion", "moonlight-shroud"]),
    accessory: Object.freeze(["moon-stag-talisman", "shadow-hunt-seal", "spirit-crest-diadem"]),
  }),
  6: Object.freeze({
    weapon: Object.freeze(["worldtree-cleaver", "worldtree-oracle-staff", "worldtree-tempest-glaive"]),
    shield: Object.freeze(["worldtree-aegis", "soulguard-mirror", "worldtree-mirage-ward"]),
    armor: Object.freeze(["eternal-root-mail", "worldtree-regalia", "astral-bloom-robe"]),
    accessory: Object.freeze(["worldtree-guardian-charm", "worldtree-soul-circlet", "eternal-grove-emblem"]),
  }),
  7: Object.freeze({
    weapon: Object.freeze(["origin-worldtree-blade", "eternal-canopy-staff", "endless-worldtree-glaive"]),
    shield: Object.freeze(["genesis-root-aegis", "primordial-counter-shield", "eternal-leaf-mirror"]),
    armor: Object.freeze(["eternal-worldtree-armor", "life-blossom-robe", "astral-origin-mail"]),
    accessory: Object.freeze(["origin-core-diadem", "infinite-world-seal", "primordial-worldtree-sigil"]),
  }),
});

export function validateEquipmentStageCatalog(items = ITEM_DEFINITIONS) {
  const errors = [];
  const seenItems = new Set();
  const buildIds = new Set(Object.keys(EQUIPMENT_BUILD_DEFINITIONS));

  for (const [stageText, slots] of Object.entries(EQUIPMENT_STAGE_CATALOG)) {
    const stage = Number(stageText);
    const coveredBuilds = new Set();

    for (const slot of EQUIPMENT_SLOTS) {
      const itemIds = slots?.[slot];
      if (!Array.isArray(itemIds) || itemIds.length !== 3) {
        errors.push("第" + stage + "段階の" + slot + "は3種類必要です。");
        continue;
      }

      for (const itemId of itemIds) {
        if (seenItems.has(itemId)) errors.push("装備IDが重複しています: " + itemId);
        seenItems.add(itemId);

        const item = items?.[itemId];
        if (!item) {
          errors.push("装備定義がありません: " + itemId);
          continue;
        }
        if (item.slot !== slot) errors.push(itemId + "の装備枠が一致しません。");
        if (item.equipmentTier !== stage) errors.push(itemId + "のequipmentTierが一致しません。");

        if (item.specialAbility?.id && !Object.hasOwn(EQUIPMENT_ABILITY_EFFECTS, item.specialAbility.id)) {
          errors.push(itemId + "の特殊能力が未登録です: " + item.specialAbility.id);
        }
        if (!Array.isArray(item.equipmentBuilds) || item.equipmentBuilds.length === 0) {
          errors.push(itemId + "にequipmentBuildsがありません。");
        } else {
          for (const buildId of item.equipmentBuilds) {
            if (!buildIds.has(buildId)) errors.push(itemId + "のビルドIDが不明です: " + buildId);
            else coveredBuilds.add(buildId);
          }
        }
      }
    }

    for (const buildId of buildIds) {
      if (!coveredBuilds.has(buildId)) errors.push("第" + stage + "段階に" + buildId + "型の装備がありません。");
    }
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
