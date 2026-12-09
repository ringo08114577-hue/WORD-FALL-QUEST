/**
 * The battle tutorial should advance when the recovery action really happened.
 * HP is the primary signal; item quantity is a reliable fallback if the HP label
 * has not refreshed yet in the embedded battle frame.
 */
export function didUseTutorialRecovery({
  hpBefore,
  hpAfter,
  potionQuantityBefore,
  potionQuantityAfter,
} = {}) {
  const hpIncreased = Number.isFinite(hpBefore) &&
    Number.isFinite(hpAfter) && hpAfter > hpBefore;
  const potionConsumed = Number.isSafeInteger(potionQuantityBefore) &&
    Number.isSafeInteger(potionQuantityAfter) &&
    potionQuantityAfter < potionQuantityBefore;
  return hpIncreased || potionConsumed;
}
