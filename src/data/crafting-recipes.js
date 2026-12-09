/** Recipes for equipment forged from monster materials. */
export const CRAFTING_RECIPES = Object.freeze({
  "slime-buckler": Object.freeze({
    itemId: "slime-buckler",
    materials: Object.freeze({ "slime-gel": 5 }),
    gold: 35,
  }),
  "bat-cloak": Object.freeze({
    itemId: "bat-cloak",
    materials: Object.freeze({ "bat-wing": 5, "bat-silk": 1 }),
    gold: 65,
  }),
  "orc-fang-blade": Object.freeze({
    itemId: "orc-fang-blade",
    materials: Object.freeze({ "orc-fang": 4, "orc-hide": 2 }),
    gold: 110,
  }),
  "moss-guardian-armor": Object.freeze({
    itemId: "moss-guardian-armor",
    materials: Object.freeze({ "moss-stone": 6, "moss-crystal": 2 }),
    gold: 180,
  }),
  "wolf-fang-sword": Object.freeze({
    itemId: "wolf-fang-sword",
    materials: Object.freeze({ "ice-wolf-fang": 4, "ice-wolf-fur": 3, "frozen-ore": 1 }),
    gold: 230,
  }),
  "ice-crystal-charm": Object.freeze({
    itemId: "ice-crystal-charm",
    materials: Object.freeze({ "ice-crystal": 4, "frozen-ore": 2 }),
    gold: 260,
  }),
  "traveler-short-sword": Object.freeze({
    itemId: "traveler-short-sword",
    materials: Object.freeze({ "goblin-fang": 2, "goblin-cloth": 2 }),
    gold: 40,
  }),
  "traveler-round-shield": Object.freeze({
    itemId: "traveler-round-shield",
    materials: Object.freeze({ "slime-gel": 3, "bat-wing": 1 }),
    gold: 35,
  }),
  "traveler-light-armor": Object.freeze({
    itemId: "traveler-light-armor",
    materials: Object.freeze({ "bat-wing": 3, "goblin-cloth": 2 }),
    gold: 40,
  }),
  "traveler-charm": Object.freeze({
    itemId: "traveler-charm",
    materials: Object.freeze({ "slime-gel": 2, "green-slime-moss-mucus": 1 }),
    gold: 35,
  }),
  "forest-dragon-sword": Object.freeze({
    itemId: "forest-dragon-sword", category: "boss-only",
    materials: Object.freeze({ "forest-dragon-scale": 14, "forest-dragon-heart": 4 }),
    gold: 5200,
  }),
  "ice-dragon-armor": Object.freeze({
    itemId: "ice-dragon-armor",
    materials: Object.freeze({ "ice-dragon-scale": 4, "ice-dragon-heart": 1 }),
    gold: 480,
  }),
  "grandvel-shield": Object.freeze({
    itemId: "grandvel-shield", category: "mixed",
    materials: Object.freeze({ "grandvel-giant-horn": 8, "grandvel-guardian-fur": 4, "slime-gel": 15 }),
    gold: 250,
  }),
  "morgal-blade": Object.freeze({
    itemId: "morgal-blade", category: "mixed",
    materials: Object.freeze({ "morgal-venom-fang": 10, "morgal-serpent-hide": 5, "poison-mushroom-cap": 20, "orc-fang": 8 }),
    gold: 350,
  }),
  "loggar-armor": Object.freeze({
    itemId: "loggar-armor", category: "mixed",
    materials: Object.freeze({ "loggar-rotten-wood": 12, "loggar-roots": 6, "moss-stone": 20, "moss-golem-rock-arm": 8 }),
    gold: 500,
  }),
  "volgrif-charm": Object.freeze({
    itemId: "volgrif-charm", category: "mixed",
    materials: Object.freeze({ "volgrif-thunder-feather": 12, "volgrif-great-claw": 8, "bat-wing": 20, "bat-silk": 8 }),
    gold: 750,
  }),
  "elder-ent-robe": Object.freeze({
    itemId: "elder-ent-robe", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 18, "guardian-root": 10, "deep-forest-hide": 35, "thornwood-fragment": 20 }),
    gold: 1200,
  }),
  "thorn-queen-aegis": Object.freeze({
    itemId: "thorn-queen-aegis", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 18, "guardian-root": 12, "forest-spider-thread": 30, "forest-spider-queen-silkball": 3 }),
    gold: 1500,
  }),
  "crystal-mantis-blade": Object.freeze({
    itemId: "crystal-mantis-blade", category: "mixed",
    materials: Object.freeze({ "crystal-mantis-shell": 20, "crystal-mantis-sickle": 12, "crystal-mantis-prism": 3, "forest-spirit-crystal": 14, "thornwood-fragment": 30 }),
    gold: 2000,
  }),
  "mist-serpent-charm": Object.freeze({
    itemId: "mist-serpent-charm", category: "mixed",
    materials: Object.freeze({ "mist-serpent-scale": 20, "mist-serpent-vapor-sac": 12, "mist-serpent-orb": 2, "forest-spirit-crystal": 12, "deep-forest-hide": 30 }),
    gold: 2200,
  }),
  "moon-stag-talisman": Object.freeze({
    itemId: "moon-stag-talisman", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 44, "guardian-root": 32, "forest-guardian-crystal": 6, "deep-forest-hide": 70, "thornwood-fragment": 45, "forest-overlord-scale": 10, "forest-overlord-heart": 1 }),
    gold: 17000,
  }),
  "shadow-wolf-edge": Object.freeze({
    itemId: "shadow-wolf-edge", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 50, "guardian-root": 36, "forest-guardian-crystal": 7, "deep-forest-hide": 80, "thornwood-fragment": 50, "forest-overlord-scale": 16, "forest-overlord-heart": 2 }),
    gold: 18000,
  }),
  "root-tortoise-wall": Object.freeze({
    itemId: "root-tortoise-wall", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 45, "root-tortoise-root": 35, "root-tortoise-core": 5, "deep-forest-hide": 70, "moss-stone": 55, "forest-overlord-scale": 14, "forest-overlord-heart": 1 }),
    gold: 19000,
  }),
  "spirit-guardian-armor": Object.freeze({
    itemId: "spirit-guardian-armor", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 45, "spirit-guardian-emblem": 35, "spirit-guardian-soulstone": 5, "forest-guardian-crystal": 16, "deep-forest-hide": 80, "forest-overlord-heart": 2 }),
    gold: 21000,
  }),
  "forest-overlord-armor": Object.freeze({
    itemId: "forest-overlord-armor", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 10, "forest-overlord-heart": 2 }),
    gold: 10000,
  }),
  "worldtree-guardian-charm": Object.freeze({
    itemId: "worldtree-guardian-charm", category: "boss-only",
    materials: Object.freeze({ "worldtree-heart": 18, "worldtree-soul": 4 }),
    gold: 32000,
  }),
  "woodland-mana-charm": Object.freeze({
    itemId: "woodland-mana-charm",
    materials: Object.freeze({ "plain-slime-magic-core": 1, "bat-silk": 2, "goblin-cloth": 3 }),
    gold: 100,
  }),

  "ice-arcana-staff": Object.freeze({
    itemId: "ice-arcana-staff", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 10, "frozen-ore": 5, "ice-dragon-scale": 2 }),
    gold: 1800,
  }),
  "frostwolf-shield": Object.freeze({
    itemId: "frostwolf-shield", category: "frozen-cavern",
    materials: Object.freeze({ "ice-wolf-fang": 12, "ice-wolf-fur": 8, "frozen-ore": 4 }),
    gold: 1000,
  }),
  "crystal-ward-shield": Object.freeze({
    itemId: "crystal-ward-shield", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 12, "frozen-ore": 8, "ice-dragon-scale": 2 }),
    gold: 1400,
  }),
  "ice-dragon-aegis": Object.freeze({
    itemId: "ice-dragon-aegis", category: "frozen-cavern",
    materials: Object.freeze({ "ice-dragon-scale": 12, "ice-dragon-heart": 2, "ice-wolf-fur": 15 }),
    gold: 3000,
  }),
  "snowveil-robe": Object.freeze({
    itemId: "snowveil-robe", category: "frozen-cavern",
    materials: Object.freeze({ "ice-dragon-scale": 8, "ice-dragon-heart": 1, "ice-crystal": 16 }),
    gold: 2300,
  }),
  "wolfstep-mantle": Object.freeze({
    itemId: "wolfstep-mantle", category: "frozen-cavern",
    materials: Object.freeze({ "ice-wolf-fur": 20, "ice-wolf-fang": 16, "frozen-ore": 8 }),
    gold: 1500,
  }),
  "snowmelt-pendant": Object.freeze({
    itemId: "snowmelt-pendant", category: "frozen-cavern",
    materials: Object.freeze({ "ice-crystal": 16, "frozen-ore": 10, "ice-dragon-heart": 1 }),
    gold: 1900,
  }),

  "thornfang-greatblade": Object.freeze({
    itemId: "thornfang-greatblade", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 24, "guardian-root": 18, "forest-guardian-crystal": 2, "forest-spider-queen-silkball": 4, "thornwood-fragment": 40 }),
    gold: 4200,
  }),
  "elder-ent-spellstaff": Object.freeze({
    itemId: "elder-ent-spellstaff", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 24, "forest-guardian-crystal": 3, "crystal-mantis-prism": 3, "mist-serpent-vapor-sac": 12, "forest-spirit-crystal": 18 }),
    gold: 5200,
  }),
  "crystal-mantis-ward": Object.freeze({
    itemId: "crystal-mantis-ward", category: "deep-forest",
    materials: Object.freeze({ "crystal-mantis-shell": 30, "crystal-mantis-sickle": 20, "crystal-mantis-prism": 3, "forest-spirit-crystal": 16 }),
    gold: 3600,
  }),
  "elder-ent-rootwall": Object.freeze({
    itemId: "elder-ent-rootwall", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 30, "guardian-root": 24, "forest-guardian-crystal": 2, "deep-forest-hide": 45 }),
    gold: 4000,
  }),
  "thornwood-barkplate": Object.freeze({
    itemId: "thornwood-barkplate", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 35, "guardian-root": 20, "deep-forest-hide": 60, "thornwood-fragment": 50, "forest-guardian-crystal": 2 }),
    gold: 5200,
  }),
  "mistweave-robe": Object.freeze({
    itemId: "mistweave-robe", category: "deep-forest",
    materials: Object.freeze({ "mist-serpent-scale": 28, "mist-serpent-vapor-sac": 18, "mist-serpent-orb": 2, "forest-spirit-crystal": 16, "deep-forest-hide": 35 }),
    gold: 5200,
  }),
  "prism-heart-orb": Object.freeze({
    itemId: "prism-heart-orb", category: "deep-forest",
    materials: Object.freeze({ "crystal-mantis-shell": 28, "crystal-mantis-sickle": 20, "crystal-mantis-prism": 3, "forest-guardian-crystal": 2 }),
    gold: 5000,
  }),
  "moonroot-talisman": Object.freeze({
    itemId: "moonroot-talisman", category: "deep-forest",
    materials: Object.freeze({ "ancient-forest-bark": 32, "guardian-root": 24, "forest-guardian-crystal": 2, "mist-serpent-orb": 2, "thornwood-fragment": 60 }),
    gold: 5800,
  }),

  "overlord-edge": Object.freeze({
    itemId: "overlord-edge", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 16, "forest-overlord-heart": 1, "forest-guardian-crystal": 5, "thornwood-fragment": 90 }),
    gold: 12500,
  }),
  "moonfire-brand": Object.freeze({
    itemId: "moonfire-brand", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 30, "guardian-root": 20, "forest-guardian-crystal": 3, "forest-overlord-heart": 1 }),
    gold: 12000,
  }),
  "astral-seed-staff": Object.freeze({
    itemId: "astral-seed-staff", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 30, "spirit-guardian-emblem": 20, "spirit-guardian-soulstone": 2, "forest-guardian-crystal": 4 }),
    gold: 14500,
  }),
  "overlord-aegis": Object.freeze({
    itemId: "overlord-aegis", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 14, "forest-overlord-heart": 1, "spirit-guardian-emblem": 16, "forest-guardian-crystal": 3 }),
    gold: 11500,
  }),
  "spirit-counter-shield": Object.freeze({
    itemId: "spirit-counter-shield", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 24, "spirit-guardian-emblem": 18, "spirit-guardian-soulstone": 2, "root-tortoise-core": 2 }),
    gold: 13000,
  }),
  "moonveil-guard": Object.freeze({
    itemId: "moonveil-guard", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 30, "root-tortoise-root": 20, "root-tortoise-core": 2, "mist-serpent-orb": 2 }),
    gold: 13500,
  }),
  "worldroot-plate": Object.freeze({
    itemId: "worldroot-plate", category: "mixed",
    materials: Object.freeze({ "root-tortoise-shell": 32, "root-tortoise-root": 25, "root-tortoise-core": 3, "forest-overlord-heart": 1 }),
    gold: 15000,
  }),
  "spirit-cadence-robe": Object.freeze({
    itemId: "spirit-cadence-robe", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 30, "spirit-guardian-emblem": 24, "spirit-guardian-soulstone": 3, "forest-guardian-crystal": 5 }),
    gold: 16000,
  }),
  "overlord-core-pendant": Object.freeze({
    itemId: "overlord-core-pendant", category: "boss-only",
    materials: Object.freeze({ "forest-overlord-scale": 18, "forest-overlord-heart": 1, "ancient-forest-bark": 28, "guardian-root": 22 }),
    gold: 15000,
  }),
  "spirit-guardian-sigil": Object.freeze({
    itemId: "spirit-guardian-sigil", category: "mixed",
    materials: Object.freeze({ "spirit-guardian-cloth": 28, "spirit-guardian-emblem": 22, "spirit-guardian-soulstone": 2, "forest-guardian-crystal": 7 }),
    gold: 15000,
  }),
  "endless-combo-ring": Object.freeze({
    itemId: "endless-combo-ring", category: "mixed",
    materials: Object.freeze({ "ancient-forest-bark": 32, "guardian-root": 24, "forest-guardian-crystal": 4, "forest-overlord-heart": 1 }),
    gold: 14000,
  }),

  "moonflare-lance": Object.freeze({
    itemId: "moonflare-lance", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 55, "guardian-root": 40, "forest-guardian-crystal": 7, "forest-overlord-scale": 18, "forest-overlord-heart": 2 }),
    gold: 20000,
  }),
  "spirit-star-staff": Object.freeze({
    itemId: "spirit-star-staff", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 50, "spirit-guardian-emblem": 38, "spirit-guardian-soulstone": 4, "forest-guardian-crystal": 8, "forest-overlord-heart": 1 }),
    gold: 21000,
  }),
  "shadowfang-aegis": Object.freeze({
    itemId: "shadowfang-aegis", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 60, "guardian-root": 45, "forest-guardian-crystal": 8, "forest-overlord-scale": 20, "forest-overlord-heart": 2 }),
    gold: 20000,
  }),
  "spirit-lumen-buckler": Object.freeze({
    itemId: "spirit-lumen-buckler", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 48, "spirit-guardian-emblem": 38, "spirit-guardian-soulstone": 4, "root-tortoise-shell": 35, "root-tortoise-core": 3 }),
    gold: 20500,
  }),
  "worldroot-bastion": Object.freeze({
    itemId: "worldroot-bastion", category: "high-rank",
    materials: Object.freeze({ "root-tortoise-shell": 55, "root-tortoise-root": 44, "root-tortoise-core": 5, "spirit-guardian-soulstone": 3, "forest-overlord-heart": 2, "deep-forest-hide": 60 }),
    gold: 22000,
  }),
  "moonlight-shroud": Object.freeze({
    itemId: "moonlight-shroud", category: "high-rank",
    materials: Object.freeze({ "ancient-forest-bark": 50, "guardian-root": 36, "forest-guardian-crystal": 8, "spirit-guardian-cloth": 44, "spirit-guardian-soulstone": 3 }),
    gold: 21000,
  }),
  "shadow-hunt-seal": Object.freeze({
    itemId: "shadow-hunt-seal", category: "high-rank",
    materials: Object.freeze({ "forest-overlord-scale": 26, "forest-overlord-heart": 2, "ancient-forest-bark": 60, "guardian-root": 48, "forest-guardian-crystal": 9 }),
    gold: 21000,
  }),
  "spirit-crest-diadem": Object.freeze({
    itemId: "spirit-crest-diadem", category: "high-rank",
    materials: Object.freeze({ "spirit-guardian-cloth": 58, "spirit-guardian-emblem": 48, "spirit-guardian-soulstone": 5, "forest-guardian-crystal": 9, "root-tortoise-core": 3 }),
    gold: 22000,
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
