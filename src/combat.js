/**
 * WORD FALL QUEST - Combat event resolver (Step 4)
 *
 * Word collection emits events. This module is the only place that converts
 * those events into HP actions, keeping game-state and word logic separate.
 */
import { GAME_ACTION, GAME_PHASE } from "./game-state.js";
import { getCharacterSpecialAbility } from "./characters.js";
import { ENEMY_ABILITY_DEFINITIONS, getEnemyAbilityEffects } from "./enemies.js";
import { SKILL_DEFINITIONS, getSkillEffectForLevel, getSkillDisplayName } from "./skills.js";
import { WORD_DIFFICULTY_DEFINITIONS } from "./word-difficulty.js";
import { ITEM_DEFINITIONS, getEquipmentElementalBonuses, getElementalResistanceMultiplier } from "./items.js";
import { getEquipmentSpecialEffects } from "./equipment-abilities.js";
import { getElementLabel, getElementalMatchup } from "./elements.js";
import {
  createInitialElementalState, normalizeElementalState, applyElementalAttribute,
  clearElementalCombatEffects,
} from "./elemental-combo.js";
import { resolveEnemyDrops } from "./enemy-drops.js";
import { getEnemyGoldReward } from "./game-config.js";
import {
  createInitialGoukiState, normalizeGoukiState, getGoukiAbilityMultiplier,
  gainGouki, setNextGoukiGainMultiplier, spendGouki, spendAllGouki,
} from "./gouki.js";
import {
  createInitialRegenState, normalizeRegenState, getRegenOverHpCap,
  getRegenDrainRatio, gainRegenOverHp, absorbRegenOverHp,
} from "./regen.js";
import {
  createInitialShadowState, normalizeShadowState, getShadowCriticalRate,
  getShadowHeavyRate, registerShadowMistake, registerShadowWordComplete,
  registerShadowCriticalHits, getShadowStreakAttackBonus, getShadowFloorAttackBonus,
  SHADOW_BASE_CRITICAL_RATE, setShadowNextAttackBonus, consumeShadowNextAttackBonus,
} from "./shadow.js";

export const COMBAT_EVENT = Object.freeze({
  CORRECT: "correct",
  WRONG: "wrong",
  WORD_COMPLETE: "word-complete",
  TIMED_ATTACK: "timed-attack",
});

const VALID_EVENTS = new Set(Object.values(COMBAT_EVENT));

function getEventSkillId(gameState, event) {
  if (typeof event?.skillId === "string") return event.skillId;
  return gameState.equippedSkillIds?.find((id) => {
    const skill = SKILL_DEFINITIONS[id];
    return skill && skill.category === "attack" && !skill.passive &&
      (!event?.characterId || skill.characterId === event.characterId);
  }) ?? gameState.equippedSkillIds?.find((id) => {
    const skill = SKILL_DEFINITIONS[id];
    return skill && !skill.passive && (!event?.characterId || skill.characterId === event.characterId);
  }) ?? null;
}

function positivePower(value, fallback = 1) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/**
 * Calculate incoming damage from enemy attack and player defense.
 * Defense is first scaled to 95%. The normal damage curve and the
 * square-root curve are blended at a 1:2 ratio.
 * Damage never falls below 10% of the enemy's effective attack power.
 */
export function calculateIncomingDamage(enemyAttackPower, defensePower) {
  const attack = positivePower(enemyAttackPower);
  const defense = Number.isFinite(defensePower) && defensePower >= 0
    ? defensePower : 0;
  const adjustedDefense = defense * 0.95;
  const normalDamage = Math.max(0, attack - adjustedDefense);
  const curveDamage = Math.sqrt(Math.max(
    0,
    attack * attack - adjustedDefense * adjustedDefense,
  ));
  const blendedDamage = (normalDamage + curveDamage * 2) / 3;
  return Math.ceil(Math.max(blendedDamage, attack * 0.1));
}

function hitCountLabel(count) {
  return count + "連撃";
}

function rollChance(random, chance) {
  if (typeof random !== "function") {
    throw new TypeError("会心判定には乱数関数が必要です。");
  }
  const value = random();
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("乱数関数は0以上1未満の数値を返してください。");
  }
  return value < Math.max(0, Math.min(1, chance));
}

export function resolveCombatEvent(gameState, event, { random = Math.random } = {}) {
  if (!gameState || gameState.phase !== GAME_PHASE.BATTLE) {
    return { ignored: true, reason: "battle-not-active" };
  }
  if (!event || !VALID_EVENTS.has(event.type)) {
    return { ignored: true, reason: "unknown-event" };
  }
  if (!gameState.enemy) {
    return { ignored: true, reason: "enemy-missing" };
  }
  const eventCharacterId = event.characterId ?? null;
  const isElementalMage = eventCharacterId === "elemental-mage";
  const elementalStateAtStart = isElementalMage
    ? normalizeElementalState(event.elementalState)
    : createInitialElementalState();
  const equipmentEffects = getEquipmentSpecialEffects(gameState.inventory?.equipment, {
    wordStreak: event.equipmentWordStreak ?? 0,
    hp: gameState.player?.hp,
    maxHp: gameState.player?.maxHp,
  });

  if (event.type === COMBAT_EVENT.CORRECT) {
    return {
      ignored: false,
      action: null,
      damageTarget: null,
      message: (event.letter || "文字") + " は正解！次の文字を探そう。",
      tone: "good",
    };
  }

  if (event.type === COMBAT_EVENT.WRONG || event.type === COMBAT_EVENT.TIMED_ATTACK) {
    const enemyPower = positivePower(gameState.enemy.attackPower);
    const goukiState = event.characterId === "gou-swordsman"
      ? normalizeGoukiState(event.goukiState) : createInitialGoukiState();
    const goukiMultiplier = event.characterId === "gou-swordsman"
      ? getGoukiAbilityMultiplier(goukiState.stacks) : 1;
    const baseDefensePower = Number.isSafeInteger(gameState.player?.defensePower) && gameState.player.defensePower >= 0
      ? gameState.player.defensePower : 0;
    const defensePower = Math.floor(baseDefensePower * goukiMultiplier);
    const effects = getEnemyAbilityEffects(gameState.enemy);
    const battleDefenseBonus = gameState.battleEffects?.defenseHitsRemaining > 0
      ? gameState.battleEffects.defenseBonus : 0;
    const effectiveDefense = Math.max(0, defensePower - effects.defensePiercing) + battleDefenseBonus;
    const rawAmount = calculateIncomingDamage(
      enemyPower + effects.counterAttackBonus,
      effectiveDefense,
    );
    const incomingElement = gameState.enemy.attackElement ?? null;
    const incomingResistanceMultiplier = getElementalResistanceMultiplier(
      gameState.inventory?.equipment, incomingElement,
    );
    const isLowHp = gameState.player.maxHp > 0 &&
      gameState.player.hp / gameState.player.maxHp <= 0.40;
    const lowHpReduction = isLowHp ? equipmentEffects.lowHpDamageReduction : 0;
    let amount = rawAmount === 0 ? 0 : Math.max(1, Math.ceil(
      rawAmount * incomingResistanceMultiplier *
      (1 - equipmentEffects.damageReduction) * (1 - lowHpReduction),
    ));
    let elementalStateAfterEnemyTurn = elementalStateAtStart;
    let elementalBurnTick = 0;
    if (isElementalMage && amount > 0 && elementalStateAfterEnemyTurn.damageReductionHits > 0) {
      amount = Math.max(1, Math.ceil(amount * (1 - elementalStateAfterEnemyTurn.damageReductionRatio)));
      const remaining = elementalStateAfterEnemyTurn.damageReductionHits - 1;
      elementalStateAfterEnemyTurn = {
        ...elementalStateAfterEnemyTurn,
        damageReductionHits: remaining,
        damageReductionRatio: remaining > 0 ? elementalStateAfterEnemyTurn.damageReductionRatio : 0,
      };
    }
    if (isElementalMage && elementalStateAfterEnemyTurn.burnTurns > 0 &&
        elementalStateAfterEnemyTurn.burnDamage > 0) {
      elementalBurnTick = elementalStateAfterEnemyTurn.burnDamage;
      const remaining = elementalStateAfterEnemyTurn.burnTurns - 1;
      elementalStateAfterEnemyTurn = {
        ...elementalStateAfterEnemyTurn,
        burnTurns: remaining,
        burnDamage: remaining > 0 ? elementalStateAfterEnemyTurn.burnDamage : 0,
      };
    }
    let evaded = false;
    if (amount > 0 && equipmentEffects.evadeChance > 0 &&
        rollChance(random, equipmentEffects.evadeChance)) {
      amount = Math.max(1, Math.ceil(amount * equipmentEffects.evadeDamageMultiplier));
      evaded = true;
    }
    const countered = amount > 0 && equipmentEffects.counterChance > 0 &&
      rollChance(random, equipmentEffects.counterChance);
    const counterDamage = countered
      ? Math.max(1, Math.ceil(enemyPower * equipmentEffects.counterDamageRatio))
      : 0;
    const isRegenKnight = eventCharacterId === "regen-knight";
    const regenState = isRegenKnight ? normalizeRegenState(event.regenState) : createInitialRegenState();
    const absorbed = isRegenKnight
      ? absorbRegenOverHp(regenState, amount)
      : { state: regenState, absorbed: 0, remainingDamage: amount };
    const hpDamage = absorbed.remainingDamage;
    const resistanceValue = incomingElement
      ? getEquipmentElementalBonuses(gameState.inventory?.equipment).resistance[incomingElement] ?? 0
      : 0;
    const incomingElementNote = incomingElement
      ? "（" + getElementLabel(incomingElement) + "属性攻撃" +
        (resistanceValue > 0 ? "・耐性" : resistanceValue < 0 ? "・弱点" : "") + "）"
      : "";
    const counterAbility = (gameState.enemy.abilities ?? []).map((id)=>ENEMY_ABILITY_DEFINITIONS[id]).find((ability)=>ability?.counterAttackBonus>0);
    const abilityNote = counterAbility ? "（"+counterAbility.name+"）" : "";
    const piercingNote = effects.defensePiercing>0 ? " 防御力を一部無視！" : "";
    const regenNote = absorbed.absorbed > 0
      ? " オーバーHPで " + absorbed.absorbed + " ダメージを吸収！"
      : "";
    const damageAction = hpDamage > 0 || battleDefenseBonus > 0 ? {
      type:GAME_ACTION.DAMAGE_PLAYER,
      amount:hpDamage,
      consumeDefenseBuff: battleDefenseBonus > 0,
      logReason: event.type === COMBAT_EVENT.TIMED_ATTACK ? "時間攻撃" : "反撃",
    } : null;
    const attackMessage = event.type === COMBAT_EVENT.TIMED_ATTACK
      ? gameState.enemy.name + "の時間攻撃！"
      : gameState.enemy.name + "の反撃" + abilityNote + "！「" + (event.letter || "?") + "」は違う文字。";
    const incomingGearNotes = [
      equipmentEffects.damageReduction > 0
        ? "装備で被ダメージ軽減" : "",
      lowHpReduction > 0 ? "瀕死時の守護" : "",
      evaded ? "霞隠れ発動！" : "",
      countered ? "茨の反撃！敵に" + counterDamage + "ダメージ" : "",
    ].filter(Boolean).join(" · ");
    return {
      ignored:false,
      ...((countered || elementalBurnTick > 0) ? { extraActions: [
        ...(countered ? [{ type: GAME_ACTION.DAMAGE_ENEMY, amount: counterDamage }] : []),
        ...(elementalBurnTick > 0 ? [{ type: GAME_ACTION.DAMAGE_ENEMY, amount: elementalBurnTick, sourceLabel: "燃焼" }] : []),
      ] } : {}),
      action: damageAction,
      ...(isElementalMage ? { elementalState: elementalStateAfterEnemyTurn } : {}),
      ...(isRegenKnight ? { regenState: absorbed.state } : {}),
      damageTarget:"player", damage:amount,
      message: amount === 0
        ? gameState.enemy.name + "の攻撃を「鉄壁の構え」で完全に防いだ！ダメージ0。" + incomingElementNote
        : attackMessage + regenNote +
          (hpDamage > 0 ? " HP -" + hpDamage + "。" : " HPへのダメージは0！") +
          piercingNote + incomingElementNote + (incomingGearNotes ? " [" + incomingGearNotes + "]" : "") +
          (elementalBurnTick > 0 ? " 燃焼ダメージ +" + elementalBurnTick + "！" : ""),
      tone: hpDamage > 0 ? "bad" : "good",
    };
  }
  const skillId = getEventSkillId(gameState, event);
  const skill = typeof skillId === "string" &&
    Object.hasOwn(SKILL_DEFINITIONS, skillId)
    ? SKILL_DEFINITIONS[skillId]
    : null;
  if (skill && event.characterId && skill.characterId !== event.characterId) {
    return { ignored: true, reason: "skill-not-for-character" };
  }
  if (!skill || skill.passive === true || !Array.isArray(gameState.equippedSkillIds) ||
      !gameState.equippedSkillIds.includes(skillId)) {
    return { ignored: true, reason: "skill-not-equipped" };
  }

  const wordDifficulty = event.wordDifficulty === undefined ? 1 : event.wordDifficulty;
  if (!Number.isInteger(wordDifficulty) ||
      !Object.hasOwn(WORD_DIFFICULTY_DEFINITIONS, wordDifficulty)) {
    return { ignored: true, reason: "invalid-word-difficulty" };
  }

  const skillLevel = gameState.skillLevels?.[skillId] ?? skill.startingLevel ?? 1;
  const isEvolved = gameState.evolvedSkillIds?.includes(skillId) === true;
  const skillEffect = getSkillEffectForLevel(skillId, skillLevel, isEvolved);
  const skillNote = "「" + getSkillDisplayName(skillId, isEvolved) + "」！";
  const activeCharacterId = event.characterId ?? skill.characterId;
  const isGouSwordsman = activeCharacterId === "gou-swordsman";
  const isRegenKnight = activeCharacterId === "regen-knight";
  const isShadowBlade = activeCharacterId === "shadow-blade";
  const shadowSpecialAbility = isShadowBlade
    ? getCharacterSpecialAbility(activeCharacterId)
    : null;
  const goukiState = isGouSwordsman ? normalizeGoukiState(event.goukiState) : createInitialGoukiState();
  const regenState = isRegenKnight ? normalizeRegenState(event.regenState) : createInitialRegenState();
  const shadowState = isShadowBlade
    ? normalizeShadowState(event.shadowState)
    : createInitialShadowState();
  const elementalPassiveId = isElementalMage
    ? gameState.equippedSkillIds.find((id) => SKILL_DEFINITIONS[id]?.passive === true &&
        SKILL_DEFINITIONS[id]?.characterId === "elemental-mage")
    : null;
  const elementalPassive = elementalPassiveId
    ? getSkillEffectForLevel(elementalPassiveId, gameState.skillLevels?.[elementalPassiveId] ?? 1,
        gameState.evolvedSkillIds?.includes(elementalPassiveId) === true)
    : null;
  let elementalStateAfterSkill = elementalStateAtStart;
  let elementalCombo = null;
  let elementalComboPair = null;
  if (isElementalMage && skillEffect?.type === "elemental-magic") {
    const reaction = applyElementalAttribute(elementalStateAfterSkill, skillEffect.element, {
      sameElementResonance: elementalPassive?.passiveKind === "resonance",
    });
    elementalStateAfterSkill = reaction.state;
    elementalCombo = reaction.combo;
    if (elementalCombo) {
      elementalComboPair = [reaction.previousElement, reaction.nextElement];
    }
  }
  const elementalComboNote = elementalCombo && elementalComboPair
    ? getElementLabel(elementalComboPair[0]) + "＋" +
      getElementLabel(elementalComboPair[1]) + " → " + elementalCombo.name + "！"
    : "";
  if (isElementalMage && skillEffect?.type === "elemental-heal") {
    const healBonus = elementalPassive?.passiveKind === "heal" ? elementalPassive.bonus : 0;
    const healAmount = Math.ceil(gameState.player.maxHp * skillEffect.hpRatio * (1 + healBonus));
    const actualHeal = Math.min(healAmount, gameState.player.maxHp - gameState.player.hp);
    return {
      ignored: false, action: { type: GAME_ACTION.HEAL_PLAYER, amount: healAmount, skillId },
      damageTarget: null, elementalState: elementalStateAfterSkill,
      message: skillNote + "最大HPの " + Math.round(skillEffect.hpRatio * (1 + healBonus) * 100) + "%を回復！HP +" + actualHeal + "。",
      tone: "good",
    };
  }
  if (isElementalMage && skillEffect?.type === "elemental-ward") {
    const earthBonus = skillEffect.element === "earth" && elementalPassive?.passiveKind === "ward"
      ? elementalPassive.bonus : 0;
    const reduction = Math.min(0.6, skillEffect.damageReduction + earthBonus);
    elementalStateAfterSkill = {
      ...elementalStateAfterSkill,
      damageReductionRatio: Math.max(elementalStateAfterSkill.damageReductionRatio, reduction),
      damageReductionHits: Math.max(elementalStateAfterSkill.damageReductionHits, skillEffect.hits),
    };
    return {
      ignored: false, action: null, damageTarget: null,
      elementalState: elementalStateAfterSkill,
      message: skillNote + "次の敵の攻撃 " + skillEffect.hits + " 回を " + Math.round(reduction * 100) + "%軽減！",
      tone: "good",
    };
  }

  if (isRegenKnight && skillEffect?.type === "regen-overhp-gain") {
    const gained = gainRegenOverHp(regenState, skillEffect.amount, getRegenOverHpCap(gameState));
    return {
      ignored: false,
      action: null,
      damageTarget: null,
      regenState: gained.state,
      regenOverHpGained: gained.gained,
      message: skillNote + (gained.gained > 0
        ? "オーバーHPを " + gained.gained + " 獲得！現在 " + gained.state.overHp + "。"
        : "オーバーHPは上限に達している！"),
      tone: "good",
    };
  }

  if (skillEffect?.type === "gouki-charge" || skillEffect?.type === "gouki-low-hp-charge") {
    const remainingHpRatio = gameState.player.maxHp > 0
      ? Math.min(1, Math.max(0, gameState.player.hp / gameState.player.maxHp)) : 1;
    const lowHpRatio = 1 - remainingHpRatio;
    const baseAmount = skillEffect.type === "gouki-charge"
      ? skillEffect.amount
      : skillEffect.baseAmount + Math.floor(skillEffect.missingHpBonus * lowHpRatio);
    const gained = gainGouki(goukiState, baseAmount);
    return {
      ignored: false, action: null, damageTarget: null, goukiState: gained.state,
      goukiGained: gained.gained,
      message: skillNote + "ダメージを与えず轟気を " + gained.gained + " 個獲得！現在 " + gained.state.stacks + " 個。",
      tone: "good",
    };
  }

  if (skillEffect?.type === "gouki-limit-break") {
    const nextState = setNextGoukiGainMultiplier(goukiState, skillEffect.multiplier);
    return {
      ignored: false, action: null, damageTarget: null, goukiState: nextState,
      message: skillNote + "次に獲得する轟気が ×" + skillEffect.multiplier + " になる！",
      tone: "good",
    };
  }

  if (skillEffect?.type === "gouki-defense") {
    const spent = spendGouki(goukiState, skillEffect.consumeAmount);
    if (!spent.success) return {
      ignored: true, reason: "insufficient-gouki", required: skillEffect.consumeAmount, available: goukiState.stacks,
    };
    return {
      ignored: false, action: {
        type: GAME_ACTION.APPLY_DEFENSE_BUFF, bonus: skillEffect.bonus, hits: skillEffect.hits, skillId,
      }, damageTarget: null, goukiState: spent.state, goukiSpent: spent.spent,
      message: skillNote + "轟気を " + spent.spent + " 個防御力に変換！防御 +" + skillEffect.bonus + " が " + skillEffect.hits + " 回続く。",
      tone: "good",
    };
  }

  if (skillEffect?.type === "heal") {
    const scaledHeal = Math.ceil(gameState.player.maxHp * (skillEffect.hpRatio ?? 0));
    const healAmount = Math.max(skillEffect.amount ?? 0, scaledHeal);
    const actualHeal = Math.min(healAmount, gameState.player.maxHp - gameState.player.hp);
    return {
      ignored: false,
      action: { type: GAME_ACTION.HEAL_PLAYER, amount: healAmount, skillId },
      damageTarget: null,
      message: actualHeal > 0
        ? skillNote + "HPを " + actualHeal + " 回復！"
        : skillNote + "HPは満タンだ！",
      tone: "good",
    };
  }

  if (skillEffect?.type === "defense") {
    return {
      ignored: false,
      action: {
        type: GAME_ACTION.APPLY_DEFENSE_BUFF,
        bonus: skillEffect.bonus,
        hits: skillEffect.hits,
        skillId,
      },
      damageTarget: null,
      message: skillNote + "防御力 +" + skillEffect.bonus +
        "！次の敵の攻撃 " + skillEffect.hits + "回を軽減するよ。",
      tone: "good",
    };
  }

  if (skillEffect?.type === "attack-buff") {
    return {
      ignored: false,
      action: {
        type: GAME_ACTION.APPLY_ATTACK_BUFF,
        multiplier: skillEffect.multiplier,
        uses: skillEffect.uses,
        skillId,
      },
      damageTarget: null,
      message: skillNote + "攻撃倍率 ×" + skillEffect.multiplier +
        "！次の攻撃 " + skillEffect.uses + "回が強化されるよ。",
      tone: "good",
    };
  }
  if (isShadowBlade && skillEffect?.type === "shadow-focus") {
    const focusedState = setShadowNextAttackBonus(
      shadowState,
      skillEffect.criticalRateBonus,
    );
    return {
      ignored: false,
      action: null,
      damageTarget: null,
      shadowState: focusedState,
      shadowCriticalRate: Math.min(80,
        getShadowCriticalRate(focusedState) + focusedState.nextAttackCriticalBonus),
      message: skillNote + "次の攻撃の会心率が +" +
        skillEffect.criticalRateBonus + "%！次の攻撃に集中する。",
      tone: "good",
    };
  }

  const effects = getEnemyAbilityEffects(gameState.enemy);
  let goukiAfterAttack = null;
  let goukiSpent = 0;
  let goukiGained = 0;
  let goukiAttackMultiplier = 1;
  let regenAttackMultiplier = 1;
  let regenDrainRatio = 0;
  let regenAfterAttack = null;
  let regenDrained = 0;
  let regenHpHealed = 0;
  let regenOverHpGained = 0;
  if (isRegenKnight && skillEffect?.type === "regen-overhp-attack") {
    const maxHp = Math.max(1, gameState.player.maxHp);
    const overHpRatio = Math.min(2, regenState.overHp / maxHp);
    regenAttackMultiplier = 1 + overHpRatio * skillEffect.bonusAtFullOverHp;
  }
  if (isRegenKnight && skillEffect?.type === "regen-drain-attack") {
    regenDrainRatio = getRegenDrainRatio(gameState, skillEffect.drainRatio);
  }
  let breakGuard = skillEffect?.breakGuard === true;
  const isGoukiAttack = isGouSwordsman;
  if (isGoukiAttack) {
    const passiveSkills = gameState.equippedSkillIds
      .filter((id) => SKILL_DEFINITIONS[id]?.passive === true);
    const breakerId = passiveSkills.find((id) => SKILL_DEFINITIONS[id]?.effect?.type === "gouki-passive-breaker");
    const resonanceId = passiveSkills.find((id) => SKILL_DEFINITIONS[id]?.effect?.type === "gouki-passive-resonance");
    if (breakerId) {
      const passive = getSkillEffectForLevel(breakerId, gameState.skillLevels?.[breakerId] ?? 1,
        gameState.evolvedSkillIds?.includes(breakerId) === true);
      if (goukiState.stacks >= passive.threshold && (gameState.enemy.isBoss || gameState.enemy.isMiniBoss)) {
        breakGuard = true;
        goukiAttackMultiplier *= passive.damageMultiplier;
      }
    }
    if (resonanceId) {
      const passive = getSkillEffectForLevel(resonanceId, gameState.skillLevels?.[resonanceId] ?? 1,
        gameState.evolvedSkillIds?.includes(resonanceId) === true);
      if (goukiState.stacks >= passive.highThreshold) goukiAttackMultiplier *= passive.highDamageMultiplier;
      else if (goukiState.stacks >= passive.threshold) goukiAttackMultiplier *= passive.damageMultiplier;
    }
    if (skillEffect?.type === "gouki-consume-attack") {
      const spent = spendGouki(goukiState, skillEffect.consumeAmount);
      if (!spent.success) return {
        ignored: true, reason: "insufficient-gouki", required: skillEffect.consumeAmount, available: goukiState.stacks,
      };
      goukiSpent = spent.spent;
      goukiAfterAttack = spent.state;
      goukiAttackMultiplier *= 1 + goukiSpent * skillEffect.bonusPerStack;
      breakGuard ||= skillEffect.breakGuard;
    } else if (skillEffect?.type === "gouki-consume-all") {
      const spent = spendAllGouki(goukiState);
      if (!spent.success) return {
        ignored: true, reason: "insufficient-gouki", required: 1, available: goukiState.stacks,
      };
      goukiSpent = spent.spent;
      goukiAfterAttack = spent.state;
      goukiAttackMultiplier *= 1 + goukiSpent * skillEffect.bonusPerStack;
      breakGuard ||= skillEffect.breakGuard;
    } else if (skillEffect?.type === "gouki-attack") {
      const gained = gainGouki(goukiState, skillEffect.gainAmount);
      goukiAfterAttack = gained.state;
      goukiGained = gained.gained;
    }
  }
  const isSpecialEnemy = gameState.enemy.isBoss || gameState.enemy.isMiniBoss;
  const hasGuardAbility = gameState.enemy.abilities?.includes("guard") === true;
  const breaksBossGuard = isGoukiAttack && breakGuard && isSpecialEnemy && hasGuardAbility;
  const activeAttackMultiplier = gameState.battleEffects?.attackUsesRemaining > 0
    ? gameState.battleEffects.attackMultiplier : 1;
  const learningModeDamageMultiplier = Number.isFinite(event.learningModeDamageMultiplier) &&
    event.learningModeDamageMultiplier >= 1 && event.learningModeDamageMultiplier <= 2
      ? event.learningModeDamageMultiplier : 1;
  const equipmentElements = getEquipmentElementalBonuses(gameState.inventory?.equipment);
  const isMagicAttack = skillEffect?.type === "magic" || skillEffect?.type === "elemental-magic";
  const attackElement = skillEffect?.element ?? skill?.element ??
    (isMagicAttack ? null : equipmentElements.attackElement);
  const goukiMultiplier = isGouSwordsman
    ? getGoukiAbilityMultiplier(goukiState.stacks) : 1;
  const offensivePower = (isMagicAttack
    ? positivePower(gameState.player.magicPower)
    : positivePower(gameState.player.attackPower)) * goukiMultiplier;
  const elementalMatchup = getElementalMatchup(attackElement, gameState.enemy);
  const elementalAttackBonus = attackElement ? equipmentElements.attackBonus[attackElement] ?? 0 : 0;
  const equipmentElementBonus = attackElement
    ? equipmentEffects.elementalDamageBonus +
      (gameState.enemy.elementalWeakness === attackElement
        ? equipmentEffects.weaknessDamageBonus : 0) +
      (attackElement === "wind" ? equipmentEffects.windDamageBonus : 0)
    : 0;
  const elementalAttackMultiplier = attackElement
    ? (1 + elementalAttackBonus + equipmentElementBonus) * elementalMatchup.multiplier : 1;
  let elementalDefenseDownMultiplier = 1;
  if (isElementalMage && elementalStateAfterSkill.enemyDefenseDownHits > 0) {
    elementalDefenseDownMultiplier += elementalStateAfterSkill.enemyDefenseDownRatio;
    const remaining = elementalStateAfterSkill.enemyDefenseDownHits - 1;
    elementalStateAfterSkill = {
      ...elementalStateAfterSkill,
      enemyDefenseDownHits: remaining,
      enemyDefenseDownRatio: remaining > 0 ? elementalStateAfterSkill.enemyDefenseDownRatio : 0,
    };
  }
  const windPassiveBonus = isElementalMage && skillEffect?.element === "wind" &&
    skillEffect?.hitCount > 1 && elementalPassive?.passiveKind === "multi-hit"
    ? elementalPassive.bonus : 0;
  const elementalDamageMultiplier = elementalDefenseDownMultiplier * (1 + windPassiveBonus);
  const elementalComboDamageMultiplier = (elementalCombo?.damageMultiplier ?? 1) *
    (elementalCombo?.sameElementResonance && elementalPassive?.passiveKind === "resonance"
      ? 1 + elementalPassive.bonus : 1);
  const baseDamage = Math.ceil(
    offensivePower *
    (skillEffect?.damageMultiplier ?? skill?.damageMultiplier ?? 1) *
    activeAttackMultiplier *
    equipmentEffects.damageMultiplier *
    elementalAttackMultiplier *
    elementalComboDamageMultiplier *
    goukiAttackMultiplier *
    regenAttackMultiplier * elementalDamageMultiplier * learningModeDamageMultiplier,
  );
  const guardReduction = breaksBossGuard
    ? (ENEMY_ABILITY_DEFINITIONS.guard?.damageReduction ?? 0) : 0;
  const effectiveDamageReduction = Math.max(0, effects.damageReduction - guardReduction);
  let amount = Math.max(1, baseDamage - effectiveDamageReduction);
  let elementalCriticalCount = 0;
  if (isElementalMage && elementalCombo) {
    if (elementalCombo.damageReductionRatio > 0 && elementalCombo.damageReductionHits > 0) {
      elementalStateAfterSkill = {
        ...elementalStateAfterSkill,
        damageReductionRatio: Math.max(
          elementalStateAfterSkill.damageReductionRatio,
          elementalCombo.damageReductionRatio,
        ),
        damageReductionHits: Math.max(
          elementalStateAfterSkill.damageReductionHits,
          elementalCombo.damageReductionHits,
        ),
      };
    }
  }

  if (isElementalMage && skillEffect?.type === "elemental-magic") {
    const hitCount = Math.max(1, Math.min(8, skillEffect.hitCount ?? 1));
    const criticalBonus = elementalPassive?.passiveKind === "critical" ? elementalPassive.bonus : 0;
    const criticalChance = Math.min(0.8,
      skillEffect.criticalChance + (elementalCombo?.criticalChanceBonus ?? 0));
    const criticalDamageMultiplier = criticalChance > 0
      ? skillEffect.criticalMultiplier * (1 + equipmentEffects.criticalDamageBonus +
        criticalBonus + (elementalCombo?.criticalDamageBonus ?? 0))
      : 1;
    amount = 0;
    for (let hitIndex = 0; hitIndex < hitCount; hitIndex += 1) {
      const critical = criticalChance > 0 && rollChance(random, criticalChance);
      if (critical) elementalCriticalCount += 1;
      const hitDamage = Math.max(1, Math.ceil(baseDamage * (critical ? criticalDamageMultiplier : 1)) - effectiveDamageReduction);
      amount += hitDamage;
    }
    const comboBurnRatio = elementalCombo?.burnRatio ?? 0;
    if (skillEffect.burnRatio > 0 || comboBurnRatio > 0) {
      const burnBonus = elementalPassive?.passiveKind === "burn" ? elementalPassive.bonus : 0;
      const burnRatio = Math.min(0.75, skillEffect.burnRatio + comboBurnRatio + burnBonus);
      elementalStateAfterSkill = {
        ...elementalStateAfterSkill,
        burnDamage: Math.max(elementalStateAfterSkill.burnDamage, Math.ceil(amount * burnRatio)),
        burnTurns: Math.max(elementalStateAfterSkill.burnTurns,
          skillEffect.burnTurns ?? 0, elementalCombo?.burnTurns ?? 0),
      };
    }
    const comboDefenseDown = elementalCombo?.enemyDefenseDownRatio ?? 0;
    if (skillEffect.enemyDefenseDownRatio > 0 || comboDefenseDown > 0) {
      elementalStateAfterSkill = {
        ...elementalStateAfterSkill,
        enemyDefenseDownRatio: Math.min(0.65,
          skillEffect.enemyDefenseDownRatio + comboDefenseDown),
        enemyDefenseDownHits: Math.max(
          skillEffect.enemyDefenseDownHits ?? 0,
          elementalCombo?.enemyDefenseDownHits ?? 0,
        ),
      };
    }
  }
  let shadowAfterAttack = null;
  let shadowCriticalRate = null;
  let shadowHeavyRate = null;
  let shadowHitResults = null;
  let shadowAttackBonus = 0;
  let shadowHpHealed = 0;
  if (isShadowBlade && skillEffect?.type === "shadow-attack") {
    const passiveId = gameState.equippedSkillIds.find((id) =>
      SKILL_DEFINITIONS[id]?.passive === true &&
      SKILL_DEFINITIONS[id]?.characterId === "shadow-blade"
    );
    const passiveEffect = passiveId
      ? getSkillEffectForLevel(
        passiveId,
        gameState.skillLevels?.[passiveId] ?? 1,
        gameState.evolvedSkillIds?.includes(passiveId) === true,
      )
      : null;
    shadowCriticalRate = Math.min(
      80,
      getShadowCriticalRate(shadowState) + shadowState.nextAttackCriticalBonus + equipmentEffects.criticalRateBonus,
    );
    shadowHeavyRate = getShadowHeavyRate(
      shadowCriticalRate,
      skillEffect.baseHeavyRate,
      passiveEffect?.heavyRateBonus ?? 0,
    );
    const instinctBonus = passiveEffect?.type === "shadow-instinct-passive"
      ? getShadowStreakAttackBonus(
        shadowState, passiveEffect.damageBonusPerCorrectWord, passiveEffect.maxDamageBonus,
      )
      : 0;
    const floorCriticalBonus = passiveEffect?.type === "shadow-floor-critical-passive"
      ? getShadowFloorAttackBonus(
        shadowState, passiveEffect.damageBonusPerCritical, passiveEffect.maxDamageBonus,
      )
      : 0;
    const criticalRateBonus = Math.max(
      0, shadowCriticalRate - SHADOW_BASE_CRITICAL_RATE,
    ) * (skillEffect.damageBonusPerCriticalRatePoint ?? 0);
    shadowAttackBonus = Math.min(2, instinctBonus + floorCriticalBonus + criticalRateBonus);
    const shadowBaseDamageMultiplier = 1 + shadowAttackBonus;
    const hitCount = Math.max(1, Math.min(10, skillEffect.hitCount ?? 1));
    shadowHitResults = [];
    amount = 0;
    for (let hitIndex = 0; hitIndex < hitCount; hitIndex += 1) {
      const critical = rollChance(random, shadowCriticalRate / 100);
      const heavy = critical && rollChance(random, shadowHeavyRate);
      const multiplier = heavy
        ? skillEffect.heavyMultiplier * (1 + equipmentEffects.criticalDamageBonus)
        : critical
          ? skillEffect.criticalMultiplier * (1 + equipmentEffects.criticalDamageBonus)
          : 1;
      const hitDamage = Math.max(
        1,
        Math.ceil(baseDamage * shadowBaseDamageMultiplier * multiplier) - effectiveDamageReduction,
      );
      amount += hitDamage;
      shadowHitResults.push({ damage: hitDamage, critical, heavy });
    }
    if (shadowSpecialAbility?.id === "shadow-critical-heal") {
      const criticalDamage = shadowHitResults
        .filter((hit) => hit.critical)
        .reduce((sum, hit) => sum + hit.damage, 0);
      const missingHp = Math.max(0, gameState.player.maxHp - gameState.player.hp);
      shadowHpHealed = Math.min(
        missingHp,
        Math.floor(criticalDamage * shadowSpecialAbility.healRatio),
      );
    }
    shadowAfterAttack = registerShadowCriticalHits(
      consumeShadowNextAttackBonus(shadowState),
      shadowHitResults.filter((hit) => hit.critical).length,
    );
  }
  if (isRegenKnight && regenDrainRatio > 0) {
    regenDrained = Math.max(1, Math.floor(amount * regenDrainRatio));
    const missingHp = Math.max(0, gameState.player.maxHp - gameState.player.hp);
    regenHpHealed = Math.min(missingHp, regenDrained);
    const overflow = regenDrained - regenHpHealed;
    const gained = gainRegenOverHp(regenState, overflow, getRegenOverHpCap(gameState));
    regenAfterAttack = gained.state;
    regenOverHpGained = gained.gained;
  }
  const outgoingElementNote = attackElement
    ? "（" + getElementLabel(attackElement) + "属性" +
      (elementalMatchup.label ? "・" + elementalMatchup.label : "") +
      (elementalAttackBonus > 0 ? "・装備効果 +" + Math.round(elementalAttackBonus * 100) + "%" : "") + "）"
    : "";
  const guardAbility = (gameState.enemy.abilities ?? []).map((id)=>ENEMY_ABILITY_DEFINITIONS[id]).find((ability)=>ability?.damageReduction>0);
  const abilityNote = guardAbility && !breaksBossGuard ? "（"+guardAbility.name+"でダメージ軽減）" : "";
  const extraActions = breaksBossGuard ? [{ type: GAME_ACTION.BREAK_ENEMY_GUARD }] : [];
  const elementalComboHeal = isElementalMage && elementalCombo?.healRatio > 0
    ? Math.min(
      Math.max(0, gameState.player.maxHp - gameState.player.hp),
      Math.ceil(gameState.player.maxHp * elementalCombo.healRatio),
    )
    : 0;
  if (elementalComboHeal > 0) {
    extraActions.push({ type: GAME_ACTION.HEAL_PLAYER, amount: elementalComboHeal, skillId });
  }
  if (regenHpHealed > 0) {
    extraActions.push({ type: GAME_ACTION.HEAL_PLAYER, amount: regenHpHealed, skillId });
  }
  if (shadowHpHealed > 0) {
    extraActions.push({ type: GAME_ACTION.HEAL_PLAYER, amount: shadowHpHealed, skillId });
  }
  const goukiNotes = [
    goukiSpent > 0 ? "轟気 -" + goukiSpent + " 個" : "",
    goukiGained > 0 ? "轟気 +" + goukiGained + " 個" : "",
    goukiAttackMultiplier > 1 ? "轟気技倍率 ×" + goukiAttackMultiplier.toFixed(2) : "",
    breaksBossGuard ? "ボスの防御ギミックを破壊！" : "",
  ].filter(Boolean).join(" · ");
  const regenNotes = [
    regenAttackMultiplier > 1
      ? "オーバーHPで威力 ×" + regenAttackMultiplier.toFixed(2)
      : "",
    regenDrained > 0 ? "ドレイン +" + regenHpHealed + " HP" : "",
    regenOverHpGained > 0 ? "オーバーHP +" + regenOverHpGained : "",
  ].filter(Boolean).join(" · ");
  const shadowCriticalCount = shadowHitResults?.filter((hit) => hit.critical).length ?? 0;
  const shadowHeavyCount = shadowHitResults?.filter((hit) => hit.heavy).length ?? 0;
  const shadowNotes = shadowHitResults
    ? [
      shadowHeavyCount > 0 ? "会心の重撃 ×" + shadowHeavyCount + "！" : "",
      shadowCriticalCount > 0 && shadowHeavyCount === 0
        ? "会心の一撃 ×" + shadowCriticalCount + "！" : "",
      shadowHitResults.length > 1 ? hitCountLabel(shadowHitResults.length) : "",
      "会心率 " + shadowCriticalRate + "%",
      "重撃率 " + Math.round(shadowHeavyRate * 100) + "%（会心時）",
      shadowAttackBonus > 0
        ? "蓄積火力 +" + Math.round(shadowAttackBonus * 100) + "%" : "",
      "階層内の会心累計 " + (shadowAfterAttack?.floorCriticalHits ?? shadowState.floorCriticalHits) + "回",
      shadowHpHealed > 0 ? "会心吸命 +" + shadowHpHealed + " HP" : "",
    ].filter(Boolean).join(" · ")
    : "";
  return {
    ignored:false,
    ...(extraActions.length > 0 ? { extraActions } : {}),
    ...(goukiAfterAttack ? { goukiState: goukiAfterAttack, goukiSpent, goukiGained } : {}),
    ...(regenAfterAttack ? { regenState: regenAfterAttack, regenDrained, regenHpHealed, regenOverHpGained } : {}),
    ...(shadowAfterAttack ? {
      shadowState: shadowAfterAttack, shadowCriticalRate, shadowHeavyRate, shadowHitResults,
      shadowAttackBonus, shadowHpHealed,
    } : {}),
    ...(isElementalMage ? { elementalState: elementalStateAfterSkill } : {}),
    ...(elementalCombo && elementalComboPair
      ? { elementalCombo, elementalComboPair }
      : {}),
    action: {
      type: GAME_ACTION.DAMAGE_ENEMY,
      amount,
      consumeAttackBuff: activeAttackMultiplier > 1,
    },
    damageTarget:"enemy",
    damage:amount,
    message:skillNote + "単語完成！難易度Lv."+wordDifficulty+"。"+gameState.enemy.name+"に"+amount+"ダメージ！"+outgoingElementNote+
      (activeAttackMultiplier > 1 ? " 攻撃強化が発動！" : "") + abilityNote +
      (goukiNotes ? " [" + goukiNotes + "]" : "") +
      (regenNotes ? " [" + regenNotes + "]" : "") +
      (shadowNotes ? " [" + shadowNotes + "]" : "") +
      (isElementalMage ? (elementalComboNote
        ? "【" + (elementalCombo?.sameElementResonance ? "属性共鳴：" : "属性合成：") + elementalComboNote + "】 "
        : "") +
        (elementalStateAfterSkill.previousElement
          ? "次の合成待機：" + getElementLabel(elementalStateAfterSkill.previousElement) + "。"
          : elementalCombo ? "属性合成待機をリセット。 " : "") +
        (elementalComboHeal > 0 ? "合成回復 +" + elementalComboHeal + " HP。 " : "") +
        (elementalCombo?.damageReductionHits > 0
          ? "次の敵攻撃を" + Math.round(elementalCombo.damageReductionRatio * 100) +
            "%軽減（" + elementalCombo.damageReductionHits + "回）。 " : "") +
        (elementalCriticalCount > 0 ? "会心 " + elementalCriticalCount + "回。" : "") : ""),
    tone:"good",
  };

}

/**
 * Preview a word-complete event without applying actions or mutating combat state.
 * Damage bounds are calculated by running the real resolver with critical rolls
 * forced off and on. Difficulty variants cover word-based skill conditions.
 */
export function previewCombatEvent(gameState, event, { wordDifficulties } = {}) {
  const requestedDifficulties = Array.isArray(wordDifficulties)
    ? wordDifficulties
    : [event?.wordDifficulty ?? 1];
  const difficulties = [...new Set(requestedDifficulties.filter((difficulty) =>
    Number.isInteger(difficulty) && Object.hasOwn(WORD_DIFFICULTY_DEFINITIONS, difficulty)
  ))].sort((a, b) => a - b);

  if (difficulties.length === 0) {
    return { kind: "unavailable", reason: "no-word-difficulty" };
  }

  const outcomes = [];
  for (const wordDifficulty of difficulties) {
    for (const randomValue of [0.999999, 0]) {
      const resolution = resolveCombatEvent(
        gameState,
        { ...event, wordDifficulty },
        { random: () => randomValue },
      );
      outcomes.push({ wordDifficulty, resolution });
    }
  }

  const damageOutcomes = outcomes.filter(({ resolution }) =>
    !resolution.ignored &&
    resolution.damageTarget === "enemy" &&
    Number.isFinite(resolution.damage)
  );
  if (damageOutcomes.length > 0) {
    const damages = damageOutcomes.map(({ resolution }) => resolution.damage);
    const conditional = outcomes.some(({ resolution }) =>
      resolution.ignored || resolution.damageTarget !== "enemy"
    );
    return {
      kind: "damage",
      minDamage: conditional ? 0 : Math.min(...damages),
      maxDamage: Math.max(...damages),
      conditional,
      wordDifficulties: Object.freeze(difficulties),
    };
  }

  const healOutcomes = outcomes
    .map(({ resolution }) => resolution.action?.type === GAME_ACTION.HEAL_PLAYER
      ? Math.min(
        resolution.action.amount,
        Math.max(0, (gameState.player?.maxHp ?? 0) - (gameState.player?.hp ?? 0)),
      )
      : null)
    .filter((amount) => amount !== null);
  if (healOutcomes.length > 0) {
    const conditional = outcomes.some(({ resolution }) =>
      resolution.ignored || resolution.action?.type !== GAME_ACTION.HEAL_PLAYER
    );
    return {
      kind: "heal",
      minHeal: conditional ? 0 : Math.min(...healOutcomes),
      maxHeal: Math.max(...healOutcomes),
      conditional,
      wordDifficulties: Object.freeze(difficulties),
    };
  }

  const availableOutcome = outcomes.find(({ resolution }) => !resolution.ignored);
  if (!availableOutcome) {
    return {
      kind: "unavailable",
      reason: outcomes[0]?.resolution.reason ?? "combat-preview-unavailable",
    };
  }
  return {
    kind: "effect",
    message: availableOutcome.resolution.message ?? "",
    wordDifficulties: Object.freeze(difficulties),
  };
}

/**
 * Stateful adapter that applies each word event at most once.
 * Events must carry a stable eventId supplied by the word-battle engine.
 */
export function createCombatController(store, {
  random = Math.random,
  getCharacterId = null,
  getGoukiState = null,
  setGoukiState = null,
  getRegenState = null,
  setRegenState = null,
  getShadowState = null,
  setShadowState = null,
  getElementalState = null,
  setElementalState = null,
  getFloorKey = null,
} = {}) {
  if (
    !store ||
    typeof store.getState !== "function" ||
    typeof store.dispatch !== "function"
  ) {
    throw new TypeError("combat controllerにはgame storeが必要です。");
  }

  if (typeof random !== "function" ||
      (getCharacterId !== null && typeof getCharacterId !== "function") ||
      (getGoukiState !== null && typeof getGoukiState !== "function") ||
      (setGoukiState !== null && typeof setGoukiState !== "function") ||
      (getRegenState !== null && typeof getRegenState !== "function") ||
      (setRegenState !== null && typeof setRegenState !== "function") ||
      (getShadowState !== null && typeof getShadowState !== "function") ||
      (setShadowState !== null && typeof setShadowState !== "function") ||
      (getElementalState !== null && typeof getElementalState !== "function") ||
      (setElementalState !== null && typeof setElementalState !== "function") ||
      (getFloorKey !== null && typeof getFloorKey !== "function")) {
    throw new TypeError("combat controllerには乱数関数が必要です。");
  }

  const processedEventIds = new Set();
  let localShadowState = createInitialShadowState();
  let localElementalState = createInitialElementalState();
  let equipmentWordStreak = 0;
  let previousFloorKey = null;

  return {
    preview(event, { wordDifficulties } = {}) {
      const previousState = store.getState();
      const floorKey = typeof getFloorKey === "function" ? getFloorKey() : null;
      let previewWordStreak = equipmentWordStreak;
      if (floorKey !== null && floorKey !== undefined &&
          previousFloorKey !== null && floorKey !== previousFloorKey) {
        previewWordStreak = 0;
      }
      if (event?.type === COMBAT_EVENT.WRONG) previewWordStreak = 0;
      else if (event?.type === COMBAT_EVENT.WORD_COMPLETE) {
        previewWordStreak = Math.min(20, previewWordStreak + 1);
      }

      const activeCharacterId = typeof getCharacterId === "function"
        ? getCharacterId() : null;
      let nextShadowState = activeCharacterId === "shadow-blade"
        ? normalizeShadowState(typeof getShadowState === "function"
          ? getShadowState() : localShadowState)
        : createInitialShadowState();
      if (activeCharacterId === "shadow-blade" &&
          event?.type === COMBAT_EVENT.WORD_COMPLETE) {
        nextShadowState = registerShadowWordComplete(nextShadowState);
      }

      const previewEvent = {
        ...event,
        equipmentWordStreak: previewWordStreak,
        ...(activeCharacterId ? { characterId: activeCharacterId } : {}),
        ...(activeCharacterId === "gou-swordsman" && typeof getGoukiState === "function"
          ? { goukiState: getGoukiState() } : {}),
        ...(activeCharacterId === "regen-knight" && typeof getRegenState === "function"
          ? { regenState: getRegenState() } : {}),
        ...(activeCharacterId === "shadow-blade" ? { shadowState: nextShadowState } : {}),
        ...(activeCharacterId === "elemental-mage" ? {
          elementalState: normalizeElementalState(
            typeof getElementalState === "function" ? getElementalState() : localElementalState,
          ),
        } : {}),
      };
      return previewCombatEvent(previousState, previewEvent, { wordDifficulties });
    },

    handle(event) {
      if (!event || typeof event.eventId !== "string" || event.eventId === "") {
        return { ignored: true, reason: "event-id-missing" };
      }
      if (processedEventIds.has(event.eventId)) {
        return { ignored: true, duplicate: true, reason: "event-already-processed" };
      }

      const previousState = store.getState();
      const floorKey = typeof getFloorKey === "function" ? getFloorKey() : null;
      if (floorKey !== null && floorKey !== undefined) {
        if (previousFloorKey !== null && floorKey !== previousFloorKey) equipmentWordStreak = 0;
        previousFloorKey = floorKey;
      }
      if (event.type === COMBAT_EVENT.WRONG) equipmentWordStreak = 0;
      else if (event.type === COMBAT_EVENT.WORD_COMPLETE) {
        equipmentWordStreak = Math.min(20, equipmentWordStreak + 1);
      }
      const activeCharacterId = typeof getCharacterId === "function" ? getCharacterId() : null;
      let nextShadowState = activeCharacterId === "shadow-blade"
        ? normalizeShadowState(typeof getShadowState === "function"
          ? getShadowState() : localShadowState)
        : createInitialShadowState();
      if (activeCharacterId === "shadow-blade" && event.type === COMBAT_EVENT.WRONG) {
        nextShadowState = registerShadowMistake(nextShadowState);
      } else if (activeCharacterId === "shadow-blade" &&
          event.type === COMBAT_EVENT.WORD_COMPLETE) {
        nextShadowState = registerShadowWordComplete(nextShadowState);
      }
      const combatEvent = {
        ...event,
        equipmentWordStreak,
        ...(activeCharacterId ? { characterId: activeCharacterId } : {}),
        ...(activeCharacterId === "gou-swordsman" && typeof getGoukiState === "function"
          ? { goukiState: getGoukiState() } : {}),
        ...(activeCharacterId === "regen-knight" && typeof getRegenState === "function"
          ? { regenState: getRegenState() } : {}),
        ...(activeCharacterId === "shadow-blade" ? { shadowState: nextShadowState } : {}),
        ...(activeCharacterId === "elemental-mage" ? {
          elementalState: normalizeElementalState(
            typeof getElementalState === "function" ? getElementalState() : localElementalState,
          ),
        } : {}),
      };
      const resolution = resolveCombatEvent(previousState, combatEvent, { random });
      if (resolution.ignored) return resolution;

      const extraActions = [...(resolution.extraActions ?? [])];
      if (event.type === COMBAT_EVENT.WORD_COMPLETE) {
        const equipmentEffects = getEquipmentSpecialEffects(previousState.inventory?.equipment, {
          wordStreak: equipmentWordStreak,
          hp: previousState.player.hp,
          maxHp: previousState.player.maxHp,
        });
        const wordHeal = Math.ceil(previousState.player.maxHp * equipmentEffects.wordHealRatio);
        if (wordHeal > 0) extraActions.push({ type: GAME_ACTION.HEAL_PLAYER, amount: wordHeal });
      }
      processedEventIds.add(event.eventId);
      if (resolution.goukiState && typeof setGoukiState === "function") {
        setGoukiState(resolution.goukiState);
      }
      if (resolution.regenState && typeof setRegenState === "function") {
        setRegenState(normalizeRegenState(resolution.regenState));
      }
      if (activeCharacterId === "shadow-blade") {
        localShadowState = normalizeShadowState(resolution.shadowState ?? nextShadowState);
        if (typeof setShadowState === "function") setShadowState(localShadowState);
      }
      if (activeCharacterId === "elemental-mage") {
        localElementalState = normalizeElementalState(resolution.elementalState ?? localElementalState);
        if (typeof setElementalState === "function") setElementalState(localElementalState);
      }
      for (const extraAction of extraActions) {
        store.dispatch(extraAction);
      }
      if (resolution.action) {
        store.dispatch(resolution.action);
      }

      let state = store.getState();
      if (state.phase === GAME_PHASE.DEFEAT) equipmentWordStreak = 0;
      if (event.type === COMBAT_EVENT.WRONG) {
        store.dispatch({
          type: GAME_ACTION.LOG_EVENT,
          category: "combat",
          message: "文字選択ミス：" + (event.letter || "?"),
        });
      } else if (event.type === COMBAT_EVENT.WORD_COMPLETE) {
        const usedSkillId = getEventSkillId(previousState, combatEvent);
        const skill = usedSkillId ? SKILL_DEFINITIONS[usedSkillId] : null;
        store.dispatch({
          type: GAME_ACTION.LOG_EVENT,
          category: "skill",
          message: (event.japanese ? "「" + event.japanese + "」" : "単語") +
            (event.word ? "（" + event.word + "）" : "") +
            "を完成：" + getSkillDisplayName(
              usedSkillId,
              state.evolvedSkillIds?.includes(usedSkillId) === true,
            ) +
            "・難易度Lv." + (event.wordDifficulty ?? 1),
        });
      }

      let message = resolution.message;
      let tone = resolution.tone;
      let experienceGained = 0;
      let goldGained = 0;
      let levelUps = 0;
      let drops = [];
      if (
        previousState.phase === GAME_PHASE.BATTLE &&
        state.phase === GAME_PHASE.VICTORY
      ) {
        if (activeCharacterId === "regen-knight" && typeof setRegenState === "function") {
          setRegenState(createInitialRegenState());
        }
        if (activeCharacterId === "elemental-mage") {
          localElementalState = clearElementalCombatEffects(localElementalState);
          if (typeof setElementalState === "function") setElementalState(localElementalState);
        }
        const defeatedEnemy = state.enemy;
        experienceGained = defeatedEnemy?.experienceReward ?? 0;
        levelUps = state.player.level - previousState.player.level;
        drops = resolveEnemyDrops(defeatedEnemy?.id, random, {
          isBoss: defeatedEnemy?.isBoss === true,
          isMiniBoss: defeatedEnemy?.isMiniBoss === true,
        });
        for (const drop of drops) {
          store.dispatch({
            type: GAME_ACTION.ADD_ITEM,
            itemId: drop.itemId,
            quantity: drop.quantity,
            sourceLabel: defeatedEnemy.name + "のドロップ",
          });
        }
        goldGained = getEnemyGoldReward(defeatedEnemy);
        if (goldGained > 0) {
          store.dispatch({
            type: GAME_ACTION.ADD_GOLD,
            amount: goldGained,
            sourceLabel: defeatedEnemy.name + "の討伐報酬",
          });
        }
        state = store.getState();
        message = defeatedEnemy.name + "を倒した！ EXP +" + experienceGained +
          "！ ゴールド +" + goldGained + "G！";
        if (levelUps > 0) {
          message += " レベルアップ！ LV." + state.player.level + "になった！";
        }
        if (drops.length > 0) {
          const dropSummary = drops.map(({ itemId, quantity }) =>
            (ITEM_DEFINITIONS[itemId]?.name ?? itemId) + " ×" + quantity
          ).join("、");
          message += " ドロップ！ " + dropSummary + "を手に入れた！";
        }
        tone = "good";
      } else if (state.phase === GAME_PHASE.DEFEAT) {
        if (activeCharacterId === "gou-swordsman" && typeof setGoukiState === "function") {
          setGoukiState(createInitialGoukiState());
        }
        if (activeCharacterId === "regen-knight" && typeof setRegenState === "function") {
          setRegenState(createInitialRegenState());
        }
        if (activeCharacterId === "shadow-blade") {
          localShadowState = createInitialShadowState();
          if (typeof setShadowState === "function") setShadowState(localShadowState);
        }
        if (activeCharacterId === "elemental-mage") {
          localElementalState = createInitialElementalState();
          if (typeof setElementalState === "function") setElementalState(localElementalState);
        }
        message = "HPがなくなった！冒険失敗……";
        tone = "bad";
      }

      return {
        ...resolution,
        experienceGained,
        goldGained,
        levelUps,
        drops,
        message,
        tone,
        state,
      };
    },

    reset() {
      processedEventIds.clear();
    },
  };
}
