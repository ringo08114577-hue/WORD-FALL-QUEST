const params = new URLSearchParams(window.location.search);
const mode = params.get("mode") || (params.get("topic") === "battle" ? "battle" : "facility");
const welcomeMode = mode === "welcome";
const returnToSettings = params.get("return") === "settings";
const returnUrl = returnToSettings ? "./settings.html" : "./index.html";

const frame = document.getElementById("gameFrame");
const spotlight = document.getElementById("tutorialSpotlight");
const guide = document.getElementById("tutorialGuide");
const chapter = document.getElementById("guideChapter");
const count = document.getElementById("guideCount");
const title = document.getElementById("guideTitle");
const description = document.getElementById("guideDescription");
const hint = document.getElementById("guideHint");
const progress = document.getElementById("guideProgress");
const progressFill = document.getElementById("guideProgressFill");
const continueButton = document.getElementById("continueTutorial");
const skipButton = document.getElementById("skipTutorial");

const facilitySteps = [
  {
    page: "index.html",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "街の施設を開こう",
    description: "ホーム画面の「施設」ボタンを押すと、ショップや鍛冶屋、戦闘スタイルなどの施設一覧が開くよ。",
    hint: "光っている「施設」ボタンを実際にタップしてね。",
    action: "tap",
  },
  {
    page: "index.html",
    selector: '.wfq-drawer-link[href="./shop.html"]',
    title: "ショップへ移動してみよう",
    description: "施設一覧には、冒険に必要な道具を買えるショップがあるよ。まずはショップを開いてみよう。",
    hint: "施設一覧の「ショップ」をタップしてね。",
    action: "tap",
  },
  {
    page: "shop.html",
    selector: "#facilityContent",
    title: "ショップで道具を準備",
    description: "ここでは回復薬や装備を購入できるよ。アイテムの種類を切り替えて、必要なものを選ぶ仕組みになっているんだ。",
    hint: "今回は購入しなくて大丈夫。画面を確認したら次へ進もう。",
    action: "next",
    nextPage: "crafting.html",
  },
  {
    page: "crafting.html",
    selector: "#facilityContent",
    title: "鍛冶屋で装備を作成",
    description: "魔物から集めた素材とゴールドを使って装備を作れるよ。強い装備ほど、珍しい素材が必要になるんだ。",
    hint: "レシピや必要素材を確認してみよう。",
    action: "next",
    nextPage: "characters.html",
  },
  {
    page: "characters.html",
    selector: "#characterGrid",
    title: "戦闘スタイルを選ぶ",
    description: "ここでキャラクターを切り替えられるよ。スタイルごとに得意な戦い方や専用スキルが違うんだ。",
    hint: "チュートリアル中は変更しなくてOK。カードを見てみよう。",
    action: "next",
    nextPage: "dungeons.html",
  },
  {
    page: "dungeons.html",
    selector: "#dungeonPage .dungeon-grid",
    title: "冒険するダンジョンを選択",
    description: "ダンジョンごとに出現する魔物や素材が異なるよ。挑戦する場所と階層を選んで冒険に出発するんだ。",
    hint: "ここでは選択しなくて大丈夫。次へ進もう。",
    action: "next",
    nextPage: "index.html?tutorialFrame=1",
  },
  {
    page: "index.html",
    selector: ".world-scene",
    title: "施設編クリア！",
    description: "ホームでは冒険の準備や現在のステータスを確認できるよ。施設で装備や技を整えたら、ここから冒険へ出発しよう。",
    hint: "基本の施設案内はここまで。次は実際のバトルを体験しよう。",
    action: "next",
    nextLabel: "バトル編へ",
    nextAction: "battle",
  },
];

const battleSteps = {
  start: {
    title: "訓練用の魔物と戦おう",
    description: "ここはチュートリアル専用の訓練場。通常の冒険とは別の戦闘で、セーブや所持品、報酬には影響しないよ。",
    hint: "「冒険を始める」をタップして訓練を開始しよう。",
    selector: "#startButton",
    count: 1,
  },
  skill: {
    title: "最初に使う技を選ぶ",
    description: "戦闘が始まると、装備中の技が表示されるよ。技によって攻撃の特徴や出題される単語の難易度が変わるんだ。",
    hint: "使ってみたい技を1つタップしてね。",
    selector: "#skillPanel .skill-button:not([hidden])",
    count: 2,
  },
  heal: {
    title: "回復アイテムを使ってみよう",
    description: "訓練用にHPを減らし、回復薬を2個用意してあるよ。HPが減ったときは、回復アイテム欄の「使う」で回復できるんだ。",
    hint: "光っている「使う」をタップしてHPを回復してみよう。",
    selector: '#inventoryItems button[data-item-action="use"]',
    count: 3,
  },
  word: {
    title: "英単語を完成させよう",
    description: "日本語のお題を英語にして、表示された英字を正しい順番で選ぼう。スマホは英字を直接タップ、PCはキーボード入力にも対応しているよ。",
    hint: "スペル欄がすべて埋まるまで、正しい文字を選んでね。",
    selector: "#arena",
    count: 4,
  },
  next: {
    title: "次の攻撃に使う技を選ぶ",
    description: "単語が完成すると攻撃が発動し、「次の技を選ぶ」ボタンが表示されるよ。技を選んでいる間は敵の時間が止まるんだ。",
    hint: "「次の技を選ぶ」をタップしてみよう。",
    selector: "#nextButton",
    count: 5,
  },
  skillAgain: {
    title: "2回目の技を選択",
    description: "さっきと同じ技でも、別の技でも選べるよ。敵のHPと自分のHPを見ながら、次の攻撃を決めよう。",
    hint: "もう一度、使う技を選んでね。",
    selector: "#skillPanel .skill-button:not([hidden])",
    count: 6,
  },
  done: {
    title: "バトル編クリア！",
    description: "技を選ぶ → 英単語を完成 → 攻撃 → 次の技を選ぶ、という流れが基本だよ。HPが減ったら回復アイテムも活用しよう。",
    hint: "この訓練はここで終了。通常の冒険に進んでも、訓練の結果は残らないよ。",
    selector: ".battle-status",
    count: 7,
  },
};

let phase = mode === "battle" ? "battle" : "facility";
let facilityIndex = 0;
let battleStage = "start";
let boundDocument = null;
let hpBeforeHeal = null;
let lastSpotlightTarget = null;

function safeStorage(action, key, value) {
  try {
    if (action === "remove") window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // The tutorial remains usable when browser storage is unavailable.
  }
}

function finishTutorial() {
  safeStorage("remove", "wordQuestInfinityTutorialPending");
  if (welcomeMode && phase === "battle" && battleStage === "done") {
    safeStorage("set", "wordQuestInfinityTutorialCompleted", "1");
  }
  window.location.assign(returnUrl);
}

function frameDocument() {
  try {
    return frame.contentDocument;
  } catch {
    return null;
  }
}

function framePage() {
  try {
    return frame.contentWindow.location.pathname.split("/").filter(Boolean).pop() || "index.html";
  } catch {
    return "";
  }
}

function findVisibleTarget(selector) {
  const doc = frameDocument();
  if (!doc || !selector) return null;
  let candidates = [];
  try {
    candidates = [...doc.querySelectorAll(selector)];
  } catch {
    return null;
  }
  return candidates.find((node) => {
    if (node.hidden || node.getAttribute("aria-hidden") === "true") return false;
    const style = frame.contentWindow.getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      rect.width > 0 && rect.height > 0;
  }) ?? null;
}

function updateSpotlight(selector) {
  const target = findVisibleTarget(selector);
  if (!target) {
    spotlight.style.display = "none";
    lastSpotlightTarget = null;
    return;
  }
  const rect = target.getBoundingClientRect();
  const viewHeight = frame.contentWindow.innerHeight;
  if (rect.top < 8 || rect.bottom > viewHeight - 8) {
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  const frameRect = frame.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const left = Math.max(4, frameRect.left + targetRect.left - 6);
  const top = Math.max(4, frameRect.top + targetRect.top - 6);
  spotlight.style.left = left + "px";
  spotlight.style.top = top + "px";
  spotlight.style.width = Math.max(28, Math.min(targetRect.width + 12, window.innerWidth - left - 4)) + "px";
  spotlight.style.height = Math.max(28, Math.min(targetRect.height + 12, window.innerHeight - top - 4)) + "px";
  spotlight.style.display = "block";
  guide.dataset.placement = targetRect.top > window.innerHeight * .52 ? "top" : "bottom";
  lastSpotlightTarget = target;
}

function renderGuide(config, chapterText, stepCount, stepTotal, selector) {
  chapter.textContent = chapterText;
  count.textContent = stepCount + " / " + stepTotal;
  title.textContent = config.title;
  description.textContent = config.description;
  hint.textContent = config.hint;
  const percent = Math.round(stepCount / stepTotal * 100);
  progressFill.style.width = percent + "%";
  progress.setAttribute("aria-valuenow", String(percent));
  continueButton.hidden = config.action !== "next" && config.action !== "complete";
  continueButton.textContent = config.nextLabel ||
    (config.action === "complete" ? "完了してホームへ" : "次へ進む");
  skipButton.textContent = returnToSettings ? "終了して設定へ戻る" : "スキップしてホームへ";
  spotlight.style.display = "none";
  lastSpotlightTarget = null;
  window.requestAnimationFrame(() => updateSpotlight(selector));
}

function setFacilityStep(index) {
  facilityIndex = index;
  const step = facilitySteps[facilityIndex];
  if (!step) {
    finishTutorial();
    return;
  }
  phase = "facility";
  renderGuide(step, "施設編", facilityIndex + 1, facilitySteps.length, step.selector);
  const currentPage = framePage();
  const stepPage = step.page.split("?")[0];
  if (currentPage !== stepPage) {
    frame.src = "./" + step.page;
  } else {
    window.setTimeout(() => updateSpotlight(step.selector), 120);
  }
}

function startFacilityTutorial() {
  phase = "facility";
  setFacilityStep(0);
}

function startBattleTutorial() {
  phase = "battle";
  battleStage = "start";
  renderBattleStage();
  frame.src = "./battle.html?tutorial=1";
}

function renderBattleStage() {
  const step = battleSteps[battleStage];
  renderGuide(
    { ...step, action: battleStage === "done" ? "complete" : "tap" },
    "バトル編",
    step.count,
    Object.keys(battleSteps).length,
    step.selector,
  );
}

function readPlayerHp(doc) {
  const match = doc?.getElementById("playerHp")?.textContent.match(/HP\s+(\d+)/);
  return match ? Number(match[1]) : null;
}

function pollBattleState() {
  if (phase !== "battle" || framePage() !== "battle.html") return;
  const doc = frameDocument();
  if (!doc) return;
  const skillPanel = doc.getElementById("skillPanel");
  const typingInput = doc.getElementById("typingInput");
  const nextButton = doc.getElementById("nextButton");
  const isSkillOpen = skillPanel && !skillPanel.hidden;
  const canType = typingInput && !typingInput.disabled;
  const currentHp = readPlayerHp(doc);

  if (battleStage === "start" && isSkillOpen) {
    battleStage = "skill";
    renderBattleStage();
  } else if (battleStage === "skill" && !isSkillOpen && canType) {
    hpBeforeHeal = currentHp;
    battleStage = "heal";
    renderBattleStage();
  } else if (battleStage === "heal" && hpBeforeHeal !== null &&
      currentHp !== null && currentHp > hpBeforeHeal) {
    battleStage = "word";
    renderBattleStage();
  } else if (battleStage === "word" && nextButton && !nextButton.hidden) {
    battleStage = "next";
    renderBattleStage();
  } else if (battleStage === "next" && isSkillOpen) {
    battleStage = "skillAgain";
    renderBattleStage();
  } else if (battleStage === "skillAgain" && !isSkillOpen && canType) {
    battleStage = "done";
    renderBattleStage();
  }
}

function handleFrameClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (phase === "facility") {
    if (facilityIndex === 0 && target.closest(".wfq-mobile-more, .wfq-more-trigger")) {
      window.setTimeout(() => setFacilityStep(1), 120);
    }
    return;
  }
}

function installFrameListeners() {
  const doc = frameDocument();
  if (!doc || doc === boundDocument) return;
  boundDocument = doc;
  doc.addEventListener("click", handleFrameClick, true);
  doc.addEventListener("scroll", () => {
    window.requestAnimationFrame(() => {
      const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
      if (step) updateSpotlight(step.selector);
    });
  }, true);
}

function handleContinue() {
  if (phase === "facility") {
    const step = facilitySteps[facilityIndex];
    if (step.nextPage) {
      setFacilityStep(facilityIndex + 1);
    } else if (step.nextAction === "battle" && welcomeMode) {
      startBattleTutorial();
    } else {
      finishTutorial();
    }
    return;
  }
  if (phase === "battle" && battleStage === "done") finishTutorial();
}

frame.addEventListener("load", () => {
  boundDocument = null;
  installFrameListeners();
  if (phase === "facility" && facilityIndex === 1 && framePage() === "shop.html") {
    setFacilityStep(2);
  } else {
    const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
    if (step) window.setTimeout(() => updateSpotlight(step.selector), 120);
  }
  if (phase === "battle") {
    const doc = frameDocument();
    const nav = doc?.querySelector(".battle-nav-links");
    if (nav) nav.hidden = true;
  }
});

continueButton.addEventListener("click", handleContinue);
skipButton.addEventListener("click", finishTutorial);
window.addEventListener("resize", () => {
  const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
  if (step) updateSpotlight(step.selector);
});
window.setInterval(() => {
  installFrameListeners();
  pollBattleState();
  const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
  if (step && lastSpotlightTarget?.isConnected) {
    // Keep the focus frame aligned while the embedded game scrolls or reflows.
    const rect = lastSpotlightTarget.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    spotlight.style.left = Math.max(4, frameRect.left + rect.left - 6) + "px";
    spotlight.style.top = Math.max(4, frameRect.top + rect.top - 6) + "px";
  }
}, 260);

skipButton.textContent = returnToSettings ? "終了して設定へ戻る" : "スキップしてホームへ";
if (mode === "battle") {
  startBattleTutorial();
} else {
  startFacilityTutorial();
}
