import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateReviewReward,
  calculateReviewSkillDamage,
  createReviewWordQueue,
  REVIEW_SKILL,
} from "./review-dungeon-core.js";

const challenges = [
  { code: "WQI-WORD-A", word: "APPLE" },
  { code: "WQI-WORD-B", word: "BOOK" },
  { code: "WQI-WORD-C", word: "WATER" },
];

test("復習キューは苦手度の高い単語から並べ、単語コードで重複を作らない", () => {
  const queue = createReviewWordQueue([
    { wordCode: "WQI-WORD-B", mistakes: 2, firstMissedAt: 1, lastMissedAt: 2 },
    { wordCode: "WQI-WORD-A", mistakes: 5, firstMissedAt: 1, lastMissedAt: 3 },
    { wordCode: "WQI-WORD-C", mistakes: 5, firstMissedAt: 1, lastMissedAt: 4 },
    { wordCode: "UNKNOWN", mistakes: 1, firstMissedAt: 1, lastMissedAt: 5 },
  ], challenges);

  assert.deepEqual(queue.map((word) => word.wordCode), ["WQI-WORD-C", "WQI-WORD-A", "WQI-WORD-B"]);
  assert.deepEqual(queue.map((word) => word.challengeIndex), [2, 0, 1]);
});

test("記憶解放は職業に依存せず、レベル・装備反映後のATKとMAGで威力が変わる", () => {
  assert.equal(REVIEW_SKILL.name, "記憶解放");
  assert.equal(calculateReviewSkillDamage({ attackPower: 20, magicPower: 20 }), 30);
  assert.equal(calculateReviewSkillDamage({ attackPower: 40, magicPower: 20 }), 45);
  assert.equal(calculateReviewSkillDamage({ attackPower: 20, magicPower: 50 }), 53);
});

test("復習報酬は基準HPに対する累積ダメージ割合で計算し、端数を切り捨てる", () => {
  const reward = calculateReviewReward({
    damage: 500,
    referenceMaxHp: 1000,
    referenceExperience: 200,
    referenceGold: 15,
  });
  assert.equal(reward.percentage, 50);
  assert.equal(reward.experience, 100);
  assert.equal(reward.gold, 7);
});

test("基準HPを超えたダメージも比例して報酬に反映する", () => {
  const reward = calculateReviewReward({
    damage: 1500,
    referenceMaxHp: 1000,
    referenceExperience: 200,
    referenceGold: 15,
  });
  assert.equal(reward.percentage, 150);
  assert.equal(reward.experience, 300);
  assert.equal(reward.gold, 22);
});

test("復習ダメージ0なら報酬も0", () => {
  const reward = calculateReviewReward({
    damage: 0,
    referenceMaxHp: 1000,
    referenceExperience: 200,
    referenceGold: 15,
  });
  assert.equal(reward.experience, 0);
  assert.equal(reward.gold, 0);
});
