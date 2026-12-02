import { createAppSession } from "./app-session.js";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  sortWeakWordEntries,
  loadWeakWordEntries,
  saveWeakWordEntries,
} from "./weak-words.js";
import { createGameIcon } from "./game-icons.js";

const session = createAppSession();
const $ = (id) => document.getElementById(id);
const list = $("weakWordList");
const empty = $("weakWordEmpty");
const feedback = $("weakWordFeedback");
const definitions = new Map(WORD_CHALLENGES.map((challenge) => [challenge.id, challenge]));
$("#weakWordsHeadingIcon").append(createGameIcon("weak-words"));
$("#weakWordSummaryIcon").append(createGameIcon("book"));

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function render() {
  // Battle writes the dedicated notebook key immediately. The account save
  // snapshot is a second copy and can lag behind cloud reconciliation.
  // Merge both sources so a successful notebook write is visible at once.
  const merged = new Map();
  for (const entry of [...session.getWeakWords(), ...loadWeakWordEntries()]) {
    const previous = merged.get(entry.wordId);
    merged.set(entry.wordId, previous
      ? {
        wordId: entry.wordId,
        mistakes: Math.max(previous.mistakes, entry.mistakes),
        firstMissedAt: Math.min(previous.firstMissedAt, entry.firstMissedAt),
        lastMissedAt: Math.max(previous.lastMissedAt, entry.lastMissedAt),
      }
      : entry);
  }
  const entries = sortWeakWordEntries([...merged.values()])
    .filter((entry) => definitions.has(entry.wordId));
  const totalMistakes = entries.reduce((total, entry) => total + entry.mistakes, 0);
  let latestDebug = null;
  try {
    const logs = JSON.parse(window.localStorage.getItem("word-quest-infinity.weak-word-debug.v1") || "[]");
    latestDebug = Array.isArray(logs) ? logs[0] ?? null : null;
  } catch {
    latestDebug = null;
  }
  const diagnostic = $("weakWordDiagnostic");
  if (diagnostic) {
    const localCount = loadWeakWordEntries().length;
    const sessionCount = session.getWeakWords().length;
    diagnostic.dataset.result = latestDebug?.result === "error" ? "error" : "info";
    diagnostic.textContent = "保存確認：端末記録 " + localCount + "語 ／ セーブ記録 " + sessionCount +
      "語 ／ 表示 " + entries.length + "語" +
      (latestDebug ? " ／ 最終ログ " + latestDebug.time + " " + latestDebug.message : " ／ バトル記録ログなし");
  }
  $("weakWordCount").textContent = entries.length + "語";
  $("weakMistakeTotal").textContent = "累計ミス " + totalMistakes + "回";
  list.replaceChildren();
  empty.hidden = entries.length > 0;

  for (const entry of entries) {
    const challenge = definitions.get(entry.wordId);
    const card = makeElement("article", "weak-card");
    card.dataset.wordId = entry.wordId;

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
  if (!button) return;
  const card = button.closest(".weak-card");
  const wordId = card?.dataset.wordId;
  if (!wordId) return;

  if (button.dataset.action === "reveal") {
    const answer = card.querySelector(".weak-answer");
    answer.hidden = false;
    button.hidden = true;
    card.querySelector('button[data-action="mastered"]').hidden = false;
    feedback.textContent = "答えを確認して、覚えたら「覚えた！」を押そう。";
    return;
  }

  if (button.dataset.action === "mastered") {
    const sessionResult = session.markWeakWordMastered(wordId);
    const storedEntries = loadWeakWordEntries();
    const hadLocalEntry = storedEntries.some((entry) => entry.wordId === wordId);
    const localEntries = storedEntries.filter((entry) => entry.wordId !== wordId);
    const localResult = saveWeakWordEntries(localEntries);
    if (!sessionResult.removed && !hadLocalEntry) return;
    feedback.textContent = sessionResult.saved || localResult.saved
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
