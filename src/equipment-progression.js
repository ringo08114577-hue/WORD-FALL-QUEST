/**
 * Shared T-rank equipment progression.
 *
 * T is a power rank, not a dungeon/location label. Every equipment item is
 * catalogued by its own equipmentTier, so multiple dungeon routes can share
 * the same T rank without competing for a fixed three-item slot.
 */
import { EQUIPMENT_SLOTS, ITEM_DEFINITIONS } from "./items.js";
import { CRAFTING_RECIPES } from "./data/crafting-recipes.js";
import { EQUIPMENT_ABILITY_EFFECTS } from "./data/equipment-abilities.js";

export const EQUIPMENT_TIER_COUNT = 7;
// Backwards-compatible export names used by older screens/tests.
export const EQUIPMENT_STAGE_COUNT = EQUIPMENT_TIER_COUNT;

export const EQUIPMENT_BUILD_DEFINITIONS = Object.freeze({
  attack: Object.freeze({ id: "attack", name: "攻撃・会心型", description: "攻撃力や会心性能を伸ばして大ダメージを狙う。" }),
  magic: Object.freeze({ id: "magic", name: "魔法・属性型", description: "魔力や属性攻撃を伸ばして弱点を突く。" }),
  sustain: Object.freeze({ id: "sustain", name: "回復・持久型", description: "回復や最大HPを活かして長く戦う。" }),
  defense: Object.freeze({ id: "defense", name: "防御・反撃型", description: "被ダメージを抑え、反撃の機会を作る。" }),
  combo: Object.freeze({ id: "combo", name: "コンボ・連続正解型", description: "正解を重ねて攻撃を伸ばす。" }),
});

/**
 * Comparison score used only to sort and validate the relative strength of
 * equipment in the same slot. It does not alter in-battle damage formulas.
 */
export function getEquipmentPowerScore(item) {
  if (!item || typeof item !== "object") return 0;
  return (Number(item.attackBonus) || 0) * 2 +
    (Number(item.magicBonus) || 0) * 2 +
    (Number(item.defenseBonus) || 0) * 1.5 +
    (Number(item.maxHpBonus) || 0) * 0.15;
}

function buildEquipmentTierCatalog(items) {
  const catalog = {};
  for (let tier = 1; tier <= EQUIPMENT_TIER_COUNT; tier += 1) {
    const slots = {};
    for (const slot of EQUIPMENT_SLOTS) {
      const itemIds = Object.entries(items)
        .filter(([, item]) => item?.slot === slot && item.equipmentTier === tier)
        .sort(([leftId, left], [rightId, right]) =>
          getEquipmentPowerScore(left) - getEquipmentPowerScore(right) ||
          leftId.localeCompare(rightId)
        )
        .map(([itemId]) => itemId);
      slots[slot] = Object.freeze(itemIds);
    }
    catalog[tier] = Object.freeze(slots);
  }
  return Object.freeze(catalog);
}

/**
 * Canonical, automatically complete T catalogue. Item counts may differ by
 * tier and slot; a T rank is not limited to three choices per equipment slot.
 */
export const EQUIPMENT_TIER_CATALOG = buildEquipmentTierCatalog(ITEM_DEFINITIONS);

/**
 * Compatibility alias. Existing modules can keep using the old export while
 * the displayed/player-facing concept is now T rank.
 */
export const EQUIPMENT_STAGE_CATALOG = EQUIPMENT_TIER_CATALOG;

export function validateEquipmentStageCatalog(
  items = ITEM_DEFINITIONS,
  recipes = CRAFTING_RECIPES,
) {
  const errors = [];
  const seenItems = new Set();
  const buildIds = new Set(Object.keys(EQUIPMENT_BUILD_DEFINITIONS));
  const expectedTiers = Array.from({ length: EQUIPMENT_TIER_COUNT }, (_, index) => index + 1);
  const actualTiers = Object.keys(EQUIPMENT_TIER_CATALOG).map(Number).sort((a, b) => a - b);

  if (JSON.stringify(actualTiers) !== JSON.stringify(expectedTiers)) {
    errors.push("T1〜T7の装備カタログがそろっていません。");
  }

  for (const [tierText, slots] of Object.entries(EQUIPMENT_TIER_CATALOG)) {
    const tier = Number(tierText);
    const coveredBuilds = new Set();

    for (const slot of EQUIPMENT_SLOTS) {
      const itemIds = slots?.[slot];
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        errors.push("T" + tier + "の" + slot + "に装備がありません。");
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
        if (item.equipmentTier !== tier) errors.push(itemId + "のequipmentTierが一致しません。");
        if (item.equipmentRank !== undefined && item.equipmentRank !== tier) {
          errors.push(itemId + "のequipmentRankとequipmentTierが一致しません。");
        }

        if (item.specialAbility?.id && !Object.hasOwn(EQUIPMENT_ABILITY_EFFECTS, item.specialAbility.id)) {
          errors.push(itemId + "の特殊能力が未登録です: " + item.specialAbility.id);
        }
        if (item.equipmentBuilds !== undefined) {
          if (!Array.isArray(item.equipmentBuilds) || item.equipmentBuilds.length === 0) {
            errors.push(itemId + "のequipmentBuildsが不正です。");
          } else {
            for (const buildId of item.equipmentBuilds) {
              if (!buildIds.has(buildId)) errors.push(itemId + "のビルドIDが不明です: " + buildId);
              else coveredBuilds.add(buildId);
            }
          }
        }

        const recipe = recipes?.[itemId];
        if (recipe && recipe.itemId !== itemId) {
          errors.push(itemId + "のレシピitemIdが一致しません。");
        }
      }
    }

    for (const buildId of buildIds) {
      if (!coveredBuilds.has(buildId)) {
        errors.push("T" + tier + "に" + buildId + "型の装備がありません。");
      }
    }
  }

  for (const [itemId, item] of Object.entries(items ?? {})) {
    if (!EQUIPMENT_SLOTS.includes(item?.slot)) continue;
    if (!Number.isSafeInteger(item.equipmentTier) ||
        item.equipmentTier < 1 || item.equipmentTier > EQUIPMENT_TIER_COUNT) {
      errors.push(itemId + "のTランクが不正です。");
    } else if (!seenItems.has(itemId)) {
      errors.push("Tランクカタログに登録されていません: " + itemId);
    }
  }

  for (const [itemId, recipe] of Object.entries(recipes ?? {})) {
    if (items?.[itemId]?.slot && !seenItems.has(itemId)) {
      errors.push("鍛冶レシピの装備がTランクカタログにありません: " + itemId);
    }
    if (recipe?.itemId && recipe.itemId !== itemId) {
      errors.push(itemId + "のレシピIDが一致しません。");
    }
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
