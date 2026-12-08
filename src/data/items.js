/** Content catalog: equipment slots and every usable/equippable item. */
export const EQUIPMENT_SLOTS = Object.freeze(["weapon", "shield", "armor", "accessory"]);
export const EQUIPMENT_SLOT_LABELS = Object.freeze({
  weapon: "武器", shield: "盾", armor: "鎧", accessory: "アクセサリー",
});

export const ITEM_DEFINITIONS = Object.freeze({
  "small-potion": Object.freeze({
    id: "small-potion", name: "回復薬", type: "consumable", effect: "heal",
    healAmount: 25, startingQuantity: 2, shopPrice: 30,
    description: "HPを25回復する。",
  }),
  "large-potion": Object.freeze({
    id: "large-potion", name: "大きな回復薬", type: "consumable", effect: "heal",
    healAmount: 50, shopPrice: 50,
    description: "HPを50回復する。",
  }),
  "wooden-sword": Object.freeze({
    id: "wooden-sword", name: "木の剣", type: "weapon", slot: "weapon",
    attackBonus: 10, startingQuantity: 1, description: "攻撃力が10上がる。",
  }),
  "apprentice-staff": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["magic"]),
    id: "apprentice-staff", name: "見習いの杖", type: "weapon", slot: "weapon",
    magicBonus: 15, shopPrice: 70,
    description: "魔力が15上がる。魔法スキルの威力を高める杖。",
  }),
  "wooden-shield": Object.freeze({
    id: "wooden-shield", name: "木の盾", type: "shield", slot: "shield",
    defenseBonus: 10, shopPrice: 30, description: "防御力が10上がる。",
  }),
  "iron-sword": Object.freeze({
    id: "iron-sword", name: "鉄の剣", type: "weapon", slot: "weapon",
    attackBonus: 20, shopPrice: 80, description: "攻撃力が20上がる。",
  }),
  "leather-armor": Object.freeze({
    id: "leather-armor", name: "革の鎧", type: "armor", slot: "armor",
    defenseBonus: 15, maxHpBonus: 120, shopPrice: 65, description: "防御力が15、最大HPが120上がる。",
  }),
  "copper-charm": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["attack","defense"]),
    id: "copper-charm", name: "銅のお守り", type: "accessory", slot: "accessory",
    attackBonus: 10, defenseBonus: 10, maxHpBonus: 60, shopPrice: 90,
    description: "攻撃力と防御力が10、最大HPが60上がる。",
  }),
  // Easy-to-craft starter-tier equipment. These are intentionally weaker than
  // the later dungeon and boss-material equipment.
  "traveler-short-sword": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["combo"]),
    id: "traveler-short-sword", name: "旅人の短剣", type: "weapon", slot: "weapon",
    attackBonus: 16, description: "攻撃力が16上がる。序盤の冒険に向いた扱いやすい短剣。",
  }),
  "traveler-round-shield": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["sustain"]),
    id: "traveler-round-shield", name: "旅人の小盾", type: "shield", slot: "shield",
    defenseBonus: 13, maxHpBonus: 40, description: "防御力が13、最大HPが40上がる。軽くて扱いやすい小盾。",
  }),
  "traveler-light-armor": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["magic","sustain"]),
    id: "traveler-light-armor", name: "旅人の軽鎧", type: "armor", slot: "armor",
    defenseBonus: 12, magicBonus: 10, maxHpBonus: 80, description: "防御力が12、魔力が10、最大HPが80上がる。魔法を使う冒険者向けの軽鎧。",
  }),
  "traveler-charm": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["attack","magic","sustain","defense","combo"]),
    id: "traveler-charm", name: "旅人のお守り", type: "accessory", slot: "accessory",
    attackBonus: 6, magicBonus: 6, defenseBonus: 6, maxHpBonus: 40,
    description: "攻撃力・魔力・防御力が6、最大HPが40上がる。冒険者向けのお守り。",
  }),
  "forest-dragon-seal": Object.freeze({
    id: "forest-dragon-seal", name: "森域制覇の紋章", type: "material",
    description: "はじまりの森15階を初めて制覇した証。",
  }),
  "ice-dragon-core": Object.freeze({
    id: "ice-dragon-core", name: "氷竜の結晶", type: "material",
    description: "氷結の洞窟を初めて制覇した証。今後の素材システムで使用予定。",
  }),
  // Materials dropped by monsters. sellPrice is used by trading; recipes live in crafting-recipes.js.
  "slime-gel": Object.freeze({
    id: "slime-gel", name: "グリーンスライムのゼリー", type: "material", sellPrice: 4,
    description: "グリーンスライムから手に入る、若葉色のゼリー。",
  }),
  "orange-gel": Object.freeze({
    id: "orange-gel", name: "オレンジスライムのゼリー", type: "material", sellPrice: 6,
    description: "オレンジスライムから手に入る、少し濃いゼリー。",
  }),
  "orange-slime-mucus": Object.freeze({
    id: "orange-slime-mucus", name: "オレンジスライムの粘液", type: "material", sellPrice: 8,
    description: "オレンジスライムの体から採れる、少し粘りのある素材。",
  }),
  "orange-slime-core": Object.freeze({
    id: "orange-slime-core", name: "オレンジスライムの魔力核", type: "material", sellPrice: 18,
    description: "オレンジスライムからまれに手に入る、濃い橙色の魔力核。",
  }),
  "slime-core": Object.freeze({
    id: "slime-core", name: "グリーンスライムの森の魔力核", type: "material", sellPrice: 15,
    description: "グリーンスライムの体内にある、森の魔力を宿した核。",
  }),
  "bat-wing": Object.freeze({
    id: "bat-wing", name: "お化けコウモリの翼", type: "material", sellPrice: 7,
    description: "お化けコウモリの大きな翼。軽い装備の素材になる。",
  }),
  "bat-silk": Object.freeze({
    id: "bat-silk", name: "お化けコウモリの羽根", type: "material", sellPrice: 18,
    description: "お化けコウモリから落ちる、柔らかく軽い羽根。",
  }),
  "goblin-cloth": Object.freeze({
    id: "goblin-cloth", name: "ゴブリンの布切れ", type: "material", sellPrice: 8,
    description: "ゴブリンが身につけていた布切れ。",
  }),
  "goblin-medal": Object.freeze({
    id: "goblin-medal", name: "ゴブリンのお守り", type: "material", sellPrice: 20,
    description: "ゴブリンが身につけていた、小さなお守り。",
  }),
  "orc-fang": Object.freeze({
    id: "orc-fang", name: "オークの牙", type: "material", sellPrice: 12,
    description: "オークの鋭い牙。武器や盾の素材になる。",
  }),
  "orc-hide": Object.freeze({
    id: "orc-hide", name: "オークの硬い皮", type: "material", sellPrice: 16,
    description: "オークの体を覆う、厚くて丈夫な皮。",
  }),
  "moss-stone": Object.freeze({
    id: "moss-stone", name: "苔ゴーレムの石片", type: "material", sellPrice: 12,
    description: "苔ゴーレムの体を形作る石のかけら。",
  }),
  "moss-crystal": Object.freeze({
    id: "moss-crystal", name: "苔ゴーレムの魔力核", type: "material", sellPrice: 28,
    description: "苔ゴーレムの体内にある、緑色の魔力核。",
  }),
  "forest-dragon-scale": Object.freeze({
    id: "forest-dragon-scale", name: "森のドラゴンのうろこ", type: "material", sellPrice: 45,
    description: "森のドラゴンが落とす、硬くて貴重なうろこ。",
  }),
  "forest-dragon-heart": Object.freeze({
    id: "forest-dragon-heart", name: "森のドラゴンの心核", type: "material", sellPrice: 85,
    description: "森のドラゴンからまれに手に入る、希少な素材。",
  }),
  "deep-forest-hide": Object.freeze({
    id: "deep-forest-hide", name: "深森の魔獣の皮", type: "material", sellPrice: 22,
    description: "深森に棲む魔獣から採れる、魔力を帯びた丈夫な皮。",
  }),
  "thornwood-fragment": Object.freeze({
    id: "thornwood-fragment", name: "茨樹の木片", type: "material", sellPrice: 28,
    description: "深森の茨樹から採れる、硬くしなやかな木片。",
  }),
  "forest-spirit-crystal": Object.freeze({
    id: "forest-spirit-crystal", name: "森霊の結晶", type: "material", sellPrice: 55,
    description: "深森の魔物がまれに宿す、淡い緑色の結晶。",
  }),
  "ancient-forest-bark": Object.freeze({
    id: "ancient-forest-bark", name: "古樹の樹皮", type: "material", sellPrice: 48,
    description: "中ボス級の守護者から採れる、太古の樹皮。",
  }),
  "guardian-root": Object.freeze({
    id: "guardian-root", name: "守護者の根", type: "material", sellPrice: 65,
    description: "森の守護者の力が残る、強靭な根。",
  }),
  "forest-guardian-crystal": Object.freeze({
    id: "forest-guardian-crystal", name: "深森の守護結晶", type: "material", sellPrice: 110,
    description: "深森の強敵に宿る、濃い緑色の希少な結晶。",
  }),
  "crystal-mantis-shell": Object.freeze({
    id: "crystal-mantis-shell", name: "翠晶蟲の甲殻", type: "material", sellPrice: 55,
    description: "翠晶の鎌蟲を覆う、硬い結晶質の甲殻。",
  }),
  "crystal-mantis-sickle": Object.freeze({
    id: "crystal-mantis-sickle", name: "翠晶蟲の鎌", type: "material", sellPrice: 75,
    description: "翠晶の鎌蟲が持つ、鋭く輝く鎌。",
  }),
  "crystal-mantis-prism": Object.freeze({
    id: "crystal-mantis-prism", name: "翠晶蟲の七色結晶", type: "material", sellPrice: 125,
    description: "翠晶の鎌蟲からまれに手に入る希少な結晶。",
  }),
  "mist-serpent-scale": Object.freeze({
    id: "mist-serpent-scale", name: "霞蛇の鱗", type: "material", sellPrice: 58,
    description: "霞渡りの大蛇を覆う、水気を帯びた鱗。",
  }),
  "mist-serpent-vapor-sac": Object.freeze({
    id: "mist-serpent-vapor-sac", name: "霞蛇の霧袋", type: "material", sellPrice: 78,
    description: "濃い霧を生み出す器官。魔法装備の素材になる。",
  }),
  "mist-serpent-orb": Object.freeze({
    id: "mist-serpent-orb", name: "霞蛇の水霊珠", type: "material", sellPrice: 130,
    description: "霞渡りの大蛇からまれに手に入る水霊の珠。",
  }),
  "root-tortoise-shell": Object.freeze({
    id: "root-tortoise-shell", name: "古亀の大甲羅", type: "material", sellPrice: 65,
    description: "大地の古亀を守る、重厚な甲羅。",
  }),
  "root-tortoise-root": Object.freeze({
    id: "root-tortoise-root", name: "古亀の樹根", type: "material", sellPrice: 85,
    description: "世界樹の根と結びついた強靭な根。",
  }),
  "root-tortoise-core": Object.freeze({
    id: "root-tortoise-core", name: "古亀の大地核", type: "material", sellPrice: 145,
    description: "大地の古亀からまれに手に入る、大地の力を宿した核。",
  }),
  "spirit-guardian-cloth": Object.freeze({
    id: "spirit-guardian-cloth", name: "森霊騎士の聖布", type: "material", sellPrice: 70,
    description: "森霊の守護者がまとっていた、魔力を帯びた聖布。",
  }),
  "spirit-guardian-emblem": Object.freeze({
    id: "spirit-guardian-emblem", name: "森霊騎士の紋章", type: "material", sellPrice: 95,
    description: "森霊の守護者に授けられた、聖域の紋章。",
  }),
  "spirit-guardian-soulstone": Object.freeze({
    id: "spirit-guardian-soulstone", name: "森霊騎士の魂石", type: "material", sellPrice: 160,
    description: "森霊の守護者からまれに手に入る、精霊の魂石。",
  }),
  "forest-overlord-scale": Object.freeze({
    id: "forest-overlord-scale", name: "覇竜の風鱗", type: "material", sellPrice: 180,
    description: "10階の大ボス、ヴァルドランから確定で手に入る風を帯びた鱗。",
  }),
  "worldtree-heart": Object.freeze({
    id: "worldtree-heart", name: "世界樹の心核", type: "material", sellPrice: 300,
    description: "15階の大ボス、アルセリアから手に入る世界樹の力を宿した心核。",
  }),
  "ice-wolf-fang": Object.freeze({
    id: "ice-wolf-fang", name: "氷狼の牙", type: "material", sellPrice: 14,
    description: "氷狼の鋭い牙。武器作りに使える。",
  }),
  "ice-wolf-fur": Object.freeze({
    id: "ice-wolf-fur", name: "氷狼の毛皮", type: "material", sellPrice: 18,
    description: "氷狼からまれに手に入る、暖かい毛皮。",
  }),
  "ice-crystal": Object.freeze({
    id: "ice-crystal", name: "氷の結晶", type: "material", sellPrice: 18,
    description: "氷のゴーレムの体から採れる結晶。",
  }),
  "frozen-ore": Object.freeze({
    id: "frozen-ore", name: "氷結鉱石", type: "material", sellPrice: 32,
    description: "氷のゴーレムからまれに手に入る、冷気を宿した鉱石。",
  }),
  "ice-dragon-scale": Object.freeze({
    id: "ice-dragon-scale", name: "氷竜のうろこ", type: "material", sellPrice: 55,
    description: "氷結のドラゴンが落とす、非常に硬い貴重なうろこ。",
  }),
  "ice-dragon-heart": Object.freeze({
    id: "ice-dragon-heart", name: "氷竜の心核", type: "material", sellPrice: 100,
    description: "氷結のドラゴンからまれに手に入る、極めて希少な素材。",
  }),
  // Additional character-specific materials. Keep sell values modest: crafting is the main use.
  "green-slime-moss-mucus": Object.freeze({
    id: "green-slime-moss-mucus", name: "グリーンスライムの苔粘液", type: "material", sellPrice: 7,
    description: "グリーンスライムから手に入る、苔の香りがする粘液。",
  }),
  "plain-slime-gel": Object.freeze({
    id: "plain-slime-gel", name: "スライムのゼリー", type: "material", sellPrice: 4,
    description: "スライムから手に入る、ぷるぷるしたゼリー。",
  }),
  "plain-slime-mucus": Object.freeze({
    id: "plain-slime-mucus", name: "スライムの粘液", type: "material", sellPrice: 5,
    description: "スライムの体から採れる、少し粘りのある素材。",
  }),
  "plain-slime-magic-core": Object.freeze({
    id: "plain-slime-magic-core", name: "スライムの魔力核", type: "material", sellPrice: 15,
    description: "スライムからまれに手に入る、小さな魔力の結晶。",
  }),
  "bat-dark-crystal": Object.freeze({
    id: "bat-dark-crystal", name: "お化けコウモリの暗闇結晶", type: "material", sellPrice: 18,
    description: "お化けコウモリからまれに手に入る、暗い光を放つ結晶。",
  }),
  "goblin-fang": Object.freeze({
    id: "goblin-fang", name: "ゴブリンの牙", type: "material", sellPrice: 8,
    description: "ゴブリンの小さな牙。武器や道具の素材になる。",
  }),
  "orc-warrior-emblem": Object.freeze({
    id: "orc-warrior-emblem", name: "オークの戦士の紋章", type: "material", sellPrice: 22,
    description: "オークの戦士が持つ、力を示す紋章。",
  }),
  "poison-mushroom-cap": Object.freeze({
    id: "poison-mushroom-cap", name: "毒キノコの傘", type: "material", sellPrice: 5,
    description: "毒キノコの傘。加工すると薬や道具の素材になる。",
  }),
  "poison-mushroom-mycelium": Object.freeze({
    id: "poison-mushroom-mycelium", name: "毒キノコの菌糸", type: "material", sellPrice: 7,
    description: "毒キノコの根元から採れる細い菌糸。",
  }),
  "poison-mushroom-toxic-spore": Object.freeze({
    id: "poison-mushroom-toxic-spore", name: "毒キノコの濃縮毒胞子", type: "material", sellPrice: 20,
    description: "毒キノコからまれに手に入る、強い毒を含む胞子。",
  }),
  "forest-spider-leg": Object.freeze({
    id: "forest-spider-leg", name: "森の大グモの脚", type: "material", sellPrice: 7,
    description: "森の大グモの硬い脚。装備の補強に使える。",
  }),
  "forest-spider-thread": Object.freeze({
    id: "forest-spider-thread", name: "森の大グモの糸", type: "material", sellPrice: 10,
    description: "森の大グモが作る、丈夫で細い糸。",
  }),
  "forest-spider-queen-silkball": Object.freeze({
    id: "forest-spider-queen-silkball", name: "森の大グモの女王糸玉", type: "material", sellPrice: 24,
    description: "森の大グモからまれに手に入る、特別に強い糸玉。",
  }),
  "moss-golem-rock-arm": Object.freeze({
    id: "moss-golem-rock-arm", name: "苔ゴーレムの岩腕", type: "material", sellPrice: 12,
    description: "苔ゴーレムの腕を形作っていた頑丈な岩。",
  }),
  "grandvel-giant-horn": Object.freeze({
    id: "grandvel-giant-horn", name: "グランヴェルの巨角", type: "material", sellPrice: 18,
    description: "グランヴェルの大きな角。武器の素材になる。",
  }),
  "grandvel-guardian-fur": Object.freeze({
    id: "grandvel-guardian-fur", name: "グランヴェルの守護毛", type: "material", sellPrice: 22,
    description: "グランヴェルの体を覆う、丈夫な毛。",
  }),
  "grandvel-deep-green-crystal": Object.freeze({
    id: "grandvel-deep-green-crystal", name: "グランヴェルの深緑結晶", type: "material", sellPrice: 38,
    description: "グランヴェルからまれに手に入る、深い森の力を宿した結晶。",
  }),
  "morgal-venom-fang": Object.freeze({
    id: "morgal-venom-fang", name: "モルガルの毒牙", type: "material", sellPrice: 18,
    description: "モルガルの牙。かすかに毒が残っている。",
  }),
  "morgal-serpent-hide": Object.freeze({
    id: "morgal-serpent-hide", name: "モルガルの蛇皮", type: "material", sellPrice: 22,
    description: "モルガルの体を覆う、しなやかな皮。",
  }),
  "morgal-venom-crystal": Object.freeze({
    id: "morgal-venom-crystal", name: "モルガルの猛毒結晶", type: "material", sellPrice: 38,
    description: "モルガルからまれに手に入る、毒の力を閉じ込めた結晶。",
  }),
  "loggar-rotten-wood": Object.freeze({
    id: "loggar-rotten-wood", name: "ログガルの朽木", type: "material", sellPrice: 16,
    description: "ログガルの体を形作る、古くなった木材。",
  }),
  "loggar-roots": Object.freeze({
    id: "loggar-roots", name: "ログガルの根", type: "material", sellPrice: 22,
    description: "ログガルから採れる、地面に深く伸びた根。",
  }),
  "loggar-ancient-core": Object.freeze({
    id: "loggar-ancient-core", name: "ログガルの古樹の核", type: "material", sellPrice: 40,
    description: "ログガルからまれに手に入る、古い森の力を持つ核。",
  }),
  "volgrif-thunder-feather": Object.freeze({
    id: "volgrif-thunder-feather", name: "ヴォルグリフの雷羽", type: "material", sellPrice: 18,
    description: "ヴォルグリフの翼に生える、雷を帯びた羽根。",
  }),
  "volgrif-great-claw": Object.freeze({
    id: "volgrif-great-claw", name: "ヴォルグリフの大爪", type: "material", sellPrice: 22,
    description: "ヴォルグリフの鋭く大きな爪。",
  }),
  "volgrif-thunder-crystal": Object.freeze({
    id: "volgrif-thunder-crystal", name: "ヴォルグリフの雷鳴結晶", type: "material", sellPrice: 40,
    description: "ヴォルグリフからまれに手に入る、雷の力を宿した結晶。",
  }),
  "slime-buckler": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["defense"]),
    id: "slime-buckler", name: "スライムバックラー", type: "shield", slot: "shield",
    defenseBonus: 16, description: "スライムゼリーを固めて作った軽い盾。防御力が16上がる。",
  }),
  "bat-cloak": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["combo","sustain"]),
    id: "bat-cloak", name: "コウモリマント", type: "armor", slot: "armor",
    defenseBonus: 20, maxHpBonus: 100, description: "コウモリの素材で作った軽いマント。防御力が20、最大HPが100上がる。",
  }),
  "orc-fang-blade": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["attack"]),
    id: "orc-fang-blade", name: "オークファング", type: "weapon", slot: "weapon",
    attackBonus: 35, description: "オークの牙を加工した大剣。攻撃力が35上がる。",
  }),
  "moss-guardian-armor": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["defense","sustain"]),
    id: "moss-guardian-armor", name: "苔守りの鎧", type: "armor", slot: "armor",
    defenseBonus: 35, maxHpBonus: 180,
    elementalResistance: Object.freeze({ earth: 0.15 }),
    description: "苔の結晶で補強した重い鎧。防御力が35、最大HPが180上がり、土属性ダメージを15%軽減する。",
  }),
  "wolf-fang-sword": Object.freeze({
    equipmentTier: 2,
    equipmentBuilds: Object.freeze(["combo","attack"]),
    id: "wolf-fang-sword", name: "氷狼の牙剣", type: "weapon", slot: "weapon",
    attackBonus: 50, attackElement: "water",
    description: "氷狼の牙と氷結鉱石を使った水属性の剣。攻撃力が50上がる。",
  }),
  "ice-crystal-charm": Object.freeze({
    equipmentTier: 2,
    equipmentBuilds: Object.freeze(["defense","sustain"]),
    id: "ice-crystal-charm", name: "氷晶のお守り", type: "accessory", slot: "accessory",
    attackBonus: 25, defenseBonus: 25, maxHpBonus: 120,
    elementalResistance: Object.freeze({ water: 0.10 }),
    description: "氷の結晶を磨いて作ったお守り。攻撃力・防御力が25、最大HPが120上がり、水属性ダメージを10%軽減する。",
  }),
  "forest-dragon-sword": Object.freeze({
    equipmentTier: 2,
    equipmentBuilds: Object.freeze(["attack"]),
    id: "forest-dragon-sword", name: "森竜の大剣", type: "weapon", slot: "weapon",
    attackBonus: 90, attackElement: "wind", equipmentRank: 2,
    elementalAttackBonus: Object.freeze({ wind: 0.10 }),
    specialAbility: Object.freeze({ id: "forest-dragon", name: "風竜の力", description: "与ダメージ+15%。風属性攻撃はさらに+25%。" }),
    description: "森のドラゴンの素材だけで鍛えた、風をまとう大剣。攻撃力が90上がる。",
  }),
  "ice-dragon-armor": Object.freeze({
    equipmentTier: 2,
    equipmentBuilds: Object.freeze(["defense"]),
    id: "ice-dragon-armor", name: "氷竜の鎧", type: "armor", slot: "armor",
    defenseBonus: 65, maxHpBonus: 300,
    elementalResistance: Object.freeze({ water: 0.20, fire: -0.10 }),
    description: "氷竜の素材で鍛えた最上級の鎧。防御力が65、最大HPが300上がり、水属性ダメージを20%軽減するが炎属性には弱い。",
  }),
  "forest-overlord-heart": Object.freeze({
    id: "forest-overlord-heart", name: "覇竜の王核", type: "material", sellPrice: 420,
    description: "ヴァルドランからまれに手に入る、覇竜の力を宿した希少な核。",
  }),
  "worldtree-soul": Object.freeze({
    id: "worldtree-soul", name: "世界樹の精魂", type: "material", sellPrice: 650,
    description: "アルセリアからまれに手に入る、世界樹の生命力が結晶化した希少素材。",
  }),
  "grandvel-shield": Object.freeze({
    equipmentTier: 1,
    equipmentBuilds: Object.freeze(["defense","sustain"]),
    id: "grandvel-shield", name: "グランヴェルの守護盾", type: "shield", slot: "shield",
    defenseBonus: 28, maxHpBonus: 70, equipmentRank: 1,
    specialAbility: Object.freeze({ id: "grandvel", name: "大地の守護", description: "受けるダメージを14%軽減。HP40%以下ではさらに10%軽減。" }),
    description: "グランヴェルの角と守護毛を重ねた序盤向けの盾。",
  }),
  "morgal-blade": Object.freeze({
    id: "morgal-blade", name: "モルガルの毒牙剣", type: "weapon", slot: "weapon",
    attackBonus: 34, equipmentRank: 1,
    specialAbility: Object.freeze({ id: "morgal", name: "牙の追撃", description: "与ダメージが常時18%上昇する。" }),
    description: "モルガルの牙を加工した、軽く扱いやすい剣。",
  }),
  "loggar-armor": Object.freeze({
    id: "loggar-armor", name: "ログガルの古樹鎧", type: "armor", slot: "armor",
    defenseBonus: 34, maxHpBonus: 210, equipmentRank: 1,
    specialAbility: Object.freeze({ id: "loggar", name: "古樹の生命", description: "回復効果が25%上昇する。" }),
    description: "ログガルの朽木と根を組み合わせた、生命力を宿す鎧。",
  }),
  "volgrif-charm": Object.freeze({
    equipmentTier: 2,
    equipmentBuilds: Object.freeze(["attack"]),
    id: "volgrif-charm", name: "ヴォルグリフの雷羽飾り", type: "accessory", slot: "accessory",
    attackBonus: 22, magicBonus: 18, equipmentRank: 2,
    specialAbility: Object.freeze({ id: "volgrif", name: "雷迅", description: "影刃の会心率+12%、会心ダメージ+25%。" }),
    description: "雷羽と大爪を編み込んだ、俊敏さを高める装飾品。",
  }),
  "elder-ent-robe": Object.freeze({
    equipmentTier: 3,
    equipmentBuilds: Object.freeze(["sustain"]),
    id: "elder-ent-robe", name: "エルダーントの再生衣", type: "armor", slot: "armor",
    defenseBonus: 72, maxHpBonus: 340, equipmentRank: 3,
    specialAbility: Object.freeze({ id: "elder-ent", name: "古樹再生", description: "単語を完成させるたびに最大HPの3.5%を回復する。" }),
    description: "古樹の樹皮と守護者の根で仕立てた再生の鎧。",
  }),
  "thorn-queen-aegis": Object.freeze({
    equipmentTier: 3,
    equipmentBuilds: Object.freeze(["defense","attack"]),
    id: "thorn-queen-aegis", name: "ヴェルナの茨冠盾", type: "shield", slot: "shield",
    defenseBonus: 88, maxHpBonus: 160, equipmentRank: 3,
    specialAbility: Object.freeze({ id: "thorn-queen", name: "茨の反撃", description: "敵の攻撃を受けたとき28%の確率で、敵の攻撃力の70%を反射する。" }),
    description: "茨冠の女王の力を宿した、反撃に特化した盾。",
  }),
  "crystal-mantis-blade": Object.freeze({
    equipmentTier: 3,
    equipmentBuilds: Object.freeze(["attack","magic"]),
    id: "crystal-mantis-blade", name: "クリスタリスの翠晶刃", type: "weapon", slot: "weapon",
    attackBonus: 102, attackElement: "thunder", equipmentRank: 3,
    elementalAttackBonus: Object.freeze({ thunder: 0.10 }),
    specialAbility: Object.freeze({ id: "crystal-mantis", name: "翠晶共鳴", description: "属性攻撃ダメージ+14%。敵の弱点属性へのダメージはさらに+15%。" }),
    description: "翠晶蟲の甲殻と鎌から作られた、雷を帯びる刃。",
  }),
  "mist-serpent-charm": Object.freeze({
    equipmentTier: 3,
    equipmentBuilds: Object.freeze(["defense"]),
    id: "mist-serpent-charm", name: "ミストラの霧珠", type: "accessory", slot: "accessory",
    attackBonus: 38, defenseBonus: 28, maxHpBonus: 180, equipmentRank: 3,
    elementalResistance: Object.freeze({ water: 0.10 }),
    specialAbility: Object.freeze({ id: "mist-serpent", name: "霞隠れ", description: "20%の確率で受けるダメージを75%軽減する。" }),
    description: "霞蛇の霧袋と水霊珠を封じた魔法のお守り。",
  }),
  "forest-overlord-armor": Object.freeze({
    equipmentTier: 4,
    equipmentBuilds: Object.freeze(["combo","attack","defense"]),
    id: "forest-overlord-armor", name: "ヴァルドランの覇竜鎧", type: "armor", slot: "armor",
    defenseBonus: 170, maxHpBonus: 720, equipmentRank: 4,
    specialAbility: Object.freeze({ id: "forest-overlord", name: "覇竜の力", description: "単語を連続完成させるたびに与ダメージ+5%。最大+40%。不正解で蓄積リセット。" }),
    description: "深森の覇竜の素材だけで鍛えた、圧倒的な防御力を持つ鎧。",
  }),
  "moon-stag-talisman": Object.freeze({
    id: "moon-stag-talisman", name: "ルナディアの月光護符", type: "accessory", slot: "accessory",
    attackBonus: 74, magicBonus: 62, maxHpBonus: 260, equipmentRank: 5,
    specialAbility: Object.freeze({ id: "moon-stag", name: "月光の加護", description: "HP40%以下で与ダメージ+30%、回復効果+15%。" }),
    description: "月光角の聖獣が宿す神秘の光を閉じ込めた護符。",
  }),
  "shadow-wolf-edge": Object.freeze({
    id: "shadow-wolf-edge", name: "グラウルの狩影刃", type: "weapon", slot: "weapon",
    attackBonus: 190, attackElement: "wind", equipmentRank: 5,
    specialAbility: Object.freeze({ id: "shadow-wolf", name: "狩猟連鎖", description: "単語を連続完成させるたびに与ダメージ+4%。最大+32%。不正解で蓄積リセット。" }),
    description: "深森の魔狼の力を宿す、連続攻撃向けの大刃。",
  }),
  "root-tortoise-wall": Object.freeze({
    id: "root-tortoise-wall", name: "ガイアロスの大地壁", type: "shield", slot: "shield",
    defenseBonus: 205, maxHpBonus: 620, equipmentRank: 5,
    elementalResistance: Object.freeze({ earth: 0.20 }),
    specialAbility: Object.freeze({ id: "root-tortoise", name: "不動の甲羅", description: "受けるダメージを22%軽減。HP40%以下ではさらに8%軽減。" }),
    description: "大地の古亀の甲羅をそのまま盾へと鍛え上げた重装備。",
  }),
  "spirit-guardian-armor": Object.freeze({
    id: "spirit-guardian-armor", name: "セフィロの森霊鎧", type: "armor", slot: "armor",
    defenseBonus: 230, maxHpBonus: 780, magicBonus: 55, equipmentRank: 5,
    elementalResistance: Object.freeze({ wind: 0.15, thunder: 0.10 }),
    specialAbility: Object.freeze({ id: "spirit-guardian", name: "森霊の祝福", description: "与ダメージ+10%、回復効果+15%。" }),
    description: "森霊の聖布と魂石を使った、聖域の守護鎧。",
  }),
  "worldtree-guardian-charm": Object.freeze({
    id: "worldtree-guardian-charm", name: "アルセリアの世界樹核飾り", type: "accessory", slot: "accessory",
    attackBonus: 130, magicBonus: 145, defenseBonus: 90, maxHpBonus: 900, equipmentRank: 6,
    elementalResistance: Object.freeze({ earth: 0.20, wind: 0.10 }),
    specialAbility: Object.freeze({ id: "worldtree-guardian", name: "世界樹の力", description: "受けるダメージを15%軽減し、回復効果+25%。単語完成時に最大HPの5%回復。HP40%以下ではさらに25%軽減。" }),
    description: "世界樹の心核と精魂だけで作られた、森域最終級の装飾品。",
  }),
  "woodland-mana-charm": Object.freeze({
    id: "woodland-mana-charm", name: "森雫の魔力飾り", type: "accessory", slot: "accessory",
    equipmentTier: 1, equipmentBuilds: Object.freeze(["magic"]),
    magicBonus: 24, defenseBonus: 4, maxHpBonus: 40,
    elementalResistance: Object.freeze({ earth: 0.05 }),
    description: "森の魔力を閉じ込めた飾り。魔力が24、防御力が4、最大HPが40上がり、土属性ダメージを5%軽減する。",
  }),

  "ice-arcana-staff": Object.freeze({
    id: "ice-arcana-staff", name: "氷晶導師の杖", type: "weapon", slot: "weapon",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["magic"]),
    magicBonus: 62, attackElement: "water",
    elementalAttackBonus: Object.freeze({ water: 0.10 }),
    specialAbility: Object.freeze({ id: "ice-arcana", name: "氷晶術式", description: "属性攻撃ダメージ+12%。弱点属性へのダメージはさらに+10%。" }),
    description: "氷の結晶を芯にした魔導杖。魔力が62上がり、水属性攻撃を強化する。",
  }),
  "frostwolf-shield": Object.freeze({
    id: "frostwolf-shield", name: "氷狼の護盾", type: "shield", slot: "shield",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["defense"]),
    defenseBonus: 42, maxHpBonus: 100,
    elementalResistance: Object.freeze({ water: 0.10 }),
    specialAbility: Object.freeze({ id: "frost-guard", name: "氷狼の守り", description: "受けるダメージを8%軽減する。" }),
    description: "氷狼の毛皮と牙を重ねた盾。防御力と水属性耐性を高める。",
  }),
  "crystal-ward-shield": Object.freeze({
    id: "crystal-ward-shield", name: "氷結晶の祈盾", type: "shield", slot: "shield",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["magic","sustain"]),
    defenseBonus: 36, magicBonus: 16, maxHpBonus: 120,
    elementalResistance: Object.freeze({ water: 0.08 }),
    description: "氷結晶を祈りの形に組み上げた盾。魔力と耐久力も補う。",
  }),
  "ice-dragon-aegis": Object.freeze({
    id: "ice-dragon-aegis", name: "氷竜の反牙盾", type: "shield", slot: "shield",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["defense","attack"]),
    defenseBonus: 58, maxHpBonus: 180,
    elementalResistance: Object.freeze({ water: 0.15, fire: -0.05 }),
    specialAbility: Object.freeze({ id: "glacier-counter", name: "氷竜の反牙", description: "敵の攻撃を受けたとき12%の確率で、敵の攻撃力の55%を反撃する。" }),
    description: "氷竜の硬い鱗を盾に鍛えた重装備。水には強いが炎には少し弱い。",
  }),
  "snowveil-robe": Object.freeze({
    id: "snowveil-robe", name: "雪霞の法衣", type: "armor", slot: "armor",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["magic","sustain"]),
    defenseBonus: 48, magicBonus: 25, maxHpBonus: 260,
    elementalResistance: Object.freeze({ water: 0.15 }),
    specialAbility: Object.freeze({ id: "snow-mend", name: "雪霞の癒し", description: "回復効果+15%。単語を完成させるたび最大HPの1.2%を回復する。" }),
    description: "氷の魔力を織り込んだ法衣。魔力と回復力を同時に高める。",
  }),
  "wolfstep-mantle": Object.freeze({
    id: "wolfstep-mantle", name: "氷狼の疾走外套", type: "armor", slot: "armor",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["combo","attack"]),
    defenseBonus: 40, maxHpBonus: 220,
    specialAbility: Object.freeze({ id: "wolfstep", name: "氷狼の連走", description: "単語を連続完成させるたび与ダメージ+2.5%。最大+20%。不正解で蓄積リセット。" }),
    description: "氷狼の毛皮で仕立てた軽い外套。正解を重ねる戦い方に向く。",
  }),
  "snowmelt-pendant": Object.freeze({
    id: "snowmelt-pendant", name: "雪解けの魔晶飾り", type: "accessory", slot: "accessory",
    equipmentTier: 2, equipmentRank: 2, equipmentBuilds: Object.freeze(["magic","sustain"]),
    attackBonus: 14, magicBonus: 35, defenseBonus: 12, maxHpBonus: 140,
    elementalResistance: Object.freeze({ water: 0.08 }),
    description: "雪解け水の魔力を閉じ込めた飾り。魔力と耐久力をバランスよく高める。",
  }),

  "thornfang-greatblade": Object.freeze({
    id: "thornfang-greatblade", name: "茨牙の断罪大剣", type: "weapon", slot: "weapon",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["attack"]),
    attackBonus: 142, attackElement: "earth",
    specialAbility: Object.freeze({ id: "thornfang", name: "茨牙の猛攻", description: "与ダメージが14%上昇する。" }),
    description: "茨冠の女王の棘と深森の樹皮を鍛え上げた大剣。高い攻撃力で押し切る。",
  }),
  "elder-ent-spellstaff": Object.freeze({
    id: "elder-ent-spellstaff", name: "古樹導師の霊杖", type: "weapon", slot: "weapon",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["magic"]),
    magicBonus: 118, attackElement: "earth",
    elementalAttackBonus: Object.freeze({ earth: 0.12 }),
    specialAbility: Object.freeze({ id: "elder-ent-focus", name: "古樹の導き", description: "属性攻撃ダメージ+14%。弱点属性へのダメージはさらに+10%。" }),
    description: "エルダーントの古樹核を芯にした霊杖。魔力と土属性攻撃を強化する。",
  }),
  "crystal-mantis-ward": Object.freeze({
    id: "crystal-mantis-ward", name: "翠晶蟲の守殻盾", type: "shield", slot: "shield",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["defense"]),
    defenseBonus: 112, maxHpBonus: 280,
    elementalResistance: Object.freeze({ thunder: 0.12 }),
    specialAbility: Object.freeze({ id: "mantis-ward", name: "翠晶装甲", description: "受けるダメージを10%軽減する。" }),
    description: "クリスタリスの硬い甲殻で作った大盾。雷への耐性も備える。",
  }),
  "elder-ent-rootwall": Object.freeze({
    id: "elder-ent-rootwall", name: "古樹の生命根盾", type: "shield", slot: "shield",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["sustain"]),
    defenseBonus: 96, magicBonus: 12, maxHpBonus: 460,
    specialAbility: Object.freeze({ id: "elder-rootwall", name: "根脈再生", description: "回復効果+12%。単語完成時に最大HPの1.5%を回復する。" }),
    description: "古樹の根を幾重にも編んだ盾。最大HPと回復力を高める。",
  }),
  "thornwood-barkplate": Object.freeze({
    id: "thornwood-barkplate", name: "茨樹の重鎧", type: "armor", slot: "armor",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["defense"]),
    defenseBonus: 122, maxHpBonus: 520,
    elementalResistance: Object.freeze({ earth: 0.12 }),
    specialAbility: Object.freeze({ id: "thornwood-plate", name: "茨樹の堅牢", description: "受けるダメージを12%軽減。HP40%以下ではさらに5%軽減する。" }),
    description: "深森の茨樹と守護者の樹皮を重ねた重鎧。防御と土属性耐性に優れる。",
  }),
  "mistweave-robe": Object.freeze({
    id: "mistweave-robe", name: "霞織りの霊衣", type: "armor", slot: "armor",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["magic","sustain"]),
    defenseBonus: 94, magicBonus: 48, maxHpBonus: 360,
    elementalResistance: Object.freeze({ water: 0.12 }),
    specialAbility: Object.freeze({ id: "mistweave", name: "霞の癒し", description: "回復効果+16%。単語完成時に最大HPの1.2%を回復する。" }),
    description: "ミストラの霧袋を織り込んだ法衣。魔力と回復力を両立する。",
  }),
  "prism-heart-orb": Object.freeze({
    id: "prism-heart-orb", name: "翠晶の七彩心珠", type: "accessory", slot: "accessory",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["magic","attack"]),
    attackBonus: 55, magicBonus: 72, defenseBonus: 28, maxHpBonus: 220,
    elementalResistance: Object.freeze({ thunder: 0.08 }),
    specialAbility: Object.freeze({ id: "prism-heart", name: "七彩共鳴", description: "属性攻撃ダメージ+18%。弱点属性へのダメージはさらに+12%。" }),
    description: "翠晶蟲の七色結晶を核にした心珠。攻撃と魔力をバランスよく高める。",
  }),
  "moonroot-talisman": Object.freeze({
    id: "moonroot-talisman", name: "月根の連環護符", type: "accessory", slot: "accessory",
    equipmentTier: 3, equipmentRank: 3, equipmentBuilds: Object.freeze(["combo","sustain"]),
    attackBonus: 26, magicBonus: 52, defenseBonus: 38, maxHpBonus: 340,
    elementalResistance: Object.freeze({ earth: 0.08 }),
    specialAbility: Object.freeze({ id: "moonroot", name: "月根の連環", description: "単語を連続完成させるたび与ダメージ+2%。最大+16%。不正解で蓄積リセット。" }),
    description: "深森の古樹と月光の力を結びつけた護符。連続正解と持久戦を支える。",
  }),

  "overlord-edge": Object.freeze({
    id: "overlord-edge", name: "覇竜断ちの大剣", type: "weapon", slot: "weapon",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["attack","combo"]),
    attackBonus: 228, attackElement: "wind",
    elementalAttackBonus: Object.freeze({ wind: 0.15 }),
    specialAbility: Object.freeze({ id: "overlord-edge", name: "覇竜連刃", description: "単語を連続完成させるたび与ダメージ+3.5%。最大+28%。不正解で蓄積リセット。" }),
    description: "覇竜の鱗と心核を鍛えた大剣。連続正解を重ねるほど威力が増す。",
  }),
  "moonfire-brand": Object.freeze({
    id: "moonfire-brand", name: "月焔の獅子剣", type: "weapon", slot: "weapon",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["attack"]),
    attackBonus: 212, attackElement: "fire",
    specialAbility: Object.freeze({ id: "moonfire", name: "月焔の闘志", description: "与ダメージ+16%、会心率+8%。" }),
    description: "月光の守護素材と覇竜の心核を重ねた炎剣。会心を狙う攻撃型向け。",
  }),
  "astral-seed-staff": Object.freeze({
    id: "astral-seed-staff", name: "星樹の天律杖", type: "weapon", slot: "weapon",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["magic"]),
    magicBonus: 176, attackElement: "earth",
    elementalAttackBonus: Object.freeze({ earth: 0.16 }),
    specialAbility: Object.freeze({ id: "astral-seed", name: "星樹天律", description: "属性攻撃ダメージ+16%。弱点属性へのダメージはさらに+12%。" }),
    description: "世界樹に近い古樹の魔力を結晶化した杖。魔力と土属性攻撃を大きく伸ばす。",
  }),
  "overlord-aegis": Object.freeze({
    id: "overlord-aegis", name: "覇竜の黒鱗大盾", type: "shield", slot: "shield",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["defense"]),
    defenseBonus: 174, maxHpBonus: 640,
    elementalResistance: Object.freeze({ wind: 0.15 }),
    specialAbility: Object.freeze({ id: "overlord-aegis", name: "黒鱗の要塞", description: "受けるダメージを14%軽減。HP40%以下ではさらに8%軽減する。" }),
    description: "覇竜の黒い鱗を幾重にも重ねた盾。強力な攻撃を受け止める。",
  }),
  "spirit-counter-shield": Object.freeze({
    id: "spirit-counter-shield", name: "森霊騎士の返魂盾", type: "shield", slot: "shield",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["defense","attack"]),
    defenseBonus: 158, maxHpBonus: 560, magicBonus: 25,
    specialAbility: Object.freeze({ id: "spirit-counter", name: "返魂の構え", description: "敵の攻撃を受けたとき16%の確率で、敵の攻撃力の70%を反撃する。" }),
    description: "森霊騎士の聖布と紋章を組み込んだ盾。守りながら反撃を狙う。",
  }),
  "moonveil-guard": Object.freeze({
    id: "moonveil-guard", name: "月霞の幻影盾", type: "shield", slot: "shield",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["combo","sustain"]),
    defenseBonus: 146, maxHpBonus: 610,
    elementalResistance: Object.freeze({ wind: 0.10, water: 0.08 }),
    specialAbility: Object.freeze({ id: "moonveil", name: "月霞回避", description: "14%の確率で受けるダメージを70%軽減する。" }),
    description: "月光と霧の魔力を重ねた盾。回避によって被害を抑える。",
  }),
  "worldroot-plate": Object.freeze({
    id: "worldroot-plate", name: "世界根の剛樹鎧", type: "armor", slot: "armor",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["defense"]),
    defenseBonus: 208, maxHpBonus: 920,
    elementalResistance: Object.freeze({ earth: 0.15, wind: 0.08 }),
    specialAbility: Object.freeze({ id: "worldroot-plate", name: "大地樹脈", description: "受けるダメージを16%軽減。HP40%以下ではさらに10%軽減する。" }),
    description: "古亀の大地核と根を組み合わせた重鎧。守備力と最大HPを大きく高める。",
  }),
  "spirit-cadence-robe": Object.freeze({
    id: "spirit-cadence-robe", name: "森霊の詠唱法衣", type: "armor", slot: "armor",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["magic","sustain"]),
    defenseBonus: 164, magicBonus: 78, maxHpBonus: 760,
    elementalResistance: Object.freeze({ thunder: 0.12, wind: 0.12 }),
    specialAbility: Object.freeze({ id: "spirit-cadence", name: "精霊の律動", description: "回復効果+20%。単語完成時に最大HPの2.2%を回復する。" }),
    description: "森霊騎士の聖布と魂石で仕立てた法衣。魔力と回復力に優れる。",
  }),
  "overlord-core-pendant": Object.freeze({
    id: "overlord-core-pendant", name: "覇竜心核の首飾り", type: "accessory", slot: "accessory",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["attack","sustain"]),
    attackBonus: 108, magicBonus: 72, defenseBonus: 52, maxHpBonus: 480,
    specialAbility: Object.freeze({ id: "overlord-heart", name: "心核覚醒", description: "HP40%以下で与ダメージ+20%、回復効果+10%。" }),
    description: "覇竜の心核を封じた首飾り。窮地に攻撃と回復の力を引き出す。",
  }),
  "spirit-guardian-sigil": Object.freeze({
    id: "spirit-guardian-sigil", name: "森霊守護の星紋章", type: "accessory", slot: "accessory",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["magic","attack"]),
    attackBonus: 72, magicBonus: 126, defenseBonus: 58, maxHpBonus: 440,
    elementalResistance: Object.freeze({ thunder: 0.10, wind: 0.10 }),
    specialAbility: Object.freeze({ id: "spirit-sigil", name: "守護星の加護", description: "会心率+9%、会心ダメージ+20%。" }),
    description: "森霊騎士の魂石と紋章を結んだ装飾品。魔力と会心性能を高める。",
  }),
  "endless-combo-ring": Object.freeze({
    id: "endless-combo-ring", name: "無窮連環の指輪", type: "accessory", slot: "accessory",
    equipmentTier: 4, equipmentRank: 4, equipmentBuilds: Object.freeze(["combo"]),
    attackBonus: 86, magicBonus: 54, defenseBonus: 48, maxHpBonus: 420,
    specialAbility: Object.freeze({ id: "endless-combo", name: "無窮の連環", description: "単語を連続完成させるたび与ダメージ+3%。最大+24%。不正解で蓄積リセット。" }),
    description: "覇竜の心核片と守護者の根を結んだ指輪。正確な連続入力を火力に変える。",
  }),
});
