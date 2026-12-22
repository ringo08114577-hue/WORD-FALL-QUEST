import test from "node:test";
import assert from "node:assert/strict";
import {
  ELEMENTAL_COMBINATIONS, ELEMENTAL_ELEMENT_INFO, ELEMENTAL_MAGE_ELEMENTS,
  applyElementalAttribute, createInitialElementalState,
  clearElementalCombatEffects, getElementalCombination, getElementalFollowUpOptions,
  isValidElementalState, normalizeElementalState,
} from "./elemental-combo.js";

test("元素術師の基本属性は炎・水・風・土の4種類だけ", () => {
  assert.deepEqual(ELEMENTAL_MAGE_ELEMENTS, ["fire", "water", "wind", "earth"]);
  assert.equal(Object.keys(ELEMENTAL_COMBINATIONS).length, 12);
  assert.equal(getElementalCombination("thunder", "water"), null);
});

test("4属性の異なる組み合わせ12通りは順番によって別の合成魔法になる", () => {
  for (const first of ELEMENTAL_MAGE_ELEMENTS) {
    for (const second of ELEMENTAL_MAGE_ELEMENTS) {
      if (first === second) continue;
      const forward = getElementalCombination(first, second);
      const reverse = getElementalCombination(second, first);
      assert.ok(forward, first + "→" + second);
      assert.ok(reverse, second + "→" + first);
      assert.notEqual(forward.id, reverse.id);
      assert.notEqual(forward.name, reverse.name);
    }
  }
  assert.equal(getElementalCombination("fire", "fire"), null);
  assert.equal(getElementalCombination("unknown", "water"), null);
  assert.deepEqual(
    ELEMENTAL_MAGE_ELEMENTS.map((element) => ELEMENTAL_ELEMENT_INFO[element].skillName),
    ["火球", "水弾", "風刃", "岩槍"],
  );
  assert.ok(Object.values(ELEMENTAL_COMBINATIONS).every((combo) =>
    typeof combo.effectLabel === "string" && combo.effectLabel.length > 0));
});

test("待機属性に対する次の選択肢は残り3属性すべてを表示し、順序別の合成名を返す", () => {
  assert.deepEqual(getElementalFollowUpOptions("fire").map((option) => ({
    element: option.element, label: option.label, comboName: option.combo.name,
  })), [
    { element: "water", label: "水", comboName: "蒸気爆発" },
    { element: "wind", label: "風", comboName: "炎嵐" },
    { element: "earth", label: "土", comboName: "溶岩噴出" },
  ]);
  assert.equal(getElementalFollowUpOptions("thunder").length, 0);
  assert.deepEqual(getElementalFollowUpOptions(null), []);
});

test("最初の属性を待機し、同じ属性なら維持し、異なる属性で順序に合った合成を発動する", () => {
  const initial = createInitialElementalState();
  const first = applyElementalAttribute(initial, "water");
  assert.equal(first.combo, null);
  assert.equal(first.state.previousElement, "water");

  const repeated = applyElementalAttribute(first.state, "water");
  assert.equal(repeated.combo, null);
  assert.equal(repeated.state.previousElement, "water");

  const reaction = applyElementalAttribute(repeated.state, "fire");
  assert.equal(reaction.combo.id, "boiling-flare");
  assert.equal(reaction.combo.name, "沸騰炎撃");
  assert.equal(reaction.previousElement, "water");
  assert.equal(reaction.nextElement, "fire");
  assert.equal(reaction.state.previousElement, null);

  const reverse = applyElementalAttribute(
    { ...initial, previousElement: "fire" }, "water",
  );
  assert.equal(reverse.combo.id, "steam-burst");
  assert.equal(reverse.combo.name, "蒸気爆発");
});

test("合成魔法は回復や防御などの追加効果も持てる", () => {
  assert.equal(getElementalCombination("wind", "water").healRatio, 0.12);
  assert.equal(getElementalCombination("earth", "water").damageReductionRatio, 0.22);
  assert.equal(getElementalCombination("water", "earth").enemyDefenseDownRatio, 0.3);
  assert.ok(getElementalCombination("fire", "earth").burnRatio > 0);
});

test("旧セーブの元素エネルギーや雷待機を読み込み時に除去し、状態効果は維持する", () => {
  const legacy = {
    energy: 85,
    previousElement: "thunder",
    burnDamage: 12,
    burnTurns: 2,
    damageReductionRatio: 0.3,
    damageReductionHits: 1,
    enemyDefenseDownRatio: 0.2,
    enemyDefenseDownHits: 2,
  };
  assert.equal(isValidElementalState(legacy), true);
  const normalized = normalizeElementalState(legacy);
  assert.equal(Object.hasOwn(normalized, "energy"), false);
  assert.equal(normalized.previousElement, null);
  assert.equal(normalized.burnDamage, 12);
  assert.equal(normalized.burnTurns, 2);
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
