import test from "node:test";
import assert from "node:assert/strict";
import {
  ELEMENTAL_COMBINATIONS, applyElementalAttribute, createInitialElementalState,
  clearElementalCombatEffects, getElementalCombination, isValidElementalState,
  normalizeElementalState,
} from "./elemental-combo.js";

test("異なる2属性を使うと順番に関係なく10種類の属性合成が見つかる", () => {
  const pairs = [
    ["fire", "water"], ["fire", "wind"], ["fire", "earth"], ["fire", "thunder"],
    ["water", "wind"], ["water", "earth"], ["water", "thunder"],
    ["wind", "earth"], ["wind", "thunder"], ["earth", "thunder"],
  ];
  assert.equal(Object.keys(ELEMENTAL_COMBINATIONS).length, 10);
  for (const [first, second] of pairs) {
    assert.ok(getElementalCombination(first, second), first + "+" + second);
    assert.equal(
      getElementalCombination(first, second).id,
      getElementalCombination(second, first).id,
    );
  }
  assert.equal(getElementalCombination("fire", "fire"), null);
  assert.equal(getElementalCombination("unknown", "water"), null);
});

test("最初の属性を待機し、同じ属性なら維持し、異なる属性で自動合成して待機を解除する", () => {
  const initial = createInitialElementalState();
  const first = applyElementalAttribute(initial, "fire");
  assert.equal(first.combo, null);
  assert.equal(first.state.previousElement, "fire");

  const repeated = applyElementalAttribute(first.state, "fire");
  assert.equal(repeated.combo, null);
  assert.equal(repeated.state.previousElement, "fire");

  const reaction = applyElementalAttribute(repeated.state, "water");
  assert.equal(reaction.combo.id, "steam-burst");
  assert.equal(reaction.previousElement, "fire");
  assert.equal(reaction.nextElement, "water");
  assert.equal(reaction.state.previousElement, null);
});

test("旧セーブの元素エネルギーは読み込み時に破棄し、状態効果と合成待機だけを維持する", () => {
  const legacy = {
    energy: 85,
    burnDamage: 12,
    burnTurns: 2,
    damageReductionRatio: 0.3,
    damageReductionHits: 1,
    enemyDefenseDownRatio: 0.2,
    enemyDefenseDownHits: 2,
  };
  const normalized = normalizeElementalState(legacy);
  assert.equal(Object.hasOwn(normalized, "energy"), false);
  assert.equal(normalized.previousElement, null);
  assert.equal(normalized.burnDamage, 12);
  assert.equal(isValidElementalState(legacy), true);
});

test("敵撃破後は一時効果を解除するが、次に合成するための待機属性は維持する", () => {
  const state = {
    ...createInitialElementalState(),
    previousElement: "wind",
    burnDamage: 20,
    burnTurns: 2,
    enemyDefenseDownRatio: 0.25,
    enemyDefenseDownHits: 2,
  };
  assert.deepEqual(clearElementalCombatEffects(state), {
    ...createInitialElementalState(),
    previousElement: "wind",
  });
});
