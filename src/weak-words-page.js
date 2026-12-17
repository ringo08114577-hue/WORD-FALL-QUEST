import {
  createAppSession,
  getWeakWordMasteryExperienceReward,
} from "./app-session.js";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  resolveWeakWordAccountId,
  sortWeakWordEntries,
  getWeakWordDebugStorageKey,
} from "./weak-words.js";
import { createGameIcon } from "./game-icons.js";
import { getContextSentencePrompt } from "./word-battle.js";
import { createWeakWordRepository } from "./weak-word-repository.js";

const $ = (id) => document.getElementById(id);
const list = $("weakWordList");
const empty = $("weakWordEmpty");
const feedback = $("weakWordFeedback");
const diagnostic = $("weakWordDiagnostic");
const practiceAll = $("weakWordPracticeAll");
const definitions = new Map(WORD_CHALLENGES.map((challenge) => [challenge.code, challenge]));
const emptyTitle = empty.querySelector("strong").textContent;
const emptyDescription = empty.querySelector("p").textContent;

// Construct the local game session immediately. Account verification and
// cloud synchronization happen in the background, not before the page renders.
const session = createAppSession({
  holdWeakWordsUntilAccountVerified: true,
  autoCloudSync: false,
});
let accountVerified = false;
let accountCheckFinished = false;
let debugStorageKey = null;
let repository = null;
let accountCheckError = "";

// Icon slots are decorative; never let a missing optional slot stop notebook startup.
const headingIcon = $("weakWordsHeadingIcon");
if (headingIcon) headingIcon.append(createGameIcon("weak-words"));
const summaryIcon = $("weakWordSummaryIcon");
if (summaryIcon) summaryIcon.append(createGameIcon("book"));

function startPractice(mode, wordCode = null) {
  if (!["choice", "spelling", "context"].includes(mode)) return;
  const params = new URLSearchParams({ mode });
  if (wordCode) params.set("word", wordCode);
  window.location.assign("./weak-practice.html?" + params.toString());
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function showAccountStatus() {
  list.replaceChildren();
  empty.hidden = false;
  if (accountCheckFinished) {
    empty.querySelector("strong").textContent = "保存データを保護中";
    empty.querySelector("p").textContent =
      accountCheckError || "アカウントを確認できなかったため、苦手単語はまだ表示していません。通信状態を確認して再読み込みしてね。データは削除していないよ。";
    diagnostic.dataset.result = "error";
    diagnostic.textContent =
      "アカウント確認エラー： " + (accountCheckError || "詳細不明") + " ／ データは変更せず保護しています。";
    $("weakWordCount").textContent = "保護中";
    $("weakMistakeTotal").textContent = "アカウント確認後に表示";
  } else {
    empty.querySelector("strong").textContent = "アカウント確認中";
    empty.querySelector("p").textContent =
      "保存データは読み込み済みだよ。本人の確認が終わると、苦手単語を表示するよ。";
    diagnostic.dataset.result = "info";
    diagnostic.textContent =
      "ローカルセーブを読み込みました。アカウント確認とクラウド同期はバックグラウンドで進行中です。";
    $("weakWordCount").textContent = "確認中";
    $("weakMistakeTotal").textContent = "保存データを保護しています";
  }
}

function render() {
  if (!accountVerified) {
    showAccountStatus();
    return;
  }

  const entries = sortWeakWordEntries(repository?.getEntries() ?? [])
    .filter((entry) => definitions.has(entry.wordCode));
  const totalMistakes = entries.reduce((total, entry) => total + entry.mistakes, 0);
  practiceAll.hidden = entries.length === 0;
  const allContextButton = practiceAll.querySelector('button[data-mode="context"]');
  if (allContextButton) {
    allContextButton.disabled = !entries.some((entry) => {
      const challenge = definitions.get(entry.wordCode);
      return challenge && getContextSentencePrompt(challenge) !== null;
    });
  }
  let latestDebug = null;
  try {
    const logs = JSON.parse(window.localStorage.getItem(debugStorageKey) || "[]");
    latestDebug = Array.isArray(logs) ? logs[0] ?? null : null;
  } catch {
    latestDebug = null;
  }

  diagnostic.dataset.result = latestDebug?.result === "error" ? "error" : "info";
  diagnostic.textContent = "保存確認：専用保存 " + entries.length +
    "語 ／ 未同期 " + (repository?.getPendingCount() ?? 0) + "件" +
    (latestDebug
      ? " ／ 最終バトルログ " + latestDebug.time + " " + latestDebug.message
      : " ／ バトル記録ログなし");

  $("weakWordCount").textContent = entries.length + "語";
  $("weakMistakeTotal").textContent = "累計ミス " + totalMistakes + "回";
  list.replaceChildren();
  empty.hidden = entries.length > 0;
  empty.querySelector("strong").textContent = emptyTitle;
  empty.querySelector("p").textContent = emptyDescription;

  for (const entry of entries) {
    const challenge = definitions.get(entry.wordCode);
    const card = makeElement("article", "weak-card");
    card.dataset.wordCode = entry.wordCode;
    const main = makeElement("div", "weak-card-main");
    const meta = makeElement("div", "weak-meta");
    meta.append(
      makeElement("span", "weak-tag", "難易度 Lv." + challenge.difficulty),
      makeElement("span", "weak-tag weak-tag--miss", "ミス " + entry.mistakes + "回"),
    );
    const practiceStats = session.getWeakPracticeStats(entry.wordCode);
    const practiceTotals = Object.values(practiceStats).reduce((total, modeStats) => ({
      attempts: total.attempts + modeStats.attempts,
      correct: total.correct + modeStats.correct,
      incorrect: total.incorrect + modeStats.incorrect,
    }), { attempts: 0, correct: 0, incorrect: 0 });
    if (practiceTotals.attempts > 0) {
      meta.append(makeElement(
        "span",
        "weak-tag",
        "復習 正解 " + practiceTotals.correct + " / ミス " + practiceTotals.incorrect,
      ));
    }
    const mastery = session.getWeakWordMasteryProgress(entry.wordCode);
    meta.append(makeElement(
      "span",
      "weak-tag",
      mastery.ready
        ? (mastery.rewardClaimed ? "再克服達成" : "克服達成 · 報酬待ち")
        : "連続正解 " + mastery.streak + " / " + mastery.required,
    ));
    const japanese = makeElement("strong", "weak-japanese", challenge.japanese);
    japanese.lang = "ja";
    const answer = makeElement("div", "weak-answer");
    answer.hidden = true;
    answer.append(
      makeElement("strong", "weak-english", challenge.word),
      makeElement("span", "weak-part", challenge.partOfSpeech ?? "英単語"),
    );
    main.append(meta, japanese, answer);
    const actionStack = makeElement("div", "weak-card-action-stack");
    const practiceActions = makeElement("div", "weak-practice-actions");
    for (const [mode, label] of [
      ["choice", "選択"],
      ["spelling", "スペル"],
      ["context", "文脈"],
    ]) {
      const practiceButton = makeElement("button", "", label);
      practiceButton.type = "button";
      practiceButton.dataset.action = "practice";
      practiceButton.dataset.mode = mode;
      practiceButton.title = label + "モードでこの単語を復習";
      if (mode === "context" && getContextSentencePrompt(challenge) === null) {
        practiceButton.disabled = true;
        practiceButton.title = "この単語には例文がありません";
      }
      practiceActions.append(practiceButton);
    }
    const actions = makeElement("div", "weak-actions");
    const revealButton = makeElement("button", "primary", "答えを見る");
    revealButton.type = "button";
    revealButton.dataset.action = "reveal";
    const masteredButton = makeElement(
      "button",
      "mastered",
      mastery.rewardClaimed ? "克服して卒業" : "克服報酬を受け取る",
    );
    masteredButton.type = "button";
    masteredButton.dataset.action = "mastered";
    masteredButton.hidden = true;
    masteredButton.disabled = !mastery.ready;
    masteredButton.title = mastery.ready
      ? (mastery.rewardClaimed ? "3回連続正解したよ。単語帳から卒業させよう。" : "克服ボーナスEXPを受け取って単語帳から卒業しよう。")
      : "選択・スペル・文脈のどのモードでも、同じ単語を3回連続で正解すると受け取れるよ。";
    actions.append(revealButton, masteredButton);
    actionStack.append(practiceActions, actions);
    card.append(main, actionStack);
    list.append(card);
  }
}

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !accountVerified || button.disabled) return;
  const card = button.closest(".weak-card");
  const wordCode = card?.dataset.wordCode;
  if (!wordCode) return;

  if (button.dataset.action === "practice") {
    startPractice(button.dataset.mode, wordCode);
    return;
  }

  if (button.dataset.action === "reveal") {
    const answer = card.querySelector(".weak-answer");
    answer.hidden = false;
    button.hidden = true;
    const masteredButton = card.querySelector('button[data-action="mastered"]');
    const mastery = session.getWeakWordMasteryProgress(wordCode);
    masteredButton.hidden = false;
    masteredButton.disabled = !mastery.ready;
    masteredButton.textContent = mastery.rewardClaimed
      ? "克服して卒業"
      : "克服報酬を受け取る";
    masteredButton.title = mastery.ready
      ? (mastery.rewardClaimed
          ? "3回連続正解したよ。単語帳から卒業させよう。"
          : "克服ボーナスEXPを受け取って単語帳から卒業しよう。")
      : "連続正解 " + mastery.streak + " / " + mastery.required + "。モードを問わず3回連続正解を目指そう。";
    feedback.textContent = mastery.ready
      ? (mastery.rewardClaimed
          ? "再び3回連続正解！この単語は前に克服済みなので、ボーナスEXPなしで卒業できるよ。"
          : "克服達成！ボーナスEXPを受け取れるよ。")
      : "連続正解 " + mastery.streak + " / " + mastery.required +
        "。3つの復習モードを使って、同じ単語を3回連続で正解しよう。";
    return;
  }

  if (button.dataset.action === "mastered") {
    const challenge = definitions.get(wordCode);
    if (!challenge) return;
    const mastery = session.getWeakWordMasteryProgress(wordCode);
    if (!mastery.ready) {
      feedback.textContent = "まだ克服条件に届いていないよ。連続正解 " +
        mastery.streak + " / " + mastery.required + "。";
      button.disabled = true;
      return;
    }

    const claim = session.claimWeakWordMasteryExperience(
      wordCode,
      getWeakWordMasteryExperienceReward(challenge.difficulty),
    );
    if (!claim.claimed) {
      feedback.textContent = claim.reason === "mastery-not-ready"
        ? "3回連続正解すると克服報酬を受け取れるよ。"
        : "克服報酬を保存できなかったよ。通信状態を確認してね。";
      return;
    }
    if (!claim.saved) {
      feedback.textContent = "克服報酬の保存に失敗したため、単語帳からはまだ削除していないよ。再読み込み後にもう一度確認してね。";
      return;
    }

    const result = repository?.markMastered(wordCode);
    if (!result?.removed) {
      feedback.textContent = "克服報酬は記録したけれど、単語帳の更新ができなかったよ。保存状態を確認してね。";
      return;
    }
    if (!result.saved) {
      feedback.textContent = "単語帳の削除を端末に保存できなかったよ。通信状態を確認してね。";
      return;
    }

    // Keep the old game snapshot in step during the one-time migration period.
    const mirror = session.markWeakWordMastered(wordCode);
    void repository.sync().catch((error) => {
      console.warn("[WQI][WEAK_WORDS] 克服した単語の同期を保留しました", error);
    });

    const player = claim.player ?? session.store.getState().player;
    const playerProgress = "（現在 Lv." + player.level + "・EXP " +
      player.experience + " / " + player.nextLevelXp + "）";
    feedback.textContent = claim.awarded > 0
      ? "克服達成！ ボーナスEXP +" + claim.awarded + "。" + playerProgress +
        "単語も苦手単語帳から卒業したよ！"
      : "再克服達成！この単語のボーナスEXPは前に受取済みだよ。単語帳から卒業したよ！";
    if (!mirror.saved) {
      feedback.textContent += "（ゲームセーブは保存待ち）";
    }
    render();
  }
});

practiceAll.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-mode]");
  if (!button || !accountVerified || button.disabled) return;
  startPractice(button.dataset.mode);
});

render();
// The HTML boot watchdog is dismissed only after the first live render.
window.__WQI_WEAK_WORDS_PAGE_STARTED__ = true;
window.addEventListener("pageshow", render);
window.addEventListener("focus", render);
window.addEventListener("storage", (event) => {
  if (repository && event.key === repository.storageKey) render();
});
window.addEventListener("online", () => {
  if (repository) void repository.sync().then((result) => {
    if (result.synced) render();
  });
});
window.addEventListener("pagehide", () => session.save());

async function verifyAccountInBackground() {
  const accountId = await resolveWeakWordAccountId();
  accountCheckFinished = true;
  if (!accountId) {
    accountCheckError = "ログイン情報を取得できませんでした。通信状態を確認して再読み込みしてください。";
    render();
    return;
  }

  // Load the network client only after the notebook has rendered. A CDN/import
  // failure must not leave the page stuck on its static HTML placeholder.
  let supabaseClient;
  try {
    ({ supabase: supabaseClient } = await import("./supabase-auth.js"));
  } catch (error) {
    accountCheckError = "認証ライブラリを読み込めませんでした：" + (error?.message ?? String(error));
    render();
    return;
  }

  const identity = session.setWeakWordAccountId(accountId);
  if (!identity.updated) {
    render();
    return;
  }

  repository = createWeakWordRepository({ accountId, client: supabaseClient });
  accountVerified = true;
  debugStorageKey = getWeakWordDebugStorageKey(accountId);
  render();

  // First reconcile the existing game snapshot. This captures legacy weak
  // words that may exist only in the cloud before the one-time migration runs.
  const cloudHandle = await session.startAutoCloudSync();
  await cloudHandle?.whenReady?.();
  repository.importLegacy(session.getWeakWords());

  const weakSync = await repository.sync();
  if (weakSync.synced) {
    render();
  } else {
    diagnostic.dataset.result = "error";
    diagnostic.textContent = "端末内の苦手単語を表示中。クラウド同期は保留中です（" +
      weakSync.reason + "）。通信が戻ると再同期できます。";
  }
}

void verifyAccountInBackground().catch((error) => {
  accountCheckFinished = true;
  accountCheckError = "初期化エラー：" + (error?.message ?? String(error));
  console.error("苦手単語帳のアカウント確認に失敗しました。", error);
  render();
});
