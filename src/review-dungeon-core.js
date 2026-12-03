import { sortWeakWordEntries } from "./weak-words.js";

export const REVIEW_SKILL = Object.freeze({
  id: "memory-release",
  name: "記憶解放",
  damageMultiplier: 1.5,
});

export function createReviewWordQueue(entries, challenges) {
  if (!Array.isArray(challenges)) throw new TypeError("challengesには単語配列が必要です。");
  const challengeIndexes = new Map();
  challenges.forEach((challenge, index) => {
    if (typeof challenge?.code === "string") challengeIndexes.set(challenge.code, index);
  });
  return sortWeakWordEntries(entries).flatMap((entry) => {
    const challengeIndex = challengeIndexes.get(entry.wordCode);
    if (challengeIndex === undefined) return [];
    return [{
      wordCode: entry.wordCode,
      mistakes: entry.mistakes,
      challengeIndex,
    }];
  });
}

export function calculateReviewSkillDamage(player) {
  const attackPower = Number(player?.attackPower);
  const magicPower = Number(player?.magicPower);
  if (!Number.isFinite(attackPower) || !Number.isFinite(magicPower) ||
      attackPower < 0 || magicPower < 0) {
    throw new TypeError("攻撃力と魔力は0以上の数値にしてください。");
  }
  return Math.max(1, Math.ceil(((attackPower + magicPower) / 2) * REVIEW_SKILL.damageMultiplier));
}

export function calculateReviewReward({
  damage,
  referenceMaxHp,
  referenceExperience,
  referenceGold,
} = {}) {
  const values = [damage, referenceMaxHp, referenceExperience, referenceGold];
  if (values.some((value) => !Number.isSafeInteger(value) || value < 0) ||
      referenceMaxHp === 0) {
    throw new TypeError("復習報酬の計算値が正しくありません。");
  }
  const ratio = damage / referenceMaxHp;
  return {
    ratio,
    percentage: ratio * 100,
    experience: Math.floor(referenceExperience * ratio),
    gold: Math.floor(referenceGold * ratio),
  };
}
