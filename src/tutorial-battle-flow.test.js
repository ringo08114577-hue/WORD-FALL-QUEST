import test from "node:test";
import assert from "node:assert/strict";
import { didUseTutorialRecovery } from "./tutorial-battle-flow.js";

test("tutorial recovery completes when HP increases", () => {
  assert.equal(didUseTutorialRecovery({
    hpBefore: 65,
    hpAfter: 90,
    potionQuantityBefore: 2,
    potionQuantityAfter: 1,
  }), true);
});

test("tutorial recovery completes when the potion is consumed before HP text refreshes", () => {
  assert.equal(didUseTutorialRecovery({
    hpBefore: null,
    hpAfter: null,
    potionQuantityBefore: 2,
    potionQuantityAfter: 1,
  }), true);
});

test("tutorial recovery does not complete without a heal or consumed potion", () => {
  assert.equal(didUseTutorialRecovery({
    hpBefore: 65,
    hpAfter: 65,
    potionQuantityBefore: 2,
    potionQuantityAfter: 2,
  }), false);
});
