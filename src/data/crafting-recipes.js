/** Recipes for equipment forged from monster materials. */
export const CRAFTING_RECIPES = Object.freeze({
  "slime-buckler": Object.freeze({
    itemId: "slime-buckler",
    materials: Object.freeze({ "slime-gel": 5 }),
    gold: 10,
  }),
  "bat-cloak": Object.freeze({
    itemId: "bat-cloak",
    materials: Object.freeze({ "bat-wing": 5, "bat-silk": 1 }),
    gold: 15,
  }),
  "orc-fang-blade": Object.freeze({
    itemId: "orc-fang-blade",
    materials: Object.freeze({ "orc-fang": 4, "orc-hide": 2 }),
    gold: 30,
  }),
  "moss-guardian-armor": Object.freeze({
    itemId: "moss-guardian-armor",
    materials: Object.freeze({ "moss-stone": 6, "moss-crystal": 2 }),
    gold: 45,
  }),
  "wolf-fang-sword": Object.freeze({
    itemId: "wolf-fang-sword",
    materials: Object.freeze({ "ice-wolf-fang": 4, "ice-wolf-fur": 3, "frozen-ore": 1 }),
    gold: 60,
  }),
  "ice-crystal-charm": Object.freeze({
    itemId: "ice-crystal-charm",
    materials: Object.freeze({ "ice-crystal": 4, "frozen-ore": 2 }),
    gold: 65,
  }),
  "traveler-short-sword": Object.freeze({
    itemId: "traveler-short-sword",
    materials: Object.freeze({ "goblin-fang": 2, "goblin-cloth": 2 }),
    gold: 10,
  }),
  "traveler-round-shield": Object.freeze({
    itemId: "traveler-round-shield",
    materials: Object.freeze({ "slime-gel": 3, "bat-wing": 1 }),
    gold: 10,
  }),
  "traveler-light-armor": Object.freeze({
    itemId: "traveler-light-armor",
    materials: Object.freeze({ "bat-wing": 3, "goblin-cloth": 2 }),
    gold: 10,
  }),
  "traveler-charm": Object.freeze({
    itemId: "traveler-charm",
    materials: Object.freeze({ "slime-gel": 2, "green-slime-moss-mucus": 1 }),
    gold: 10,
  }),
  "forest-dragon-sword": Object.freeze({
    itemId: "forest-dragon-sword", category: "boss-only",
    materials: Object.freeze({ "forest-dragon-scale": 6, "forest-dragon-heart": 1 }),
    gold: 350,
  }),
  "ice-dragon-armor": Object.freeze({
    itemId: "ice-dragon-armor",
    materials: Object.freeze({ "ice-dragon-scale": 4, "ice-dragon-heart": 1 }),
    gold: 120,
  }),
  "grandvel-shield": Object.freeze({
    itemId: "grandvel-shield", category: "mixed",
    materials: Object.freeze({ "grandvel-giant-horn": 3, "grandvel-guardian-fur": 1, "slime-gel": 5 }),
    gold: 65,
  }),
  "morgal-blade": Object.freeze({
    itemId: "morgal-blade", category: "mixed",
    materials: Object.freeze({ "morgal-venom-fang": 4, "morgal-serpent-hide": 2, "poison-mushroom-cap": 6, "orc-fang": 3 }),
    gold: 90,
  }),
  "loggar-armor": Object.freeze({
    itemId: "loggar-armor", category: "mixed",
    materials: Object.freeze({ "loggar-rotten-wood": 4, "loggar-roots": 2, "moss-stone": 6, "moss-golem-rock-arm": 3 }),
    gold: 125,
  }),
  "volgrif-charm": Object.freeze({
    itemId: "volgrif-charm", category: "mixed",
    materials: Object.freeze({ "volgrif-thunder-feather": 5, "volgrif-great-claw": 3, "bat-wing": 8, "bat-silk": 3 }),
    gold: 190,
  }),
  "elder-ent-robe": Object.freeze({
    itemId: "elder-ent-robe", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 10, "guardian-root": 3, "deep-forest-hide": 28, "thornwood-fragment": 16 }),
    gold: 300,
  }),
  "thorn-queen-aegis": Object.freeze({
    itemId: "thorn-queen-aegis", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 10, "guardian-root": 3, "forest-spider-thread": 20, "forest-spider-queen-silkball": 3 }),
    gold: 375,
  }),
  "crystal-mantis-blade": Object.freeze({
    itemId: "crystal-mantis-blade", category: "mixed",
    materials: Object.freeze({ "crystal-mantis-shell": 10, "crystal-mantis-sickle": 3, "crystal-mantis-prism": 1, "forest-spirit-crystal": 12, "thornwood-fragment": 24 }),
    gold: 500,
  }),
  "mist-serpent-charm": Object.freeze({
    itemId: "mist-serpent-charm", category: "mixed",
    materials: Object.freeze({ "mist-serpent-scale": 10, "mist-serpent-vapor-sac": 3, "mist-serpent-orb": 1, "forest-spirit-crystal": 10, "deep-forest-hide": 24 }),
    gold: 550,
  }),
  "moon-stag-talisman": Object.freeze({
    itemId: "moon-stag-talisman", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 44, "guardian-root": 11, "forest-guardian-crystal": 2, "deep-forest-hide": 70, "thornwood-fragment": 45, "forest-overlord-scale": 10, "forest-overlord-heart": 1 }),
    gold: 6000,
  }),
  "shadow-wolf-edge": Object.freeze({
    itemId: "shadow-wolf-edge", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 50, "guardian-root": 12, "forest-guardian-crystal": 3, "deep-forest-hide": 80, "thornwood-fragment": 50, "forest-overlord-scale": 16, "forest-overlord-heart": 2 }),
    gold: 6500,
  }),
  "root-tortoise-wall": Object.freeze({
    itemId: "root-tortoise-wall", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 45, "root-tortoise-root": 12, "root-tortoise-core": 2, "deep-forest-hide": 70, "moss-stone": 55, "forest-overlord-scale": 14, "forest-overlord-heart": 1 }),
    gold: 6500,
  }),
  "spirit-guardian-armor": Object.freeze({
    itemId: "spirit-guardian-armor", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 45, "spirit-guardian-emblem": 12, "spirit-guardian-soulstone": 2, "forest-guardian-crystal": 6, "deep-forest-hide": 80, "forest-overlord-heart": 2 }),
    gold: 7000,
  }),
  "forest-overlord-armor": Object.freeze({
    itemId: "forest-overlord-armor", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 5, "forest-overlord-heart": 2 }),
    gold: 2500,
  }),
  "worldtree-guardian-charm": Object.freeze({
    itemId: "worldtree-guardian-charm", category: "boss-only",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 32000,
  }),
  "woodland-mana-charm": Object.freeze({
    itemId: "woodland-mana-charm",
    materials: Object.freeze({ "plain-slime-magic-core": 1, "bat-silk": 2, "goblin-cloth": 3 }),
    gold: 25,
  }),

  "ice-arcana-staff": Object.freeze({
    itemId: "ice-arcana-staff", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 10, "frozen-ore": 5, "ice-dragon-scale": 2 }),
    gold: 450,
  }),
  "frostwolf-shield": Object.freeze({
    itemId: "frostwolf-shield", category: "frozen-cavern",
    materials: Object.freeze({ "ice-wolf-fang": 10, "ice-wolf-fur": 5, "frozen-ore": 3 }),
    gold: 250,
  }),
  "crystal-ward-shield": Object.freeze({
    itemId: "crystal-ward-shield", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 12, "frozen-ore": 5, "ice-dragon-scale": 2 }),
    gold: 350,
  }),
  "ice-dragon-aegis": Object.freeze({
    itemId: "ice-dragon-aegis", category: "frozen-cavern",
    materials: Object.freeze({ "ice-dragon-scale": 10, "ice-dragon-heart": 2, "ice-wolf-fur": 10 }),
    gold: 750,
  }),
  "snowveil-robe": Object.freeze({
    itemId: "snowveil-robe", category: "frozen-cavern",
    materials: Object.freeze({ "ice-dragon-scale": 8, "ice-dragon-heart": 1, "ice-crystal": 12 }),
    gold: 575,
  }),
  "wolfstep-mantle": Object.freeze({
    itemId: "wolfstep-mantle", category: "frozen-cavern",
    materials: Object.freeze({ "ice-wolf-fur": 12, "ice-wolf-fang": 12, "frozen-ore": 6 }),
    gold: 375,
  }),
  "snowmelt-pendant": Object.freeze({
    itemId: "snowmelt-pendant", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 12, "frozen-ore": 6, "ice-dragon-heart": 1 }),
    gold: 475,
  }),
  "glacier-edge": Object.freeze({
    itemId: "glacier-edge", category: "frozen-cavern",
    materials: Object.freeze({ "glacier-troll-core": 8, "crystal-serpent-scale": 6, "frost-witch-orb": 2 }),
    gold: 900,
  }),
  "eternal-frost-armor": Object.freeze({
    itemId: "eternal-frost-armor", category: "frozen-cavern",
    materials: Object.freeze({ "frost-knight-plate": 10, "glacier-titan-shard": 3, "ancient-frost-scale": 5 }),
    gold: 1300,
  }),
  "aurora-crown-charm": Object.freeze({
    itemId: "aurora-crown-charm", category: "frozen-cavern",
    materials: Object.freeze({ "aurora-antler": 8, "aurora-guardian-heart": 2, "eternal-frost-crown": 1 }),
    gold: 1450,
  }),
  "frostwing-twinblades": Object.freeze({
    itemId: "frostwing-twinblades", category: "frozen-cavern",
    materials: Object.freeze({ "ice-bat-wing": 8, "ice-bat-crystal": 2, "ice-wolf-fang": 4 }),
    gold: 240,
  }),
  "snowlight-talisman": Object.freeze({
    itemId: "snowlight-talisman", category: "frozen-cavern",
    materials: Object.freeze({ "snow-wisp-dust": 6, "ice-bat-crystal": 1, "ice-crystal": 5, "frost-witch-orb": 1 }),
    gold: 420,
  }),
  "frosttail-cloak": Object.freeze({
    itemId: "frosttail-cloak", category: "frozen-cavern",
    materials: Object.freeze({ "frost-fox-pelt": 8, "ice-bat-wing": 5, "ice-wolf-fur": 4 }),
    gold: 375,
  }),
  "frost-prism-staff": Object.freeze({
    itemId: "frost-prism-staff", category: "frozen-cavern",
    materials: Object.freeze({ "aurora-antler": 8, "aurora-guardian-heart": 3, "ancient-frost-heart": 1, "eternal-frost-heart": 1 }),
    gold: 1800,
  }),
  "glacier-titan-aegis": Object.freeze({
    itemId: "glacier-titan-aegis", category: "frozen-cavern",
    materials: Object.freeze({ "glacier-titan-shard": 6, "glacier-troll-core": 6, "ancient-frost-scale": 4, "eternal-frost-heart": 1 }),
    gold: 1650,
  }),


  "roc-tempest-edge": Object.freeze({
    itemId: "roc-tempest-edge", category: "frozen-cavern",
    materials: Object.freeze({ "blizzard-harpy-feather": 10, "ice-storm-roc-feather": 3, "frozen-mammoth-tusk": 4 }),
    gold: 1250,
  }),
  "ice-bison-counter-shield": Object.freeze({
    itemId: "ice-bison-counter-shield", category: "frozen-cavern",
    materials: Object.freeze({ "ice-bison-horn": 8, "frozen-mammoth-tusk": 6, "frost-hermit-shell": 6 }),
    gold: 1300,
  }),
  "azure-crystal-wall": Object.freeze({
    itemId: "azure-crystal-wall", category: "frozen-cavern",
    materials: Object.freeze({ "azure-golem-core": 6, "crystal-colossus-heart": 2, "frost-hermit-shell": 6 }),
    gold: 1550,
  }),
  "rime-ghost-robe": Object.freeze({
    itemId: "rime-ghost-robe", category: "frozen-cavern",
    materials: Object.freeze({ "rime-ghost-veil": 8, "blizzard-harpy-feather": 6, "ice-storm-roc-feather": 2 }),
    gold: 1250,
  }),
  "frozen-mammoth-armor": Object.freeze({
    itemId: "frozen-mammoth-armor", category: "frozen-cavern",
    materials: Object.freeze({ "frozen-mammoth-tusk": 10, "ice-bison-horn": 8, "azure-golem-core": 4 }),
    gold: 1500,
  }),
  "crystal-colossus-orb": Object.freeze({
    itemId: "crystal-colossus-orb", category: "frozen-cavern",
    materials: Object.freeze({ "crystal-colossus-heart": 3, "azure-golem-core": 5, "blizzard-harpy-feather": 4, "snow-wisp-dust": 8 }),
    gold: 1600,
  }),
  "frost-hermit-prayer-ring": Object.freeze({
    itemId: "frost-hermit-prayer-ring", category: "frozen-cavern",
    materials: Object.freeze({ "frost-hermit-shell": 8, "ice-storm-roc-feather": 3, "rime-ghost-veil": 6, "snow-wisp-dust": 8 }),
    gold: 1400,
  }),

  "thornfang-greatblade": Object.freeze({
    itemId: "thornfang-greatblade", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 12, "guardian-root": 4, "forest-guardian-crystal": 1, "forest-spider-queen-silkball": 3, "thornwood-fragment": 30 }),
    gold: 1050,
  }),
  "elder-ent-spellstaff": Object.freeze({
    itemId: "elder-ent-spellstaff", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 12, "forest-guardian-crystal": 1, "crystal-mantis-prism": 1, "mist-serpent-vapor-sac": 3, "forest-spirit-crystal": 14 }),
    gold: 1300,
  }),
  "crystal-mantis-ward": Object.freeze({
    itemId: "crystal-mantis-ward", category: "deep-forest",
    materials: Object.freeze({ "crystal-mantis-shell": 15, "crystal-mantis-sickle": 4, "crystal-mantis-prism": 1, "forest-spirit-crystal": 12 }),
    gold: 900,
  }),
  "elder-ent-rootwall": Object.freeze({
    itemId: "elder-ent-rootwall", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 15, "guardian-root": 5, "forest-guardian-crystal": 1, "deep-forest-hide": 35 }),
    gold: 1000,
  }),
  "thornwood-barkplate": Object.freeze({
    itemId: "thornwood-barkplate", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 18, "guardian-root": 4, "deep-forest-hide": 45, "thornwood-fragment": 40, "forest-guardian-crystal": 1 }),
    gold: 1300,
  }),
  "mistweave-robe": Object.freeze({
    itemId: "mistweave-robe", category: "deep-forest",
    materials: Object.freeze({ "mist-serpent-scale": 14, "mist-serpent-vapor-sac": 4, "mist-serpent-orb": 1, "forest-spirit-crystal": 12, "deep-forest-hide": 28 }),
    gold: 1300,
  }),
  "prism-heart-orb": Object.freeze({
    itemId: "prism-heart-orb", category: "deep-forest",
    materials: Object.freeze({ "crystal-mantis-shell": 14, "crystal-mantis-sickle": 4, "crystal-mantis-prism": 1, "forest-guardian-crystal": 1 }),
    gold: 1250,
  }),
  "moonroot-talisman": Object.freeze({
    itemId: "moonroot-talisman", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 16, "guardian-root": 5, "forest-guardian-crystal": 1, "mist-serpent-orb": 1, "thornwood-fragment": 45 }),
    gold: 1450,
  }),

  "overlord-edge": Object.freeze({
    itemId: "overlord-edge", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 8, "forest-overlord-heart": 1, "forest-guardian-crystal": 1, "thornwood-fragment": 70 }),
    gold: 3125,
  }),
  "moonfire-brand": Object.freeze({
    itemId: "moonfire-brand", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 15, "guardian-root": 4, "forest-guardian-crystal": 1, "forest-overlord-heart": 1 }),
    gold: 3000,
  }),
  "astral-seed-staff": Object.freeze({
    itemId: "astral-seed-staff", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 12, "spirit-guardian-emblem": 4, "spirit-guardian-soulstone": 1, "forest-guardian-crystal": 1 , "forest-overlord-heart": 1 }),
    gold: 3625,
  }),
  "overlord-aegis": Object.freeze({
    itemId: "overlord-aegis", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 7, "forest-overlord-heart": 1, "spirit-guardian-emblem": 4, "forest-guardian-crystal": 1 }),
    gold: 2875,
  }),
  "spirit-counter-shield": Object.freeze({
    itemId: "spirit-counter-shield", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 10, "spirit-guardian-emblem": 4, "spirit-guardian-soulstone": 1, "root-tortoise-core": 1 , "forest-overlord-heart": 1 }),
    gold: 3250,
  }),
  "moonveil-guard": Object.freeze({
    itemId: "moonveil-guard", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 12, "root-tortoise-root": 4, "root-tortoise-core": 1, "mist-serpent-orb": 1 , "forest-overlord-heart": 1 }),
    gold: 3375,
  }),
  "worldroot-plate": Object.freeze({
    itemId: "worldroot-plate", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 14, "root-tortoise-root": 4, "root-tortoise-core": 1, "forest-overlord-heart": 1 }),
    gold: 3750,
  }),
  "spirit-cadence-robe": Object.freeze({
    itemId: "spirit-cadence-robe", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 12, "spirit-guardian-emblem": 4, "spirit-guardian-soulstone": 1, "forest-guardian-crystal": 1 , "forest-overlord-heart": 1 }),
    gold: 4000,
  }),
  "overlord-core-pendant": Object.freeze({
    itemId: "overlord-core-pendant", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 9, "forest-overlord-heart": 1, "ancient-forest-bark": 14, "guardian-root": 4 }),
    gold: 3750,
  }),
  "spirit-guardian-sigil": Object.freeze({
    itemId: "spirit-guardian-sigil", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 12, "spirit-guardian-emblem": 4, "spirit-guardian-soulstone": 1, "forest-guardian-crystal": 2 , "forest-overlord-heart": 1 }),
    gold: 3750,
  }),
  "endless-combo-ring": Object.freeze({
    itemId: "endless-combo-ring", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 16, "guardian-root": 5, "forest-guardian-crystal": 1, "forest-overlord-heart": 1 }),
    gold: 3500,
  }),

  "moonflare-lance": Object.freeze({
    itemId: "moonflare-lance", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 55, "guardian-root": 14, "forest-guardian-crystal": 3, "forest-overlord-scale": 18, "forest-overlord-heart": 2 }),
    gold: 7000,
  }),
  "spirit-star-staff": Object.freeze({
    itemId: "spirit-star-staff", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 50, "spirit-guardian-emblem": 13, "spirit-guardian-soulstone": 2, "forest-guardian-crystal": 3, "forest-overlord-heart": 1 }),
    gold: 7500,
  }),
  "shadowfang-aegis": Object.freeze({
    itemId: "shadowfang-aegis", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 60, "guardian-root": 15, "forest-guardian-crystal": 3, "forest-overlord-scale": 20, "forest-overlord-heart": 2 }),
    gold: 7000,
  }),
  "spirit-lumen-buckler": Object.freeze({
    itemId: "spirit-lumen-buckler", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 48, "spirit-guardian-emblem": 13, "spirit-guardian-soulstone": 2, "root-tortoise-shell": 35, "root-tortoise-core": 1 , "forest-overlord-heart": 2 }),
    gold: 7000,
  }),
  "worldroot-bastion": Object.freeze({
    itemId: "worldroot-bastion", category: "high-rank",
    materials: Object.freeze({ "root-tortoise-shell": 55, "root-tortoise-root": 15, "root-tortoise-core": 2, "spirit-guardian-soulstone": 1, "forest-overlord-heart": 2, "deep-forest-hide": 60 }),
    gold: 7500,
  }),
  "moonlight-shroud": Object.freeze({
    itemId: "moonlight-shroud", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 50, "guardian-root": 12, "forest-guardian-crystal": 3, "spirit-guardian-cloth": 44, "spirit-guardian-soulstone": 1 , "forest-overlord-heart": 2 }),
    gold: 7000,
  }),
  "shadow-hunt-seal": Object.freeze({
    itemId: "shadow-hunt-seal", category: "high-rank",
    materials: Object.freeze({ "forest-overlord-scale": 26, "forest-overlord-heart": 2, "ancient-forest-bark": 60, "guardian-root": 16, "forest-guardian-crystal": 3 }),
    gold: 7000,
  }),
  "spirit-crest-diadem": Object.freeze({
    itemId: "spirit-crest-diadem", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 58, "spirit-guardian-emblem": 16, "spirit-guardian-soulstone": 2, "forest-guardian-crystal": 3, "root-tortoise-core": 1 , "forest-overlord-heart": 2 }),
    gold: 7500,
  }),

  "worldtree-cleaver": Object.freeze({
    itemId: "worldtree-cleaver", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 20, "worldtree-soul": 4 }),
    gold: 35000,
  }),
  "worldtree-oracle-staff": Object.freeze({
    itemId: "worldtree-oracle-staff", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 34000,
  }),
  "worldtree-tempest-glaive": Object.freeze({
    itemId: "worldtree-tempest-glaive", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 20, "worldtree-soul": 4 }),
    gold: 35000,
  }),
  "worldtree-aegis": Object.freeze({
    itemId: "worldtree-aegis", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 34000,
  }),
  "soulguard-mirror": Object.freeze({
    itemId: "soulguard-mirror", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 17, "worldtree-soul": 4 }),
    gold: 32000,
  }),
  "worldtree-mirage-ward": Object.freeze({
    itemId: "worldtree-mirage-ward", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 16, "worldtree-soul": 3 }),
    gold: 30000,
  }),
  "eternal-root-mail": Object.freeze({
    itemId: "eternal-root-mail", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 22, "worldtree-soul": 5 }),
    gold: 38000,
  }),
  "worldtree-regalia": Object.freeze({
    itemId: "worldtree-regalia", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 20, "worldtree-soul": 4 }),
    gold: 35000,
  }),
  "astral-bloom-robe": Object.freeze({
    itemId: "astral-bloom-robe", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 33000,
  }),
  "worldtree-soul-circlet": Object.freeze({
    itemId: "worldtree-soul-circlet", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 17, "worldtree-soul": 4 }),
    gold: 32000,
  }),
  "eternal-grove-emblem": Object.freeze({
    itemId: "eternal-grove-emblem", category: "worldtree-final",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 34000,
  }),

  "origin-worldtree-blade": Object.freeze({
    itemId: "origin-worldtree-blade", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 30, "worldtree-soul": 6 }),
    gold: 48000,
  }),
  "eternal-canopy-staff": Object.freeze({
    itemId: "eternal-canopy-staff", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 28, "worldtree-soul": 6 }),
    gold: 46000,
  }),
  "endless-worldtree-glaive": Object.freeze({
    itemId: "endless-worldtree-glaive", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 30, "worldtree-soul": 6 }),
    gold: 49000,
  }),
  "genesis-root-aegis": Object.freeze({
    itemId: "genesis-root-aegis", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 28, "worldtree-soul": 6 }),
    gold: 45000,
  }),
  "primordial-counter-shield": Object.freeze({
    itemId: "primordial-counter-shield", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 27, "worldtree-soul": 6 }),
    gold: 44000,
  }),
  "eternal-leaf-mirror": Object.freeze({
    itemId: "eternal-leaf-mirror", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 26, "worldtree-soul": 5 }),
    gold: 42000,
  }),
  "eternal-worldtree-armor": Object.freeze({
    itemId: "eternal-worldtree-armor", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 32, "worldtree-soul": 7 }),
    gold: 52000,
  }),
  "life-blossom-robe": Object.freeze({
    itemId: "life-blossom-robe", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 30, "worldtree-soul": 6 }),
    gold: 50000,
  }),
  "astral-origin-mail": Object.freeze({
    itemId: "astral-origin-mail", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 29, "worldtree-soul": 6 }),
    gold: 48000,
  }),
  "origin-core-diadem": Object.freeze({
    itemId: "origin-core-diadem", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 28, "worldtree-soul": 6 }),
    gold: 46000,
  }),
  "infinite-world-seal": Object.freeze({
    itemId: "infinite-world-seal", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 29, "worldtree-soul": 6 }),
    gold: 48000,
  }),
  "primordial-worldtree-sigil": Object.freeze({
    itemId: "primordial-worldtree-sigil", category: "worldtree-apex",
    materials: Object.freeze({ "worldtree-heart": 31, "worldtree-soul": 7 }),
    gold: 50000,
  }),
});
