import { ITEM_DEFINITIONS, ITEM_SHOP_PRICES, EQUIPMENT_SLOTS, EQUIPMENT_SLOT_LABELS, getEquipmentBonuses, createInitialInventory } from "./items.js";
import { CRAFTING_RECIPES } from "./data/crafting-recipes.js";
import { getEquipmentSpecialEffects } from "./equipment-abilities.js";
import { ENEMY_ABILITY_DEFINITIONS } from "./enemies.js";
import { GAME_CONFIG } from "./game-config.js";
import { isElementId } from "./elements.js";
import {
  SKILL_DEFINITIONS, createInitialSkillLevels, isValidSkillLevels, normalizeSkillLevels, getSkillUpgradeCost,
  createInitialEquippedSkillIds, isValidEquippedSkillIds, SKILL_EQUIP_SLOT_COUNT,
  getSkillEvolutionRecipe, isValidEvolvedSkillIds, normalizeEvolvedSkillIds, getSkillDisplayName,
} from "./skills.js";

/**
 * WORD FALL QUEST - Game state core
 *
 * Owns the overall game flow, combat HP, and basic RPG progression.
 * Letter spawning and word validation remain separate systems.
 */

export const GAME_PHASE = Object.freeze({
  TITLE: "title",
  BATTLE: "battle",
  PAUSED: "paused",
  VICTORY: "victory",
  DEFEAT: "defeat",
});

export const GAME_ACTION = Object.freeze({
  START_BATTLE: "START_BATTLE",
  DAMAGE_PLAYER: "DAMAGE_PLAYER",
  DAMAGE_ENEMY: "DAMAGE_ENEMY",
  BREAK_ENEMY_GUARD: "BREAK_ENEMY_GUARD",
  HEAL_PLAYER: "HEAL_PLAYER",
  APPLY_ATTACK_BUFF: "APPLY_ATTACK_BUFF",
  APPLY_DEFENSE_BUFF: "APPLY_DEFENSE_BUFF",
  USE_ITEM: "USE_ITEM",
  EQUIP_ITEM: "EQUIP_ITEM",
  PREPARE_EQUIPMENT: "PREPARE_EQUIPMENT",
  EQUIP_WEAPON: "EQUIP_WEAPON",
  EQUIP_SHIELD: "EQUIP_SHIELD",
  ADD_ITEM: "ADD_ITEM",
  ADD_GOLD: "ADD_GOLD",
  ADD_EXPERIENCE: "ADD_EXPERIENCE",
  BUY_ITEM: "BUY_ITEM",
  SELL_ITEM: "SELL_ITEM",
  CRAFT_ITEM: "CRAFT_ITEM",
  UPGRADE_SKILL: "UPGRADE_SKILL",
  EVOLVE_SKILL: "EVOLVE_SKILL",
  EQUIP_SKILL: "EQUIP_SKILL",
  SET_EQUIPPED_SKILLS: "SET_EQUIPPED_SKILLS",
  RETURN_TO_TOWN: "RETURN_TO_TOWN",
  PAUSE_BATTLE: "PAUSE_BATTLE",
  RESUME_BATTLE: "RESUME_BATTLE",
  RESET_GAME: "RESET_GAME",
  LOG_EVENT: "LOG_EVENT",
  CLEAR_ACTION_LOG: "CLEAR_ACTION_LOG",
});

export const ACTION_LOG_CATEGORY = Object.freeze({
  BATTLE: "battle",
  COMBAT: "combat",
  SKILL: "skill",
  ITEM: "item",
  EQUIPMENT: "equipment",
  REWARD: "reward",
  PROGRESS: "progress",
  SYSTEM: "system",
});
export const ACTION_LOG_MAX_ENTRIES = 200;
const ACTION_LOG_CATEGORIES = new Set(Object.values(ACTION_LOG_CATEGORY));

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

/** Required EXP is derived from the centralized progression balance. */
export function experienceRequiredForNextLevel(level) {
  if (!isPositiveInteger(level)) {
    throw new TypeError("levelは正の整数にしてください。");
  }
  return level * GAME_CONFIG.progression.experiencePerLevel;
}

function normalizeEnemy(enemy) {
  if (!enemy || typeof enemy !== "object") throw new TypeError("START_BATTLEには敵データが必要です。");
  const { id, name, maxHp } = enemy;
  const attackPower = enemy.attackPower === undefined ? 1 : enemy.attackPower;
  const experienceReward = enemy.experienceReward === undefined ? 0 : enemy.experienceReward;
  const abilities = enemy.abilities === undefined ? [] : enemy.abilities;
  const isBoss = enemy.isBoss === undefined ? false : enemy.isBoss;
  const isMiniBoss = enemy.isMiniBoss === undefined ? false : enemy.isMiniBoss;
  const attackElement = enemy.attackElement ?? null;
  const elementalWeakness = enemy.elementalWeakness ?? null;
  const elementalResistance = enemy.elementalResistance ?? null;
  const validOptionalElement = (element) => element === null || isElementId(element);
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    typeof name !== "string" || name.trim() === "" ||
    !isPositiveInteger(maxHp) || !isPositiveInteger(attackPower) ||
    !isNonNegativeInteger(experienceReward) || !Array.isArray(abilities) ||
    abilities.some((abilityId) => typeof abilityId !== "string" || !Object.hasOwn(ENEMY_ABILITY_DEFINITIONS,abilityId)) ||
    new Set(abilities).size !== abilities.length || typeof isBoss !== "boolean" ||
    typeof isMiniBoss !== "boolean" || (isBoss && isMiniBoss) ||
    !validOptionalElement(attackElement) ||
    !validOptionalElement(elementalWeakness) ||
    !validOptionalElement(elementalResistance)
  ) throw new TypeError("敵データは正しいステータスと登録済みの属性を指定してください。");
  const hp = enemy.hp === undefined ? maxHp : enemy.hp;
  if (!Number.isSafeInteger(hp) || hp < 1 || hp > maxHp) throw new TypeError("敵のhpは1以上maxHp以下の整数にしてください。");
  return {
    id, name: name.trim(), hp, maxHp, attackPower, experienceReward,
    abilities: [...abilities], isBoss, isMiniBoss,
    ...(attackElement ? { attackElement } : {}),
    ...(elementalWeakness ? { elementalWeakness } : {}),
    ...(elementalResistance ? { elementalResistance } : {}),
  };
}

function normalizeAmount(amount) {
  return amount === undefined ? 1 : amount;
}

function createEmptyBattleEffects() {
  return {
    attackMultiplier: 1,
    attackUsesRemaining: 0,
    defenseBonus: 0,
    defenseHitsRemaining: 0,
  };
}

function isValidBattleEffects(effects) {
  if (!effects || typeof effects !== "object" || Array.isArray(effects)) return false;
  if (
    !Number.isFinite(effects.attackMultiplier) ||
    effects.attackMultiplier < 1 || effects.attackMultiplier > 2 ||
    !Number.isInteger(effects.attackUsesRemaining) ||
    effects.attackUsesRemaining < 0 || effects.attackUsesRemaining > 5 ||
    !isNonNegativeInteger(effects.defenseBonus) || effects.defenseBonus > 200 ||
    !Number.isInteger(effects.defenseHitsRemaining) ||
    effects.defenseHitsRemaining < 0 || effects.defenseHitsRemaining > 5
  ) return false;
  if ((effects.attackUsesRemaining === 0) !== (effects.attackMultiplier === 1)) return false;
  if ((effects.defenseHitsRemaining === 0) !== (effects.defenseBonus === 0)) return false;
  return true;
}

/**
 * Equipment and level growth are kept separate so a gear swap never erases
 * permanent character progression.
 */
function getEquippedHealthBonus(inventory) {
  return getEquipmentBonuses(inventory?.equipment).maxHpBonus;
}

function getEquippedWeaponBonus(inventory) {
  return getEquipmentBonuses(inventory?.equipment).attackBonus;
}

function getEquippedShieldBonus(inventory) {
  return getEquipmentBonuses(inventory?.equipment).defenseBonus;
}

function equipItem(state, action, requiredSlot = null) {
  const canEquipDuringBattle = state.phase === GAME_PHASE.BATTLE;
  const canPrepareEquipment = action.type === GAME_ACTION.PREPARE_EQUIPMENT &&
    [GAME_PHASE.TITLE, GAME_PHASE.BATTLE, GAME_PHASE.PAUSED, GAME_PHASE.VICTORY].includes(state.phase);
  if (!canEquipDuringBattle && !canPrepareEquipment) return state;
  const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
    ? ITEM_DEFINITIONS[action.itemId]
    : null;
  const slot = item?.slot;
  if (!item || !EQUIPMENT_SLOTS.includes(slot) ||
      (requiredSlot !== null && slot !== requiredSlot)) return state;

  const quantity = state.inventory.items[action.itemId] ?? 0;
  if (!isPositiveInteger(quantity) || state.inventory.equipment[slot] === action.itemId) {
    return state;
  }

  const previousItemId = state.inventory.equipment[slot];
  const nextItems = {
    ...state.inventory.items,
    [action.itemId]: quantity - 1,
  };
  if (previousItemId && Object.hasOwn(ITEM_DEFINITIONS, previousItemId) &&
      ITEM_DEFINITIONS[previousItemId].slot === slot) {
    nextItems[previousItemId] = (nextItems[previousItemId] ?? 0) + 1;
  }

  const equipment = {
    ...state.inventory.equipment,
    [slot]: action.itemId,
  };
  const bonuses = getEquipmentBonuses(equipment);
  const maxHp = (state.player.baseMaxHp ?? state.player.maxHp) + bonuses.maxHpBonus;
  const missingHp = state.player.maxHp - state.player.hp;
  return {
    ...state,
    player: {
      ...state.player,
      maxHp,
      hp: state.phase === GAME_PHASE.DEFEAT
        ? 0
        : Math.max(1, Math.min(maxHp, maxHp - missingHp)),
      attackPower: state.player.baseAttackPower + bonuses.attackBonus,
      magicPower: state.player.baseMagicPower + bonuses.magicBonus,
      defensePower: (state.player.baseDefensePower ?? 0) + bonuses.defenseBonus,
    },
    inventory: {
      ...state.inventory,
      items: nextItems,
      equipment,
    },
  };
}

function addPlayerExperience(player, amount, inventory) {
  if (amount === 0) return player;

  let level = player.level;
  let experience = player.experience + amount;
  let nextLevelXp = player.nextLevelXp;
  let baseMaxHp = player.baseMaxHp ?? player.maxHp;
  let baseAttackPower = player.baseAttackPower ?? player.attackPower;
  let baseMagicPower = player.baseMagicPower ?? player.magicPower ?? GAME_CONFIG.player.startingMagicPower;
  const equipmentBonuses = getEquipmentBonuses(inventory?.equipment);
  let maxHp = baseMaxHp + equipmentBonuses.maxHpBonus;
  let hp = player.hp;

  while (experience >= nextLevelXp) {
    experience -= nextLevelXp;
    level += 1;
    baseMaxHp += GAME_CONFIG.progression.hpPerLevel;
    maxHp += GAME_CONFIG.progression.hpPerLevel;
    hp = Math.min(maxHp, hp + GAME_CONFIG.progression.hpPerLevel);
    baseAttackPower += GAME_CONFIG.progression.attackPowerPerLevel;
    baseMagicPower += GAME_CONFIG.progression.magicPowerPerLevel;
    nextLevelXp = experienceRequiredForNextLevel(level);
  }

  return {
    ...player,
    level,
    experience,
    nextLevelXp,
    baseMaxHp,
    maxHp,
    hp,
    baseAttackPower,
    attackPower: baseAttackPower + equipmentBonuses.attackBonus,
    baseMagicPower,
    magicPower: baseMagicPower + equipmentBonuses.magicBonus,
    defensePower: (player.baseDefensePower ?? 0) + equipmentBonuses.defenseBonus,
  };
}

const STARTER_EQUIPMENT = Object.freeze({
  weapon: "wooden-sword",
  shield: "wooden-shield",
  armor: "leather-armor",
});

/** Equip the basic adventurer set and recalculate derived player stats. */
function applyStarterEquipment(state) {
  const equipment = {
    ...state.inventory.equipment,
    ...STARTER_EQUIPMENT,
  };
  const items = { ...state.inventory.items };
  for (const itemId of Object.values(STARTER_EQUIPMENT)) {
    items[itemId] = Math.max(0, (items[itemId] ?? 0) - 1);
  }

  const bonuses = getEquipmentBonuses(equipment);
  const baseMaxHp = state.player.baseMaxHp ?? state.player.maxHp;
  const baseAttackPower = state.player.baseAttackPower ?? state.player.attackPower;
  const baseMagicPower = state.player.baseMagicPower ?? state.player.magicPower;
  const baseDefensePower = state.player.baseDefensePower ?? 0;
  const maxHp = baseMaxHp + bonuses.maxHpBonus;
  const missingHp = Math.max(0, state.player.maxHp - state.player.hp);

  return {
    ...state,
    player: {
      ...state.player,
      maxHp,
      hp: state.phase === GAME_PHASE.DEFEAT
        ? Math.max(0, Math.min(maxHp, maxHp - missingHp))
        : Math.max(1, Math.min(maxHp, maxHp - missingHp)),
      attackPower: baseAttackPower + bonuses.attackBonus,
      magicPower: baseMagicPower + bonuses.magicBonus,
      defensePower: baseDefensePower + bonuses.defenseBonus,
    },
    inventory: {
      ...state.inventory,
      items,
      equipment,
    },
  };
}

/** Older untouched level-one saves receive the same kit once when loaded. */
function shouldGrantStarterEquipment(state) {
  return state?.player?.level === 1 &&
    state.player.experience === 0 &&
    state.stats?.enemiesDefeated === 0 &&
    state.player.baseMaxHp === GAME_CONFIG.player.startingMaxHp &&
    state.player.baseAttackPower === GAME_CONFIG.player.startingAttackPower &&
    EQUIPMENT_SLOTS.every((slot) => !state.inventory?.equipment?.[slot]);
}

/**
 * Create a fresh game state.
 * New adventurers start at HP 100 and attack 20; levels and gear add growth.
 */
export function createInitialGameState({
  playerMaxHp = GAME_CONFIG.player.startingMaxHp,
  playerAttackPower = GAME_CONFIG.player.startingAttackPower,
  playerMagicPower = GAME_CONFIG.player.startingMagicPower,
  starterEquipment = false,
} = {}) {
  if (!isPositiveInteger(playerMaxHp) || !isPositiveInteger(playerAttackPower) ||
      !isPositiveInteger(playerMagicPower)) {
    throw new TypeError("playerMaxHp・playerAttackPower・playerMagicPowerは正の整数にしてください。");
  }

  const state = {
    phase: GAME_PHASE.TITLE,
    pausedFrom: null,
    player: {
      hp: playerMaxHp,
      maxHp: playerMaxHp,
      attackPower: playerAttackPower,
      magicPower: playerMagicPower,
      baseMaxHp: playerMaxHp,
      startingMaxHp: playerMaxHp,
      baseAttackPower: playerAttackPower,
      baseMagicPower: playerMagicPower,
      baseDefensePower: 0,
      defensePower: 0,
      startingAttackPower: playerAttackPower,
      startingMagicPower: playerMagicPower,
      level: 1,
      experience: 0,
      nextLevelXp: experienceRequiredForNextLevel(1),
    },
    enemy: null,
    battleEffects: createEmptyBattleEffects(),
    skillLevels: createInitialSkillLevels(),
    evolvedSkillIds: [],
    equippedSkillIds: createInitialEquippedSkillIds(),
    inventory: { ...createInitialInventory(), gold: 0 },
    battle: {
      number: 0,
      startedAt: null,
      endedAt: null,
    },
    stats: {
      enemiesDefeated: 0,
      totalExperienceEarned: 0,
    },
    actionLog: [],
    lastBattleResult: null,
  };
  return starterEquipment ? applyStarterEquipment(state) : state;
}

/**
 * Pure state transition function.
 * Invalid phase transitions and invalid damage/heal amounts are ignored.
 */
export function gameReducer(state, action) {
  if (!state || !action || typeof action.type !== "string") {
    return state;
  }

  switch (action.type) {
    case GAME_ACTION.START_BATTLE: {
      if (![GAME_PHASE.TITLE, GAME_PHASE.VICTORY].includes(state.phase)) {
        return state;
      }

      const enemy = normalizeEnemy(action.enemy);
      return {
        ...state,
        phase: GAME_PHASE.BATTLE,
        pausedFrom: null,
        enemy,
        battleEffects: createEmptyBattleEffects(),
        battle: {
          number: state.battle.number + 1,
          startedAt: action.at ?? null,
          endedAt: null,
        },
        lastBattleResult: null,
      };
    }

    case GAME_ACTION.DAMAGE_PLAYER: {
      if (state.phase !== GAME_PHASE.BATTLE) return state;
      const amount = normalizeAmount(action.amount);
      const currentEffects = state.battleEffects ?? createEmptyBattleEffects();
      const consumesDefense = action.consumeDefenseBuff === true &&
        currentEffects.defenseHitsRemaining > 0;
      if (!isNonNegativeInteger(amount) || (amount === 0 && !consumesDefense)) return state;

      const hp = Math.max(0, state.player.hp - amount);
      const defeated = hp === 0;
      const battleEffects = defeated
        ? createEmptyBattleEffects()
        : consumesDefense
          ? {
              ...currentEffects,
              defenseBonus: currentEffects.defenseHitsRemaining <= 1 ? 0 : currentEffects.defenseBonus,
              defenseHitsRemaining: Math.max(0, currentEffects.defenseHitsRemaining - 1),
            }
          : currentEffects;
      return {
        ...state,
        phase: defeated ? GAME_PHASE.DEFEAT : GAME_PHASE.BATTLE,
        player: { ...state.player, hp },
        battleEffects,
        battle: {
          ...state.battle,
          endedAt: defeated ? (action.at ?? null) : state.battle.endedAt,
        },
        lastBattleResult: defeated ? "defeat" : null,
      };
    }

    case GAME_ACTION.BREAK_ENEMY_GUARD: {
      if (state.phase !== GAME_PHASE.BATTLE || !state.enemy ||
          (!state.enemy.isBoss && !state.enemy.isMiniBoss) ||
          !state.enemy.abilities.includes("guard")) return state;
      return {
        ...state,
        enemy: { ...state.enemy, abilities: state.enemy.abilities.filter((id) => id !== "guard") },
      };
    }

    case GAME_ACTION.DAMAGE_ENEMY: {
      if (state.phase !== GAME_PHASE.BATTLE || !state.enemy) return state;
      const amount = normalizeAmount(action.amount);
      if (!isPositiveInteger(amount)) return state;

      const hp = Math.max(0, state.enemy.hp - amount);
      const defeated = hp === 0;
      const experienceReward = defeated ? state.enemy.experienceReward : 0;
      const player = defeated
        ? addPlayerExperience(state.player, experienceReward, state.inventory)
        : state.player;
      const currentEffects = state.battleEffects ?? createEmptyBattleEffects();
      const consumesAttack = action.consumeAttackBuff === true &&
        currentEffects.attackUsesRemaining > 0;
      const battleEffects = defeated
        ? createEmptyBattleEffects()
        : consumesAttack
          ? {
              ...currentEffects,
              attackMultiplier: currentEffects.attackUsesRemaining <= 1 ? 1 : currentEffects.attackMultiplier,
              attackUsesRemaining: Math.max(0, currentEffects.attackUsesRemaining - 1),
            }
          : currentEffects;

      return {
        ...state,
        phase: defeated ? GAME_PHASE.VICTORY : GAME_PHASE.BATTLE,
        player,
        enemy: { ...state.enemy, hp },
        battleEffects,
        battle: {
          ...state.battle,
          endedAt: defeated ? (action.at ?? null) : state.battle.endedAt,
        },
        stats: {
          ...state.stats,
          enemiesDefeated: state.stats.enemiesDefeated + (defeated ? 1 : 0),
          totalExperienceEarned:
            state.stats.totalExperienceEarned + experienceReward,
        },
        lastBattleResult: defeated ? "victory" : null,
      };
    }

    case GAME_ACTION.HEAL_PLAYER: {
      if (state.phase !== GAME_PHASE.BATTLE) return state;
      const amount = normalizeAmount(action.amount);
      if (!isPositiveInteger(amount)) return state;

      const equipmentEffects = getEquipmentSpecialEffects(state.inventory?.equipment, {
        hp: state.player.hp, maxHp: state.player.maxHp,
      });
      const boostedAmount = Math.ceil(amount * equipmentEffects.healMultiplier);
      const hp = Math.min(state.player.maxHp, state.player.hp + boostedAmount);
      if (hp === state.player.hp) return state;
      return { ...state, player: { ...state.player, hp } };
    }

    case GAME_ACTION.APPLY_ATTACK_BUFF: {
      if (state.phase !== GAME_PHASE.BATTLE) return state;
      const multiplier = action.multiplier;
      const uses = action.uses;
      if (!Number.isFinite(multiplier) || multiplier <= 1 || multiplier > 2 ||
          !Number.isInteger(uses) || uses < 1 || uses > 5) return state;
      const current = state.battleEffects ?? createEmptyBattleEffects();
      const battleEffects = {
        ...current,
        attackMultiplier: Math.max(current.attackMultiplier, multiplier),
        attackUsesRemaining: Math.max(current.attackUsesRemaining, uses),
      };
      if (battleEffects.attackMultiplier === current.attackMultiplier &&
          battleEffects.attackUsesRemaining === current.attackUsesRemaining) return state;
      return { ...state, battleEffects };
    }

    case GAME_ACTION.APPLY_DEFENSE_BUFF: {
      if (state.phase !== GAME_PHASE.BATTLE) return state;
      const bonus = action.bonus;
      const hits = action.hits;
      if (!Number.isInteger(bonus) || bonus < 1 || bonus > 200 ||
          !Number.isInteger(hits) || hits < 1 || hits > 5) return state;
      const current = state.battleEffects ?? createEmptyBattleEffects();
      const battleEffects = {
        ...current,
        defenseBonus: Math.max(current.defenseBonus, bonus),
        defenseHitsRemaining: Math.max(current.defenseHitsRemaining, hits),
      };
      if (battleEffects.defenseBonus === current.defenseBonus &&
          battleEffects.defenseHitsRemaining === current.defenseHitsRemaining) return state;
      return { ...state, battleEffects };
    }

    case GAME_ACTION.USE_ITEM: {
      const canUseDuringBattle = state.phase === GAME_PHASE.BATTLE;
      const canUseBetweenEnemies = state.phase === GAME_PHASE.VICTORY &&
        action.allowBetweenBattles === true;
      if (!canUseDuringBattle && !canUseBetweenEnemies) return state;
      const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
        ? ITEM_DEFINITIONS[action.itemId]
        : null;
      if (!item || item.type !== "consumable" || item.effect !== "heal" ||
          !isPositiveInteger(item.healAmount)) return state;

      const quantity = state.inventory.items[action.itemId] ?? 0;
      if (!isPositiveInteger(quantity) || state.player.hp >= state.player.maxHp) {
        return state;
      }
      const equipmentEffects = getEquipmentSpecialEffects(state.inventory?.equipment, {
        hp: state.player.hp, maxHp: state.player.maxHp,
      });
      const healAmount = Math.ceil(item.healAmount * equipmentEffects.healMultiplier);

      const healedHp = Math.min(
        state.player.maxHp,
        state.player.hp + healAmount,
      );
      return {
        ...state,
        player: { ...state.player, hp: healedHp },
        inventory: {
          ...state.inventory,
          items: {
            ...state.inventory.items,
            [action.itemId]: quantity - 1,
          },
        },
      };
    }

    case GAME_ACTION.EQUIP_ITEM:
      return equipItem(state, action);

    // The adventurer home can prepare equipment before entering or resuming a dungeon.
    case GAME_ACTION.PREPARE_EQUIPMENT:
      return equipItem(state, action);

    // Compatibility aliases for existing callers.
    case GAME_ACTION.EQUIP_WEAPON:
      return equipItem(state, action, "weapon");

    case GAME_ACTION.EQUIP_SHIELD:
      return equipItem(state, action, "shield");

    case GAME_ACTION.ADD_ITEM: {
      const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
        ? ITEM_DEFINITIONS[action.itemId]
        : null;
      const quantity = action.quantity === undefined ? 1 : action.quantity;
      if (!item || !isPositiveInteger(quantity)) return state;
      const nextQuantity = (state.inventory.items[action.itemId] ?? 0) + quantity;
      if (!isNonNegativeInteger(nextQuantity)) return state;
      return {
        ...state,
        inventory: {
          ...state.inventory,
          items: {
            ...state.inventory.items,
            [action.itemId]: nextQuantity,
          },
        },
      };
    }

    case GAME_ACTION.ADD_GOLD: {
      const amount = action.amount;
      if (!isPositiveInteger(amount)) return state;
      const nextGold = state.inventory.gold + amount;
      if (!isNonNegativeInteger(nextGold)) return state;
      return {
        ...state,
        inventory: { ...state.inventory, gold: nextGold },
      };
    }

    case GAME_ACTION.ADD_EXPERIENCE: {
      const amount = action.amount;
      const nextTotalExperience = state.stats.totalExperienceEarned + amount;
      if (!isPositiveInteger(amount) || !isNonNegativeInteger(nextTotalExperience)) return state;
      return {
        ...state,
        player: addPlayerExperience(state.player, amount, state.inventory),
        stats: {
          ...state.stats,
          totalExperienceEarned: nextTotalExperience,
        },
      };
    }

    case GAME_ACTION.SELL_ITEM: {
      if (state.phase !== GAME_PHASE.TITLE) return state;
      const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
        ? ITEM_DEFINITIONS[action.itemId]
        : null;
      const quantity = action.quantity;
      if (!item || item.type !== "material" ||
          !isPositiveInteger(item.sellPrice) || !isPositiveInteger(quantity)) return state;
      const ownedQuantity = state.inventory.items[action.itemId] ?? 0;
      if (!isPositiveInteger(ownedQuantity) || quantity > ownedQuantity) return state;
      const totalPrice = item.sellPrice * quantity;
      const nextGold = state.inventory.gold + totalPrice;
      if (!isPositiveInteger(totalPrice) || !isNonNegativeInteger(nextGold)) return state;
      return {
        ...state,
        inventory: {
          ...state.inventory,
          gold: nextGold,
          items: {
            ...state.inventory.items,
            [action.itemId]: ownedQuantity - quantity,
          },
        },
      };
    }

    case GAME_ACTION.CRAFT_ITEM: {
      if (state.phase !== GAME_PHASE.TITLE) return state;
      const recipe = Object.hasOwn(CRAFTING_RECIPES, action.itemId)
        ? CRAFTING_RECIPES[action.itemId]
        : null;
      const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
        ? ITEM_DEFINITIONS[action.itemId]
        : null;
      if (!recipe || !item || !EQUIPMENT_SLOTS.includes(item.slot) ||
          recipe.itemId !== action.itemId ||
          !isPositiveInteger(recipe.gold) || state.inventory.gold < recipe.gold) return state;

      for (const [materialId, required] of Object.entries(recipe.materials)) {
        const material = Object.hasOwn(ITEM_DEFINITIONS, materialId)
          ? ITEM_DEFINITIONS[materialId]
          : null;
        if (!material || material.type !== "material" || !isPositiveInteger(required) ||
            (state.inventory.items[materialId] ?? 0) < required) return state;
      }

      const nextQuantity = (state.inventory.items[action.itemId] ?? 0) + 1;
      if (!isNonNegativeInteger(nextQuantity)) return state;
      const nextItems = { ...state.inventory.items, [action.itemId]: nextQuantity };
      for (const [materialId, required] of Object.entries(recipe.materials)) {
        nextItems[materialId] = (nextItems[materialId] ?? 0) - required;
      }
      return {
        ...state,
        inventory: {
          ...state.inventory,
          gold: state.inventory.gold - recipe.gold,
          items: nextItems,
        },
      };
    }

    case GAME_ACTION.BUY_ITEM: {
      if (![GAME_PHASE.TITLE, GAME_PHASE.PAUSED, GAME_PHASE.VICTORY].includes(state.phase)) return state;
      const itemExists = Object.hasOwn(ITEM_DEFINITIONS, action.itemId);
      const priceExists = Object.hasOwn(ITEM_SHOP_PRICES, action.itemId);
      const item = itemExists ? ITEM_DEFINITIONS[action.itemId] : null;
      const cost = action.cost;
      const expectedCost = priceExists ? ITEM_SHOP_PRICES[action.itemId] : null;
      const nextQuantity = (state.inventory.items[action.itemId] ?? 0) + 1;
      if (
        !item ||
        expectedCost === null ||
        cost !== expectedCost ||
        !isPositiveInteger(cost) ||
        state.inventory.gold < cost ||
        !isNonNegativeInteger(nextQuantity)
      ) {
        return state;
      }
      return {
        ...state,
        inventory: {
          ...state.inventory,
          gold: state.inventory.gold - cost,
          items: {
            ...state.inventory.items,
            [action.itemId]: nextQuantity,
          },
        },
      };
    }

    case GAME_ACTION.UPGRADE_SKILL: {
      if (![GAME_PHASE.TITLE, GAME_PHASE.PAUSED, GAME_PHASE.VICTORY].includes(state.phase)) return state;
      const skillId = action.skillId;
      if (!Object.hasOwn(SKILL_DEFINITIONS, skillId)) return state;
      const currentLevel = state.skillLevels?.[skillId];
      const cost = getSkillUpgradeCost(skillId, currentLevel);
      if (cost === null || state.inventory.gold < cost) return state;
      return {
        ...state,
        skillLevels: {
          ...state.skillLevels,
          [skillId]: currentLevel + 1,
        },
        inventory: {
          ...state.inventory,
          gold: state.inventory.gold - cost,
        },
      };
    }

    case GAME_ACTION.EVOLVE_SKILL: {
      if (state.phase !== GAME_PHASE.TITLE) return state;
      const skillId = action.skillId;
      const skill = Object.hasOwn(SKILL_DEFINITIONS, skillId) ? SKILL_DEFINITIONS[skillId] : null;
      const recipe = getSkillEvolutionRecipe(skillId);
      if (!skill || !recipe || state.skillLevels?.[skillId] !== (skill.maxLevel ?? 5) ||
          state.evolvedSkillIds?.includes(skillId) || state.inventory.gold < recipe.gold ||
          (state.inventory.items[recipe.materialId] ?? 0) < recipe.materialQuantity) return state;
      return {
        ...state,
        evolvedSkillIds: [...(state.evolvedSkillIds ?? []), skillId],
        inventory: {
          ...state.inventory,
          gold: state.inventory.gold - recipe.gold,
          items: {
            ...state.inventory.items,
            [recipe.materialId]: state.inventory.items[recipe.materialId] - recipe.materialQuantity,
          },
        },
      };
    }

    case GAME_ACTION.SET_EQUIPPED_SKILLS: {
      if (state.phase !== GAME_PHASE.TITLE ||
          !(action.characterId
            ? isValidEquippedSkillIds(action.skillIds, action.characterId)
            : isValidEquippedSkillIds(action.skillIds))) return state;
      if (state.equippedSkillIds.every((id, index) => id === action.skillIds[index])) return state;
      return { ...state, equippedSkillIds: [...action.skillIds] };
    }

    case GAME_ACTION.EQUIP_SKILL: {
      if (state.phase !== GAME_PHASE.TITLE) return state;
      const slotIndex = action.slotIndex;
      const skillId = action.skillId;
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= state.equippedSkillIds.length ||
          (skillId !== null && (typeof skillId !== "string" || !Object.hasOwn(SKILL_DEFINITIONS, skillId)))) return state;
      if (skillId !== null && action.characterId && SKILL_DEFINITIONS[skillId]?.characterId !== action.characterId) return state;
      const passiveSlot = slotIndex >= SKILL_EQUIP_SLOT_COUNT;
      if (skillId !== null && (SKILL_DEFINITIONS[skillId]?.passive === true) !== passiveSlot) return state;
      if (skillId !== null && state.equippedSkillIds.some((id, index) => index !== slotIndex && id === skillId)) return state;
      const activeSkillCount = state.equippedSkillIds
        .slice(0, SKILL_EQUIP_SLOT_COUNT).filter((id) => id !== null).length;
      if (skillId === null && slotIndex < SKILL_EQUIP_SLOT_COUNT &&
          state.equippedSkillIds[slotIndex] !== null && activeSkillCount <= 1) return state;
      if (state.equippedSkillIds[slotIndex] === skillId) return state;
      const equippedSkillIds = [...state.equippedSkillIds];
      equippedSkillIds[slotIndex] = skillId;
      return { ...state, equippedSkillIds };
    }

    case GAME_ACTION.RETURN_TO_TOWN: {
      if (state.phase === GAME_PHASE.TITLE &&
          state.player.hp === state.player.maxHp && state.enemy === null) return state;
      return {
        ...state,
        phase: GAME_PHASE.TITLE,
        pausedFrom: null,
        player: { ...state.player, hp: state.player.maxHp },
        enemy: null,
        battleEffects: createEmptyBattleEffects(),
        lastBattleResult: null,
      };
    }

    case GAME_ACTION.PAUSE_BATTLE:
      if (state.phase !== GAME_PHASE.BATTLE) return state;
      return {
        ...state,
        phase: GAME_PHASE.PAUSED,
        pausedFrom: GAME_PHASE.BATTLE,
      };

    case GAME_ACTION.RESUME_BATTLE:
      if (state.phase !== GAME_PHASE.PAUSED) return state;
      return {
        ...state,
        phase: state.pausedFrom ?? GAME_PHASE.BATTLE,
        pausedFrom: null,
      };

    case GAME_ACTION.CLEAR_ACTION_LOG:
      if (state.actionLog.length === 0) return state;
      return { ...state, actionLog: [] };

    case GAME_ACTION.RESET_GAME:
      return createInitialGameState({
        playerMaxHp: state.player.startingMaxHp ?? state.player.baseMaxHp ?? state.player.maxHp,
        playerAttackPower: state.player.startingAttackPower ?? state.player.baseAttackPower ?? state.player.attackPower,
        playerMagicPower: state.player.startingMagicPower ?? state.player.baseMagicPower ?? state.player.magicPower,
        starterEquipment: action.starterEquipment === true,
      });

    default:
      return state;
  }
}

function isValidActionLog(entries) {
  if (!Array.isArray(entries) || entries.length > ACTION_LOG_MAX_ENTRIES) return false;
  let previousId = 0;
  return entries.every((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
        !isPositiveInteger(entry.id) || entry.id <= previousId ||
        !isNonNegativeInteger(entry.timestamp) || entry.timestamp > 8_640_000_000_000_000 ||
        !ACTION_LOG_CATEGORIES.has(entry.category) ||
        typeof entry.message !== "string" || entry.message.trim() === "" ||
        entry.message.length > 180) return false;
    previousId = entry.id;
    return true;
  });
}

function appendActionLog(state, payload, timestamp = Date.now()) {
  const previous = Array.isArray(state.actionLog) ? state.actionLog : [];
  const lastId = previous.at(-1)?.id ?? 0;
  const safeTimestamp = isNonNegativeInteger(timestamp) ? timestamp : Date.now();
  const entry = {
    id: lastId + 1,
    timestamp: safeTimestamp,
    category: payload.category,
    message: payload.message.trim().slice(0, 180),
  };
  return {
    ...state,
    actionLog: [...previous, entry].slice(-ACTION_LOG_MAX_ENTRIES),
  };
}

function describeActionLog(action, before, after) {
  if (!action || before === after) return null;
  const item = Object.hasOwn(ITEM_DEFINITIONS, action.itemId)
    ? ITEM_DEFINITIONS[action.itemId]
    : null;
  switch (action.type) {
    case GAME_ACTION.START_BATTLE: {
      const context = action.context && typeof action.context === "object" ? action.context : {};
      const location = typeof context.dungeonName === "string"
        ? context.dungeonName + " " + context.floor + "階 · "
        : "";
      const number = Number.isSafeInteger(context.enemyNumber) ? context.enemyNumber + "体目 · " : "";
      return { category: ACTION_LOG_CATEGORY.BATTLE,
        message: location + number + (after.enemy?.name ?? "敵") + "に遭遇した！" };
    }
    case GAME_ACTION.DAMAGE_PLAYER: {
      const amount = before.player.hp - after.player.hp;
      if (amount <= 0) {
        return action.consumeDefenseBuff === true
          ? { category: ACTION_LOG_CATEGORY.SKILL, message: "鉄壁の構えで敵の攻撃を完全に防いだ！" }
          : null;
      }
      const reason = typeof action.logReason === "string" && action.logReason.trim()
        ? action.logReason.trim() + "で"
        : "";
      return { category: ACTION_LOG_CATEGORY.COMBAT,
        message: reason + "HP -" + amount + "（残り " + after.player.hp + "）" };
    }
    case GAME_ACTION.DAMAGE_ENEMY: {
      const amount = before.enemy?.hp - after.enemy?.hp;
      if (!Number.isSafeInteger(amount) || amount <= 0) return null;
      return {
        category: ACTION_LOG_CATEGORY.COMBAT,
        message: after.enemy?.hp === 0
          ? (before.enemy?.name ?? "敵") + "を撃破！ EXP +" + (after.enemy?.experienceReward ?? 0)
          : (before.enemy?.name ?? "敵") + "に " + amount + " ダメージ",
      };
    }
    case GAME_ACTION.HEAL_PLAYER: {
      const amount = after.player.hp - before.player.hp;
      if (amount <= 0) return null;
      const skill = action.skillId ? SKILL_DEFINITIONS[action.skillId] : null;
      return {
        category: skill ? ACTION_LOG_CATEGORY.SKILL : ACTION_LOG_CATEGORY.ITEM,
        message: skill
          ? skill.name + "でHPを " + amount + " 回復（" + after.player.hp + " / " + after.player.maxHp + "）"
          : "HPを " + amount + " 回復（" + after.player.hp + " / " + after.player.maxHp + "）",
      };
    }
    case GAME_ACTION.APPLY_ATTACK_BUFF: {
      const skill = action.skillId ? SKILL_DEFINITIONS[action.skillId] : null;
      return {
        category: ACTION_LOG_CATEGORY.SKILL,
        message: (skill?.name ?? "攻撃強化") + "！攻撃倍率 ×" +
          after.battleEffects.attackMultiplier + "（あと" +
          after.battleEffects.attackUsesRemaining + "回）",
      };
    }
    case GAME_ACTION.APPLY_DEFENSE_BUFF: {
      const skill = action.skillId ? SKILL_DEFINITIONS[action.skillId] : null;
      return {
        category: ACTION_LOG_CATEGORY.SKILL,
        message: (skill?.name ?? "防御強化") + "！防御力 +" +
          after.battleEffects.defenseBonus + "（あと" +
          after.battleEffects.defenseHitsRemaining + "回）",
      };
    }
    case GAME_ACTION.USE_ITEM: {
      const amount = after.player.hp - before.player.hp;
      return item && amount > 0 ? {
        category: ACTION_LOG_CATEGORY.ITEM,
        message: item.name + "を使用（HP +" + amount + "）",
      } : null;
    }
    case GAME_ACTION.EQUIP_ITEM:
    case GAME_ACTION.PREPARE_EQUIPMENT:
    case GAME_ACTION.EQUIP_WEAPON:
    case GAME_ACTION.EQUIP_SHIELD: {
      const slot = item?.slot;
      return slot && after.inventory.equipment[slot] === action.itemId ? {
        category: ACTION_LOG_CATEGORY.EQUIPMENT,
        message: item.name + "を" + (EQUIPMENT_SLOT_LABELS[slot] ?? "装備") + "に装備",
      } : null;
    }
    case GAME_ACTION.ADD_ITEM:
      return item ? {
        category: ACTION_LOG_CATEGORY.REWARD,
        message: (typeof action.sourceLabel === "string" && action.sourceLabel
          ? action.sourceLabel + "：" : "") +
          item.name + " ×" + (action.quantity ?? 1) + "を手に入れた！",
      } : null;
    case GAME_ACTION.ADD_GOLD:
      return isPositiveInteger(action.amount) ? {
        category: ACTION_LOG_CATEGORY.REWARD,
        message: (typeof action.sourceLabel === "string" && action.sourceLabel
          ? action.sourceLabel + "：" : "") + action.amount + "Gを手に入れた！",
      } : null;
    case GAME_ACTION.BUY_ITEM:
      return item ? {
        category: ACTION_LOG_CATEGORY.ITEM,
        message: item.name + "を購入（-" + action.cost + "G）",
      } : null;
    case GAME_ACTION.SELL_ITEM: {
      const quantity = before.inventory.items[action.itemId] -
        after.inventory.items[action.itemId];
      const earned = after.inventory.gold - before.inventory.gold;
      return item && quantity > 0 && earned > 0 ? {
        category: ACTION_LOG_CATEGORY.ITEM,
        message: item.name + " ×" + quantity + "を売却（+" + earned + "G）",
      } : null;
    }
    case GAME_ACTION.CRAFT_ITEM:
      return item ? {
        category: ACTION_LOG_CATEGORY.EQUIPMENT,
        message: item.name + "を鍛冶屋で作成（-" +
          (before.inventory.gold - after.inventory.gold) + "G）",
      } : null;
    case GAME_ACTION.UPGRADE_SKILL: {
      const skill = SKILL_DEFINITIONS[action.skillId];
      return skill ? {
        category: ACTION_LOG_CATEGORY.SKILL,
        message: skill.name + "をLv." + after.skillLevels[action.skillId] + "に強化（-" +
          (before.inventory.gold - after.inventory.gold) + "G）",
      } : null;
    }
    case GAME_ACTION.EVOLVE_SKILL: {
      const skill = SKILL_DEFINITIONS[action.skillId];
      if (!skill) return null;
      const recipe = getSkillEvolutionRecipe(action.skillId);
      const item = recipe ? ITEM_DEFINITIONS[recipe.materialId] : null;
      return {
        category: ACTION_LOG_CATEGORY.SKILL,
        message: getSkillDisplayName(action.skillId, true) + "に進化！" +
          (item ? item.name + " ×" + recipe.materialQuantity + "と" : "") +
          (before.inventory.gold - after.inventory.gold) + "Gを使用",
      };
    }
    case GAME_ACTION.EQUIP_SKILL: {
      const skill = action.skillId ? SKILL_DEFINITIONS[action.skillId] : null;
      return {
        category: ACTION_LOG_CATEGORY.SKILL,
        message: "スキル枠 " + (action.slotIndex + 1) + " を" + (skill?.name ?? "未装備") + "に変更",
      };
    }
    case GAME_ACTION.RETURN_TO_TOWN: {
      const healed = after.player.hp - before.player.hp;
      return {
        category: ACTION_LOG_CATEGORY.PROGRESS,
        message: "街に帰還" + (healed > 0 ? "（HP +" + healed + "）" : ""),
      };
    }
    case GAME_ACTION.PAUSE_BATTLE:
      return { category: ACTION_LOG_CATEGORY.BATTLE, message: "バトルを一時停止" };
    case GAME_ACTION.RESUME_BATTLE:
      return { category: ACTION_LOG_CATEGORY.BATTLE, message: "バトルを再開" };
    default:
      return null;
  }
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}


/** Validate a game state loaded from an external save file. */
export function isValidSavedGameState(saved) {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return false;
  if (!Object.values(GAME_PHASE).includes(saved.phase)) return false;
  if (!saved.player || !saved.inventory || !saved.battle || !saved.stats) return false;

  const p = saved.player;
  const inv = saved.inventory;
  const items = inv.items;
  const equipment = inv.equipment;
  const equipmentBonuses = getEquipmentBonuses(equipment ?? {});
  const seenEquippedItems = new Set();
  let equipmentValid = Boolean(equipment && typeof equipment === "object" && !Array.isArray(equipment));
  if (equipmentValid) {
    for (const slot of EQUIPMENT_SLOTS) {
      if (!Object.hasOwn(equipment, slot)) {
        equipmentValid = false;
        continue;
      }
      const itemId = equipment[slot];
      if (itemId === null) continue;
      const item = typeof itemId === "string" && Object.hasOwn(ITEM_DEFINITIONS, itemId)
        ? ITEM_DEFINITIONS[itemId]
        : null;
      if (!item || item.slot !== slot || seenEquippedItems.has(itemId)) {
        equipmentValid = false;
      } else {
        seenEquippedItems.add(itemId);
      }
    }
    if (Object.keys(equipment).some((slot) => !EQUIPMENT_SLOTS.includes(slot))) {
      equipmentValid = false;
    }
  }

  if (
    !isPositiveInteger(p.level) ||
    !isNonNegativeInteger(p.experience) ||
    p.nextLevelXp !== experienceRequiredForNextLevel(p.level) ||
    p.experience >= p.nextLevelXp ||
    !isPositiveInteger(p.startingMaxHp) ||
    !isPositiveInteger(p.baseMaxHp) ||
    !isPositiveInteger(p.baseAttackPower) ||
    !isPositiveInteger(p.baseMagicPower) ||
    !isNonNegativeInteger(p.baseDefensePower) ||
    !isPositiveInteger(p.startingAttackPower) ||
    !isPositiveInteger(p.startingMagicPower) ||
    p.baseMaxHp !== p.startingMaxHp + (p.level - 1) * GAME_CONFIG.progression.hpPerLevel ||
    p.baseAttackPower !== p.startingAttackPower + (p.level - 1) * GAME_CONFIG.progression.attackPowerPerLevel ||
    p.baseMagicPower !== p.startingMagicPower + (p.level - 1) * GAME_CONFIG.progression.magicPowerPerLevel ||
    p.maxHp !== p.baseMaxHp + equipmentBonuses.maxHpBonus ||
    !isNonNegativeInteger(p.hp) || p.hp > p.maxHp ||
    p.attackPower !== p.baseAttackPower + equipmentBonuses.attackBonus ||
    p.magicPower !== p.baseMagicPower + equipmentBonuses.magicBonus ||
    p.defensePower !== p.baseDefensePower + equipmentBonuses.defenseBonus ||
    !items || typeof items !== "object" || Array.isArray(items) ||
    !isValidSkillLevels(saved.skillLevels) ||
    !isValidEvolvedSkillIds(saved.evolvedSkillIds, saved.skillLevels) ||
    !isValidEquippedSkillIds(saved.equippedSkillIds) ||
    !isValidBattleEffects(saved.battleEffects) ||
    !isValidActionLog(saved.actionLog) ||
    !equipmentValid ||
    !isNonNegativeInteger(inv.gold)
  ) return false;

  for (const key of Object.keys(items)) {
    if (!Object.hasOwn(ITEM_DEFINITIONS, key) || !isNonNegativeInteger(items[key])) return false;
  }
  if (
    !isNonNegativeInteger(saved.battle.number) ||
    !isNonNegativeInteger(saved.stats.enemiesDefeated) ||
    !isNonNegativeInteger(saved.stats.totalExperienceEarned)
  ) return false;
  const validTime = (value) => value === null ||
    typeof value === "string" || (typeof value === "number" && Number.isFinite(value));
  if (!validTime(saved.battle.startedAt) || !validTime(saved.battle.endedAt)) return false;

  const enemy = saved.enemy;
  if (saved.phase === GAME_PHASE.TITLE) {
    if (enemy !== null || saved.lastBattleResult !== null || p.hp === 0 || saved.pausedFrom !== null) return false;
  } else {
    if (
      !enemy || typeof enemy !== "object" ||
      (typeof enemy.id !== "string" && typeof enemy.id !== "number") ||
      typeof enemy.name !== "string" || enemy.name.trim() === "" ||
      !isPositiveInteger(enemy.maxHp) ||
      !isNonNegativeInteger(enemy.hp) || enemy.hp > enemy.maxHp ||
      !isPositiveInteger(enemy.attackPower) ||
      !isNonNegativeInteger(enemy.experienceReward) ||
      !Array.isArray(enemy.abilities) ||
      enemy.abilities.some((abilityId) => typeof abilityId !== "string" || !Object.hasOwn(ENEMY_ABILITY_DEFINITIONS,abilityId)) ||
      new Set(enemy.abilities).size !== enemy.abilities.length ||
      typeof enemy.isBoss !== "boolean" ||
      typeof enemy.isMiniBoss !== "boolean" ||
      (enemy.isBoss && enemy.isMiniBoss)
    ) return false;
  }

  if (saved.phase === GAME_PHASE.BATTLE &&
      (p.hp < 1 || enemy.hp < 1 || saved.pausedFrom !== null || saved.lastBattleResult !== null)) return false;
  if (saved.phase === GAME_PHASE.PAUSED &&
      (p.hp < 1 || enemy.hp < 1 || saved.pausedFrom !== GAME_PHASE.BATTLE || saved.lastBattleResult !== null)) return false;
  if (saved.phase === GAME_PHASE.VICTORY &&
      (p.hp < 1 || enemy.hp !== 0 || saved.pausedFrom !== null || saved.lastBattleResult !== "victory")) return false;
  if (saved.phase === GAME_PHASE.DEFEAT &&
      (p.hp !== 0 || saved.pausedFrom !== null || saved.lastBattleResult !== "defeat")) return false;
  return true;
}

function copySavedGameState(saved) {
  return {
    phase: saved.phase,
    pausedFrom: saved.pausedFrom,
    skillLevels: normalizeSkillLevels(saved.skillLevels),
    evolvedSkillIds: normalizeEvolvedSkillIds(saved.evolvedSkillIds, saved.skillLevels),
    equippedSkillIds: saved.equippedSkillIds.some((id) =>
      typeof id === "string" && id.startsWith("elemental-"))
      ? createInitialEquippedSkillIds("elemental-mage")
      : [...saved.equippedSkillIds],
    battleEffects: { ...saved.battleEffects },
    player: {
      hp: saved.player.hp,
      maxHp: saved.player.maxHp,
      attackPower: saved.player.attackPower,
      magicPower: saved.player.magicPower,
      baseMagicPower: saved.player.baseMagicPower,
      startingMagicPower: saved.player.startingMagicPower,
      baseMaxHp: saved.player.baseMaxHp,
      startingMaxHp: saved.player.startingMaxHp,
      baseAttackPower: saved.player.baseAttackPower,
      baseDefensePower: saved.player.baseDefensePower,
      defensePower: saved.player.defensePower,
      startingAttackPower: saved.player.startingAttackPower,
      level: saved.player.level,
      experience: saved.player.experience,
      nextLevelXp: saved.player.nextLevelXp,
    },
    enemy: saved.enemy ? {
      id: saved.enemy.id,
      name: saved.enemy.name,
      hp: saved.enemy.hp,
      maxHp: saved.enemy.maxHp,
      attackPower: saved.enemy.attackPower,
      experienceReward: saved.enemy.experienceReward,
      abilities: [...saved.enemy.abilities],
      isBoss: saved.enemy.isBoss,
      isMiniBoss: saved.enemy.isMiniBoss,
      ...(saved.enemy.attackElement ? { attackElement: saved.enemy.attackElement } : {}),
      ...(saved.enemy.elementalWeakness ? { elementalWeakness: saved.enemy.elementalWeakness } : {}),
      ...(saved.enemy.elementalResistance ? { elementalResistance: saved.enemy.elementalResistance } : {}),
    } : null,
    inventory: {
      items: Object.fromEntries(Object.keys(ITEM_DEFINITIONS).map(
        (key) => [key, saved.inventory.items[key] ?? 0],
      )),
      equipment: Object.fromEntries(EQUIPMENT_SLOTS.map((slot) => [
        slot,
        saved.inventory.equipment[slot] ?? null,
      ])),
      gold: saved.inventory.gold,
    },
    battle: {
      number: saved.battle.number,
      startedAt: saved.battle.startedAt,
      endedAt: saved.battle.endedAt,
    },
    stats: {
      enemiesDefeated: saved.stats.enemiesDefeated,
      totalExperienceEarned: saved.stats.totalExperienceEarned,
    },
    actionLog: saved.actionLog.map((entry) => ({ ...entry })),
    lastBattleResult: saved.lastBattleResult,
  };
}

/**
 * Small store for the browser UI and future game systems.
 * Subscribers are notified only when the state actually changes.
 */
export function createGameStore(options = {}) {
  const starterEquipment = options.starterEquipment === true;
  let state = deepFreeze(createInitialGameState(options));
  const listeners = new Set();

  return {
    getState() {
      return state;
    },

    isValidState(savedState) {
      return isValidSavedGameState(savedState);
    },

    restoreState(savedState) {
      if (!isValidSavedGameState(savedState)) return false;
      const restored = copySavedGameState(savedState);
      state = deepFreeze(
        starterEquipment && shouldGrantStarterEquipment(restored)
          ? applyStarterEquipment(restored)
          : restored,
      );
      for (const listener of listeners) listener(state, null);
      return true;
    },

    dispatch(action) {
      if (action?.type === GAME_ACTION.LOG_EVENT) {
        const category = action.category;
        const message = action.message;
        if (!ACTION_LOG_CATEGORIES.has(category) ||
            typeof message !== "string" || message.trim() === "") return state;
        state = deepFreeze(appendActionLog(state, { category, message },
          action.timestamp ?? Date.now()));
        for (const listener of listeners) listener(state, action);
        return state;
      }

      const previousState = state;
      const reducerAction = action?.type === GAME_ACTION.RESET_GAME && starterEquipment
        ? { ...action, starterEquipment: true }
        : action;
      const nextState = gameReducer(state, reducerAction);
      if (nextState !== state) {
        const entry = describeActionLog(action, previousState, nextState);
        const withLog = entry
          ? appendActionLog(nextState, entry, action?.timestamp ?? Date.now())
          : nextState;
        state = deepFreeze(withLog);
        for (const listener of listeners) {
          listener(state, action);
        }
      }
      return state;
    },

    subscribe(listener) {
      if (typeof listener !== "function") {
        throw new TypeError("subscribeには関数を渡してください。");
      }
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
