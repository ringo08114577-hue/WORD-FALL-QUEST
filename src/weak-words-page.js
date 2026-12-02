import { createAppSession } from "./app-session.js";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  resolveWeakWordAccountId,
  sortWeakWordEntries,
  getWeakWordDebugStorageKey,
} from "./weak-words.js";
import { createGameIcon } from "./game-icons.js";

const $ = (id) => document.getElementById(id);
const list = $("weakWordList");
const empty = $("weakWordEmpty");
const feedback = $("weakWordFeedback");
const diagnostic = $("weakWordDiagnostic");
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

$("#weakWordsHeadingIcon").append(createGameIcon("weak-words"));
$("#weakWordSummaryIcon").append(createGameIcon("book"));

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
      "アカウントを確認できなかったため、苦手単語はまだ表示していません。通信状態を確認して再読み込みしてね。データは削除していないよ。";
    diagnostic.dataset.result = "error";
    diagnostic.textContent =
      "ローカルセーブは読み込み済み。アカウント確認に失敗したため、苦手単語データを変更せずに保護しています。";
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

  const entries = sortWeakWordEntries(session.getWeakWords())
    .filter((entry) => definitions.has(entry.wordCode));
  const totalMistakes = entries.reduce((total, entry) => total + entry.mistakes, 0);
  let latestDebug = null;
  try {
    const logs = JSON.parse(window.localStorage.getItem(debugStorageKey) || "[]");
    latestDebug = Array.isArray(logs) ? logs[0] ?? null : null;
  } catch {
    latestDebug = null;
  }

  diagnostic.dataset.result = latestDebug?.result === "error" ? "error" : "info";
  diagnostic.textContent = "保存確認：共通セーブ記録 " + session.getWeakWords().length +
    "語 ／ 表示 " + entries.length + "語" +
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
    const japanese = makeElement("strong", "weak-japanese", challenge.japanese);
    japanese.lang = "ja";
    const answer = makeElement("div", "weak-answer");
    answer.hidden = true;
    answer.append(
      makeElement("strong", "weak-english", challenge.word),
      makeElement("span", "weak-part", challenge.partOfSpeech ?? "英単語"),
    );
    main.append(meta, japanese, answer);
    const actions = makeElement("div", "weak-actions");
    const revealButton = makeElement("button", "primary", "答えを見る");
    revealButton.type = "button";
    revealButton.dataset.action = "reveal";
    const masteredButton = makeElement("button", "mastered", "覚えた！");
    masteredButton.type = "button";
    masteredButton.dataset.action = "mastered";
    masteredButton.hidden = true;
    actions.append(revealButton, masteredButton);
    card.append(main, actions);
    list.append(card);
  }
}

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !accountVerified) return;
  const card = button.closest(".weak-card");
  const wordCode = card?.dataset.wordCode;
  if (!wordCode) return;

  if (button.dataset.action === "reveal") {
    const answer = card.querySelector(".weak-answer");
    answer.hidden = false;
    button.hidden = true;
    card.querySelector('button[data-action="mastered"]').hidden = false;
    feedback.textContent = "答えを確認して、覚えたら「覚えた！」を押そう。";
    return;
  }

  if (button.dataset.action === "mastered") {
    const result = session.markWeakWordMastered(wordCode);
    if (!result.removed) return;
    feedback.textContent = result.saved
      ? "単語を苦手単語帳から卒業させたよ！"
      : "単語を表示から外したよ。保存できなかったため、ページを閉じる前に再確認してね。";
    render();
  }
});

render();
window.addEventListener("pageshow", render);
window.addEventListener("focus", render);
window.addEventListener("storage", render);
window.addEventListener("pagehide", () => session.save());

async function verifyAccountInBackground() {
  const accountId = await resolveWeakWordAccountId();
  accountCheckFinished = true;
  if (!accountId) {
    render();
    return;
  }

  const identity = session.setWeakWordAccountId(accountId);
  if (!identity.updated) {
    render();
    return;
  }

  accountVerified = true;
  debugStorageKey = getWeakWordDebugStorageKey(accountId);
  render();
  // Cloud status checks and any required restore now run without blocking UI.
  void session.startAutoCloudSync();
}

void verifyAccountInBackground().catch((error) => {
  accountCheckFinished = true;
  console.error("苦手単語帳のアカウント確認に失敗しました。", error);
  render();
});
