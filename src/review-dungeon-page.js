import { createAccountScopedAppSession } from "./app-session.js";
import { createWeakWordRepository } from "./weak-word-repository.js";
import { supabase } from "./supabase-auth.js";
import { WORD_CHALLENGES, createWordBattleState, getCurrentChallenge, getSpellingProgress, spawnLaneWave, setPlayerLane, collectCurrentLaneLetter } from "./word-battle.js";
import { getFloorEnemyIds, createEnemy } from "./enemies.js";
import { getDungeonFloorReward } from "./game-config.js";
import { GAME_ACTION } from "./game-state.js";
import { createReviewWordQueue, calculateReviewReward, calculateReviewSkillDamage, REVIEW_SKILL } from "./review-dungeon-core.js";
import { mountGameIcons } from "./game-icons.js";

const $ = (id) => document.getElementById(id);
const session = await createAccountScopedAppSession();
session.returnToTown();
const { store, dungeon } = session;
mountGameIcons();

const accountId = session.weakWordAccountId;
const repository = accountId
  ? createWeakWordRepository({ accountId, client: supabase })
  : null;
let reviewQueue = [];
let wordIndex = 0;
let wordState = null;
let totalDamage = 0;
let completed = false;
let rewardsGranted = false;
let statusMessage = "";
let reference = null;

function makeReference() {
  const progress = dungeon.getProgress();
  const info = dungeon.getDungeonInfo();
  const enemyIds = getFloorEnemyIds(progress.floor, info.id);
  const enemies = enemyIds.map((id) => createEnemy(id, {
    floor: progress.floor,
    dungeonId: info.id,
    beginnerMode: true,
  }));
  const floorReward = getDungeonFloorReward(progress.floor, info.id);
  return {
    dungeonName: info.name,
    floor: progress.floor,
    maxHp: enemies.reduce((sum, enemy) => sum + enemy.maxHp, 0),
    experience: enemies.reduce((sum, enemy) => sum + enemy.experienceReward, 0),
    gold: floorReward.gold,
  };
}

function setStatus(message, tone = "") {
  statusMessage = message;
  $("reviewStatus").textContent = message;
  $("reviewStatus").dataset.tone = tone;
}

function startWord(index) {
  wordIndex = index;
  const base = createWordBattleState();
  wordState = spawnLaneWave({
    ...base,
    challengeIndex: reviewQueue[index].challengeIndex,
  });
  render();
}

function renderLetters() {
  const root = $("reviewLetters");
  root.replaceChildren();
  if (!wordState) return;
  for (const letter of wordState.letters) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "review-letter";
    button.dataset.lane = String(letter.lane);
    button.textContent = letter.value;
    button.disabled = letter.disabled === true;
    button.setAttribute("aria-label", letter.value + "を選ぶ");
    root.append(button);
  }
}

function render() {
  const state = store.getState();
  const player = state.player;
  $("reviewLevel").textContent = "LV." + player.level;
  $("reviewStats").textContent = "ATK " + player.attackPower + " · MAG " + player.magicPower;
  $("reviewSkillName").textContent = REVIEW_SKILL.name;
  $("reviewSkillPower").textContent = "威力 " + calculateReviewSkillDamage(player) + " / 1回";
  $("reviewGold").textContent = state.inventory.gold + " G";
  $("reviewTargetFloor").textContent = reference
    ? reference.dungeonName + " " + reference.floor + "階相当"
    : "基準階層を確認中";
  $("reviewTargetHp").textContent = reference
    ? "∞  ·  報酬基準 " + reference.maxHp.toLocaleString("ja-JP") + " HP"
    : "∞";
  $("reviewDamage").textContent = totalDamage.toLocaleString("ja-JP") + " ダメージ";
  const percentage = reference?.maxHp ? totalDamage / reference.maxHp * 100 : 0;
  $("reviewDamagePercent").textContent = "報酬基準の " + percentage.toFixed(1) + "%";
  $("reviewDamageFill").style.width = Math.min(100, percentage) + "%";

  const started = Boolean(wordState) || completed;
  $("reviewStartPanel").hidden = started;
  $("reviewBattlePanel").hidden = !wordState || completed;
  $("reviewResultPanel").hidden = !completed;
  $("reviewWordCount").textContent = "復習対象 " + reviewQueue.length + "語";
  $("reviewRemain").textContent = completed
    ? "全 " + reviewQueue.length + "語 完了"
    : (reviewQueue.length ? (wordIndex + 1) + " / " + reviewQueue.length + "語目" : "対象単語なし");

  if (wordState && !completed) {
    const challenge = getCurrentChallenge(wordState);
    $("reviewJapanese").textContent = challenge.japanese;
    $("reviewQuestion").textContent = challenge.partOfSpeech
      ? challenge.partOfSpeech + " · 英単語を完成させよう"
      : "英単語を完成させよう";
    $("reviewSpelling").textContent = getSpellingProgress(wordState).replaceAll(" ", "　");
    $("reviewLettersDone").textContent = wordState.progressIndex + " / " + challenge.word.length + " 文字";
    $("reviewMistakes").textContent = "今回のミス " + wordState.mistakes;
    renderLetters();
  }
  $("reviewStatus").textContent = statusMessage;
}

function finishRun() {
  if (completed || rewardsGranted || !reference) return;
  completed = true;
  const reward = calculateReviewReward({
    damage: totalDamage,
    referenceMaxHp: reference.maxHp,
    referenceExperience: reference.experience,
    referenceGold: reference.gold,
  });
  if (reward.experience > 0) {
    store.dispatch({ type: GAME_ACTION.ADD_EXPERIENCE, amount: reward.experience });
  }
  if (reward.gold > 0) {
    store.dispatch({ type: GAME_ACTION.ADD_GOLD, amount: reward.gold });
  }
  rewardsGranted = true;
  const saved = session.save();
  $("reviewResultDamage").textContent = totalDamage.toLocaleString("ja-JP") + " ダメージ";
  $("reviewResultPercent").textContent = reward.percentage.toFixed(1) + "%";
  $("reviewResultExperience").textContent = "+" + reward.experience.toLocaleString("ja-JP") + " EXP";
  $("reviewResultGold").textContent = "+" + reward.gold.toLocaleString("ja-JP") + " G";
  $("reviewResultSave").textContent = saved?.saved
    ? "報酬を獲得し、ゲームデータに保存したよ。"
    : "報酬は反映したけれど、保存できなかったよ。ホームで保存状態を確認してね。";
  render();
}

function pickLane(lane) {
  if (!wordState || completed || !Number.isInteger(lane)) return;
  wordState = setPlayerLane(wordState, lane);
  const picked = collectCurrentLaneLetter(wordState);
  if (!picked.event) return;
  wordState = picked.state;

  if (picked.event.type === "wrong") {
    setStatus("その文字ではないよ。残っている文字から選ぼう。", "bad");
    render();
    return;
  }

  if (picked.event.type === "word-complete") {
    const damage = calculateReviewSkillDamage(store.getState().player);
    totalDamage += damage;
    setStatus(REVIEW_SKILL.name + "！ " + damage + " ダメージ。", "good");
    if (wordIndex + 1 >= reviewQueue.length) {
      finishRun();
      return;
    }
    startWord(wordIndex + 1);
    return;
  }

  wordState = spawnLaneWave(wordState);
  setStatus("正解！ 次の文字へ。", "good");
  render();
}

function initializeQueue(entries) {
  reviewQueue = createReviewWordQueue(entries, WORD_CHALLENGES);
  $("reviewWordCount").textContent = "復習対象 " + reviewQueue.length + "語";
  $("reviewStartButton").disabled = reviewQueue.length === 0;
  $("reviewStartMessage").textContent = reviewQueue.length
    ? "苦手度の高い単語から順番に出題するよ。全 " + reviewQueue.length + "語を終えると報酬を精算する。"
    : "復習対象の単語がありません。通常バトルで間違えた単語が登録されると、ここに表示されるよ。";
  render();
}

$("reviewStartButton").addEventListener("click", () => {
  if (reviewQueue.length === 0 || wordState || completed) return;
  totalDamage = 0;
  completed = false;
  rewardsGranted = false;
  reference = makeReference();
  setStatus("訓練開始！ 敵は攻撃せず、HPも減らないよ。", "good");
  startWord(0);
});

$("reviewLetters").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-lane]");
  if (!button || button.disabled) return;
  pickLane(Number(button.dataset.lane));
});

document.addEventListener("keydown", (event) => {
  if (!wordState || completed || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!/^[a-z]$/i.test(event.key)) return;
  const value = event.key.toUpperCase();
  const letter = wordState.letters.find((entry) => entry.value === value && !entry.disabled);
  if (!letter) return;
  event.preventDefault();
  pickLane(letter.lane);
});

$("reviewExitButton").addEventListener("click", () => {
  window.location.assign("./dungeons.html#reviewDungeon");
});
$("reviewResultReturnButton").addEventListener("click", () => {
  window.location.assign("./dungeons.html#reviewDungeon");
});

reference = makeReference();
$("reviewTargetFloor").textContent = reference.dungeonName + " " + reference.floor + "階相当";
setStatus("苦手単語帳を確認中…");

if (!repository) {
  setStatus("アカウントを確認できないため、復習単語を読み込めないよ。", "bad");
  initializeQueue([]);
} else {
  const legacyEntries = session.getWeakWords();
  repository.importLegacy(legacyEntries);
  const localEntries = repository.getEntries();
  initializeQueue(localEntries);
  try {
    await repository.sync();
    initializeQueue(repository.getEntries());
    setStatus(repository.getEntries().length
      ? "復習単語を読み込んだよ。"
      : "復習対象の単語はまだ登録されていないよ。");
  } catch (error) {
    console.warn("[WQI][REVIEW] 単語同期を保留しました", error);
    setStatus(localEntries.length
      ? "クラウド同期は保留中。端末に保存された単語で訓練できるよ。"
      : "復習単語を読み込めなかったよ。通信状態を確認してね。", "bad");
  }
}
window.addEventListener("pagehide", () => session.save());
