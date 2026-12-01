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

const homeBackSelector = [
  '.topline .back[href="./index.html"]',
  '.topline .back-link[href="./index.html"]',
  'main > .back[href="./index.html"]',
  '.back-home[href="./index.html"]',
  '.character-footer a[href="./index.html"]',
].join(", ");

const facilitySteps = [
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "街の施設メニューを開こう",
    description: "ホーム画面の「施設」を押すと、街で利用できる施設の一覧が開くよ。施設を使いたいときは、まずここから行き先を選ぼう。",
    hint: "光っている「施設」を実際にタップして、一覧を開いてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./shop.html"]',
    title: "ショップへ行ってみよう",
    description: "施設一覧から「ショップ」を選ぶと、お店の画面へ移動できるよ。まずは場所を覚えておこう。",
    hint: "施設一覧の「ショップ」をタップしてね。",
    action: "tap",
  },
  {
    page: "shop.html",
    selector: homeBackSelector,
    title: "ショップは道具や装備を買う場所",
    description: "回復薬などの道具や、武器・盾・防具をゴールドで購入できる場所だよ。品ぞろえを見て、冒険前に必要なものを準備するときに使おう。今回は購入ボタンを押さなくて大丈夫。",
    hint: "光っている「ホームへ戻る」を押して、ホームへ戻ろう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "次は鍛冶屋へ",
    description: "ホームに戻ったら、もう一度「施設」を開こう。今度は素材から装備を作る鍛冶屋へ行ってみるよ。",
    hint: "「施設」をタップして一覧を開いてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./crafting.html"]',
    title: "鍛冶屋を選ぼう",
    description: "鍛冶屋も同じ施設一覧から行けるよ。素材を集めたあとに、ここで装備を作るんだ。",
    hint: "「鍛冶屋」をタップしてね。",
    action: "tap",
  },
  {
    page: "crafting.html",
    selector: homeBackSelector,
    title: "鍛冶屋は素材から装備を作る場所",
    description: "ダンジョンで集めた魔物の素材とゴールドを使い、武器や防具などを作成できるよ。レシピで必要素材を確かめて、足りない分を冒険で集めよう。今回は作成ボタンを押さず、画面を見るだけでOK。",
    hint: "「ホームへ戻る」を押して、次の施設を見に行こう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "戦闘スタイルの場所を確認",
    description: "ホームへ戻ったら「施設」を開こう。キャラクターの戦い方を切り替える場所も、この一覧にあるよ。",
    hint: "「施設」をタップしてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./characters.html"]',
    title: "戦闘スタイルを選ぼう",
    description: "「戦闘スタイル」を選ぶと、キャラクター一覧の画面へ移動するよ。",
    hint: "「戦闘スタイル」をタップしてね。",
    action: "tap",
  },
  {
    page: "characters.html",
    selector: homeBackSelector,
    title: "戦闘スタイルは戦い方を選ぶ場所",
    description: "キャラクターごとに得意な戦い方や専用スキルが違うよ。冒険前に自分のスタイルを選び、必要なら町に戻って変更しよう。今回はキャラクターを切り替えなくて大丈夫。",
    hint: "「ホームへ戻る」を押して、ホームへ戻ろう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "苦手単語帳も施設一覧から",
    description: "もう一度「施設」を開こう。バトルで間違えた英単語を復習する場所も用意されているよ。",
    hint: "「施設」をタップしてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./weak-words.html"]',
    title: "苦手単語帳を選ぼう",
    description: "施設一覧の「苦手単語帳」を押すと、復習ページへ移動できるよ。",
    hint: "「苦手単語帳」をタップしてね。",
    action: "tap",
  },
  {
    page: "weak-words.html",
    selector: homeBackSelector,
    title: "苦手単語帳は復習する場所",
    description: "バトルで間違えた単語がここに記録されるよ。意味や正解を確認して覚え直し、覚えた単語はリストから卒業させられるんだ。英語の力を伸ばしたいときに活用しよう。",
    hint: "「ホームへ戻る」を押して、次の施設へ進もう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "ゲーム設定の場所を確認",
    description: "次は「施設」を開いて、遊びやすさを調整するゲーム設定へ行ってみよう。",
    hint: "「施設」をタップしてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./settings.html"]',
    title: "ゲーム設定を選ぼう",
    description: "施設一覧の「ゲーム設定」から、演出やチュートリアルの設定を確認できるよ。",
    hint: "「ゲーム設定」をタップしてね。",
    action: "tap",
  },
  {
    page: "settings.html",
    selector: homeBackSelector,
    title: "ゲーム設定は遊び方を調整する場所",
    description: "タップ時の光り方などの演出を自分に合わせて変更できるよ。このページから施設編・バトル編のチュートリアルをいつでも見直せるんだ。今回は設定を変えずに戻ろう。",
    hint: "「ホームへ戻る」を押して、ホームへ戻ろう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".wfq-mobile-more, .wfq-more-trigger",
    title: "最後にアカウントの場所",
    description: "施設一覧にはアカウント管理もあるよ。最後に場所だけ確認しよう。",
    hint: "「施設」をタップしてね。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: '.wfq-drawer-link[href="./account.html"]',
    title: "アカウントを選ぼう",
    description: "「アカウント」から、ゲストプレイやGoogle連携、クラウドセーブの状態を確認できるよ。",
    hint: "「アカウント」をタップしてね。",
    action: "tap",
  },
  {
    page: "account.html",
    selector: homeBackSelector,
    title: "アカウントはセーブを守る場所",
    description: "ゲストデータの状態やGoogleアカウント連携、クラウドへの保存・復元を管理する画面だよ。端末を変えるときやデータを守りたいときに確認しよう。今回はログインや保存操作はしなくて大丈夫。",
    hint: "「ホームへ戻る」を押して、ホームへ戻ろう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: 'a.shortcut[href="./inventory.html"]',
    title: "装備・道具はホームからも開ける",
    description: "「冒険の準備」にある「装備・道具」から、アイテム画面へ直接移動できるよ。施設メニューとは別の、ホームのショートカットも覚えておこう。",
    hint: "「装備・道具」をタップしてね。",
    action: "tap",
  },
  {
    page: "inventory.html",
    selector: homeBackSelector,
    title: "装備・道具は持ち物を管理する場所",
    description: "持っている武器・防具・回復薬・素材を種類ごとに確認できるよ。装備の付け替えや道具の確認、素材の売却もここから行うんだ。今回はアイテムを使ったり、売ったりせずに戻ろう。",
    hint: "「ホームへ戻る」を押して、最後の案内へ進もう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: 'a.shortcut[href="./skills.html"]',
    title: "スキル工房もホームから開ける",
    description: "「冒険の準備」にある「スキル工房」から、技の管理画面へ移動できるよ。",
    hint: "「スキル工房」をタップしてね。",
    action: "tap",
  },
  {
    page: "skills.html",
    selector: homeBackSelector,
    title: "スキル工房は技を整える場所",
    description: "バトルで使う通常スキルやパッシブスキルを装備したり、ゴールドや素材を使って強化・進化させたりできるよ。キャラクターごとの技もここで確認しよう。今回は変更せずに戻ろう。",
    hint: "「ホームへ戻る」を押して、ホームへ戻ろう。",
    action: "tap",
  },
  {
    page: "index.html?tutorialFrame=1",
    selector: ".world-scene",
    title: "施設編クリア！",
    description: "これで街の施設と、ホームから直接開く準備メニューの場所が分かったね。施設では買う・作る・変更することができるけれど、チュートリアルでは場所と役割を覚えるだけで十分だよ。",
    hint: "次は訓練用の戦闘で、実際のバトルを体験しよう。",
    action: "complete",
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
  const target = event.target;
  if (!target || typeof target.closest !== "function" || phase !== "facility") return;
  const step = facilitySteps[facilityIndex];
  const isExpectedTarget = step?.action === "tap" && target.closest(step.selector);

  // Facility pages are view-only during the tour. Block purchases, crafting,
  // equipment changes, account actions, and other controls unless they are
  // the single highlighted navigation target for this step.
  if (!isExpectedTarget) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

  // Let the page finish its own click handlers (for example, closing the
  // facility drawer), then load the next real page or highlight the next control.
  const nextIndex = facilityIndex + 1;
  const isLink = Boolean(target.closest("a[href]"));
  if (isLink) event.preventDefault();
  window.setTimeout(() => setFacilityStep(nextIndex), 0);
}

function revealTutorialBackLinks() {
  const doc = frameDocument();
  if (!doc) return;
  const selector = [
    '.topline .back[href="./index.html"]',
    '.topline .back-link[href="./index.html"]',
    'main > .back[href="./index.html"]',
    '.back-home[href="./index.html"]',
    '.character-footer a[href="./index.html"]',
  ].join(", ");
  for (const link of doc.querySelectorAll(selector)) {
    link.hidden = false;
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
    if (step?.nextAction === "battle" && welcomeMode) {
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
  if (phase === "facility") revealTutorialBackLinks();
  installFrameListeners();

  const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
  if (step) {
    const expectedPage = phase === "facility" ? step.page.split("?")[0] : "battle.html";
    if (framePage() !== expectedPage) {
      frame.src = "./" + expectedPage;
      return;
    }
    window.setTimeout(() => updateSpotlight(step.selector), 120);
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
