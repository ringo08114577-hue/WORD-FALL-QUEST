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

test("森は通常敵26体・大ボス3体、氷結の洞窟は通常敵15体・中ボス5体・大ボス3体", () => {
  const forestNormalIds = ["slime", "plain-slime", "goblin", "bat",
    "poison-mushroom", "forest-spider", "orc", "moss-golem",
    "leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "emerald-lizard", "black-panther",
    "grandvel", "morgal", "loggar", "volgrif", "elder-ent", "thorn-queen",
    "moon-stag", "shadow-wolf", "crystal-mantis", "mist-serpent", "root-tortoise", "spirit-guardian"];
  const caveNormalIds = ["ice-wolf", "ice-golem", "ice-bat", "snow-wisp", "frost-fox",
    "glacier-troll", "crystal-serpent", "frost-knight", "aurora-stag",
    "frost-hermit", "blizzard-harpy", "ice-bison", "rime-ghost", "azure-golem", "frozen-mammoth"];
  const caveMiniBossIds = ["frost-witch", "ice-storm-roc", "glacier-titan", "crystal-colossus", "aurora-guardian"];
  for (const id of forestNormalIds) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "normal", id);
    assert.equal(ENEMY_DEFINITIONS[id].encounter.type, "normal", id);
    if (["grandvel", "morgal", "loggar", "volgrif", "elder-ent", "thorn-queen",
      "moon-stag", "shadow-wolf", "crystal-mantis", "mist-serpent", "root-tortoise", "spirit-guardian"].includes(id)) {
      assert.equal(ENEMY_DEFINITIONS[id].encounter.featured, true, id);
      assert.equal(ENEMY_DEFINITIONS[id].isMiniBoss, undefined, id);
    }
  }
  for (const id of caveNormalIds) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "normal", id);
    assert.equal(ENEMY_DEFINITIONS[id].encounter.type, "normal", id);
  }
  for (const id of caveMiniBossIds) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "miniBoss", id);
    assert.equal(ENEMY_DEFINITIONS[id].isMiniBoss, true, id);
    assert.equal(ENEMY_DEFINITIONS[id].encounter.type, "miniBoss", id);
  }
  for (const id of ["forest-dragon", "forest-overlord", "worldtree-guardian",
    "ice-dragon", "ancient-frost-dragon", "eternal-frost-king"]) {
    assert.equal(ENEMY_DEFINITIONS[id].rank, "boss", id);
    assert.equal(ENEMY_DEFINITIONS[id].isBoss, true, id);
  }
  assert.equal(forestNormalIds.length, 26);
  assert.equal(caveNormalIds.length, 15);
  assert.equal(caveMiniBossIds.length, 5);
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
    "frost-hermit": "assets/enemies/frost-hermit.svg",
    "blizzard-harpy": "assets/enemies/blizzard-harpy.svg",
    "ice-bison": "assets/enemies/ice-bison.svg",
    "rime-ghost": "assets/enemies/rime-ghost.svg",
    "azure-golem": "assets/enemies/azure-golem.svg",
    "frozen-mammoth": "assets/enemies/frozen-mammoth.svg",
    "ice-storm-roc": "assets/enemies/ice-storm-roc.svg",
    "crystal-colossus": "assets/enemies/crystal-colossus.svg",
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
  assert.equal(imageEntries.filter(([, definition]) => !Number.isInteger(definition.spriteIndex)).length, 38);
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

test("森の各階は通常敵4体と通常ランクの強敵1体、5・10・15階は大ボス", () => {
  const expectedFeatured = [
    "grandvel", "morgal", "loggar", "volgrif", "forest-dragon",
    "elder-ent", "thorn-queen", "crystal-mantis", "mist-serpent", "forest-overlord",
    "moon-stag", "shadow-wolf", "root-tortoise", "spirit-guardian", "worldtree-guardian",
  ];
  for (let floor = 1; floor <= 15; floor += 1) {
    const ids = getFloorEnemyIds(floor, "forest-ruins", { random: () => 0 });
    assert.equal(ids.length, 5);
    assert.equal(new Set(ids.slice(0, 4)).size, 4);
    assert.ok(ids.slice(0, 4).every((id) =>
      ENEMY_DEFINITIONS[id].encounter.type === "normal" &&
      ENEMY_DEFINITIONS[id].encounter.featured !== true));
    const finalEnemy = ENEMY_DEFINITIONS[ids.at(-1)];
    if (floor % 5 === 0) {
      assert.equal(finalEnemy.rank, "boss");
      assert.equal(finalEnemy.isBoss, true);
    } else {
      assert.equal(finalEnemy.rank, "normal");
      assert.equal(finalEnemy.isMiniBoss, undefined);
      assert.equal(finalEnemy.encounter.featured, true);
    }
    assert.equal(ids.at(-1), expectedFeatured[floor - 1]);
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

test("森の通常敵はTランクの進行に合わせて階層別の出現重みが変わる", () => {
  const earlyDeep = getFloorEnemyIds(6, "forest-ruins", { random: () => 0.5 });
  const lateDeep = getFloorEnemyIds(14, "forest-ruins", { random: () => 0.5 });

  // 11〜14階では素材集めの中心となる強めの通常敵が選ばれやすい。
  assert.equal(earlyDeep[0], "amber-scorpion");
  assert.equal(lateDeep[0], "glow-fairy");
  assert.equal(earlyDeep.at(-1), "elder-ent");
  assert.equal(lateDeep.at(-1), "spirit-guardian");

  // 古い保存データに含まれうる通常敵も引き続き有効。
  assert.equal(isValidFloorEncounterIds(14, "forest-ruins", [
    "leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "spirit-guardian",
  ]), true);
});

test("深森の通常敵はT3・T5帯に見合う基礎HPと攻撃力へ調整されている", () => {
  assert.deepEqual(
    ["leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "emerald-lizard", "black-panther"]
      .map((id) => [ENEMY_DEFINITIONS[id].maxHp, ENEMY_DEFINITIONS[id].attackPower]),
    [[350, 27], [455, 30], [420, 35], [305, 39], [510, 31], [395, 42]],
  );
  const floor6 = createEnemy("leaf-wolf", { floor: 6 });
  const floor14 = createEnemy("leaf-wolf", { floor: 14 });
  assert.ok(floor14.maxHp > floor6.maxHp);
  assert.ok(floor14.attackPower > floor6.attackPower);
});

test("氷結の洞窟は15階に拡張され、5・10・15階に大ボスが登場する", () => {
  assert.deepEqual(getFloorEnemyIds(1, "frozen-cavern", { random: () => 0 }), ["ice-wolf", "ice-bat", "frost-witch"]);
  assert.deepEqual(getFloorEnemyIds(5, "frozen-cavern", { random: () => 0 }), ["ice-wolf", "ice-golem", "ice-dragon"]);
  assert.equal(getFloorEnemyIds(10, "frozen-cavern", { random: () => 0 }).at(-1), "ancient-frost-dragon");
  assert.equal(getFloorEnemyIds(15, "frozen-cavern", { random: () => 0 }).at(-1), "eternal-frost-king");
  assert.equal(isValidFloorEncounterIds(1, "frozen-cavern", ["ice-wolf", "orc", "ice-golem"]), true);
  for (let floor = 1; floor <= 15; floor += 1) {
    const ids = getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0.37 });
    assert.equal(ids.length, 3, "floor " + floor);
    assert.equal(new Set(ids.slice(0, 2)).size, 2, "normal enemies on floor " + floor);
    if (floor % 5 === 0) {
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].rank, "boss");
    } else {
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].rank, "miniBoss");
      assert.equal(ENEMY_DEFINITIONS[ids.at(-1)].isMiniBoss, true);
    }
    assert.equal(isValidFloorEncounterIds(floor, "frozen-cavern", ids), true);
  }
  assert.throws(() => getFloorEnemyIds(0), TypeError);
  assert.throws(() => getFloorEnemyIds(16, "frozen-cavern"), RangeError);
});

test("氷の中ボスはT素材の進行順に出現帯が分かれ、後半素材を序盤で先取りできない", () => {
  for (const floor of [1, 2, 3, 4]) {
    assert.equal(
      getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0 }).at(-1),
      "frost-witch",
      floor + "階は霜魔女だけが中ボス候補",
    );
  }

  for (const floor of [6, 7, 8, 9]) {
    const earlyChoice = getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0 }).at(-1);
    const lateChoice = getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0.99 }).at(-1);
    assert.equal(earlyChoice, "glacier-titan");
    assert.equal(lateChoice, "ice-storm-roc");
  }

  for (const floor of [11, 12, 13, 14]) {
    const earlyChoice = getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0 }).at(-1);
    const lateChoice = getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0.99 }).at(-1);
    assert.equal(earlyChoice, "aurora-guardian");
    assert.equal(lateChoice, "crystal-colossus");
  }

  for (const floor of [5, 10, 15]) {
    assert.equal(ENEMY_DEFINITIONS[
      getFloorEnemyIds(floor, "frozen-cavern", { random: () => 0 }).at(-1)
    ].rank, "boss");
  }
});

test("敵の能力IDから戦闘効果を集計し、通常敵と氷の中ボスの属性も生成される", () => {
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("bat")), {
    counterAttackBonus: 10, damageReduction: 0, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("moss-golem")), {
    counterAttackBonus: 10, damageReduction: 10, defensePiercing: 0,
  });
  assert.deepEqual(getEnemyAbilityEffects(createEnemy("forest-dragon")), {
    counterAttackBonus: 10, damageReduction: 10, defensePiercing: 10,
  });
  const featuredNormal = createEnemy("grandvel", { floor: 2 });
  assert.equal(featuredNormal.isMiniBoss, undefined);
  assert.equal(featuredNormal.isBoss, false);
  assert.equal(featuredNormal.attackElement, "earth");
  assert.equal(featuredNormal.elementalWeakness, "fire");
  assert.equal(featuredNormal.elementalResistance, "earth");
  const miniBoss = createEnemy("ice-storm-roc", { floor: 3, dungeonId: "frozen-cavern" });
  assert.equal(miniBoss.isMiniBoss, true);
  assert.equal(miniBoss.isBoss, false);
  assert.equal(miniBoss.attackElement, "wind");
  assert.equal(miniBoss.elementalWeakness, "fire");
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
    grandvel: [360, 28],
    morgal: [320, 34],
    loggar: [440, 32],
    volgrif: [300, 38],
    "forest-dragon": [820, 55],
    "leaf-wolf": [350, 27],
    "thorn-boar": [455, 30],
    "amber-scorpion": [420, 35],
    "glow-fairy": [305, 39],
    "emerald-lizard": [510, 31],
    "black-panther": [395, 42],
    "elder-ent": [620, 42],
    "thorn-queen": [560, 48],
    "moon-stag": [780, 52],
    "shadow-wolf": [740, 58],
    "crystal-mantis": [640, 54],
    "mist-serpent": [700, 52],
    "root-tortoise": [900, 50],
    "spirit-guardian": [850, 64],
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
    "frost-hermit": 76,
    "blizzard-harpy": 84,
    "ice-bison": 102,
    "rime-ghost": 110,
    "azure-golem": 122,
    "frozen-mammoth": 145,
    "ice-storm-roc": 275,
    "crystal-colossus": 350,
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
