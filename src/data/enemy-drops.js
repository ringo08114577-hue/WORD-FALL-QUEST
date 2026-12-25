/**
 * Monster material drop tables.
 *
 * Each character owns an independent table. Chances are per item, not a
 * mutually exclusive roll: several materials can drop from one victory.
 * Common/secondary/rare defaults are 60% / 30% / 5%.
 */
const drop = (itemId, chance, minQuantity = 1, maxQuantity = minQuantity) =>
  Object.freeze({ itemId, chance, minQuantity, maxQuantity });

export const ENEMY_DROP_TABLES = Object.freeze({
  slime: Object.freeze([
    drop("slime-gel", 0.60, 1, 2),
    drop("green-slime-moss-mucus", 0.30),
    drop("slime-core", 0.05),
  ]),
  "plain-slime": Object.freeze([
    drop("plain-slime-gel", 0.60, 1, 2),
    drop("plain-slime-mucus", 0.30),
    drop("plain-slime-magic-core", 0.2, 1, 2),
  ]),
  "orange-slime": Object.freeze([
    drop("orange-gel", 0.60, 1, 2),
    drop("orange-slime-mucus", 0.30),
    drop("orange-slime-core", 0.05),
  ]),
  bat: Object.freeze([
    drop("bat-wing", 0.60, 1, 2),
    drop("bat-silk", 0.30),
    drop("bat-dark-crystal", 0.05),
  ]),
  goblin: Object.freeze([
    drop("goblin-cloth", 0.60, 1, 2),
    drop("goblin-fang", 0.30),
    drop("goblin-medal", 0.05),
  ]),
  "poison-mushroom": Object.freeze([
    drop("poison-mushroom-cap", 0.60, 1, 2),
    drop("poison-mushroom-mycelium", 0.30),
    drop("poison-mushroom-toxic-spore", 0.05),
  ]),
  "forest-spider": Object.freeze([
    drop("forest-spider-leg", 0.60, 1, 2),
    drop("forest-spider-thread", 0.6, 1, 2),
    drop("forest-spider-queen-silkball", 0.2, 1, 2),
  ]),
  orc: Object.freeze([
    drop("orc-fang", 0.60, 1, 2),
    drop("orc-hide", 0.30),
    drop("orc-warrior-emblem", 0.05),
  ]),
  "moss-golem": Object.freeze([
    drop("moss-stone", 0.60, 1, 2),
    drop("moss-golem-rock-arm", 0.30),
    drop("moss-crystal", 0.2, 1, 2),
  ]),
  grandvel: Object.freeze([
    drop("grandvel-giant-horn", 0.60),
    drop("grandvel-guardian-fur", 0.30),
    drop("grandvel-deep-green-crystal", 0.05),
  ]),
  morgal: Object.freeze([
    drop("morgal-venom-fang", 0.60),
    drop("morgal-serpent-hide", 0.30),
    drop("morgal-venom-crystal", 0.05),
  ]),
  loggar: Object.freeze([
    drop("loggar-rotten-wood", 0.60),
    drop("loggar-roots", 0.30),
    drop("loggar-ancient-core", 0.05),
  ]),
  volgrif: Object.freeze([
    drop("volgrif-thunder-feather", 0.60),
    drop("volgrif-great-claw", 0.30),
    drop("volgrif-thunder-crystal", 0.05),
  ]),
  "forest-dragon": Object.freeze([
    drop("forest-dragon-scale", 1),
    drop("forest-dragon-heart", 0.25),
  ]),
  "leaf-wolf": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "thorn-boar": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "amber-scorpion": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "glow-fairy": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "emerald-lizard": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "black-panther": Object.freeze([
    drop("deep-forest-hide", 0.60, 1, 2),
    drop("thornwood-fragment", 0.5, 1, 2),
    drop("forest-spirit-crystal", 0.2, 1, 2),
  ]),
  "elder-ent": Object.freeze([
    drop("ancient-forest-bark", 0.60),
    drop("guardian-root", 0.6, 1, 2),
    drop("forest-guardian-crystal", 0.2, 1, 2),
  ]),
  "thorn-queen": Object.freeze([
    drop("ancient-forest-bark", 0.60),
    drop("guardian-root", 0.6, 1, 2),
    drop("forest-guardian-crystal", 0.2, 1, 2),
  ]),
  "moon-stag": Object.freeze([
    drop("ancient-forest-bark", 0.60),
    drop("guardian-root", 0.6, 1, 2),
    drop("forest-guardian-crystal", 0.2, 1, 2),
  ]),
  "shadow-wolf": Object.freeze([
    drop("ancient-forest-bark", 0.60),
    drop("guardian-root", 0.6, 1, 2),
    drop("forest-guardian-crystal", 0.2, 1, 2),
  ]),
  "crystal-mantis": Object.freeze([
    drop("crystal-mantis-shell", 0.60),
    drop("crystal-mantis-sickle", 0.6, 1, 2),
    drop("crystal-mantis-prism", 0.2, 1, 2),
  ]),
  "mist-serpent": Object.freeze([
    drop("mist-serpent-scale", 0.60),
    drop("mist-serpent-vapor-sac", 0.6, 1, 2),
    drop("mist-serpent-orb", 0.2, 1, 2),
  ]),
  "root-tortoise": Object.freeze([
    drop("root-tortoise-shell", 0.60),
    drop("root-tortoise-root", 0.6, 1, 2),
    drop("root-tortoise-core", 0.2, 1, 2),
  ]),
  "spirit-guardian": Object.freeze([
    drop("spirit-guardian-cloth", 0.60),
    drop("spirit-guardian-emblem", 0.6, 1, 2),
    drop("spirit-guardian-soulstone", 0.2, 1, 2),
  ]),
  "forest-overlord": Object.freeze([
    drop("forest-overlord-scale", 1),
    drop("forest-overlord-heart", 0.25, 1, 2),
    drop("forest-guardian-crystal", 0.25),
  ]),
  "worldtree-guardian": Object.freeze([
    drop("worldtree-heart", 1, 1, 2),
    drop("worldtree-soul", 0.2, 1, 2),
    drop("forest-guardian-crystal", 0.50),
  ]),
  "ice-wolf": Object.freeze([
    drop("ice-wolf-fang", 0.75, 1, 2),
    drop("ice-wolf-fur", 0.35, 1, 2),
  ]),
  "ice-golem": Object.freeze([
    drop("ice-crystal", 0.80, 1, 2),
    drop("frozen-ore", 0.30, 1, 2),
  ]),
  "ice-dragon": Object.freeze([
    drop("ice-dragon-scale", 1),
    drop("ice-dragon-heart", 0.30),
  ]),
  "ice-bat": Object.freeze([drop("ice-bat-wing", 0.58, 1, 2), drop("ice-bat-crystal", 0.16)]),
  "snow-wisp": Object.freeze([drop("snow-wisp-dust", 0.58, 1, 2), drop("ice-crystal", 0.30)]),
  "frost-fox": Object.freeze([drop("frost-fox-pelt", 0.58, 1, 2), drop("ice-wolf-fur", 0.40)]),
  "glacier-troll": Object.freeze([drop("glacier-troll-core", 0.58), drop("frozen-ore", 0.40, 1, 2)]),
  "crystal-serpent": Object.freeze([drop("crystal-serpent-scale", 0.58, 1, 2), drop("ice-crystal", 0.35)]),
  "frost-knight": Object.freeze([drop("frost-knight-plate", 0.58, 1, 2), drop("frozen-ore", 0.40)]),
  "aurora-stag": Object.freeze([drop("aurora-antler", 0.58), drop("ice-wolf-fur", 0.40, 1, 2)]),
  "frost-hermit": Object.freeze([drop("frost-hermit-shell", 0.58, 1, 2), drop("frozen-ore", 0.30)]),
  "blizzard-harpy": Object.freeze([drop("blizzard-harpy-feather", 0.58, 1, 2), drop("ice-crystal", 0.32)]),
  "ice-bison": Object.freeze([drop("ice-bison-horn", 0.58), drop("frozen-ore", 0.35, 1, 2)]),
  "rime-ghost": Object.freeze([drop("rime-ghost-veil", 0.58, 1, 2), drop("snow-wisp-dust", 0.35)]),
  "azure-golem": Object.freeze([drop("azure-golem-core", 0.58), drop("ice-crystal", 0.35)]),
  "frozen-mammoth": Object.freeze([drop("frozen-mammoth-tusk", 0.58), drop("ice-wolf-fur", 0.35, 1, 2)]),
  "frost-witch": Object.freeze([drop("frost-witch-orb", 0.60), drop("snow-wisp-dust", 0.45, 1, 2)]),
  "glacier-titan": Object.freeze([drop("glacier-titan-shard", 0.60), drop("glacier-troll-core", 0.45, 1, 2)]),
  "aurora-guardian": Object.freeze([drop("aurora-guardian-heart", 0.60), drop("aurora-antler", 0.45, 1, 2)]),
  "ice-storm-roc": Object.freeze([drop("ice-storm-roc-feather", 0.60), drop("blizzard-harpy-feather", 0.45, 1, 2)]),
  "crystal-colossus": Object.freeze([drop("crystal-colossus-heart", 0.60), drop("azure-golem-core", 0.45, 1, 2)]),
  "ancient-frost-dragon": Object.freeze([drop("ancient-frost-scale", 1), drop("ancient-frost-heart", 0.30)]),
  "eternal-frost-king": Object.freeze([drop("eternal-frost-crown", 1), drop("eternal-frost-heart", 0.30)]),
});
