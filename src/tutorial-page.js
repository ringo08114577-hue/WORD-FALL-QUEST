import { TUTORIAL_CONTENT } from "./tutorial-content.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const welcomeMode = params.get("mode") === "welcome";
const topic = params.get("topic") === "battle" ? "battle" : "facility";
const returnToSettings = params.get("return") === "settings";
const returnUrl = returnToSettings ? "./settings.html" : "./index.html";
const steps = welcomeMode
  ? [
      ...TUTORIAL_CONTENT.facility.map((step) => ({ ...step, chapter: "施設編", topic: "施設の使い方" })),
      ...TUTORIAL_CONTENT.battle.map((step) => ({ ...step, chapter: "バトル編", topic: "バトルのしかた" })),
    ]
  : TUTORIAL_CONTENT[topic].map((step) => ({
      ...step,
      chapter: topic === "battle" ? "バトル編" : "施設編",
      topic: topic === "battle" ? "バトルのしかた" : "施設の使い方",
    }));

let currentIndex = 0;

function finishTutorial() {
  if (welcomeMode) {
    try {
      window.localStorage.removeItem("wordQuestInfinityTutorialPending");
      window.localStorage.setItem("wordQuestInfinityTutorialCompleted", "1");
    } catch {
      // The guide can still be closed when storage is unavailable.
    }
  }
  window.location.assign(returnUrl);
}

function renderStep() {
  const step = steps[currentIndex];
  const overallLabel = welcomeMode
    ? (currentIndex + 1) + " / " + steps.length
    : (currentIndex + 1) + " / " + steps.length;
  $("chapterLabel").textContent = step.chapter;
  $("topicLabel").textContent = step.topic;
  $("stepTitle").textContent = step.title;
  $("stepDescription").textContent = step.description;
  $("stepTip").textContent = step.tip;
  $("stepCounter").textContent = overallLabel;
  const progress = Math.round((currentIndex + 1) / steps.length * 100);
  $("progressFill").style.width = progress + "%";
  $("progressTrack").setAttribute("aria-valuenow", String(progress));
  $("previousButton").disabled = currentIndex === 0;
  $("nextButton").textContent = currentIndex === steps.length - 1
    ? (returnToSettings ? "設定へ戻る" : "ホームへ進む")
    : "次へ進む";
  $("skipButton").textContent = welcomeMode ? "スキップしてホームへ" : "ガイドを閉じる";
  $("tutorialSubtitle").textContent = welcomeMode
    ? "施設の使い方とバトルの基本を、順番に確認しよう。"
    : "ゲームの操作をいつでも確認できるよ。";
  document.title = "WORD QUEST INFINITY | " + step.topic;
}

$("previousButton").addEventListener("click", () => {
  if (currentIndex <= 0) return;
  currentIndex -= 1;
  renderStep();
});

$("nextButton").addEventListener("click", () => {
  if (currentIndex >= steps.length - 1) {
    finishTutorial();
    return;
  }
  currentIndex += 1;
  renderStep();
});

$("skipButton").addEventListener("click", finishTutorial);
$("exitLink").href = returnUrl;
$("exitLink").textContent = welcomeMode ? "ホームへ" : returnToSettings ? "設定へ戻る" : "ホームへ";
renderStep();
