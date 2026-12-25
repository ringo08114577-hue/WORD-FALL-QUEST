import test from "node:test";
import assert from "node:assert/strict";

import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ITEM_DEFINITIONS } from "./data/items.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";
import { resolveEnemyDrops, resolveChestMaterialDrops } from "./enemy-drops.js";

test("すべての敵に個別の有効な素材ドロップテーブルが登録されている", () => {
  assert.deepEqual(Object.keys(ENEMY_DROP_TABLES).sort(), Object.keys(ENEMY_DEFINITIONS).sort());
  for (const [enemyId, entries] of Object.entries(ENEMY_DROP_TABLES)) {
    assert.ok(entries.length > 0, enemyId + " のドロップがありません");
    for (const entry of entries) {
      assert.equal(ITEM_DEFINITIONS[entry.itemId]?.type, "material", enemyId + " -> " + entry.itemId);
      assert.ok(Number.isFinite(entry.chance) && entry.chance > 0 && entry.chance <= 1);
      assert.ok(Number.isSafeInteger(entry.minQuantity) && entry.minQuantity > 0);
      assert.ok(Number.isSafeInteger(entry.maxQuantity) && entry.maxQuantity >= entry.minQuantity);
      assert.ok(Number.isSafeInteger(ITEM_DEFINITIONS[entry.itemId].sellPrice));
    }
  }
  assert.equal(Object.isFrozen(ENEMY_DROP_TABLES), true);
});

test("通常敵の素材抽選は従来どおりで、回復アイテムは別枠で追加される", () => {
  assert.deepEqual(resolveEnemyDrops("slime", () => 0), [
    { itemId: "slime-gel", quantity: 1 },
    { itemId: "green-slime-moss-mucus", quantity: 1 },
    { itemId: "slime-core", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("plain-slime", () => 0), [
    { itemId: "plain-slime-gel", quantity: 1 },
    { itemId: "plain-slime-mucus", quantity: 1 },
    { itemId: "plain-slime-magic-core", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("poison-mushroom", () => 0).map((entry) => entry.itemId), [
    "poison-mushroom-cap", "poison-mushroom-mycelium", "poison-mushroom-toxic-spore",
    "small-potion", "large-potion",
  ]);
});

test("ドロップ抽選に外れた場合は素材を獲得せず、未知の敵も空になる", () => {
  assert.deepEqual(resolveEnemyDrops("slime", () => 0.99), []);
  assert.deepEqual(resolveEnemyDrops("unknown-enemy", () => 0), []);
});

test("オレンジスライムも自分専用の素材を個別確率で落とす", () => {
  assert.deepEqual(resolveEnemyDrops("orange-slime", () => 0), [
    { itemId: "orange-gel", quantity: 1 },
    { itemId: "orange-slime-mucus", quantity: 1 },
    { itemId: "orange-slime-core", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
});

test("中ボスも個別素材を落とし、大ボスは専用素材を確定で落とす", () => {
  assert.deepEqual(resolveEnemyDrops("grandvel", () => 0, { isMiniBoss: true }), [
    { itemId: "grandvel-giant-horn", quantity: 1 },
    { itemId: "grandvel-guardian-fur", quantity: 1 },
    { itemId: "grandvel-deep-green-crystal", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("forest-dragon", () => 0.99), [
    { itemId: "forest-dragon-scale", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("forest-dragon", () => 0, { isBoss: true }), [
    { itemId: "forest-dragon-scale", quantity: 1 },
    { itemId: "forest-dragon-heart", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
});

test("回復アイテムは通常敵10%・5%、中ボス20%・10%、大ボス30%・15%で個別抽選される", () => {
  const sequence = (values) => {
    let index = 0;
    return () => values[index++] ?? 0.99;
  };
  const noMaterials = [0.99, 0.99, 0.99];

  assert.deepEqual(resolveEnemyDrops("slime",
    sequence([...noMaterials, 0.09, 0.04])), [
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("grandvel",
    sequence([...noMaterials, 0.19, 0.09]), { isMiniBoss: true }), [
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("forest-dragon",
    sequence([0.99, 0.99, 0.99, 0.29, 0.14]), { isBoss: true }), [
    { itemId: "forest-dragon-scale", quantity: 1 },
    { itemId: "small-potion", quantity: 1 },
    { itemId: "large-potion", quantity: 1 },
  ]);
  assert.deepEqual(resolveEnemyDrops("slime",
    sequence([...noMaterials, 0.10, 0.05])), []);
});

test("不正な乱数関数や範囲外の戻り値は拒否する", () => {
  assert.throws(() => resolveEnemyDrops("slime", null), TypeError);
  assert.throws(() => resolveEnemyDrops("slime", () => 1), RangeError);
});

test("通常素材と旧中ボス由来の希少素材はランクに応じた確率で入手できる", () => {
  const findDrop = (enemyId, itemId) =>
    ENEMY_DROP_TABLES[enemyId].find((entry) => entry.itemId === itemId);

  for (const enemyId of ["leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "emerald-lizard", "black-panther"]) {
    const entry = findDrop(enemyId, "forest-spirit-crystal");
    assert.equal(entry.chance, 0.20);
    assert.equal(entry.minQuantity, 1);
    assert.equal(entry.maxQuantity, 2);
  }
  for (const [enemyId, itemId] of [
    ["elder-ent", "forest-guardian-crystal"],
    ["crystal-mantis", "crystal-mantis-prism"],
    ["mist-serpent", "mist-serpent-orb"],
    ["root-tortoise", "root-tortoise-core"],
    ["spirit-guardian", "spirit-guardian-soulstone"],
  ]) {
    const entry = findDrop(enemyId, itemId);
    assert.equal(entry.chance, 0.08);
    assert.equal(entry.minQuantity, 1);
    assert.equal(entry.maxQuantity, 1);
  }
  const spiderRare = findDrop("forest-spider", "forest-spider-queen-silkball");
  assert.equal(spiderRare.chance, 0.20);
  assert.equal(spiderRare.maxQuantity, 2);
  const overlordHeart = findDrop("forest-overlord", "forest-overlord-heart");
  assert.equal(overlordHeart.chance, 0.25);
  assert.equal(overlordHeart.maxQuantity, 2);
  const worldtreeHeart = findDrop("worldtree-guardian", "worldtree-heart");
  const worldtreeSoul = findDrop("worldtree-guardian", "worldtree-soul");
  assert.equal(worldtreeHeart.chance, 1);
  assert.equal(worldtreeHeart.maxQuantity, 2);
  assert.equal(worldtreeSoul.chance, 0.20);
  assert.equal(worldtreeSoul.maxQuantity, 2);
});

test("世界樹の守護竜から心核は確定、精魂は20%でドロップする", () => {
  const drops = resolveEnemyDrops("worldtree-guardian", () => 0.19, { isBoss: true });
  assert.deepEqual(drops.slice(0, 3), [
    { itemId: "worldtree-heart", quantity: 1 },
    { itemId: "worldtree-soul", quantity: 1 },
    { itemId: "forest-guardian-crystal", quantity: 1 },
  ]);
});

test("旧中ボスから通常化した敵の副素材は通常ランクの確率と個数になる", () => {
  const findDrop = (enemyId, itemId) =>
    ENEMY_DROP_TABLES[enemyId].find((entry) => entry.itemId === itemId);
  for (const enemyId of ["elder-ent", "thorn-queen", "moon-stag", "shadow-wolf"]) {
    const entry = findDrop(enemyId, "guardian-root");
    assert.equal(entry.chance, 0.30);
    assert.equal(entry.minQuantity, 1);
    assert.equal(entry.maxQuantity, 1);
  }
  for (const [enemyId, itemId] of [
    ["spirit-guardian", "spirit-guardian-emblem"],
    ["root-tortoise", "root-tortoise-root"],
    ["crystal-mantis", "crystal-mantis-sickle"],
    ["mist-serpent", "mist-serpent-vapor-sac"],
  ]) {
    const entry = findDrop(enemyId, itemId);
    assert.equal(entry.chance, 0.30);
    assert.equal(entry.minQuantity, 1);
    assert.equal(entry.maxQuantity, 1);
  }
  const spiderThread = findDrop("forest-spider", "forest-spider-thread");
  assert.equal(spiderThread.chance, 0.60);
  assert.equal(spiderThread.maxQuantity, 2);
  for (const enemyId of ["leaf-wolf", "thorn-boar", "amber-scorpion", "glow-fairy", "emerald-lizard", "black-panther"]) {
    const entry = findDrop(enemyId, "thornwood-fragment");
    assert.equal(entry.chance, 0.50);
    assert.equal(entry.maxQuantity, 2);
  }
});


test("宝箱は雑魚素材75%・ボス素材150%の別確率で追加抽選する", () => {
  assert.deepEqual(resolveChestMaterialDrops(["slime"], "grandvel", () => 0), [
    { itemId: "slime-gel", quantity: 1 },
    { itemId: "green-slime-moss-mucus", quantity: 1 },
    { itemId: "slime-core", quantity: 1 },
    { itemId: "grandvel-giant-horn", quantity: 1 },
    { itemId: "grandvel-guardian-fur", quantity: 1 },
    { itemId: "grandvel-deep-green-crystal", quantity: 1 },
  ]);
  assert.deepEqual(resolveChestMaterialDrops(["slime"], "grandvel", () => 0.99), []);
  assert.deepEqual(resolveChestMaterialDrops(["unknown-enemy"], null, () => 0), []);

  const sequence = (values) => {
    let index = 0;
    return () => values[index++] ?? 0.99;
  };
  assert.deepEqual(resolveChestMaterialDrops(["slime"], null,
    sequence([0.449, 0, 0.225, 0.038])), [
    { itemId: "slime-gel", quantity: 1 },
  ]);
  assert.deepEqual(resolveChestMaterialDrops([], "grandvel",
    sequence([0.89, 0, 0.45, 0.076])), [
    { itemId: "grandvel-giant-horn", quantity: 1 },
  ]);

  assert.throws(() => resolveChestMaterialDrops("slime", null), TypeError);
  assert.throws(() => resolveChestMaterialDrops(["slime"], null, null), TypeError);
  assert.throws(() => resolveChestMaterialDrops(["slime"], null, () => 1), RangeError);
});


test("氷結の洞窟の毛皮と鉱石は段階2装備向けに集めやすくなっている", () => {
  const fur = ENEMY_DROP_TABLES["ice-wolf"].find((entry) => entry.itemId === "ice-wolf-fur");
  const ore = ENEMY_DROP_TABLES["ice-golem"].find((entry) => entry.itemId === "frozen-ore");

  assert.equal(fur.chance, 0.35);
  assert.equal(fur.minQuantity, 1);
  assert.equal(fur.maxQuantity, 2);
  assert.equal(ore.chance, 0.30);
  assert.equal(ore.minQuantity, 1);
  assert.equal(ore.maxQuantity, 2);
});


test("氷結の洞窟の通常素材は集めやすさと希少素材の価値が分かれている", () => {
  const find = (enemyId, itemId) =>
    ENEMY_DROP_TABLES[enemyId].find((entry) => entry.itemId === itemId);
  assert.equal(find("ice-bat", "ice-bat-wing").chance, 0.58);
  assert.equal(find("ice-bat", "ice-bat-crystal").chance, 0.16);
  assert.equal(find("snow-wisp", "snow-wisp-dust").chance, 0.58);
  assert.equal(find("frost-fox", "frost-fox-pelt").chance, 0.58);
  assert.equal(find("glacier-troll", "glacier-troll-core").chance, 0.58);
  assert.equal(find("crystal-serpent", "crystal-serpent-scale").chance, 0.58);
  assert.equal(find("frost-knight", "frost-knight-plate").chance, 0.58);
});

test("氷の中ボス素材は60%、後半大ボスの希少心核は30%で抽選される", () => {
  const find = (enemyId, itemId) =>
    ENEMY_DROP_TABLES[enemyId].find((entry) => entry.itemId === itemId);
  assert.equal(find("frost-witch", "frost-witch-orb").chance, 0.60);
  assert.equal(find("glacier-titan", "glacier-titan-shard").chance, 0.60);
  assert.equal(find("aurora-guardian", "aurora-guardian-heart").chance, 0.60);
  assert.equal(find("ice-dragon", "ice-dragon-heart").chance, 0.30);
  assert.equal(find("ancient-frost-dragon", "ancient-frost-heart").chance, 0.30);
  assert.equal(find("eternal-frost-king", "eternal-frost-heart").chance, 0.30);
});


test("氷結の洞窟に追加した通常敵6体と中ボス2体は専用素材をドロップする", () => {
  const uniqueDrops = [
    ["frost-hermit", "frost-hermit-shell", 0.58],
    ["blizzard-harpy", "blizzard-harpy-feather", 0.58],
    ["ice-bison", "ice-bison-horn", 0.58],
    ["rime-ghost", "rime-ghost-veil", 0.58],
    ["azure-golem", "azure-golem-core", 0.58],
    ["frozen-mammoth", "frozen-mammoth-tusk", 0.58],
    ["ice-storm-roc", "ice-storm-roc-feather", 0.60],
    ["crystal-colossus", "crystal-colossus-heart", 0.60],
  ];
  for (const [enemyId, itemId, chance] of uniqueDrops) {
    const entry = ENEMY_DROP_TABLES[enemyId].find((drop) => drop.itemId === itemId);
    assert.ok(entry, enemyId + " の専用素材が登録されている");
    assert.equal(entry.chance, chance);
    assert.equal(ITEM_DEFINITIONS[itemId].type, "material");
  }
});
