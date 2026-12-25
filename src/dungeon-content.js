/**
 * Cross-catalogue index for expandable dungeon content.
 *
 * A dungeon's materials and craftable equipment are derived from:
 * dungeon -> encounter enemy -> enemy drop -> material -> crafting recipe.
 * Adding a dungeon therefore does not require maintaining a second, manual
 * list of its materials or equipment.
 */

import { DUNGEON_DEFINITIONS } from "./data/dungeons.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";
import { ITEM_DEFINITIONS } from "./data/items.js";
import { CRAFTING_RECIPES } from "./data/crafting-recipes.js";
import {
  EQUIPMENT_ABILITY_EFFECTS,
  EQUIPMENT_SYNERGY_DEFINITIONS,
} from "./data/equipment-abilities.js";

export const DEFAULT_DUNGEON_CONTENT_CATALOGS = Object.freeze({
  dungeons: DUNGEON_DEFINITIONS,
  enemies: ENEMY_DEFINITIONS,
  items: ITEM_DEFINITIONS,
  dropTables: ENEMY_DROP_TABLES,
  recipes: CRAFTING_RECIPES,
  equipmentAbilities: EQUIPMENT_ABILITY_EFFECTS,
  equipmentSynergies: EQUIPMENT_SYNERGY_DEFINITIONS,
});

const isRecord = (value) =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

function getEncounterWeight(rule, floor) {
  return rule?.weightsByFloor?.[floor] ?? rule?.weight ?? 1;
}

function addEnemySource(enemyDungeonIds, enemyId, dungeonId) {
  if (!enemyDungeonIds.has(enemyId)) enemyDungeonIds.set(enemyId, new Set());
  enemyDungeonIds.get(enemyId).add(dungeonId);
}

function legacyEnemyIds(dungeon) {
  const ids = new Set();
  const addList = (list) => {
    if (!Array.isArray(list)) return;
    for (const id of list) if (typeof id === "string") ids.add(id);
  };
  addList(dungeon.legacyEncounterSet);
  for (const key of [
    "legacyEncounterSetsV2",
    "legacyEncounterSetsV3",
    "legacyEncounterSetsV4",
    "encounterSets",
  ]) {
    if (!Array.isArray(dungeon[key])) continue;
    for (const floorIds of dungeon[key]) addList(floorIds);
  }
  return ids;
}

function enemyCanAppearInDungeon(enemy, dungeonId, dungeon) {
  if (enemy?.encounter?.dungeonIds?.includes(dungeonId)) return true;
  return legacyEnemyIds(dungeon).has(enemy?.id);
}

function freezeArray(values) {
  return Object.freeze(values);
}

/**
 * Build a derived index from any compatible set of content catalogues.
 * The optional argument makes this function testable with future dungeons
 * without changing or mutating the live game catalogues.
 */
export function buildDungeonContentIndex(catalogs = DEFAULT_DUNGEON_CONTENT_CATALOGS) {
  const {
    dungeons = {},
    enemies = {},
    items = {},
    dropTables = {},
    recipes = {},
  } = catalogs ?? {};

  const enemyDungeonIds = new Map();
  for (const [enemyId, enemy] of Object.entries(enemies)) {
    for (const dungeonId of enemy?.encounter?.dungeonIds ?? []) {
      addEnemySource(enemyDungeonIds, enemyId, dungeonId);
    }
  }
  for (const [dungeonId, dungeon] of Object.entries(dungeons)) {
    for (const enemyId of legacyEnemyIds(dungeon)) {
      addEnemySource(enemyDungeonIds, enemyId, dungeonId);
    }
  }

  const materialSources = new Map();
  for (const [enemyId, drops] of Object.entries(dropTables)) {
    const sourceDungeons = [...(enemyDungeonIds.get(enemyId) ?? [])];
    for (const entry of drops ?? []) {
      if (!entry || typeof entry.itemId !== "string") continue;
      if (!materialSources.has(entry.itemId)) materialSources.set(entry.itemId, []);
      materialSources.get(entry.itemId).push(Object.freeze({
        enemyId,
        enemyName: enemies[enemyId]?.name ?? enemyId,
        dungeonIds: freezeArray(sourceDungeons),
        chance: entry.chance,
        minQuantity: entry.minQuantity ?? 1,
        maxQuantity: entry.maxQuantity ?? entry.minQuantity ?? 1,
      }));
    }
  }

  const materialDungeonIds = new Map();
  for (const [materialId, sources] of materialSources) {
    materialDungeonIds.set(
      materialId,
      new Set(sources.flatMap((source) => source.dungeonIds)),
    );
  }

  const equipmentSources = new Map();
  for (const [itemId, recipe] of Object.entries(recipes)) {
    const ingredientIds = Object.keys(recipe?.materials ?? {});
    const ingredientDungeonSets = ingredientIds.map((materialId) =>
      materialDungeonIds.get(materialId) ?? new Set(),
    );
    const union = new Set(ingredientDungeonSets.flatMap((set) => [...set]));
    let intersection = ingredientDungeonSets.length > 0
      ? new Set(ingredientDungeonSets[0])
      : new Set();
    for (const sourceSet of ingredientDungeonSets.slice(1)) {
      intersection = new Set([...intersection].filter((id) => sourceSet.has(id)));
    }
    equipmentSources.set(itemId, Object.freeze({
      itemId,
      sourceDungeonIds: freezeArray([...union]),
      completeInDungeonIds: freezeArray([...intersection]),
      ingredientSources: Object.freeze(Object.fromEntries(
        ingredientIds.map((materialId) => [
          materialId,
          freezeArray([...(materialDungeonIds.get(materialId) ?? [])]),
        ]),
      )),
    }));
  }

  const bundles = {};
  for (const [dungeonId, dungeon] of Object.entries(dungeons)) {
    const enemyIds = [...enemyDungeonIds]
      .filter(([, sourceIds]) => sourceIds.has(dungeonId))
      .map(([enemyId]) => enemyId);

    const enemiesInDungeon = enemyIds
      .filter((enemyId) => enemies[enemyId])
      .map((enemyId) => Object.freeze({
        id: enemyId,
        name: enemies[enemyId].name,
        rank: enemies[enemyId].rank ??
          (enemies[enemyId].isBoss ? "boss" : enemies[enemyId].isMiniBoss ? "miniBoss" : "normal"),
        encounter: enemies[enemyId].encounter ?? null,
      }));

    const materialIds = [...materialSources]
      .filter(([, sources]) => sources.some((source) => source.dungeonIds.includes(dungeonId)))
      .map(([materialId]) => materialId);

    const materials = materialIds
      .filter((materialId) => items[materialId])
      .map((materialId) => Object.freeze({
        id: materialId,
        name: items[materialId].name,
        sources: freezeArray((materialSources.get(materialId) ?? [])
          .filter((source) => source.dungeonIds.includes(dungeonId))),
      }));

    const equipment = [...equipmentSources.values()]
      .filter((source) => source.sourceDungeonIds.includes(dungeonId))
      .filter((source) => items[source.itemId]?.slot)
      .map((source) => Object.freeze({
        id: source.itemId,
        name: items[source.itemId].name,
        slot: items[source.itemId].slot,
        item: items[source.itemId],
        recipe: recipes[source.itemId],
        sourceDungeonIds: source.sourceDungeonIds,
        completeInDungeonIds: source.completeInDungeonIds,
        canCraftEntirelyHere: source.completeInDungeonIds.includes(dungeonId),
        ingredientSources: source.ingredientSources,
      }));

    bundles[dungeonId] = Object.freeze({
      id: dungeonId,
      name: dungeon.name,
      theme: dungeon.theme ?? "default",
      floorCount: dungeon.floorCount,
      dungeon,
      enemies: freezeArray(enemiesInDungeon),
      materials: freezeArray(materials),
      equipment: freezeArray(equipment),
    });
  }

  return Object.freeze(bundles);
}

export const DUNGEON_CONTENT_INDEX = buildDungeonContentIndex();

export function getDungeonContentBundle(
  dungeonId,
  index = DUNGEON_CONTENT_INDEX,
) {
  const bundle = index?.[dungeonId];
  if (!bundle) throw new RangeError("登録されていないダンジョンです: " + dungeonId);
  return bundle;
}

export function getEquipmentAcquisitionInfo(
  itemId,
  catalogs = DEFAULT_DUNGEON_CONTENT_CATALOGS,
) {
  const source = buildDungeonContentIndex(catalogs);
  const recipe = catalogs?.recipes?.[itemId];
  const item = catalogs?.items?.[itemId];
  if (!recipe || !item?.slot) return null;

  const ingredientSources = Object.fromEntries(
    Object.keys(recipe.materials ?? {}).map((materialId) => {
      const locations = [];
      for (const [dungeonId, bundle] of Object.entries(source)) {
        if (bundle.materials.some((material) => material.id === materialId)) {
          locations.push(dungeonId);
        }
      }
      return [materialId, freezeArray(locations)];
    }),
  );
  const ingredientSets = Object.values(ingredientSources).map((ids) => new Set(ids));
  const allSources = new Set(ingredientSets.flatMap((ids) => [...ids]));
  let completeInDungeonIds = ingredientSets.length > 0
    ? new Set(ingredientSets[0])
    : new Set();
  for (const ids of ingredientSets.slice(1)) {
    completeInDungeonIds = new Set([...completeInDungeonIds].filter((id) => ids.has(id)));
  }

  return Object.freeze({
    itemId,
    item,
    recipe,
    sourceDungeonIds: freezeArray([...allSources]),
    completeInDungeonIds: freezeArray([...completeInDungeonIds]),
    ingredientSources: Object.freeze(ingredientSources),
  });
}

/**
 * Resolve where a material can be farmed from the live dungeon graph.
 * Shared materials return every matching dungeon and enemy instead of
 * assuming that one material belongs to exactly one area.
 */
export function getMaterialAcquisitionInfo(
  materialId,
  index = DUNGEON_CONTENT_INDEX,
) {
  const sourcesByDungeon = Object.values(index ?? {})
    .flatMap((bundle) => bundle.materials
      .filter((material) => material.id === materialId)
      .flatMap((material) => material.sources.map((source) => ({
        dungeonId: bundle.id,
        dungeonName: bundle.name,
        enemyId: source.enemyId,
        enemyName: source.enemyName,
        chance: source.chance,
        minQuantity: source.minQuantity,
        maxQuantity: source.maxQuantity,
      }))));

  if (sourcesByDungeon.length === 0) return null;
  return Object.freeze({
    materialId,
    dungeonIds: freezeArray([...new Set(sourcesByDungeon.map((source) => source.dungeonId))]),
    dungeonNames: freezeArray([...new Set(sourcesByDungeon.map((source) => source.dungeonName))]),
    enemyIds: freezeArray([...new Set(sourcesByDungeon.map((source) => source.enemyId))]),
    enemyNames: freezeArray([...new Set(sourcesByDungeon.map((source) => source.enemyName))]),
    sources: freezeArray(sourcesByDungeon),
  });
}

/**
 * Validate cross-catalogue references before content is released.
 * Returns human-readable errors; an empty array means the pack is consistent.
 */
export function validateDungeonContentCatalogs(catalogs = DEFAULT_DUNGEON_CONTENT_CATALOGS) {
  const {
    dungeons = {},
    enemies = {},
    items = {},
    dropTables = {},
    recipes = {},
    equipmentAbilities = EQUIPMENT_ABILITY_EFFECTS,
    equipmentSynergies = EQUIPMENT_SYNERGY_DEFINITIONS,
  } = catalogs ?? {};
  const errors = [];
  const dungeonIds = new Set(Object.keys(dungeons));
  const validItem = (id) => Object.hasOwn(items, id);

  for (const [dungeonId, dungeon] of Object.entries(dungeons)) {
    if (dungeon?.id !== dungeonId) errors.push(dungeonId + ": idと登録キーが一致しません");
    if (!Number.isSafeInteger(dungeon?.floorCount) || dungeon.floorCount < 1) {
      errors.push(dungeonId + ": floorCountは1以上の整数が必要です");
      continue;
    }
    const reward = dungeon.reward;
    if (!reward || !validItem(reward.oddFloorItemId) || !validItem(reward.evenFloorItemId)) {
      errors.push(dungeonId + ": 階層報酬アイテムが未登録です");
    }
    if (!Number.isSafeInteger(reward?.itemQuantity) || reward.itemQuantity < 1 ||
        !Number.isFinite(reward?.baseGold) || !Number.isFinite(reward?.goldPerFloor)) {
      errors.push(dungeonId + ": 階層報酬の数値設定が不正です");
    }
    if (dungeon.clearReward &&
        (!validItem(dungeon.clearReward.itemId) ||
         items[dungeon.clearReward.itemId]?.type !== "material")) {
      errors.push(dungeonId + ": 制覇報酬は登録済み素材を指定してください");
    }

    const fixedSets = [
      dungeon.legacyEncounterSet,
      ...(dungeon.legacyEncounterSetsV2 ?? []),
      ...(dungeon.legacyEncounterSetsV3 ?? []),
      ...(dungeon.legacyEncounterSetsV4 ?? []),
      ...(dungeon.encounterSets ?? []),
    ].filter(Array.isArray);
    for (const set of fixedSets) {
      for (const enemyId of set) {
        if (!Object.hasOwn(enemies, enemyId)) {
          errors.push(dungeonId + ": 編成に未登録の敵 " + enemyId + " があります");
        }
      }
    }

    const plan = dungeon.encounterPlan;
    if (plan) {
      if (!Number.isSafeInteger(plan.enemiesPerFloor) ||
          !Number.isSafeInteger(plan.normalEnemyCount) ||
          plan.enemiesPerFloor !== plan.normalEnemyCount + 1 ||
          !Number.isSafeInteger(plan.majorBossEveryFloors) ||
          plan.majorBossEveryFloors < 1) {
        errors.push(dungeonId + ": encounterPlanの設定が不正です");
        continue;
      }
      for (let floor = 1; floor <= dungeon.floorCount; floor += 1) {
        const eligible = (type) => Object.values(enemies).filter((enemy) => {
          const rule = enemy.encounter;
          const ruleType = type === "featuredNormal" ? "normal" : type;
          if (rule?.type !== ruleType || !rule.dungeonIds?.includes(dungeonId)) return false;
          const weight = getEncounterWeight(rule, floor);
          if (!Number.isFinite(weight) || weight <= 0) return false;
          if (type === "normal" && rule.featured === true) return false;
          if (type === "featuredNormal" && rule.featured !== true) return false;
          if (type === "normal" || type === "featuredNormal") {
            return Number.isSafeInteger(rule.minFloor) &&
              Number.isSafeInteger(rule.maxFloor) &&
              floor >= rule.minFloor && floor <= rule.maxFloor &&
              Number.isFinite(rule.weight) && rule.weight > 0;
          }
          const floorMatches = Array.isArray(rule.floors)
            ? rule.floors.includes(floor)
            : Number.isSafeInteger(rule.minFloor) && floor >= rule.minFloor &&
              (rule.maxFloor === undefined || floor <= rule.maxFloor);
          return floorMatches;
        });
        const isMajorBossFloor = floor % plan.majorBossEveryFloors === 0;
        const normalCandidates = eligible("normal").length;
        if (normalCandidates < plan.normalEnemyCount) {
          errors.push(dungeonId + " " + floor + "階: 通常敵の候補が不足しています");
        }
        if (isMajorBossFloor) {
          if (eligible("boss").length === 0) {
            errors.push(dungeonId + " " + floor + "階: bossの候補がありません");
          }
        } else if (eligible("miniBoss").length === 0 &&
            eligible("featuredNormal").length === 0 &&
            normalCandidates < plan.normalEnemyCount + 1) {
          errors.push(dungeonId + " " + floor + "階: 中ボスまたは強敵の候補がありません");
        }
      }
    } else if (!Array.isArray(dungeon.encounterSets) ||
        dungeon.encounterSets.length < dungeon.floorCount) {
      errors.push(dungeonId + ": encounterSetsまたはencounterPlanが必要です");
    }
  }

  for (const [enemyId, enemy] of Object.entries(enemies)) {
    if (enemy?.id !== enemyId) errors.push(enemyId + ": 敵idと登録キーが一致しません");
    const rule = enemy?.encounter;
    if (!rule) continue;
    if (!["normal", "miniBoss", "boss"].includes(rule.type)) {
      errors.push(enemyId + ": encounter.typeが不正です");
    }
    for (const dungeonId of rule.dungeonIds ?? []) {
      if (!dungeonIds.has(dungeonId)) {
        errors.push(enemyId + ": 未登録ダンジョン " + dungeonId + " を参照しています");
      }
    }
    if (rule.weightsByFloor !== undefined) {
      if (!isRecord(rule.weightsByFloor)) {
        errors.push(enemyId + ": weightsByFloorは階層別の数値オブジェクトにしてください");
      } else {
        for (const [floorText, weight] of Object.entries(rule.weightsByFloor)) {
          const floor = Number(floorText);
          const floorIsValid = Number.isSafeInteger(floor) && floor >= 1 &&
            (rule.dungeonIds ?? []).every((id) =>
              Number.isSafeInteger(dungeons[id]?.floorCount) &&
              floor <= dungeons[id].floorCount);
          if (!floorIsValid || !Number.isFinite(weight) || weight <= 0) {
            errors.push(enemyId + ": weightsByFloorの設定が不正です");
          }
        }
      }
    }
  }

  for (const [enemyId, drops] of Object.entries(dropTables)) {
    if (!Object.hasOwn(enemies, enemyId)) errors.push(enemyId + ": ドロップ元の敵が未登録です");
    for (const entry of drops ?? []) {
      if (!validItem(entry?.itemId) || items[entry?.itemId]?.type !== "material") {
        errors.push(enemyId + ": ドロップ素材 " + entry?.itemId + " が未登録です");
      }
      if (!Number.isFinite(entry?.chance) || entry.chance < 0 || entry.chance > 1) {
        errors.push(enemyId + ": ドロップ率は0〜1で指定してください");
      }
      if (!Number.isSafeInteger(entry?.minQuantity ?? 1) ||
          !Number.isSafeInteger(entry?.maxQuantity ?? entry?.minQuantity ?? 1) ||
          (entry?.minQuantity ?? 1) < 1 ||
          (entry?.maxQuantity ?? entry?.minQuantity ?? 1) < (entry?.minQuantity ?? 1)) {
        errors.push(enemyId + ": ドロップ個数の設定が不正です");
      }
    }
  }

  for (const [itemId, item] of Object.entries(items)) {
    if (item?.id !== itemId) errors.push(itemId + ": item idと登録キーが一致しません");
    const abilityId = item?.specialAbility?.id;
    if (abilityId && !Object.hasOwn(equipmentAbilities, abilityId)) {
      errors.push(itemId + ": 特殊能力 " + abilityId + " が未登録です");
    }
  }

  for (const [synergyIndex, synergy] of (equipmentSynergies ?? []).entries()) {
    if (!Array.isArray(synergy.requires) || synergy.requires.length < 2) {
      errors.push("装備共鳴 " + (synergy.id ?? synergyIndex) + ": 必要能力が2つ以上必要です");
      continue;
    }
    for (const abilityId of synergy.requires) {
      if (!Object.hasOwn(equipmentAbilities, abilityId)) {
        errors.push("装備共鳴 " + (synergy.id ?? synergyIndex) + ": 特殊能力 " + abilityId + " が未登録です");
      }
    }
  }

  for (const [itemId, recipe] of Object.entries(recipes)) {
    if (!items[itemId]?.slot) errors.push(itemId + ": レシピの作成先が装備ではありません");
    if (recipe?.itemId !== itemId) errors.push(itemId + ": recipe.itemIdと登録キーが一致しません");
    if (!Number.isSafeInteger(recipe?.gold) || recipe.gold < 0) {
      errors.push(itemId + ": 必要ゴールドが不正です");
    }
    const materials = recipe?.materials;
    if (!isRecord(materials) || Object.keys(materials).length === 0) {
      errors.push(itemId + ": 必要素材がありません");
      continue;
    }
    for (const [materialId, quantity] of Object.entries(materials)) {
      if (!validItem(materialId) || items[materialId]?.type !== "material") {
        errors.push(itemId + ": 素材 " + materialId + " が未登録です");
      }
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        errors.push(itemId + ": 素材 " + materialId + " の必要数が不正です");
      }
    }
  }

  return errors;
}
