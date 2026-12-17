import { createAppSession } from "./app-session.js";
import { WORD_CHALLENGES } from "./data/words.js";
import {
  createWordBattleState,
  getCurrentChallenge,
  getSpellingProgress,
  spawnLaneWave,
  setPlayerLane,
  collectCurrentLaneLetter,
  getContextSentencePrompt,
  WORD_LEARNING_MODE,
} from "./word-battle.js";
import { resolveWeakWordAccountId } from "./weak-words.js";
import { createWeakWordRepository } from "./weak-word-repository.js";
import {
  createWeakPracticeQueue,
  normalizePracticeAnswer,
} from "./weak-practice-core.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const requestedMode = params.get("mode") ?? WORD_LEARNING_MODE.CHOICE;
const validModes = new Set(Object.values(WORD_LEARNING_MODE));
const modeWasInvalid = !validModes.has(requestedMode);
const mode = modeWasInvalid ? WORD_LEARNING_MODE.CHOICE : requestedMode;
const requestedWordCode = params.get("word")?.trim() || null;
const modeLabels = {
  [WORD_LEARNING_MODE.CHOICE]: "選択モード",
  [WORD_LEARNING_MODE.SPELLING]: "スペル入力",
  [WORD_LEARNING_MODE.CONTEXT]: "文脈モード",
};

const session = createAppSession({
  holdWeakWordsUntilAccountVerified: true,
  autoCloudSync: false,
});

let repository = null;
let queue = [];
let queueIndex = 0;
let wordState = null;
let answered = false;
let active = false;
let practiceCorrectCount = 0;
let practiceWrongCount = 0;
let earnedExperience = 0;

function setFeedback(message, tone = "") {
  const target = $("practiceFeedback");
  target.textContent = message;
  target.dataset.tone = tone;
}

function setEmpty(title, message) {
  $("practicePanel").hidden = true;
  $("practiceResult").hidden = true;
  $("practiceEmpty").hidden = false;
  $("practiceEmptyTitle").textContent = title;
  $("practiceEmptyMessage").textContent = message;
  $("practiceCount").textContent = "復習対象を確認できません";
}

function currentEntry() {
  return queue[queueIndex] ?? null;
}

function currentChallenge() {
  const entry = currentEntry();
  return entry ? WORD_CHALLENGES[entry.challengeIndex] ?? null : null;
}

function updateModeHeader() {
  $("practiceModeLabel").textContent = modeLabels[mode];
  $("practiceCount").textContent = queue.length
    ? "対象 " + queue.length + "語 · " + (queueIndex + 1) + " / " + queue.length + "語目"
    : "対象単語なし";
}

function updateCharacterProgress() {
  const player = session.store.getState().player;
  $("practiceCharacterProgress").textContent =
    "冒険者 Lv." + player.level + " · EXP " + player.experience + " / " + player.nextLevelXp;
}

function updatePracticeHistory() {
  const entry = currentEntry();
  if (!entry) {
    $("practiceHistory").textContent = "このモードの復習記録";
    return;
  }
  const stats = session.getWeakPracticeStats(entry.wordCode, mode);
  const mastery = session.getWeakWordMasteryProgress(entry.wordCode);
  $("practiceHistory").textContent =
    "このモード 正解 " + stats.correct + " / ミス " + stats.incorrect +
    " · 連続 " + stats.streak + " · 全モード " +
    mastery.streak + " / " + mastery.required;
}

function makeLetterButton(letter) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "practice-letter";
  button.dataset.lane = String(letter.lane);
  button.textContent = letter.value;
  button.disabled = letter.disabled === true;
  button.setAttribute("aria-label", letter.value + "を選ぶ");
  return button;
}

function renderLetters() {
  const root = $("practiceLetters");
  root.replaceChildren();
  if (!wordState || answered) return;
  for (const letter of wordState.letters) {
    root.append(makeLetterButton(letter));
  }
}

function renderQuestion() {
  const entry = currentEntry();
  const challenge = currentChallenge();
  if (!entry || !challenge) {
    setEmpty("復習する単語がありません", "苦手単語帳へ戻って、登録されている単語を確認してね。");
    return;
  }

  active = true;
  $("practiceEmpty").hidden = true;
  $("practiceResult").hidden = true;
  $("practicePanel").hidden = false;
  updateModeHeader();
  updateCharacterProgress();
  updatePracticeHistory();

  $("practiceDifficulty").textContent = "難易度 Lv." + challenge.difficulty;
  $("practiceMistakes").textContent = "これまでのミス " + entry.mistakes + "回";
  $("practiceJapanese").hidden = mode === WORD_LEARNING_MODE.CONTEXT;
  $("practiceJapanese").textContent = challenge.japanese;
  $("practiceInstruction").textContent = mode === WORD_LEARNING_MODE.CHOICE
    ? "表示された5つの英字から、単語の先頭から順番に選ぼう。"
    : mode === WORD_LEARNING_MODE.SPELLING
      ? "日本語の意味を見て、英単語を最初から最後まで入力しよう。"
      : "英文の意味を考えて、空欄に入る英単語を入力しよう。";

  const contextPrompt = mode === WORD_LEARNING_MODE.CONTEXT
    ? getContextSentencePrompt(challenge)
    : null;
  $("practiceSentence").hidden = !contextPrompt;
  $("practiceSentence").textContent = contextPrompt ?? "";
  $("practiceTranslation").hidden = mode !== WORD_LEARNING_MODE.CONTEXT ||
    !(answered || wordState?.lastResult === "wrong");
  $("practiceTranslation").textContent = challenge.sentenceTranslation ?? "";

  const progress = $("practiceSpellingProgress");
  progress.hidden = mode !== WORD_LEARNING_MODE.CHOICE;
  progress.textContent = mode === WORD_LEARNING_MODE.CHOICE
    ? getSpellingProgress(wordState).replaceAll(" ", "　")
    : "";

  const letters = $("practiceLetters");
  letters.hidden = mode !== WORD_LEARNING_MODE.CHOICE || answered;
  renderLetters();

  const form = $("practiceAnswerForm");
  form.hidden = mode === WORD_LEARNING_MODE.CHOICE || answered;
  $("practiceAnswerLabel").textContent = mode === WORD_LEARNING_MODE.CONTEXT
    ? "英文の空欄に入る英単語"
    : "英単語のスペル";
  const input = $("practiceAnswerInput");
  input.maxLength = challenge.word.length;
  input.placeholder = challenge.word.length + "文字の英単語";
  input.disabled = answered;
  $("practiceSubmitButton").disabled =
    normalizePracticeAnswer(input.value).length !== challenge.word.length || answered;

  $("practiceContinueButton").hidden = !answered;
  $("practiceRetryButton").hidden = !answered;
  $("practiceBackButton").hidden = false;

  if (answered) {
    $("practiceContinueButton").textContent = requestedWordCode
      ? "苦手単語帳へ戻る"
      : queueIndex + 1 < queue.length
        ? "次の単語へ"
        : "復習を終了";
  }
}

function recordMiss() {
  const entry = currentEntry();
  if (!entry || !repository) return;
  practiceWrongCount += 1;
  const practiceResult = session.recordWeakPracticeResult(entry.wordCode, mode, false);
  if (!practiceResult.recorded) {
    console.warn("[WQI][WEAK_PRACTICE] 復習ミスの成績記録を保留しました", practiceResult.reason);
  }
  updatePracticeHistory();
  try {
    const result = repository.record(entry.wordCode, Date.now());
    const latest = result.entries.find((item) => item.wordCode === entry.wordCode);
    if (latest) {
      queue[queueIndex] = { ...entry, mistakes: latest.mistakes };
    }
    $("practiceMistakes").textContent = "これまでのミス " +
      (latest?.mistakes ?? entry.mistakes) + "回";
    if (!result.saved) {
      setFeedback("ミスは検知したけれど、端末への保存に失敗したよ。保存状態を確認してね。", "bad");
    }
    void repository.sync().catch((error) => {
      console.warn("[WQI][WEAK_PRACTICE] クラウド同期を保留しました", error);
    });
  } catch (error) {
    console.error("[WQI][WEAK_PRACTICE] ミスの記録に失敗しました", error);
    setFeedback("ミスの保存に失敗したよ。通信状態を確認してね。", "bad");
  }
}

function completeCurrentWord() {
  const challenge = currentChallenge();
  if (!challenge || answered) return;
  answered = true;
  const entry = currentEntry();
  let rewardMessage = "";
  let masteryMessage = "";
  if (entry) {
    const practiceResult = session.recordWeakPracticeResult(entry.wordCode, mode, true);
    if (!practiceResult.recorded) {
      console.warn("[WQI][WEAK_PRACTICE] 正解の成績記録を保留しました", practiceResult.reason);
    }
    practiceCorrectCount += 1;
    const mastery = practiceResult.masteryProgress ??
      session.getWeakWordMasteryProgress(entry.wordCode);
    if (mastery.ready) {
      masteryMessage = mastery.rewardClaimed
        ? " 3回連続正解！この単語は前に克服済みだよ。"
        : " 3回連続正解！克服達成。苦手単語帳でボーナスEXPを受け取ろう！";
    }
    const rewardAmount = Math.max(1, Math.ceil((challenge.difficulty ?? 1) / 2));
    const reward = session.awardWeakPracticeExperience(entry.wordCode, rewardAmount);
    if (reward.awarded > 0) {
      earnedExperience += reward.awarded;
      rewardMessage = " EXP +" + reward.awarded;
      if (!reward.saved) rewardMessage += "（保存待ち）";
    } else if (reward.reason === "already-rewarded") {
      rewardMessage = "（この単語の本日分EXPは受取済み）";
    } else if (reward.reason === "daily-limit") {
      rewardMessage = "（本日の復習EXP上限に到達）";
    } else {
      rewardMessage = "（EXPの保存を確認してね）";
    }
  }
  wordState = {
    ...wordState,
    phase: "word-complete",
    progressIndex: challenge.word.length,
    letters: [],
    lastResult: "word-complete",
  };
  $("practiceAnswerInput").disabled = true;
  $("practiceTranslation").hidden = mode !== WORD_LEARNING_MODE.CONTEXT;
  $("practiceTranslation").textContent = challenge.sentenceTranslation ?? "";
  const successMessage =
    "正解！ " + challenge.word + " を覚えられたね。" + rewardMessage +
    masteryMessage + " 単語帳からはまだ消えていないよ。";
  renderQuestion();
  updateCharacterProgress();
  updatePracticeHistory();
  setFeedback(successMessage, "good");
}

function startWord(index) {
  if (!Number.isInteger(index) || index < 0 || index >= queue.length) return;
  queueIndex = index;
  const entry = currentEntry();
  const base = createWordBattleState({ learningMode: mode });
  wordState = {
    ...base,
    challengeIndex: entry.challengeIndex,
  };
  if (mode === WORD_LEARNING_MODE.CHOICE) {
    wordState = spawnLaneWave(wordState);
  }
  answered = false;
  $("practiceAnswerInput").value = "";
  $("practiceAnswerInput").disabled = false;
  $("practiceSubmitButton").disabled = true;
  setFeedback("");
  renderQuestion();
  if (modeWasInvalid) {
    setFeedback("指定されたモードが正しくないため、選択モードで開始したよ。", "info");
  } else if (mode === WORD_LEARNING_MODE.CONTEXT) {
    setFeedback("文脈を読んで、空欄に合う単語を入力しよう。", "info");
  }
}

function finishPractice() {
  active = false;
  $("practicePanel").hidden = true;
  $("practiceEmpty").hidden = true;
  $("practiceResult").hidden = false;
  $("practiceCount").textContent = "全 " + queue.length + "語 完了";
  $("practiceResultMessage").textContent =
    "今回の復習：正解 " + practiceCorrectCount + "回・ミス " + practiceWrongCount +
    "回。キャラクターにEXP +" + earnedExperience +
    "。単語ごとに3回連続正解すると克服達成。苦手単語帳で「克服報酬を受け取る」を押すと、一度だけボーナスEXPを受け取って卒業できるよ。";
  updateCharacterProgress();
}

function continuePractice() {
  if (!answered) return;
  if (requestedWordCode) {
    window.location.assign("./weak-words.html");
    return;
  }
  if (queueIndex + 1 < queue.length) {
    startWord(queueIndex + 1);
    return;
  }
  finishPractice();
}

function chooseLane(lane) {
  if (!active || answered || mode !== WORD_LEARNING_MODE.CHOICE || !wordState) return;
  if (!Number.isInteger(lane)) return;
  const selected = setPlayerLane(wordState, lane);
  const picked = collectCurrentLaneLetter(selected);
  if (!picked.event) return;

  wordState = picked.state;
  if (picked.event.type === "wrong") {
    recordMiss();
    $("practiceTranslation").hidden = true;
    setFeedback("その文字ではないよ。残っている文字から選び直そう。", "bad");
    renderQuestion();
    setFeedback("その文字ではないよ。残っている文字から選び直そう。", "bad");
    return;
  }
  if (picked.event.type === "word-complete") {
    completeCurrentWord();
    return;
  }

  wordState = spawnLaneWave(wordState);
  setFeedback("正解！ 次の文字へ進もう。", "good");
  renderQuestion();
  setFeedback("正解！ 次の文字へ進もう。", "good");
}

function submitAnswer(event) {
  event.preventDefault();
  if (!active || answered || mode === WORD_LEARNING_MODE.CHOICE) return;
  const challenge = currentChallenge();
  if (!challenge) return;
  const input = $("practiceAnswerInput");
  const answer = normalizePracticeAnswer(input.value);
  input.value = answer;
  if (answer.length !== challenge.word.length) {
    setFeedback("英単語を最後まで入力してから答え合わせしてね。", "info");
    return;
  }
  if (answer === challenge.word) {
    completeCurrentWord();
    return;
  }

  wordState = { ...wordState, mistakes: wordState.mistakes + 1, lastResult: "wrong" };
  recordMiss();
  input.value = "";
  input.focus();
  $("practiceSubmitButton").disabled = true;
  if (mode === WORD_LEARNING_MODE.CONTEXT) {
    $("practiceTranslation").hidden = false;
    $("practiceTranslation").textContent = challenge.sentenceTranslation ?? "";
    setFeedback("おしい！ 文の意味も確認して、もう一度入力してみよう。", "bad");
  } else {
    setFeedback("スペルが違うよ。もう一度入力してみよう。", "bad");
  }
}

$("practiceLetters").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-lane]");
  if (!button || button.disabled) return;
  chooseLane(Number(button.dataset.lane));
});

$("practiceAnswerInput").addEventListener("input", () => {
  const input = $("practiceAnswerInput");
  const normalized = normalizePracticeAnswer(input.value);
  input.value = normalized;
  const challenge = currentChallenge();
  $("practiceSubmitButton").disabled =
    !challenge || normalized.length !== challenge.word.length || answered;
});

$("practiceAnswerForm").addEventListener("submit", submitAnswer);
$("practiceContinueButton").addEventListener("click", continuePractice);
$("practiceRetryButton").addEventListener("click", () => {
  if (answered) startWord(queueIndex);
});
$("practiceBackButton").addEventListener("click", () => {
  window.location.assign("./weak-words.html");
});
$("practiceResultBackButton").addEventListener("click", () => {
  window.location.assign("./weak-words.html");
});

document.addEventListener("keydown", (event) => {
  if (!active || answered || event.ctrlKey || event.metaKey || event.altKey) return;
  if (mode === WORD_LEARNING_MODE.CHOICE) {
    if (!/^[a-z]$/i.test(event.key)) return;
    const letter = wordState?.letters.find((item) =>
      item.value === event.key.toUpperCase() && item.disabled !== true);
    if (letter) {
      event.preventDefault();
      chooseLane(letter.lane);
    }
  } else if (event.key === "Enter" && document.activeElement !== $("practiceAnswerInput")) {
    event.preventDefault();
    $("practiceAnswerInput").focus();
  }
});

window.addEventListener("pagehide", () => session.save());
window.addEventListener("online", () => {
  if (repository) void repository.sync().catch((error) => {
    console.warn("[WQI][WEAK_PRACTICE] 再同期を保留しました", error);
  });
});

async function initialize() {
  $("practiceModeLabel").textContent = modeLabels[mode];
  setEmpty("アカウントを確認中", "保存された苦手単語を安全に読み込んでいます。");

  const accountId = await resolveWeakWordAccountId();
  if (!accountId) {
    setEmpty(
      "アカウントを確認できませんでした",
      "通信状態を確認して、苦手単語帳からもう一度開いてね。保存データは変更していないよ。",
    );
    return;
  }

  let supabaseClient;
  try {
    ({ supabase: supabaseClient } = await import("./supabase-auth.js"));
  } catch (error) {
    console.error("[WQI][WEAK_PRACTICE] 認証ライブラリを読み込めませんでした", error);
    setEmpty("保存機能を読み込めませんでした", "ページを再読み込みして、もう一度試してね。");
    return;
  }

  const identity = session.setWeakWordAccountId(accountId);
  if (!identity.updated) {
    setEmpty("アカウントを確認できませんでした", "保存データを保護するため、復習を開始できませんでした。");
    return;
  }

  repository = createWeakWordRepository({ accountId, client: supabaseClient });

  try {
    const cloudHandle = await session.startAutoCloudSync();
    await cloudHandle?.whenReady?.();
    repository.importLegacy(session.getWeakWords());
  } catch (error) {
    console.warn("[WQI][WEAK_PRACTICE] 旧セーブの確認を保留しました", error);
  }

  const syncResult = await repository.sync();
  if (!syncResult.synced) {
    console.warn("[WQI][WEAK_PRACTICE] クラウド同期は保留中です", syncResult.reason);
  }

  queue = createWeakPracticeQueue(repository.getEntries(), WORD_CHALLENGES, {
    mode,
    wordCode: requestedWordCode,
  });
  if (queue.length === 0) {
    const allEntries = repository.getEntries();
    if (requestedWordCode) {
      setEmpty(
        "この単語は復習対象にありません",
        "すでに苦手単語帳から卒業したか、保存対象にない単語のようです。単語帳へ戻って確認してね。",
      );
      return;
    }
    if (mode === WORD_LEARNING_MODE.CONTEXT && allEntries.length > 0) {
      setEmpty(
        "文脈モードで出題できる単語がありません",
        "文脈モードは例文が登録されている単語だけ出題するよ。選択モードかスペル入力で復習してね。",
      );
      return;
    }
    setEmpty(
      allEntries.length === 0 ? "苦手単語はまだありません" : "このモードの復習対象はありません",
      allEntries.length === 0
        ? "バトルで間違えた英単語が苦手単語帳に登録されると、ここで復習できるよ。"
        : "苦手単語帳に戻って、別の学習モードを選んでね。",
    );
    return;
  }

  updateModeHeader();
  startWord(0);
  if (!syncResult.synced) {
    setFeedback("端末に保存された単語で復習中。クラウド同期は通信が戻ると再試行するよ。", "info");
  }
}

void initialize().catch((error) => {
  console.error("[WQI][WEAK_PRACTICE] 初期化エラー", error);
  setEmpty("復習画面を起動できませんでした", "ページを再読み込みして、もう一度試してね。");
});
