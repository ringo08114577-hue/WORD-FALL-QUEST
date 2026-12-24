/**
 * Dungeon catalog.
 * New procedural dungeons use encounterPlan; encounterSets are retained for
 * legacy saves and dungeons that have not moved to procedural encounters yet.
 */
export const DEFAULT_DUNGEON_ID = "forest-ruins";

export const DUNGEON_DEFINITIONS = Object.freeze({
  "forest-ruins": Object.freeze({
    id: "forest-ruins",
    theme: "forest",
    name: "はじまりの森",
    iconKey: "forest",
    art: "./assets/dungeons/forest-ruins.svg",
    difficulty: "初級",
    recommendedLevel: 1,
    recommendedLevelRange: "1〜20",
    // Recommended level for each floor; equipment and skill setup also matter.
    recommendedLevelsByFloor: Object.freeze([
      "1", "3", "4", "5〜6", "8",
      "9", "10", "11", "13", "15",
      "16", "17", "18", "19", "20",
    ]),
    // Major bosses become increasingly demanding at the three milestone floors.
    majorBossScalingByFloor: Object.freeze({
      5: Object.freeze({ hpMultiplier: 1.15, attackPowerMultiplier: 1.08 }),
      10: Object.freeze({ hpMultiplier: 1.25, attackPowerMultiplier: 1.12 }),
      15: Object.freeze({ hpMultiplier: 1.35, attackPowerMultiplier: 1.18 }),
    }),
    // The first floor is a gentle introduction; later floors keep their normal curve.
    beginnerFloorScaling: Object.freeze({
      hpMultiplier: 0.7,
      attackPowerMultiplier: 0.75,
    }),
    floorCount: 15,
    description: "15階層に広がる深い森。5・10・15階には大ボス、それ以外の階には中ボスが待ち受ける。",
    legacyEncounterSet: Object.freeze(["slime", "bat", "goblin"]),
    legacyEncounterSetsV2: Object.freeze([
      Object.freeze(["slime", "bat", "goblin"]),
      Object.freeze(["bat", "orc", "moss-golem"]),
      Object.freeze(["goblin", "moss-golem", "forest-dragon"]),
    ]),
    legacyEncounterSetsV3: Object.freeze([
      Object.freeze(["slime", "bat", "goblin"]),
      Object.freeze(["bat", "orc", "moss-golem"]),
      Object.freeze(["goblin", "orc", "moss-golem"]),
      Object.freeze(["orc", "moss-golem", "goblin"]),
      Object.freeze(["moss-golem", "goblin", "forest-dragon"]),
    ]),
    // New encounter generation is driven by each enemy's encounter settings.
    encounterPlan: Object.freeze({
      enemiesPerFloor: 5,
      normalEnemyCount: 4,
      majorBossEveryFloors: 5,
    }),
    // Version 4 layouts are retained only for existing saves.
    legacyEncounterSetsV4: Object.freeze([
      Object.freeze(["slime", "orange-slime", "goblin"]),
      Object.freeze(["bat", "orc", "moss-golem"]),
      Object.freeze(["goblin", "orc", "moss-golem"]),
      Object.freeze(["orc", "moss-golem", "goblin"]),
      Object.freeze(["moss-golem", "goblin", "forest-dragon"]),
    ]),
    encounterSets: Object.freeze([
      Object.freeze(["slime", "orange-slime", "goblin"]),
      Object.freeze(["bat", "orc", "moss-golem"]),
      Object.freeze(["goblin", "orc", "moss-golem"]),
      Object.freeze(["orc", "moss-golem", "goblin"]),
      Object.freeze(["moss-golem", "goblin", "forest-dragon"]),
    ]),
    reward: Object.freeze({
      baseGold: 20,
      goldPerFloor: 10,
      itemQuantity: 1,
      oddFloorItemId: "small-potion",
      evenFloorItemId: "large-potion",
    }),
    clearReward: Object.freeze({
      itemId: "forest-dragon-seal",
      quantity: 1,
      gold: 100,
    }),
  }),
  "frozen-cavern": Object.freeze({
    id: "frozen-cavern",
    theme: "ice",
    name: "氷結の洞窟",
    iconKey: "ice",
    art: "./assets/dungeons/frozen-cavern.svg",
    difficulty: "中級",
    recommendedLevelRange: "8〜16",
    recommendedLevelsByFloor: Object.freeze(["8", "10", "12", "14", "16"]),
    unlockRequirement: Object.freeze({
      anyOf: Object.freeze([
        Object.freeze({ dungeonId: "forest-ruins", clearedFloor: 5 }),
      ]),
    }),
    unlockRequirementLabel: "はじまりの森5階クリアで解放",
    // This is the first part of the planned 15-floor route. Floors 6-15
    // will extend the recommended level range toward Lv.27.
    // Keep the existing five-floor cave difficulty while Forest Ruins uses
    // the gentler 15-floor scaling from GAME_CONFIG.
    enemyScaling: Object.freeze({
      hpMultiplierPerFloor: 1.35,
      attackPowerMultiplierPerFloor: 1.25,
    }),
    recommendedLevel: 3,
    floorCount: 5,
    description: "氷狼や氷のゴーレムが守る洞窟。最深部には氷結のドラゴンが待つ。",
    legacyEncounterSetsV2: Object.freeze([
      Object.freeze(["ice-wolf", "orc", "ice-golem"]),
      Object.freeze(["ice-wolf", "ice-golem", "ice-dragon"]),
      Object.freeze(["orc", "ice-golem", "ice-dragon"]),
    ]),
    legacyEncounterSetsV3: Object.freeze([
      Object.freeze(["ice-wolf", "orc", "ice-golem"]),
      Object.freeze(["ice-wolf", "ice-golem", "orc"]),
      Object.freeze(["orc", "ice-golem", "ice-wolf"]),
      Object.freeze(["ice-golem", "orc", "ice-wolf"]),
      Object.freeze(["orc", "ice-golem", "ice-dragon"]),
    ]),
    encounterSets: Object.freeze([
      Object.freeze(["ice-wolf", "orc", "ice-golem"]),
      Object.freeze(["ice-wolf", "ice-golem", "orc"]),
      Object.freeze(["orc", "ice-golem", "ice-wolf"]),
      Object.freeze(["ice-golem", "orc", "ice-wolf"]),
      Object.freeze(["orc", "ice-golem", "ice-dragon"]),
    ]),
    reward: Object.freeze({
      baseGold: 25,
      goldPerFloor: 12,
      itemQuantity: 1,
      oddFloorItemId: "large-potion",
      evenFloorItemId: "small-potion",
    }),
    clearReward: Object.freeze({
      itemId: "ice-dragon-core",
      quantity: 1,
      gold: 150,
    }),
  }),
});
