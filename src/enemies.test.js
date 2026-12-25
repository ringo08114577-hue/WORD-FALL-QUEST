import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  ENEMY_ABILITY_DEFINITIONS, ENEMY_DEFINITIONS, createEnemy,
  getEnemyAbilityEffects, getEnemyImagePath, getFloorEnemyIds,
  isValidFloorEncounterIds,
} from "./enemies.js";
import {
  CHARACTER_IMAGE_CATALOG, DEFAULT_CHARACTER_IMAGE, getCharacterImagePath, getCharacterImageFrame,
} from "./character-images.js";

test("森の通常敵14体・中ボス12体・大ボス3体がキャラクターカタログに登録されている", () => {
  const forestNormalIds = ["slime", "plain-slime", "goblin", "bat",
    "poison-mushroom", "forest-spider", "orc", "moss-golem",
    "leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "emerald-lizard", "black-panther"];
  const miniBossIds = ["grandvel", "morgal", "loggar", "volgrif",
    "elder-ent", "thorn-queen", "moon-stag", "shadow-wolf",
    "crystal-mantis", "mist-serpent", "root-tortoise", "spirit-guardian"];
  for (const id of forestNormalIds) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "normal", id);
    assert.equal(ENEMY_DEFINITIONS[id].encounter.type, "normal", id);
  }
  for (const id of miniBossIds) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "miniBoss", id);
    assert.equal(ENEMY_DEFINITIONS[id].isMiniBoss, true, id);
    assert.equal(ENEMY_DEFINITIONS[id].encounter.type, "miniBoss", id);
  }
  for (const id of ["forest-dragon", "forest-overlord", "worldtree-guardian"]) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "boss", id);
    assert.equal(ENEMY_DEFINITIONS[id].isBoss, true, id);
  }
  assert.equal(Object.isFrozen(ENEMY_DEFINITIONS), true);
  for (const id of Object.keys(ENEMY_DEFINITIONS)) {
    assert.ok(Object.hasOwn(CHARACTER_IMAGE_CATALOG, id), id + " の画像登録枠がありません");
  }
});

test("キャラクター画像は共通カタログで管理され、未登録キャラは仮画像になる", () => {
  const expected = {
    slime: ["グリーンスライム", "assets/art/character-enemy-atlas.jpg"],
    "orange-slime": ["オレンジスライム", "assets/enemies/orange-slime.webp"],
    bat: ["お化けコウモリ", "assets/enemies/ghost-bat.webp"],
    orc: ["オーク", "assets/enemies/orc.webp"],
  };
  for (const [id, [name, image]] of Object.entries(expected)) {
    assert.equal(ENEMY_DEFINITIONS[id].name, name);
    assert.equal(CHARACTER_IMAGE_CATALOG[id].image, image);
    assert.equal(getCharacterImagePath(id), image);
    assert.equal(getEnemyImagePath(createEnemy(id)), image);
  }
  const addedArtwork = {
    hero: "assets/characters/hero.webp",
    goblin: "assets/enemies/goblin.webp",
    "moss-golem": "assets/enemies/moss-golem.webp",
    "forest-dragon": "assets/art/high-detail-character-atlas.webp",
    "ice-wolf": "assets/enemies/ice-wolf.webp",
    "poison-mushroom": "assets/enemies/poison-mushroom.webp",
    "forest-spider": "assets/enemies/forest-spider.webp",
    grandvel: "assets/enemies/grandvel.webp",
    morgal: "assets/enemies/morgal.webp",
    loggar: "assets/enemies/loggar.webp",
    volgrif: "assets/enemies/volgrif.webp",
    "leaf-wolf": "assets/enemies/leaf-wolf.svg",
    "thorn-boar": "assets/art/character-enemy-atlas.jpg",
    "amber-scorpion": "assets/art/character-enemy-atlas.jpg",
    "glow-fairy": "assets/art/high-detail-character-atlas.webp",
    "emerald-lizard": "assets/art/high-detail-character-atlas.webp",
    "black-panther": "assets/art/high-detail-character-atlas.webp",
    "elder-ent": "assets/art/high-detail-character-atlas.webp",
    "thorn-queen": "assets/art/high-detail-character-atlas.webp",
    "moon-stag": "assets/art/high-detail-character-atlas.webp",
    "shadow-wolf": "assets/art/high-detail-character-atlas.webp",
    "crystal-mantis": "assets/art/high-detail-character-atlas.webp",
    "mist-serpent": "assets/art/high-detail-character-atlas.webp",
    "root-tortoise": "assets/art/high-detail-character-atlas.webp",
    "spirit-guardian": "assets/art/high-detail-character-atlas.webp",
    "forest-overlord": "assets/enemies/forest-overlord.svg",
    "worldtree-guardian": "assets/art/high-detail-character-atlas.webp",
    "ice-golem": "assets/enemies/ice-golem.webp",
    "ice-dragon": "assets/enemies/ice-dragon.webp",
    "ice-bat": "assets/enemies/ice-bat.svg",
    "snow-wisp": "assets/enemies/snow-wisp.svg",
    "frost-fox": "assets/enemies/frost-fox.svg",
    "glacier-troll": "assets/enemies/glacier-troll.svg",
    "crystal-serpent": "assets/enemies/crystal-serpent.svg",
    "frost-knight": "assets/enemies/frost-knight.svg",
    "aurora-stag": "assets/enemies/aurora-stag.svg",
    "frost-witch": "assets/enemies/frost-witch.svg",
    "glacier-titan": "assets/enemies/glacier-titan.svg",
    "aurora-guardian": "assets/enemies/aurora-guardian.svg",
    "ancient-frost-dragon": "assets/enemies/ancient-frost-dragon.svg",
    "eternal-frost-king": "assets/enemies/eternal-frost-king.svg",
  };
  assert.equal(getCharacterImageFrame("thorn-queen"), 3);
  assert.equal(getCharacterImageFrame("forest-dragon"), 12);
  assert.equal(getCharacterImagePath("regen-knight"), "assets/art/high-detail-character-atlas.webp");
  assert.equal(getCharacterImagePath("shadow-blade"), "assets/art/high-detail-character-atlas.webp");
  assert.equal(getCharacterImagePath("elemental-mage"), "assets/characters/elemental-mage.svg");
  for (const [id, image] of Object.entries(addedArtwork)) {
    assert.equal(getCharacterImagePath(id), image);
    if (id !== "hero") assert.equal(getEnemyImagePath(createEnemy(id)), image);
  }
  for (const id of ["plain-slime"]) {
    assert.equal(getCharacterImagePath(id), DEFAULT_CHARACTER_IMAGE);
  }
});

test("共通カタログに登録した専用画像がすべて実在し、形式も正しい", () => {
  const imageEntries = Object.entries(CHARACTER_IMAGE_CATALOG)
    .filter(([, definition]) => definition.image);
  assert.equal(imageEntries.filter(([, definition]) => !Number.isInteger(definition.spriteIndex)).length, 30);
  for (const [id, definition] of imageEntries.filter(([, item]) => !Number.isInteger(item.spriteIndex))) {
    const path = new URL("../" + definition.image, import.meta.url);
    assert.ok(existsSync(path), id + " の画像ファイルがありません: " + definition.image);
    const image = readFileSync(path);
    if (definition.image.endsWith(".webp")) {
      assert.equal(image.toString("ascii", 0, 4), "RIFF", id + " のWebPヘッダーが不正です");
      assert.equal(image.toString("ascii", 8, 12), "WEBP", id + " の画像がWebP形式ではありません");
    } else if (definition.image.endsWith(".svg")) {
      const svg = image.toString("utf8");
      assert.match(svg, /<svg\s/, id + " のSVG画像が不正です");
      assert.match(svg, /viewBox=/, id + " のSVGにviewBoxがありません");
    } else {
      assert.fail(id + " の画像形式が未対応です: " + definition.image);
    }
  }
  const placeholderPath = new URL("../" + DEFAULT_CHARACTER_IMAGE, import.meta.url);
  assert.ok(existsSync(placeholderPath), "共通仮画像がありません");
  assert.match(readFileSync(placeholderPath, "utf8"), /<svg\s/);
});

test("各階は通常敵4体と特別敵1体、5・10・15階は大ボスになる", () => {
  const expectedSpecials = [
    "grandvel", "morgal", "loggar", "volgrif", "forest-dragon",
    "elder-ent", "thorn-queen", "crystal-mantis", "mist-serpent", "forest-overlord",
    "moon-stag", "shadow-wolf", "root-tortoise", "spirit-guardian", "worldtree-guardian",
  ];
  for (let floor = 1; floor <= 15; floor += 1) {
    const ids = getFloorEnemyIds(floor, "forest-ruins", { random: () => 0 });
    assert.equal(ids.length, 5);
    assert.equal(new Set(ids.slice(0, 4)).size, 4);
    assert.ok(ids.slice(0, 4).every((id) =>
      ENEMY_DEFINITIONS[id].encounter.type === "normal"));
    assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].rank,
      floor % 5 === 0 ? "boss" : "miniBoss");
    assert.equal(ids.at(-1), expectedSpecials[floor - 1]);
    assert.equal(isValidFloorEncounterIds(floor, "forest-ruins", ids), true);
  }
});

test("通常敵は階層ごとの出現条件・重みで抽選され、同じ階でも編成が変わる", () => {
  const commonBiased = getFloorEnemyIds(1, "forest-ruins", { random: () => 0 });
  const rareBiased = getFloorEnemyIds(1, "forest-ruins", { random: () => 0.99 });
  assert.notDeepEqual(commonBiased.slice(0, 4), rareBiased.slice(0, 4));
  assert.equal(commonBiased.at(-1), "grandvel");
  assert.equal(rareBiased.at(-1), "grandvel");
  assert.equal(isValidFloorEncounterIds(1, "forest-ruins",
    ["slime", "slime", "bat", "goblin", "grandvel"]), false);
  assert.equal(isValidFloorEncounterIds(1, "forest-ruins",
    ["ice-wolf", "plain-slime", "bat", "goblin", "grandvel"]), false);
  assert.throws(() => getFloorEnemyIds(1, "forest-ruins", { random: () => 1 }), RangeError);
});

test("氷結の洞窟は15階に拡張され、5階ごとに大ボスが登場する", () => {
  assert.deepEqual(getFloorEnemyIds(1, "frozen-cavern", { random: () => 0 }), ["ice-wolf", "ice-bat", "frost-witch"]);
  assert.deepEqual(getFloorEnemyIds(5, "frozen-cavern", { random: () => 0 }), ["ice-wolf", "ice-golem", "ice-dragon"]);
  assert.equal(getFloorEnemyIds(10, "frozen-cavern", { random: () => 0 }).at(-1), "ancient-frost-dragon");
  assert.equal(getFloorEnemyIds(15, "frozen-cavern", { random: () => 0 }).at(-1), "eternal-frost-king");
  assert.equal(isValidFloorEncounterIds(1, "frozen-cavern", ["ice-wolf", "orc", "ice-golem"]), true);
  assert.throws(() => getFloorEnemyIds(0), TypeError);
  assert.throws(() => getFloorEnemyIds(16, "frozen-cavern"), RangeError);
});

test("敵の能力IDから戦闘効果を集計し、中ボスの属性も生成される", () => {
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("bat")), {
    counterAttackBonus: 10, damageReduction: 0, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("moss-golem")), {
    counterAttackBonus: 10, damageReduction: 10, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("forest-dragon")), {
    counterAttackBonus: 10, damageReduction: 10, defensePiercing: 10,
  });
  const miniBoss = createEnemy("grandvel", { floor: 2 });
  assert.equal(miniBoss.isMiniBoss, true);
  assert.equal(miniBoss.isBoss, false);
  assert.equal(miniBoss.attackElement, "earth");
  assert.equal(miniBoss.elementalWeakness, "fire");
  assert.equal(miniBoss.elementalResistance, "earth");
  assert.equal(createEnemy("forest-dragon").isBoss, true);
});

test("敵の能力一覧は個別生成され、呼び出し元の変更が定義へ影響しない", () => {
  const first = createEnemy("bat");
  first.abilities.push("guard");
  assert.deepEqual(createEnemy("bat").abilities, ["swift"]);
  assert.equal(ENEMY_ABILITY_DEFINITIONS.swift.name, "すばやい反撃");
});

test("階層補正はHPと攻撃力を緩やかに強化し、15階まで成長と釣り合う", () => {
  const expected = [
    [820, 55],
    [918, 59],
    [1029, 64],
    [1152, 69],
    [1484, 81],
  ];
  for (let floor = 1; floor <= 5; floor += 1) {
    const dragon = createEnemy("forest-dragon", { floor });
    assert.equal(dragon.maxHp, expected[floor - 1][0]);
    assert.equal(dragon.attackPower, expected[floor - 1][1]);
    assert.equal(dragon.experienceReward, 120 + (floor - 1) * 5);
    assert.equal(dragon.isBoss, true);
  }
  assert.throws(() => createEnemy("unknown"), RangeError);
});



test("はじまりの森1階だけ初心者向けに弱体化し、2階と他ダンジョンは従来通り", () => {
  const firstFloorSlime = createEnemy("slime", {
    floor: 1, beginnerMode: true,
  });
  const secondFloorSlime = createEnemy("slime", {
    floor: 2, beginnerMode: true,
  });
  const caveSlime = createEnemy("slime", {
    floor: 1, dungeonId: "frozen-cavern", beginnerMode: true,
  });

  assert.deepEqual(
    [firstFloorSlime.maxHp, firstFloorSlime.attackPower],
    [115, 14],
  );
  assert.deepEqual(
    [secondFloorSlime.maxHp, secondFloorSlime.attackPower],
    [185, 19],
  );
  assert.deepEqual(
    [caveSlime.maxHp, caveSlime.attackPower],
    [165, 18],
  );
});

test("敵の階層倍率はダンジョン別で、氷結の洞窟の従来難易度を維持する", () => {
  const forestBoss = createEnemy("forest-dragon", { floor: 5 });
  const frozenBoss = createEnemy("ice-dragon", {
    floor: 5, dungeonId: "frozen-cavern",
  });
  assert.deepEqual([forestBoss.maxHp, forestBoss.attackPower], [1484, 81]);
  assert.deepEqual([frozenBoss.maxHp, frozenBoss.attackPower], [3322, 146]);
});

test("森の敵は役割に合わせたHP・攻撃力を持つ", () => {
  const expectedStats = {
    "plain-slime": [130, 15],
    slime: [165, 18],
    bat: [150, 18],
    goblin: [220, 18],
    "poison-mushroom": [205, 24],
    "forest-spider": [240, 22],
    orc: [310, 32],
    "moss-golem": [400, 28],
    grandvel: [620, 30],
    morgal: [520, 40],
    loggar: [760, 30],
    volgrif: [470, 46],
    "forest-dragon": [820, 55],
    "leaf-wolf": [320, 24],
    "thorn-boar": [430, 27],
    "amber-scorpion": [390, 32],
    "glow-fairy": [280, 36],
    "emerald-lizard": [480, 28],
    "black-panther": [370, 39],
    "elder-ent": [880, 40],
    "thorn-queen": [760, 48],
    "moon-stag": [1250, 55],
    "shadow-wolf": [1100, 65],
    "crystal-mantis": [980, 62],
    "mist-serpent": [1080, 58],
    "root-tortoise": [1520, 52],
    "spirit-guardian": [1420, 72],
    "forest-overlord": [1800, 90],
    "worldtree-guardian": [2500, 110],
  };
  for (const [enemyId, [hp, attack]] of Object.entries(expectedStats)) {
    assert.equal(ENEMY_DEFINITIONS[enemyId].maxHp, hp, enemyId + " HP");
    assert.equal(ENEMY_DEFINITIONS[enemyId].attackPower, attack, enemyId + " 攻撃力");
  }

  assert.ok(ENEMY_DEFINITIONS["plain-slime"].maxHp < ENEMY_DEFINITIONS.slime.maxHp);
  assert.ok(ENEMY_DEFINITIONS["moss-golem"].maxHp > ENEMY_DEFINITIONS.orc.maxHp);
  assert.ok(ENEMY_DEFINITIONS.loggar.maxHp > ENEMY_DEFINITIONS.grandvel.maxHp);
  assert.ok(ENEMY_DEFINITIONS.volgrif.attackPower > ENEMY_DEFINITIONS.loggar.attackPower);
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("bat")), {
    counterAttackBonus: 10, damageReduction: 0, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("moss-golem")), {
    counterAttackBonus: 10, damageReduction: 10, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("volgrif")), {
    counterAttackBonus: 10, damageReduction: 0, defensePiercing: 10,
  });
});

test("敵ごとの経験値は強さと役割に合わせて設定され、階層ごとの加算は5EXP", () => {
  const expectedBaseExperience = {
    "plain-slime": 25,
    slime: 30,
    bat: 30,
    goblin: 35,
    "poison-mushroom": 35,
    "forest-spider": 40,
    orc: 45,
    "moss-golem": 60,
    grandvel: 80,
    morgal: 80,
    loggar: 90,
    volgrif: 85,
    "forest-dragon": 120,
    "leaf-wolf": 55,
    "thorn-boar": 60,
    "amber-scorpion": 62,
    "glow-fairy": 65,
    "emerald-lizard": 68,
    "black-panther": 72,
    "elder-ent": 180,
    "thorn-queen": 175,
    "moon-stag": 280,
    "shadow-wolf": 290,
    "crystal-mantis": 220,
    "mist-serpent": 235,
    "root-tortoise": 330,
    "spirit-guardian": 360,
    "forest-overlord": 420,
    "worldtree-guardian": 650,
    "ice-wolf": 50,
    "ice-golem": 70,
    "ice-dragon": 160,
  };
  for (const [enemyId, experience] of Object.entries(expectedBaseExperience)) {
    assert.equal(ENEMY_DEFINITIONS[enemyId].experienceReward, experience, enemyId);
    assert.equal(createEnemy(enemyId, { floor: 1 }).experienceReward, experience, enemyId);
    assert.equal(createEnemy(enemyId, { floor: 5 }).experienceReward, experience + 20, enemyId);
  }
});

test("はじまりの森の序盤5階をクリアした経験値は従来の範囲を維持する", () => {
  let totalExperience = 0;
  const expectedFloorExperience = [200, 225, 280, 300, 360];
  for (let floor = 1; floor <= 5; floor += 1) {
    const enemyIds = getFloorEnemyIds(floor, "forest-ruins", { random: () => 0 });
    const floorExperience = enemyIds.reduce((total, enemyId) =>
      total + createEnemy(enemyId, { floor }).experienceReward, 0);
    assert.equal(floorExperience, expectedFloorExperience[floor - 1]);
    totalExperience += floorExperience;
  }
  assert.equal(totalExperience, 1365);
  // Level 5 begins at 1000 EXP; level 6 begins at 1500 EXP.
  assert.ok(totalExperience >= 1000 && totalExperience < 1500);
});
