/** Character-owned skill catalog. Add a skill by assigning its characterId. */
const UPGRADE_COSTS = Object.freeze([50, 100, 200, 400]);
const LEVELS = (values) => Object.freeze(values);

function defineSkill(id, name, characterId, description, options = {}) {
  return Object.freeze({
    id,
    name,
    evolvedName: name + "・改",
    characterId,
    category: options.category ?? "attack",
    initiallyEquipped: options.initiallyEquipped === true,
    passive: options.passive === true,
    description,
    minWordLength: options.minWordLength ?? 3,
    maxWordLength: options.maxWordLength ?? 4,
    damageMultiplier: options.damageMultiplier ?? 1,
    effect: options.effect ? Object.freeze(options.effect) : undefined,
    startingLevel: 1,
    maxLevel: 5,
    upgradeCosts: UPGRADE_COSTS,
  });
}

const GOU = "gou-swordsman";
const OTHER = Object.freeze({
  regen: "regen-knight",
  shadow: "shadow-blade",
  elemental: "elemental-mage",
});

export const SKILL_DEFINITIONS = Object.freeze({
  // 轟剣士：蓄積・攻撃・消費・補助・パッシブをすべて用意。
  "gou-focus": defineSkill("gou-focus", "闘気集中", GOU,
    "攻撃せずに集中し、轟気を大量に蓄える基本技。", {
      category: "support", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: { type: "gouki-charge", amountByLevel: LEVELS([10, 12, 14, 17, 20]) },
    }),
  "gou-limit-focus": defineSkill("gou-limit-focus", "極限集中", GOU,
    "攻撃を捨てて、闘気集中よりさらに多くの轟気を蓄える。", {
      category: "support", minWordLength: 7, maxWordLength: 7,
      effect: { type: "gouki-charge", amountByLevel: LEVELS([20, 24, 28, 34, 40]) },
    }),
  "gou-unyielding": defineSkill("gou-unyielding", "不屈の闘志", GOU,
    "HPが減っているほど多くの轟気を獲得する。", {
      category: "support", minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "gouki-low-hp-charge",
        baseAmountByLevel: LEVELS([2, 3, 4, 5, 6]),
        missingHpBonusByLevel: LEVELS([8, 9, 10, 12, 14]),
      },
    }),
  "gou-advance-cut": defineSkill("gou-advance-cut", "轟進斬", GOU,
    "攻撃しながら轟気を蓄える、使いやすい攻防一体の技。", {
      category: "attack", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "gouki-attack",
        damageMultiplierByLevel: LEVELS([0.8, 0.9, 1, 1.1, 1.2]),
        gainAmountByLevel: LEVELS([4, 5, 6, 7, 9]),
      },
    }),
  "gou-heavy-charge": defineSkill("gou-heavy-charge", "剛撃", GOU,
    "重い一撃を叩き込みながら轟気を少し蓄える。", {
      category: "attack", minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "gouki-attack",
        damageMultiplierByLevel: LEVELS([1.4, 1.6, 1.8, 2, 2.3]),
        gainAmountByLevel: LEVELS([2, 3, 3, 4, 5]),
      },
    }),
  "gou-slash": defineSkill("gou-slash", "基本斬撃", GOU,
    "轟気を消費せずに攻撃する、安定した基本技。", {
      category: "attack", minWordLength: 3, maxWordLength: 4,
      damageMultiplier: 1,
    }),
  "gou-heavy-blow": defineSkill("gou-heavy-blow", "重撃", GOU,
    "轟気を温存したまま大きなダメージを与える。", {
      category: "attack", minWordLength: 5, maxWordLength: 6,
      damageMultiplier: 2,
    }),
  "gou-roaring-blade": defineSkill("gou-roaring-blade", "轟刃", GOU,
    "轟気を3個消費して攻撃する。少ない消費でこまめに火力を出す。", {
      category: "attack", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "gouki-consume-attack", consumeAmount: 3,
        bonusPerStackByLevel: LEVELS([0.2, 0.24, 0.28, 0.32, 0.4]),
      },
    }),
  "gou-break-army": defineSkill("gou-break-army", "破軍斬", GOU,
    "轟気を10個消費する強撃。ボスの防御ギミックを破壊できる。", {
      category: "attack", minWordLength: 7, maxWordLength: 8,
      effect: {
        type: "gouki-consume-attack", consumeAmount: 10, breakGuard: true,
        bonusPerStackByLevel: LEVELS([0.25, 0.28, 0.32, 0.36, 0.4]),
      },
    }),
  "gou-collapse": defineSkill("gou-collapse", "崩壊撃", GOU,
    "轟気を20個消費。強固なボスの防御を打ち砕く大技。", {
      category: "attack", initiallyEquipped: true, minWordLength: 8, maxWordLength: 10,
      effect: {
        type: "gouki-consume-attack", consumeAmount: 20, breakGuard: true,
        bonusPerStackByLevel: LEVELS([0.3, 0.34, 0.38, 0.42, 0.5]),
      },
    }),
  "gou-overlord": defineSkill("gou-overlord", "覇王斬", GOU,
    "轟気を50個消費して放つ、規格外の一撃。", {
      category: "attack", minWordLength: 9, maxWordLength: 14,
      effect: {
        type: "gouki-consume-attack", consumeAmount: 50, breakGuard: true,
        bonusPerStackByLevel: LEVELS([0.35, 0.38, 0.42, 0.46, 0.5]),
      },
    }),
  "gou-heaven-one-flash": defineSkill("gou-heaven-one-flash", "天轟一閃", GOU,
    "所持する轟気をすべて消費。蓄積数に比例して威力が爆発的に上昇する究極技。", {
      category: "attack", minWordLength: 9, maxWordLength: 14,
      effect: {
        type: "gouki-consume-all", breakGuard: true,
        bonusPerStackByLevel: LEVELS([0.4, 0.45, 0.5, 0.55, 0.6]),
      },
    }),
  "gou-ki-convert": defineSkill("gou-ki-convert", "轟気変換", GOU,
    "轟気を5個消費して防御力に変換し、敵の攻撃を耐える。", {
      category: "support", minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "gouki-defense", consumeAmount: 5, hits: 2,
        bonusByLevel: LEVELS([35, 45, 55, 70, 85]),
      },
    }),
  "gou-limit-break": defineSkill("gou-limit-break", "限界突破", GOU,
    "次に轟気を獲得する技の獲得量を大幅に増やす。", {
      category: "support", minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "gouki-limit-break",
        multiplierByLevel: LEVELS([2, 2.2, 2.5, 2.75, 3]),
      },
    }),
  "gou-destruction": defineSkill("gou-destruction", "破壊の極意", GOU,
    "パッシブ。轟気20個以上でボスの防御ギミックを破壊し、守りを無視する。", {
      category: "passive", passive: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "gouki-passive-breaker",
        threshold: 20,
        damageMultiplierByLevel: LEVELS([1, 1.05, 1.1, 1.15, 1.2]),
      },
    }),
  "gou-resonance": defineSkill("gou-resonance", "轟気共鳴", GOU,
    "パッシブ。轟気30個以上で攻撃力上昇、50個以上でさらに強化される。", {
      category: "passive", passive: true, initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "gouki-passive-resonance",
        thresholdByLevel: LEVELS([30, 30, 28, 26, 25]),
        multiplierByLevel: LEVELS([1.2, 1.25, 1.3, 1.4, 1.5]),
        highMultiplierByLevel: LEVELS([1.5, 1.6, 1.7, 1.8, 2]),
        highThreshold: 50,
      },
    }),
  // 再生騎士：ドレイン・回復・オーバーHP蓄積を軸にした耐久型。
  "regen-drain-slash": defineSkill("regen-drain-slash", "吸命斬", OTHER.regen,
    "攻撃で与えたダメージの85%以上を吸収。HPが満タンなら、あふれた回復分がオーバーHPになる。", {
      category: "attack", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "regen-drain-attack",
        damageMultiplierByLevel: LEVELS([0.9, 0.95, 1, 1.05, 1.1]),
        drainRatioByLevel: LEVELS([0.85, 0.9, 0.95, 1.0, 1.05]),
      },
    }),
  "regen-life-breaker": defineSkill("regen-life-breaker", "生命断ち", OTHER.regen,
    "蓄えたオーバーHPが多いほど威力が上昇する。再生騎士の主力攻撃。", {
      category: "attack", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "regen-overhp-attack",
        damageMultiplierByLevel: LEVELS([1.05, 1.1, 1.15, 1.25, 1.35]),
        bonusAtFullOverHpByLevel: LEVELS([0.35, 0.45, 0.55, 0.65, 0.8]),
      },
    }),
  "regen-prayer": defineSkill("regen-prayer", "再生の祈り", OTHER.regen,
    "自身のHPを大きく回復する。ピンチから立て直す基本回復技。", {
      category: "heal", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "heal",
        amountByLevel: LEVELS([30, 35, 40, 45, 50]),
        hpRatioByLevel: LEVELS([0.3, 0.35, 0.4, 0.45, 0.5]),
      },
    }),
  "regen-aegis": defineSkill("regen-aegis", "再生装甲", OTHER.regen,
    "再生力を防御に変換し、敵の攻撃を複数回軽減する。", {
      category: "defense", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: { type: "defense", bonusByLevel: LEVELS([25, 30, 35, 42, 50]), hits: 2 },
    }),
  "regen-holy-drain": defineSkill("regen-holy-drain", "聖血の一撃", OTHER.regen,
    "重い一撃と同時に大量のHPを吸収する上位ドレイン技。", {
      category: "attack", minWordLength: 7, maxWordLength: 8,
      effect: {
        type: "regen-drain-attack",
        damageMultiplierByLevel: LEVELS([1.3, 1.4, 1.5, 1.65, 1.8]),
        drainRatioByLevel: LEVELS([0.95, 1.0, 1.05, 1.1, 1.15]),
      },
    }),
  "regen-overflow": defineSkill("regen-overflow", "生命蓄積", OTHER.regen,
    "攻撃せずにオーバーHPを直接蓄える。強力な一撃を放つ前の準備に使う。", {
      category: "support", minWordLength: 5, maxWordLength: 6,
      effect: { type: "regen-overhp-gain", amountByLevel: LEVELS([25, 30, 35, 42, 50]) },
    }),
  "regen-immortal-strike": defineSkill("regen-immortal-strike", "不滅崩し", OTHER.regen,
    "オーバーHPを力に変えて放つ大技。蓄積量が多いほど大幅に威力が上がる。", {
      category: "attack", minWordLength: 8, maxWordLength: 10,
      effect: {
        type: "regen-overhp-attack",
        damageMultiplierByLevel: LEVELS([1.35, 1.5, 1.65, 1.8, 2]),
        bonusAtFullOverHpByLevel: LEVELS([0.5, 0.6, 0.7, 0.85, 1]),
      },
    }),
  "regen-eternal-vessel": defineSkill("regen-eternal-vessel", "不滅の器", OTHER.regen,
    "パッシブ。オーバーHPの最大蓄積量を増やす。Lv.1で最大HPの1.5倍、Lv.5で2倍まで蓄積可能。", {
      category: "passive", passive: true, initiallyEquipped: true,
      effect: { type: "regen-overhp-cap", capMultiplierByLevel: LEVELS([1.5, 1.625, 1.75, 1.875, 2.0]) },
    }),
  "regen-vampiric-will": defineSkill("regen-vampiric-will", "吸命の極意", OTHER.regen,
    "パッシブ。ドレイン攻撃のHP吸収率を上げ、オーバーHPを蓄えやすくする。", {
      category: "passive", passive: true,
      effect: { type: "regen-drain-boost", drainRatioBonusByLevel: LEVELS([0.05, 0.08, 0.1, 0.13, 0.16]) },
    }),
  // 影刃：正解の積み重ねで会心率を上げ、会心後に重撃を抽選する。
  "shadow-basic": defineSkill("shadow-basic", "影刃斬", OTHER.shadow,
    "安定した単発攻撃。会心率が高いほど、会心後の重撃も発生しやすい。", {
      category: "attack", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([1, 1.05, 1.1, 1.15, 1.2]),
        criticalMultiplierByLevel: LEVELS([2, 2.05, 2.1, 2.15, 2.2]),
        heavyMultiplierByLevel: LEVELS([3, 3.05, 3.1, 3.15, 3.2]),
        baseHeavyRateByLevel: LEVELS([0.05, 0.06, 0.07, 0.08, 0.1]),
        hitCount: 1,
      },
    }),
  "shadow-pierce": defineSkill("shadow-pierce", "急所穿ち", OTHER.shadow,
    "会心時のダメージ倍率が高い単発攻撃。会心の重撃も狙いやすい。", {
      category: "attack", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([1.15, 1.25, 1.35, 1.45, 1.6]),
        criticalMultiplierByLevel: LEVELS([2.2, 2.3, 2.4, 2.5, 2.7]),
        heavyMultiplierByLevel: LEVELS([3, 3.1, 3.2, 3.35, 3.5]),
        baseHeavyRateByLevel: LEVELS([0.2, 0.22, 0.24, 0.27, 0.3]),
        hitCount: 1,
      },
    }),
  "shadow-flurry": defineSkill("shadow-flurry", "影連斬", OTHER.shadow,
    "3連続攻撃。それぞれの一撃で会心判定を行い、会心が出た攻撃だけ重撃を抽選する。", {
      category: "attack", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([0.45, 0.48, 0.52, 0.56, 0.6]),
        criticalMultiplierByLevel: LEVELS([2, 2.05, 2.1, 2.15, 2.2]),
        heavyMultiplierByLevel: LEVELS([3, 3.1, 3.2, 3.3, 3.4]),
        baseHeavyRateByLevel: LEVELS([0.08, 0.09, 0.1, 0.11, 0.12]),
        hitCount: 3,
      },
    }),
  "shadow-focus": defineSkill("shadow-focus", "会心の構え", OTHER.shadow,
    "攻撃せずに集中し、次の攻撃の会心率を大幅に上げる。", {
      category: "support", initiallyEquipped: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "shadow-focus",
        criticalRateBonusByLevel: LEVELS([15, 18, 21, 24, 28]),
      },
    }),
  "shadow-finisher": defineSkill("shadow-finisher", "絶影・重撃", OTHER.shadow,
    "高威力の大技。会心率と重撃率の両方を活かした一撃を狙う。", {
      category: "attack", minWordLength: 8, maxWordLength: 10,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([1.8, 2, 2.2, 2.4, 2.7]),
        criticalMultiplierByLevel: LEVELS([2.4, 2.5, 2.6, 2.75, 3]),
        heavyMultiplierByLevel: LEVELS([3.5, 3.7, 4, 4.2, 4.5]),
        baseHeavyRateByLevel: LEVELS([0.35, 0.37, 0.4, 0.43, 0.45]),
        hitCount: 1,
      },
    }),
  "shadow-end-shade": defineSkill("shadow-end-shade", "終影", OTHER.shadow,
    "現在の会心率が高いほど威力が上がる単発攻撃。会心の重撃が出ればさらに強力。", {
      category: "attack", minWordLength: 7, maxWordLength: 8,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([1.25, 1.35, 1.45, 1.6, 1.75]),
        criticalMultiplierByLevel: LEVELS([2.3, 2.45, 2.6, 2.8, 3]),
        heavyMultiplierByLevel: LEVELS([3.8, 4.1, 4.4, 4.8, 5.2]),
        baseHeavyRateByLevel: LEVELS([0.25, 0.28, 0.31, 0.35, 0.4]),
        damageBonusPerCriticalRatePointByLevel: LEVELS([0.005, 0.006, 0.007, 0.008, 0.01]),
        hitCount: 1,
      },
    }),
  "shadow-phantom-flurry": defineSkill("shadow-phantom-flurry", "幻影乱舞", OTHER.shadow,
    "5連続攻撃。それぞれの一撃で会心を判定し、会心が出た攻撃だけ重撃を抽選する。", {
      category: "attack", minWordLength: 7, maxWordLength: 8,
      effect: {
        type: "shadow-attack",
        damageMultiplierByLevel: LEVELS([0.3, 0.32, 0.34, 0.37, 0.4]),
        criticalMultiplierByLevel: LEVELS([1.8, 1.9, 2, 2.1, 2.2]),
        heavyMultiplierByLevel: LEVELS([2.8, 3, 3.2, 3.4, 3.6]),
        baseHeavyRateByLevel: LEVELS([0.06, 0.07, 0.08, 0.09, 0.1]),
        hitCount: 5,
      },
    }),
  "shadow-hunter-instinct": defineSkill("shadow-hunter-instinct", "狩人の本能", OTHER.shadow,
    "パッシブ。ミスせず正解を続けるほど攻撃力が上昇する。ミスをすると連続分の強化はリセット。", {
      category: "passive", passive: true, minWordLength: 5, maxWordLength: 6,
      effect: {
        type: "shadow-instinct-passive",
        damageBonusPerCorrectWordByLevel: LEVELS([0.01, 0.015, 0.02, 0.025, 0.03]),
        maxDamageBonus: 0.4,
      },
    }),
  "shadow-floor-critical": defineSkill("shadow-floor-critical", "会心の残響", OTHER.shadow,
    "パッシブ。この階層で会心が発生した回数に応じて攻撃力が上昇する。階層クリア・失敗で回数はリセット。", {
      category: "passive", passive: true, minWordLength: 9, maxWordLength: 14,
      effect: {
        type: "shadow-floor-critical-passive",
        damageBonusPerCriticalByLevel: LEVELS([0.01, 0.015, 0.02, 0.025, 0.03]),
        maxDamageBonus: 1,
      },
    }),
  "shadow-mastery": defineSkill("shadow-mastery", "影の極意", OTHER.shadow,
    "パッシブ。会心の重撃が発生する確率を高める。", {
      category: "passive", passive: true, initiallyEquipped: true,
      effect: {
        type: "shadow-passive",
        heavyRateBonusByLevel: LEVELS([0.02, 0.03, 0.04, 0.05, 0.06]),
      },
    }),
  // 元素術師：共通元素エネルギーを使い、5属性を組み合わせて戦う。
  "elemental-basic": defineSkill("elemental-basic", "火球", OTHER.elemental,
    "元素エネルギー10を消費し、敵単体に炎属性の魔法攻撃。", {
      category: "magic", initiallyEquipped: true, minWordLength: 3, maxWordLength: 4,
      effect: { type: "elemental-magic", element: "fire", energyCost: 10,
        damageMultiplierByLevel: LEVELS([1.6, 1.7, 1.8, 1.95, 2.1]) },
    }),
  "elemental-fire-ring": defineSkill("elemental-fire-ring", "爆炎陣", OTHER.elemental,
    "元素エネルギー30を消費し、敵全体に炎属性ダメージ。2回の燃焼ダメージを与える。", {
      category: "magic", minWordLength: 5, maxWordLength: 6,
      effect: { type: "elemental-magic", element: "fire", energyCost: 30,
        damageMultiplierByLevel: LEVELS([1.2, 1.3, 1.4, 1.5, 1.65]),
        burnRatioByLevel: LEVELS([0.18, 0.2, 0.22, 0.24, 0.28]), burnTurns: 2 },
    }),
  "elemental-inferno-cannon": defineSkill("elemental-inferno-cannon", "獄炎砲", OTHER.elemental,
    "元素エネルギー60を消費する大技。高威力の炎属性攻撃と強力な燃焼を与える。", {
      category: "magic", minWordLength: 8, maxWordLength: 10,
      effect: { type: "elemental-magic", element: "fire", energyCost: 60,
        damageMultiplierByLevel: LEVELS([3.8, 4, 4.2, 4.5, 4.8]),
        burnRatioByLevel: LEVELS([0.3, 0.34, 0.38, 0.42, 0.48]), burnTurns: 2 },
    }),
  "elemental-water-shot": defineSkill("elemental-water-shot", "水弾", OTHER.elemental,
    "元素エネルギー10を消費する水属性の基本魔法。", {
      category: "magic", minWordLength: 3, maxWordLength: 4,
      effect: { type: "elemental-magic", element: "water", energyCost: 10,
        damageMultiplierByLevel: LEVELS([1.5, 1.6, 1.7, 1.85, 2]) },
    }),
  "elemental-healing-rain": defineSkill("elemental-healing-rain", "癒しの雨", OTHER.elemental,
    "元素エネルギー25を消費し、自分のHPを最大HPの20%回復する。", {
      category: "heal", minWordLength: 5, maxWordLength: 6,
      effect: { type: "elemental-heal", element: "water", energyCost: 25,
        hpRatioByLevel: LEVELS([0.2, 0.22, 0.24, 0.27, 0.3]) },
    }),
  "elemental-water-mirror": defineSkill("elemental-water-mirror", "水鏡結界", OTHER.elemental,
    "元素エネルギー45を消費し、次の敵の攻撃2回のダメージを30%軽減する。", {
      category: "defense", minWordLength: 7, maxWordLength: 8,
      effect: { type: "elemental-ward", element: "water", energyCost: 45,
        damageReductionByLevel: LEVELS([0.3, 0.32, 0.34, 0.37, 0.4]), hits: 2 },
    }),
  "elemental-wind-blade": defineSkill("elemental-wind-blade", "風刃", OTHER.elemental,
    "元素エネルギー10を消費し、敵単体に風属性の3連撃。", {
      category: "magic", minWordLength: 3, maxWordLength: 4,
      effect: { type: "elemental-magic", element: "wind", energyCost: 10,
        damageMultiplierByLevel: LEVELS([0.6, 0.64, 0.68, 0.73, 0.8]), hitCount: 3 },
    }),
  "elemental-gale": defineSkill("elemental-gale", "旋風斬", OTHER.elemental,
    "元素エネルギー30を消費する風属性の4連撃。", {
      category: "magic", minWordLength: 5, maxWordLength: 6,
      effect: { type: "elemental-magic", element: "wind", energyCost: 30,
        damageMultiplierByLevel: LEVELS([0.7, 0.74, 0.78, 0.84, 0.9]), hitCount: 4 },
    }),
  "elemental-tempest": defineSkill("elemental-tempest", "天嵐", OTHER.elemental,
    "元素エネルギー55を消費し、敵全体を風で攻撃する。", {
      category: "magic", minWordLength: 7, maxWordLength: 8,
      effect: { type: "elemental-magic", element: "wind", energyCost: 55,
        damageMultiplierByLevel: LEVELS([1.5, 1.6, 1.7, 1.85, 2]) },
    }),
  "elemental-rock-spear": defineSkill("elemental-rock-spear", "岩槍", OTHER.elemental,
    "元素エネルギー10を消費する土属性の魔法攻撃。", {
      category: "magic", minWordLength: 3, maxWordLength: 4,
      effect: { type: "elemental-magic", element: "earth", energyCost: 10,
        damageMultiplierByLevel: LEVELS([1.7, 1.8, 1.9, 2.05, 2.2]) },
    }),
  "elemental-stone-wall": defineSkill("elemental-stone-wall", "岩壁", OTHER.elemental,
    "元素エネルギー25を消費し、次の敵の攻撃2回のダメージを軽減する。", {
      category: "defense", minWordLength: 5, maxWordLength: 6,
      effect: { type: "elemental-ward", element: "earth", energyCost: 25,
        damageReductionByLevel: LEVELS([0.2, 0.22, 0.24, 0.27, 0.3]), hits: 2 },
    }),
  "elemental-earthquake": defineSkill("elemental-earthquake", "大地震", OTHER.elemental,
    "元素エネルギー50を消費する土属性の全体攻撃。命中した敵の防御を2回分弱める。", {
      category: "magic", minWordLength: 8, maxWordLength: 10,
      effect: { type: "elemental-magic", element: "earth", energyCost: 50,
        damageMultiplierByLevel: LEVELS([1.9, 2, 2.1, 2.25, 2.4]),
        enemyDefenseDownRatioByLevel: LEVELS([0.2, 0.22, 0.24, 0.27, 0.3]),
        enemyDefenseDownHits: 2 },
    }),
  "elemental-thunderbolt": defineSkill("elemental-thunderbolt", "雷撃", OTHER.elemental,
    "元素エネルギー15を消費する雷属性攻撃。会心が発生しやすい。", {
      category: "magic", minWordLength: 3, maxWordLength: 4,
      effect: { type: "elemental-magic", element: "thunder", energyCost: 15,
        damageMultiplierByLevel: LEVELS([1.9, 2, 2.1, 2.25, 2.4]),
        criticalChanceByLevel: LEVELS([0.2, 0.22, 0.24, 0.27, 0.3]),
        criticalMultiplierByLevel: LEVELS([2, 2.1, 2.2, 2.3, 2.5]) },
    }),
  "elemental-chain-lightning": defineSkill("elemental-chain-lightning", "雷光連鎖", OTHER.elemental,
    "元素エネルギー35を消費し、敵全体に雷属性の連鎖魔法を放つ。", {
      category: "magic", minWordLength: 5, maxWordLength: 6,
      effect: { type: "elemental-magic", element: "thunder", energyCost: 35,
        damageMultiplierByLevel: LEVELS([1.1, 1.2, 1.3, 1.4, 1.55]),
        criticalChanceByLevel: LEVELS([0.1, 0.12, 0.14, 0.16, 0.18]),
        criticalMultiplierByLevel: LEVELS([1.8, 1.9, 2, 2.1, 2.2]) },
    }),
  "elemental-heaven-thunder": defineSkill("elemental-heaven-thunder", "天雷落とし", OTHER.elemental,
    "元素エネルギー60を消費する雷属性の大技。高威力で会心も発生しやすい。", {
      category: "magic", minWordLength: 8, maxWordLength: 10,
      effect: { type: "elemental-magic", element: "thunder", energyCost: 60,
        damageMultiplierByLevel: LEVELS([3.4, 3.6, 3.8, 4.1, 4.4]),
        criticalChanceByLevel: LEVELS([0.3, 0.33, 0.36, 0.4, 0.45]),
        criticalMultiplierByLevel: LEVELS([2.2, 2.3, 2.4, 2.6, 2.8]) },
    }),
  "elemental-flame-remnant": defineSkill("elemental-flame-remnant", "炎の残火", OTHER.elemental,
    "パッシブ。炎属性スキルの燃焼ダメージを強化する。", {
      category: "passive", passive: true, initiallyEquipped: true,
      effect: { type: "elemental-passive", passiveKind: "burn", bonusByLevel: LEVELS([0.08, 0.1, 0.12, 0.15, 0.18]) },
    }),
  "elemental-water-blessing": defineSkill("elemental-water-blessing", "水の恩恵", OTHER.elemental,
    "パッシブ。水属性の回復スキルの回復量を強化する。", {
      category: "passive", passive: true,
      effect: { type: "elemental-passive", passiveKind: "heal", bonusByLevel: LEVELS([0.1, 0.13, 0.16, 0.2, 0.25]) },
    }),
  "elemental-wind-acceleration": defineSkill("elemental-wind-acceleration", "風の加速", OTHER.elemental,
    "パッシブ。風属性の多段攻撃を強化する。", {
      category: "passive", passive: true,
      effect: { type: "elemental-passive", passiveKind: "multi-hit", bonusByLevel: LEVELS([0.08, 0.1, 0.12, 0.15, 0.18]) },
    }),
  "elemental-earth-guardian": defineSkill("elemental-earth-guardian", "大地の守護", OTHER.elemental,
    "パッシブ。土属性の防御スキルによるダメージ軽減を強化する。", {
      category: "passive", passive: true,
      effect: { type: "elemental-passive", passiveKind: "ward", bonusByLevel: LEVELS([0.05, 0.06, 0.07, 0.08, 0.1]) },
    }),
  "elemental-thunder-resonance": defineSkill("elemental-thunder-resonance", "雷の共鳴", OTHER.elemental,
    "パッシブ。雷属性攻撃の会心ダメージを強化する。", {
      category: "passive", passive: true,
      effect: { type: "elemental-passive", passiveKind: "critical", bonusByLevel: LEVELS([0.2, 0.25, 0.3, 0.35, 0.45]) },
    }),
});
