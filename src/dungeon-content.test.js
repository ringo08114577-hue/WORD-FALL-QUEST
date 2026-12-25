import test from "node:test";
import assert from "node:assert/strict";

import {
  buildDungeonContentIndex,
  getDungeonContentBundle,
  getEquipmentAcquisitionInfo,
  validateDungeonContentCatalogs,
} from "./dungeon-content.js";
import {
  DEFAULT_DUNGEON_CONTENT_CATALOGS,
  DUNGEON_CONTENT_INDEX,
} from "./dungeon-content.js";

test("現在の全ダンジョンの素材・装備の入手経路がカタログから検証できる", () => {
  assert.deepEqual(validateDungeonContentCatalogs(), []);
  for (const dungeonId of Object.keys(DEFAULT_DUNGEON_CONTENT_CATALOGS.dungeons)) {
    const bundle = getDungeonContentBundle(dungeonId);
    assert.ok(bundle.floorCount > 0);
    assert.ok(Array.isArray(bundle.enemies));
    assert.ok(Array.isArray(bundle.materials));
    assert.ok(Array.isArray(bundle.equipment));
  }
});

test("森と氷のダンジョンの素材・装備が敵のドロップから自動でつながる", () => {
  const forest = getDungeonContentBundle("forest-ruins");
  const ice = getDungeonContentBundle("frozen-cavern");

  assert.ok(forest.materials.some((material) => material.id === "slime-gel"));
  assert.ok(forest.equipment.some((item) => item.id === "traveler-short-sword"));
  assert.ok(ice.materials.some((material) => material.id === "ice-wolf-fang"));
  assert.ok(ice.equipment.some((item) => item.id === "wolf-fang-sword"));
  assert.ok(ice.materials.some((material) => material.id === "glacier-titan-shard"));
  assert.ok(ice.equipment.some((item) => item.id === "glacier-edge" && item.canCraftEntirelyHere));
  assert.ok(ice.equipment.some((item) => item.id === "eternal-frost-armor" && item.canCraftEntirelyHere));
  assert.ok(ice.equipment.some((item) => item.id === "aurora-crown-charm" && item.canCraftEntirelyHere));
  for (const itemId of [
    "frostwing-twinblades", "snowlight-talisman", "frosttail-cloak",
    "frost-prism-staff", "glacier-titan-aegis",
  ]) {
    const equipment = ice.equipment.find((item) => item.id === itemId);
    assert.ok(equipment, itemId + " should be indexed from its drops");
    assert.equal(equipment.canCraftEntirelyHere, true, itemId + " should be craftable from cave drops");
  }
  assert.ok(ice.materials.some((material) => material.id === "ice-bat-crystal"));
  assert.ok(ice.materials.some((material) => material.id === "snow-wisp-dust"));
  assert.ok(ice.materials.some((material) => material.id === "frost-fox-pelt"));
  assert.ok(ice.materials.some((material) => material.id === "eternal-frost-heart"));
});

test("装備の素材が複数ダンジョンに分かれる場合も入手先を列挙できる", () => {
  const info = getEquipmentAcquisitionInfo("traveler-short-sword");
  assert.ok(info);
  assert.ok(info.sourceDungeonIds.includes("forest-ruins"));
  assert.ok(info.completeInDungeonIds.includes("forest-ruins"));
  assert.ok(info.ingredientSources["goblin-fang"].includes("forest-ruins"));
});

test("階層別出現重みは正の数値で、ダンジョンの範囲内に限られる", () => {
  const invalid = structuredClone(DEFAULT_DUNGEON_CONTENT_CATALOGS);
  invalid.enemies["leaf-wolf"].encounter.weightsByFloor[14] = 0;
  const errors = validateDungeonContentCatalogs(invalid);
  assert.ok(errors.some((error) =>
    error.includes("leaf-wolf") && error.includes("weightsByFloor"),
  ));
});

test("新しい30階層ダンジョンも共通データ形式だけで登録できる", () => {
  const future = {
    dungeons: {
      "sky-archive": {
        id: "sky-archive",
        name: "天空書庫",
        theme: "sky",
        floorCount: 30,
        encounterPlan: {
          enemiesPerFloor: 2,
          normalEnemyCount: 1,
          majorBossEveryFloors: 5,
        },
        reward: {
          baseGold: 20,
          goldPerFloor: 10,
          itemQuantity: 1,
          oddFloorItemId: "sky-potion",
          evenFloorItemId: "sky-potion",
        },
        clearReward: { itemId: "sky-core", quantity: 1, gold: 500 },
      },
    },
    enemies: {
      "sky-sprite": {
        id: "sky-sprite",
        name: "空の精霊",
        rank: "normal",
        encounter: {
          type: "normal", dungeonIds: ["sky-archive"],
          minFloor: 1, maxFloor: 30, weight: 1,
        },
      },
      "sky-warden": {
        id: "sky-warden",
        name: "天空の番人",
        rank: "miniBoss",
        encounter: {
          type: "miniBoss", dungeonIds: ["sky-archive"],
          minFloor: 1, maxFloor: 30, weight: 1,
        },
      },
      "sky-king": {
        id: "sky-king",
        name: "天空王",
        rank: "boss",
        encounter: {
          type: "boss", dungeonIds: ["sky-archive"],
          floors: [5, 10, 15, 20, 25, 30], weight: 1,
        },
      },
    },
    items: {
      "sky-potion": {
        id: "sky-potion", name: "天空薬", type: "consumable",
      },
      "sky-core": {
        id: "sky-core", name: "天空核", type: "material",
      },
      "sky-feather": {
        id: "sky-feather", name: "天空の羽根", type: "material",
      },
      "sky-sword": {
        id: "sky-sword", name: "天空の剣", type: "weapon", slot: "weapon",
        specialAbility: { id: "sky-hunt", name: "天空狩り" },
      },
    },
    dropTables: {
      "sky-sprite": [{ itemId: "sky-feather", chance: 0.6, minQuantity: 1, maxQuantity: 2 }],
      "sky-warden": [{ itemId: "sky-feather", chance: 1 }],
      "sky-king": [{ itemId: "sky-core", chance: 1 }],
    },
    equipmentAbilities: {
      "sky-hunt": { damageBonus: 0.12 },
    },
    equipmentSynergies: [],
    recipes: {
      "sky-sword": {
        itemId: "sky-sword",
        materials: { "sky-feather": 8 },
        gold: 100,
      },
    },
  };

  assert.deepEqual(validateDungeonContentCatalogs(future), []);
  const index = buildDungeonContentIndex(future);
  const bundle = getDungeonContentBundle("sky-archive", index);
  assert.equal(bundle.floorCount, 30);
  assert.ok(bundle.materials.some((material) => material.id === "sky-feather"));
  assert.ok(bundle.equipment.some((item) => item.id === "sky-sword" && item.canCraftEntirelyHere));
});
