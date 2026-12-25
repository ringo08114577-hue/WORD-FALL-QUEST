/**
 * Enemy content catalog.
 *
 * Add a character here, then register its spawn rule in `encounter`.
 * Normal enemies use minFloor/maxFloor/weight, with optional weightsByFloor
 * overrides. Featured normal enemies may
 * occupy a dungeon's final non-boss slot. Mini-bosses and bosses use floor ranges or exact floors.
 */
const ids = (...values) => Object.freeze(values);
const encounter = (type, dungeonIds, fields = {}) => Object.freeze({
  type,
  dungeonIds: ids(...dungeonIds),
  ...fields,
});

export const ENEMY_ABILITY_DEFINITIONS = Object.freeze({
  swift: Object.freeze({
    id: "swift", name: "すばやい反撃",
    description: "間違った文字への反撃が10強くなる。",
    counterAttackBonus: 10,
  }),
  guard: Object.freeze({
    id: "guard", name: "かたい体",
    description: "単語攻撃で受けるダメージを10減らす。",
    damageReduction: 10,
  }),
  piercing: Object.freeze({
    id: "piercing", name: "防御突破",
    description: "反撃時にプレイヤーの防御力を10無視する。",
    defensePiercing: 10,
  }),
  crushing: Object.freeze({
    id: "crushing", name: "重い一撃",
    description: "間違った文字への反撃が10強くなる。",
    counterAttackBonus: 10,
  }),
});

// Forest foes use normal rank throughout; featured normal monsters occupy the final non-boss slot.
// The three milestone floors remain the only major boss encounters.
export const ENEMY_DEFINITIONS = Object.freeze({
  slime: Object.freeze({
    id: "slime", name: "グリーンスライム", rank: "normal",
    maxHp: 165, attackPower: 18, experienceReward: 30, abilities: ids(),
    description: "森の浅い場所に現れる、緑色の小さなスライム。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 2, weight: 12,
      weightsByFloor: Object.freeze({ 1: 14, 2: 10 }),
    }),
  }),
  "plain-slime": Object.freeze({
    id: "plain-slime", name: "スライム", rank: "normal",
    maxHp: 130, attackPower: 15, experienceReward: 25, abilities: ids(),
    description: "森の浅い場所に現れる、最も一般的なスライム。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 2, weight: 10,
      weightsByFloor: Object.freeze({ 1: 12, 2: 9 }),
    }),
  }),
  "orange-slime": Object.freeze({
    id: "orange-slime", name: "オレンジスライム", rank: "normal",
    maxHp: 190, attackPower: 23, experienceReward: 35, attackElement: "water",
    abilities: ids(),
    description: "水の力を少しだけ宿したスライム。別エリア向けの登録キャラ。",
  }),
  bat: Object.freeze({
    id: "bat", name: "お化けコウモリ", rank: "normal",
    maxHp: 150, attackPower: 18, experienceReward: 30, attackElement: "wind",
    abilities: ids("swift"),
    description: "暗い木々の間を飛び回る、すばやいコウモリ。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 5, weight: 8,
      weightsByFloor: Object.freeze({ 1: 8, 2: 8, 3: 7, 4: 6, 5: 5 }),
    }),
  }),
  goblin: Object.freeze({
    id: "goblin", name: "ゴブリン", rank: "normal",
    maxHp: 220, attackPower: 18, experienceReward: 35, abilities: ids("guard"),
    description: "森に住みついた小柄な魔物。身を守るのが得意。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 5, weight: 8,
      weightsByFloor: Object.freeze({ 1: 7, 2: 8, 3: 8, 4: 7, 5: 6 }),
    }),
  }),
  "poison-mushroom": Object.freeze({
    id: "poison-mushroom", name: "毒キノコ", rank: "normal",
    maxHp: 205, attackPower: 24, experienceReward: 35, attackElement: "earth",
    abilities: ids(),
    description: "胞子を飛ばして攻撃する、毒を持ったキノコ。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 5, weight: 5,
      weightsByFloor: Object.freeze({ 1: 2, 2: 4, 3: 6, 4: 7, 5: 8 }),
    }),
  }),
  "forest-spider": Object.freeze({
    id: "forest-spider", name: "森の大グモ", rank: "normal",
    maxHp: 240, attackPower: 22, experienceReward: 40, attackElement: "wind",
    abilities: ids("swift"),
    description: "木々の間に巣を張る、大型の森グモ。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 1, maxFloor: 5, weight: 4,
      weightsByFloor: Object.freeze({ 1: 2, 2: 3, 3: 5, 4: 7, 5: 8 }),
    }),
  }),
  orc: Object.freeze({
    id: "orc", name: "オーク", rank: "normal",
    maxHp: 310, attackPower: 32, experienceReward: 45, abilities: ids("piercing"),
    description: "森の奥に住む、力の強い戦士。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 3, maxFloor: 5, weight: 6,
      weightsByFloor: Object.freeze({ 3: 5, 4: 8, 5: 10 }),
    }),
  }),
  "moss-golem": Object.freeze({
    id: "moss-golem", name: "苔ゴーレム", rank: "normal",
    maxHp: 400, attackPower: 28, experienceReward: 60, attackElement: "earth",
    abilities: ids("guard", "crushing"),
    description: "苔むした岩でできた、森の奥の大型魔物。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 3, maxFloor: 5, weight: 4,
      weightsByFloor: Object.freeze({ 3: 3, 4: 5, 5: 8 }),
    }),
  }),
  grandvel: Object.freeze({
    id: "grandvel", name: "深緑の守護獣 グランヴェル", rank: "normal",
    maxHp: 360, attackPower: 28, experienceReward: 80, attackElement: "earth",
    elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"),
    description: "巨大な角と苔むした体を持つ、森を守る古代の獣。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 1, maxFloor: 1, weight: 1, featured: true }),
  }),
  morgal: Object.freeze({
    id: "morgal", name: "毒牙の大蛇 モルガル", rank: "normal",
    maxHp: 320, attackPower: 34, experienceReward: 80, attackElement: "water",
    elementalWeakness: "thunder", elementalResistance: "water",
    abilities: ids("piercing"),
    description: "毒を帯びた牙を持つ、森の大蛇。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 2, maxFloor: 2, weight: 1, featured: true }),
  }),
  loggar: Object.freeze({
    id: "loggar", name: "朽木の巨人 ログガル", rank: "normal",
    maxHp: 440, attackPower: 32, experienceReward: 90, attackElement: "earth",
    elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"),
    description: "朽ちた大木と根が集まって生まれた、森の大型魔物。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 3, maxFloor: 3, weight: 1, featured: true }),
  }),
  volgrif: Object.freeze({
    id: "volgrif", name: "雷鳴の大梟 ヴォルグリフ", rank: "normal",
    maxHp: 300, attackPower: 38, experienceReward: 85, attackElement: "thunder",
    elementalWeakness: "earth", elementalResistance: "wind",
    abilities: ids("swift", "piercing"),
    description: "雷をまとい、森の上空から襲いかかる大きなフクロウ。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 4, maxFloor: 4, weight: 1, featured: true }),
  }),
  "forest-dragon": Object.freeze({
    id: "forest-dragon", name: "森のドラゴン", rank: "boss",
    maxHp: 820, attackPower: 55, experienceReward: 120,
    isBoss: true, attackElement: "wind",
    elementalWeakness: "fire", elementalResistance: "wind",
    abilities: ids("swift", "guard", "piercing"),
    description: "はじまりの森の最深部に君臨する、大型のドラゴン。",
    encounter: encounter("boss", ["forest-ruins"], { floors: ids(5), weight: 1 }),
  }),
  "leaf-wolf": Object.freeze({
    id: "leaf-wolf", name: "葉影の狼", rank: "normal",
    maxHp: 350, attackPower: 27, experienceReward: 55, attackElement: "wind",
    abilities: ids("swift"),
    description: "木漏れ日の中を駆ける、葉の模様を持つ森狼。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 7,
      weightsByFloor: Object.freeze({ 6: 8, 7: 8, 8: 7, 9: 6, 10: 6, 11: 5, 12: 5, 13: 4, 14: 4, 15: 4 }),
    }),
  }),
  "thorn-boar": Object.freeze({
    id: "thorn-boar", name: "棘甲の大猪", rank: "normal",
    maxHp: 455, attackPower: 30, experienceReward: 60, attackElement: "earth",
    abilities: ids("guard"),
    description: "硬い棘の甲羅で身を守る、森奥の大猪。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 6,
      weightsByFloor: Object.freeze({ 6: 7, 7: 7, 8: 7, 9: 7, 10: 7, 11: 7, 12: 6, 13: 6, 14: 6, 15: 6 }),
    }),
  }),
  "amber-scorpion": Object.freeze({
    id: "amber-scorpion", name: "琥珀サソリ", rank: "normal",
    maxHp: 420, attackPower: 35, experienceReward: 62, attackElement: "earth",
    abilities: ids("piercing"),
    description: "琥珀色の殻と鋭い尾を持つ、深森のサソリ。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 5,
      weightsByFloor: Object.freeze({ 6: 6, 7: 6, 8: 6, 9: 6, 10: 6, 11: 6, 12: 6, 13: 6, 14: 6, 15: 6 }),
    }),
  }),
  "glow-fairy": Object.freeze({
    id: "glow-fairy", name: "森灯りの妖精", rank: "normal",
    maxHp: 305, attackPower: 39, experienceReward: 65, attackElement: "thunder",
    abilities: ids("swift"),
    description: "淡い光をまとい、森の奥を漂う小さな妖精。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 4,
      weightsByFloor: Object.freeze({ 6: 5, 7: 5, 8: 5, 9: 5, 10: 5, 11: 6, 12: 6, 13: 6, 14: 7, 15: 7 }),
    }),
  }),
  "emerald-lizard": Object.freeze({
    id: "emerald-lizard", name: "翠鱗トカゲ", rank: "normal",
    maxHp: 510, attackPower: 31, experienceReward: 68, attackElement: "water",
    abilities: ids("guard"),
    description: "深緑の鱗に水の魔力を宿す大型トカゲ。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 4,
      weightsByFloor: Object.freeze({ 6: 4, 7: 4, 8: 5, 9: 6, 10: 6, 11: 7, 12: 7, 13: 8, 14: 8, 15: 8 }),
    }),
  }),
  "black-panther": Object.freeze({
    id: "black-panther", name: "深森の黒豹", rank: "normal",
    maxHp: 395, attackPower: 42, experienceReward: 72, attackElement: "wind",
    abilities: ids("swift", "piercing"),
    description: "影のように静かに近づく、深森に棲む黒豹。",
    encounter: encounter("normal", ["forest-ruins"], {
      minFloor: 6, maxFloor: 15, weight: 3,
      weightsByFloor: Object.freeze({ 6: 3, 7: 3, 8: 4, 9: 5, 10: 5, 11: 6, 12: 7, 13: 8, 14: 9, 15: 9 }),
    }),
  }),
  "elder-ent": Object.freeze({
    id: "elder-ent", name: "古樹の守り人 エルダーント", rank: "normal",
    maxHp: 620, attackPower: 42, experienceReward: 180, attackElement: "earth",
    elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"),
    description: "森の記憶を宿した、太古の樹木の守り人。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 6, maxFloor: 6, weight: 1, featured: true }),
  }),
  "thorn-queen": Object.freeze({
    id: "thorn-queen", name: "茨冠の女王 ヴェルナ", rank: "normal",
    maxHp: 560, attackPower: 48, experienceReward: 175, attackElement: "wind",
    elementalWeakness: "fire", elementalResistance: "wind",
    abilities: ids("swift", "piercing"),
    description: "無数の茨を従える、深森の女王。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 7, maxFloor: 7, weight: 1, featured: true }),
  }),
  "moon-stag": Object.freeze({
    id: "moon-stag", name: "月光角の聖獣 ルナディア", rank: "normal",
    maxHp: 780, attackPower: 52, experienceReward: 280, attackElement: "wind",
    elementalWeakness: "fire", elementalResistance: "wind",
    abilities: ids("swift", "guard"),
    description: "月明かりを角に集める、深森の神秘的な大鹿。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 11, maxFloor: 11, weight: 1, featured: true }),
  }),
  "shadow-wolf": Object.freeze({
    id: "shadow-wolf", name: "深森の魔狼 グラウル", rank: "normal",
    maxHp: 740, attackPower: 58, experienceReward: 290, attackElement: "wind",
    elementalWeakness: "thunder", elementalResistance: "wind",
    abilities: ids("swift", "piercing"),
    description: "深い森の影をまとい、群れを率いる魔狼。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 12, maxFloor: 12, weight: 1, featured: true }),
  }),
  "crystal-mantis": Object.freeze({
    id: "crystal-mantis", name: "翠晶の鎌蟲 クリスタリス", rank: "normal",
    maxHp: 640, attackPower: 54, experienceReward: 220, attackElement: "thunder",
    elementalWeakness: "earth", elementalResistance: "thunder",
    abilities: ids("swift", "piercing"),
    description: "森霊の結晶をまとい、鋭い鎌を持つ大型の蟲。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 8, maxFloor: 8, weight: 1, featured: true }),
  }),
  "mist-serpent": Object.freeze({
    id: "mist-serpent", name: "霞渡りの大蛇 ミストラ", rank: "normal",
    maxHp: 700, attackPower: 52, experienceReward: 235, attackElement: "water",
    elementalWeakness: "thunder", elementalResistance: "water",
    abilities: ids("swift", "guard"),
    description: "深森の霧を操り、姿を隠しながら現れる大蛇。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 9, maxFloor: 9, weight: 1, featured: true }),
  }),
  "root-tortoise": Object.freeze({
    id: "root-tortoise", name: "大地の古亀 ガイアロス", rank: "normal",
    maxHp: 900, attackPower: 50, experienceReward: 330, attackElement: "earth",
    elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"),
    description: "世界樹の根を背負う、強固な甲羅を持つ古代の亀。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 13, maxFloor: 13, weight: 1, featured: true }),
  }),
  "spirit-guardian": Object.freeze({
    id: "spirit-guardian", name: "森霊の守護者 セフィロ", rank: "normal",
    maxHp: 850, attackPower: 64, experienceReward: 360, attackElement: "thunder",
    elementalWeakness: "earth", elementalResistance: "wind",
    abilities: ids("swift", "guard", "piercing"),
    description: "世界樹の力を授かり、深森の聖域を守る精霊騎士。",
    encounter: encounter("normal", ["forest-ruins"], { minFloor: 14, maxFloor: 14, weight: 1, featured: true }),
  }),
  "forest-overlord": Object.freeze({
    id: "forest-overlord", name: "深森の覇竜 ヴァルドラン", rank: "boss",
    maxHp: 1800, attackPower: 90, experienceReward: 420,
    isBoss: true, attackElement: "wind",
    elementalWeakness: "fire", elementalResistance: "wind",
    abilities: ids("swift", "guard", "piercing"),
    description: "森の深部を支配する、古代の風を操る竜。",
    encounter: encounter("boss", ["forest-ruins"], { floors: ids(10), weight: 1 }),
  }),
  "worldtree-guardian": Object.freeze({
    id: "worldtree-guardian", name: "世界樹の守護竜 アルセリア", rank: "boss",
    maxHp: 2500, attackPower: 110, experienceReward: 650,
    isBoss: true, attackElement: "earth",
    elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing", "piercing"),
    description: "はじまりの森の最深部、世界樹の根を守る伝説の竜。",
    encounter: encounter("boss", ["forest-ruins"], { floors: ids(15), weight: 1 }),
  }),
  "ice-wolf": Object.freeze({
    id: "ice-wolf", name: "氷狼", rank: "normal",
    maxHp: 330, attackPower: 35, experienceReward: 50, attackElement: "water",
    abilities: ids("swift"),
    description: "氷結の洞窟の浅層を群れで巡回する狼。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 1, maxFloor: 5, weight: 10 }),
  }),
  "ice-golem": Object.freeze({
    id: "ice-golem", name: "氷のゴーレム", rank: "normal",
    maxHp: 500, attackPower: 45, experienceReward: 70, attackElement: "earth",
    abilities: ids("guard", "crushing"),
    description: "氷の洞窟を守る大型のゴーレム。深層でも強固な守りを見せる。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 2, maxFloor: 10, weight: 7 }),
  }),
  "ice-dragon": Object.freeze({
    id: "ice-dragon", name: "氷結のドラゴン", rank: "boss",
    maxHp: 1000, attackPower: 60, experienceReward: 160,
    isBoss: true, attackElement: "water",
    elementalWeakness: "fire", elementalResistance: "water",
    abilities: ids("swift", "guard", "piercing"),
    description: "氷結の洞窟5階を守る氷竜。炎属性を弱点としている。",
    encounter: encounter("boss", ["frozen-cavern"], { floors: ids(5), weight: 1 }),
  }),
  "ice-bat": Object.freeze({
    id: "ice-bat", name: "氷晶コウモリ", rank: "normal", maxHp: 285, attackPower: 34, experienceReward: 58, attackElement: "wind",
    abilities: ids("swift"), description: "氷柱の間を飛び回る、羽が結晶化したコウモリ。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 1, maxFloor: 4, weight: 8 }),
  }),
  "snow-wisp": Object.freeze({
    id: "snow-wisp", name: "雪明かりの精霊", rank: "normal", maxHp: 360, attackPower: 42, experienceReward: 72, attackElement: "water",
    abilities: ids(), description: "洞窟の冷気が集まって生まれた、小さな雪の精霊。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 3, maxFloor: 8, weight: 6 }),
  }),
  "frost-fox": Object.freeze({
    id: "frost-fox", name: "霜尾ギツネ", rank: "normal", maxHp: 420, attackPower: 48, experienceReward: 82, attackElement: "water",
    abilities: ids("swift"), description: "凍った岩場を駆ける、青白い尾を持つキツネ。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 4, maxFloor: 8, weight: 5 }),
  }),
  "glacier-troll": Object.freeze({
    id: "glacier-troll", name: "氷河トロル", rank: "normal", maxHp: 620, attackPower: 58, experienceReward: 96, attackElement: "earth",
    abilities: ids("guard", "crushing"), description: "氷河の岩盤をまとった、力の強い巨人。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 6, maxFloor: 11, weight: 7 }),
  }),
  "crystal-serpent": Object.freeze({
    id: "crystal-serpent", name: "晶氷蛇", rank: "normal", maxHp: 560, attackPower: 70, experienceReward: 105, attackElement: "water",
    abilities: ids("swift", "piercing"), description: "背中に氷晶を並べた、深層に棲む大蛇。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 6, maxFloor: 13, weight: 6 }),
  }),
  "frost-knight": Object.freeze({
    id: "frost-knight", name: "凍鉄騎士", rank: "normal", maxHp: 720, attackPower: 78, experienceReward: 125, attackElement: "water",
    abilities: ids("guard"), description: "凍りついた鎧をまとい、氷竜の巣を守る騎士。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 9, maxFloor: 15, weight: 5 }),
  }),
  "aurora-stag": Object.freeze({
    id: "aurora-stag", name: "極光角の聖獣", rank: "normal", maxHp: 680, attackPower: 86, experienceReward: 132, attackElement: "thunder",
    abilities: ids("swift"), description: "角に極光を宿し、洞窟の最深部を駆ける聖獣。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 11, maxFloor: 15, weight: 5 }),
  }),
  "frost-hermit": Object.freeze({
    id: "frost-hermit", name: "雪甲ヤドカリ", rank: "normal",
    maxHp: 310, attackPower: 38, experienceReward: 76, attackElement: "water",
    abilities: ids("guard"), description: "厚い雪結晶の殻を背負い、洞窟の水辺に潜むヤドカリ。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 2, maxFloor: 6, weight: 5 }),
  }),
  "blizzard-harpy": Object.freeze({
    id: "blizzard-harpy", name: "吹雪のハーピー", rank: "normal",
    maxHp: 350, attackPower: 44, experienceReward: 84, attackElement: "wind",
    abilities: ids("swift"), description: "吹雪をまとった翼で氷の回廊を飛び回る魔物。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 3, maxFloor: 7, weight: 5 }),
  }),
  "ice-bison": Object.freeze({
    id: "ice-bison", name: "氷鎧バイソン", rank: "normal",
    maxHp: 540, attackPower: 56, experienceReward: 102, attackElement: "earth",
    abilities: ids("guard", "crushing"), description: "分厚い氷の角と鎧を持つ、突進が得意な巨獣。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 5, maxFloor: 9, weight: 5 }),
  }),
  "rime-ghost": Object.freeze({
    id: "rime-ghost", name: "霧氷ゴースト", rank: "normal",
    maxHp: 490, attackPower: 64, experienceReward: 110, attackElement: "water",
    abilities: ids("swift", "piercing"), description: "白い霧と霜をまとい、深層を漂う幽霊。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 7, maxFloor: 11, weight: 5 }),
  }),
  "azure-golem": Object.freeze({
    id: "azure-golem", name: "蒼晶ゴーレム", rank: "normal",
    maxHp: 760, attackPower: 70, experienceReward: 122, attackElement: "earth",
    abilities: ids("guard", "crushing"), description: "蒼い氷晶を幾重にも重ねた、深層の結晶兵。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 9, maxFloor: 13, weight: 5 }),
  }),
  "frozen-mammoth": Object.freeze({
    id: "frozen-mammoth", name: "凍原マンモス", rank: "normal",
    maxHp: 850, attackPower: 82, experienceReward: 145, attackElement: "earth",
    abilities: ids("crushing"), description: "永久凍土の奥から現れる、巨大な氷毛のマンモス。",
    encounter: encounter("normal", ["frozen-cavern"], { minFloor: 12, maxFloor: 15, weight: 5 }),
  }),
  "frost-witch": Object.freeze({
    id: "frost-witch", name: "霜魔女エルシア", rank: "miniBoss", maxHp: 760, attackPower: 52, experienceReward: 130,
    isMiniBoss: true, attackElement: "water", elementalWeakness: "thunder", elementalResistance: "water",
    abilities: ids("guard"), description: "氷晶の杖で洞窟の冷気を操る、霜の魔女。",
    encounter: encounter("miniBoss", ["frozen-cavern"], { minFloor: 1, maxFloor: 4, weight: 1 }),
  }),
  "glacier-titan": Object.freeze({
    id: "glacier-titan", name: "氷河の巨神", rank: "miniBoss", maxHp: 1180, attackPower: 68, experienceReward: 230,
    isMiniBoss: true, attackElement: "earth", elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"), description: "氷河の岩盤を全身にまとった、深層の守護巨人。",
    encounter: encounter("miniBoss", ["frozen-cavern"], { minFloor: 6, maxFloor: 9, weight: 1 }),
  }),
  "aurora-guardian": Object.freeze({
    id: "aurora-guardian", name: "極光の守護者レイヴァ", rank: "miniBoss", maxHp: 1560, attackPower: 82, experienceReward: 310,
    isMiniBoss: true, attackElement: "thunder", elementalWeakness: "earth", elementalResistance: "thunder",
    abilities: ids("swift", "guard"), description: "極光の力をまとい、氷竜の巣を守る古代の騎士。",
    encounter: encounter("miniBoss", ["frozen-cavern"], { minFloor: 11, maxFloor: 14, weight: 1 }),
  }),
  "ice-storm-roc": Object.freeze({
    id: "ice-storm-roc", name: "氷嵐の大鷲", rank: "miniBoss",
    maxHp: 1320, attackPower: 82, experienceReward: 275,
    isMiniBoss: true, attackElement: "wind", elementalWeakness: "fire", elementalResistance: "wind",
    abilities: ids("swift", "piercing"), description: "吹雪を翼にまとい、氷壁の上空を支配する大鷲。",
    encounter: encounter("miniBoss", ["frozen-cavern"], { minFloor: 6, maxFloor: 9, weight: 1 }),
  }),
  "crystal-colossus": Object.freeze({
    id: "crystal-colossus", name: "晶壁の巨兵", rank: "miniBoss",
    maxHp: 1680, attackPower: 90, experienceReward: 350,
    isMiniBoss: true, attackElement: "earth", elementalWeakness: "fire", elementalResistance: "earth",
    abilities: ids("guard", "crushing"), description: "洞窟の結晶壁から生まれた、巨大な氷晶の守護兵。",
    encounter: encounter("miniBoss", ["frozen-cavern"], { minFloor: 11, maxFloor: 14, weight: 1 }),
  }),
  "ancient-frost-dragon": Object.freeze({
    id: "ancient-frost-dragon", name: "氷獄の古竜", rank: "boss", maxHp: 1800, attackPower: 90, experienceReward: 440,
    isBoss: true, attackElement: "water", elementalWeakness: "fire", elementalResistance: "water",
    abilities: ids("swift", "guard", "piercing"), description: "10階の凍結深層を支配する、古い氷竜。",
    encounter: encounter("boss", ["frozen-cavern"], { floors: ids(10), weight: 1 }),
  }),
  "eternal-frost-king": Object.freeze({
    id: "eternal-frost-king", name: "絶氷王グラシオス", rank: "boss", maxHp: 2200, attackPower: 98, experienceReward: 700,
    isBoss: true, attackElement: "water", elementalWeakness: "fire", elementalResistance: "water",
    abilities: ids("swift", "guard", "piercing"), description: "15階の氷竜の巣に君臨する、永遠の冬を司る王。",
    encounter: encounter("boss", ["frozen-cavern"], { floors: ids(15), weight: 1 }),
  }),
});
