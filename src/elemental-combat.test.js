import test from "node:test";
import assert from "node:assert/strict";
import { createGameStore, GAME_ACTION } from "./game-state.js";
import { createCombatController, resolveCombatEvent } from "./combat.js";
import { createInitialElementalState } from "./elemental-combo.js";

function prepareStore({ playerAttackPower = 100, playerMaxHp = 1000, itemId = null, enemy }) {
  const store = createGameStore({ playerAttackPower, playerMaxHp });
  if (itemId) {
    store.dispatch({ type: GAME_ACTION.ADD_ITEM, itemId, quantity: 1 });
    store.dispatch({ type: GAME_ACTION.PREPARE_EQUIPMENT, itemId });
  }
  store.dispatch({
    type: GAME_ACTION.SET_EQUIPPED_SKILLS,
    characterId: "gou-swordsman",
    skillIds: ["gou-focus", "gou-advance-cut", "gou-slash", "gou-roaring-blade", "gou-resonance"],
  });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy });
  return store;
}

test("属性武器は属性を付与し、装備固有の強化と敵の弱点倍率を適用する", () => {
  const store = prepareStore({
    itemId: "forest-dragon-sword",
    enemy: { id: "test-weak", name: "属性テスト敵", maxHp: 1000,
      attackPower: 1, elementalWeakness: "wind" },
  });
  const result = createCombatController(store).handle({
    eventId: "elemental-weapon-test", type: "word-complete", skillId: "gou-slash",
  });
  assert.equal(result.damage, 384);
  assert.match(result.message, /風属性・弱点/);
});

test("属性耐性のある防具は対応属性の反撃ダメージを軽減する", () => {
  const store = prepareStore({
    playerAttackPower: 1, itemId: "moss-guardian-armor",
    enemy: { id: "test-earth", name: "土属性テスト敵", maxHp: 100,
      attackPower: 100, attackElement: "earth" },
  });
  const result = createCombatController(store).handle({
    eventId: "elemental-armor-test", type: "wrong", letter: "X",
  });
  assert.equal(result.damage, 74);
  assert.match(result.message, /土属性攻撃・耐性/);
});

test("氷竜の鎧は水属性を軽減し、炎属性に弱い", () => {
  const waterStore = prepareStore({
    playerAttackPower: 1, itemId: "ice-dragon-armor",
    enemy: { id: "test-water", name: "水属性テスト敵", maxHp: 100,
      attackPower: 100, attackElement: "water" },
  });
  const waterHit = createCombatController(waterStore).handle({
    eventId: "ice-armor-water-test", type: "wrong", letter: "X",
  });
  assert.equal(waterHit.damage, 53);

  const fireStore = prepareStore({
    playerAttackPower: 1, itemId: "ice-dragon-armor",
    enemy: { id: "test-fire", name: "炎属性テスト敵", maxHp: 100,
      attackPower: 100, attackElement: "fire" },
  });
  const fireHit = createCombatController(fireStore).handle({
    eventId: "ice-armor-fire-test", type: "wrong", letter: "X",
  });
  assert.equal(fireHit.damage, 73);
  assert.match(fireHit.message, /炎属性攻撃・弱点/);
});


const ELEMENTAL_MAGE_SKILLS = [
  "elemental-basic", "elemental-water-shot", "elemental-wind-blade",
  "elemental-rock-spear", "elemental-resonance",
];

test("異なる属性攻撃を続けると順番に対応した合成が発動し、2発目が強化される", () => {
  const store = createGameStore({ playerAttackPower: 100, playerMaxHp: 1000, playerMagicPower: 100 });
  store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, characterId: "elemental-mage",
    skillIds: ELEMENTAL_MAGE_SKILLS });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: {
    id: "test-combo", name: "合成テスト敵", maxHp: 10000,
    attackPower: 1, abilities: [],
  } });
  const state = store.getState();
  const base = resolveCombatEvent(state, {
    type: "word-complete", characterId: "elemental-mage",
    skillId: "elemental-water-shot", wordDifficulty: 1,
    elementalState: createInitialElementalState(),
  }, { random: () => 0.999999 });
  const combo = resolveCombatEvent(state, {
    type: "word-complete", characterId: "elemental-mage",
    skillId: "elemental-water-shot", wordDifficulty: 1,
    elementalState: { ...createInitialElementalState(), previousElement: "fire" },
  }, { random: () => 0.999999 });
  assert.ok(combo.damage > base.damage);
  assert.match(combo.message, /蒸気爆発/);
  assert.equal(combo.elementalState.previousElement, null);
  assert.equal(combo.elementalState.enemyDefenseDownRatio, 0.18);
  assert.equal(combo.elementalState.enemyDefenseDownHits, 2);
});

test("戦闘コントローラーは前回属性を記憶し、次の異なる属性で自動合成する", () => {
  const store = createGameStore({ playerAttackPower: 20, playerMaxHp: 1000, playerMagicPower: 100 });
  store.dispatch({
    type: GAME_ACTION.SET_EQUIPPED_SKILLS,
    characterId: "elemental-mage",
    skillIds: ELEMENTAL_MAGE_SKILLS,
  });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: {
    id: "controller-combo", name: "属性連鎖テスト敵", maxHp: 10000, attackPower: 1, abilities: [],
  } });
  let elementalState = createInitialElementalState();
  const combat = createCombatController(store, {
    getCharacterId: () => "elemental-mage",
    getElementalState: () => elementalState,
    setElementalState: (nextState) => { elementalState = nextState; },
    random: () => 0.999999,
  });

  const first = combat.handle({
    eventId: "controller-fire-first", type: "word-complete",
    skillId: "elemental-basic", wordDifficulty: 1,
  });
  assert.equal(first.ignored, false);
  assert.equal(elementalState.previousElement, "fire");

  const second = combat.handle({
    eventId: "controller-water-second", type: "word-complete",
    skillId: "elemental-water-shot", wordDifficulty: 1,
  });
  assert.equal(second.ignored, false);
  assert.match(second.message, /蒸気爆発/);
  assert.equal(elementalState.previousElement, null);
  assert.equal(elementalState.enemyDefenseDownRatio, 0.18);
  assert.equal(elementalState.enemyDefenseDownHits, 2);
});

test("土→風の合成は、会心率のない風刃にも会心ボーナスを与える", () => {
  const store = createGameStore({ playerMagicPower: 100 });
  store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, characterId: "elemental-mage",
    skillIds: ELEMENTAL_MAGE_SKILLS });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: {
    id: "test-critical-combo", name: "会心合成テスト敵", maxHp: 10000, attackPower: 1, abilities: [],
  } });
  let elementalState = createInitialElementalState();
  const randomValues = [0.05, 0.05, 0.05];
  const combat = createCombatController(store, {
    getCharacterId: () => "elemental-mage",
    getElementalState: () => elementalState,
    setElementalState: (nextState) => { elementalState = nextState; },
    random: () => randomValues.shift() ?? 0.99,
  });
  combat.handle({ eventId: "critical-combo-earth", type: "word-complete",
    skillId: "elemental-rock-spear", wordDifficulty: 1 });
  const result = combat.handle({ eventId: "critical-combo-wind", type: "word-complete",
    skillId: "elemental-wind-blade", wordDifficulty: 1 });
  assert.equal(result.ignored, false);
  assert.match(result.message, /土＋風 → 岩石竜巻/);
  assert.match(result.message, /会心 3回/);
  assert.equal(elementalState.previousElement, null);
});

test("炎→風の合成は燃焼を追加する", () => {
  const store = createGameStore({ playerMagicPower: 100 });
  store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, characterId: "elemental-mage",
    skillIds: ELEMENTAL_MAGE_SKILLS });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: {
    id: "test-burn-combo", name: "燃焼合成テスト敵", maxHp: 10000, attackPower: 1, abilities: [],
  } });
  let elementalState = createInitialElementalState();
  const combat = createCombatController(store, {
    getCharacterId: () => "elemental-mage",
    getElementalState: () => elementalState,
    setElementalState: (nextState) => { elementalState = nextState; },
    random: () => 0.99,
  });
  combat.handle({ eventId: "burn-combo-fire", type: "word-complete",
    skillId: "elemental-basic", wordDifficulty: 1 });
  const result = combat.handle({ eventId: "burn-combo-wind", type: "word-complete",
    skillId: "elemental-wind-blade", wordDifficulty: 1 });
  assert.equal(result.ignored, false);
  assert.match(result.message, /炎＋風 → 炎嵐/);
  assert.equal(elementalState.burnTurns, 2);
  assert.equal(elementalState.burnDamage, Math.ceil(result.damage * 0.16));
});

test("初回の属性魔法は次の属性合成に向けて属性を待機させる", () => {
  const store = createGameStore({ playerMagicPower: 100 });
  store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, characterId: "elemental-mage",
    skillIds: ELEMENTAL_MAGE_SKILLS });
  store.dispatch({ type: GAME_ACTION.START_BATTLE, enemy: {
    id: "test-pending", name: "待機テスト敵", maxHp: 10000, attackPower: 1, abilities: [],
  } });
  const result = resolveCombatEvent(store.getState(), {
    type: "word-complete", characterId: "elemental-mage",
    skillId: "elemental-basic", wordDifficulty: 1,
    elementalState: createInitialElementalState(),
  }, { random: () => 0.999999 });
  assert.equal(result.elementalState.previousElement, "fire");
  assert.doesNotMatch(result.message, /元素エネルギー/);
});


test("属性共鳴パッシブは同じ属性を続けたとき、属性別の追加効果を発動する", () => {
  const cases = [
    {
      element: "fire", skillId: "elemental-basic", name: "紅蓮共鳴",
      verify(result) {
        assert.equal(result.elementalState.burnTurns, 3);
        assert.equal(result.elementalState.burnDamage, Math.ceil(result.damage * 0.32));
      },
    },
    {
      element: "water", skillId: "elemental-water-shot", name: "清流共鳴",
      verify(result) {
        assert.ok(result.extraActions?.some((action) =>
          action.type === GAME_ACTION.HEAL_PLAYER && action.amount === 250),
        JSON.stringify({ combo: result.elementalCombo, extraActions: result.extraActions,
          hp: combatState.player.hp, maxHp: combatState.player.maxHp }));
        assert.equal(result.elementalState.damageReductionRatio, 0.18);
        assert.equal(result.elementalState.damageReductionHits, 2);
      },
    },
    {
      element: "wind", skillId: "elemental-wind-blade", name: "疾風共鳴",
      verify(result) {
        assert.equal(result.elementalCombo.criticalChanceBonus, 0.55);
        assert.equal(result.elementalCombo.criticalDamageBonus, 0.8);
        assert.match(result.message, /会心 3回/);
      },
    },
    {
      element: "earth", skillId: "elemental-rock-spear", name: "大地共鳴",
      verify(result) {
        assert.equal(result.elementalState.enemyDefenseDownRatio, 0.48);
        assert.equal(result.elementalState.enemyDefenseDownHits, 3);
      },
    },
  ];

  for (const scenario of cases) {
    const store = createGameStore({
      playerAttackPower: 100, playerMaxHp: 1000, playerMagicPower: 100,
    });
    store.dispatch({
      type: GAME_ACTION.SET_EQUIPPED_SKILLS,
      characterId: "elemental-mage",
      skillIds: ELEMENTAL_MAGE_SKILLS,
    });
    store.dispatch({
      type: GAME_ACTION.START_BATTLE,
      enemy: { id: "same-element-" + scenario.element, name: "共鳴テスト敵",
        maxHp: 10000, attackPower: 1, abilities: [] },
    });
    const gameState = store.getState();
    const combatState = scenario.element === "water"
      ? { ...gameState, player: { ...gameState.player, hp: gameState.player.maxHp - 100 } }
      : gameState;
    const result = resolveCombatEvent(combatState, {
      type: "word-complete", characterId: "elemental-mage",
      skillId: scenario.skillId, wordDifficulty: 1,
      elementalState: {
        ...createInitialElementalState(),
        previousElement: scenario.element,
      },
    }, { random: () => 0 });

    assert.equal(result.ignored, false, scenario.element);
    assert.equal(result.elementalCombo.name, scenario.name, scenario.element);
    assert.equal(result.elementalCombo.sameElementResonance, true, scenario.element);
    assert.equal(result.elementalComboPair[0], scenario.element);
    assert.equal(result.elementalComboPair[1], scenario.element);
    assert.equal(result.elementalState.previousElement, null);
    scenario.verify(result);
  }
});
