import { didUseTutorialRecovery } from "./tutorial-battle-flow.js";

const params = new URLSearchParams(window.location.search);
const mode = params.get("mode") || (params.get("topic") === "battle" ? "battle" : "facility");
const welcomeMode = mode === "welcome";
const returnToSettings = params.get("return") === "settings";
const returnUrl = returnToSettings ? "./settings.html" : "./index.html";

const frame = document.getElementById("gameFrame");
const spotlight = document.getElementById("tutorialSpotlight");
const arrow = document.getElementById("tutorialArrow");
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
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "街の施設メニューを開こう", description: "ホーム画面の「施設」を押すと、街で利用できる施設の一覧が開くよ。施設を使いたいときは、まずここから行き先を選ぼう。", hint: "光っている「施設」を実際にタップして、一覧を開いてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./shop.html"]', title: "ショップへ行ってみよう", description: "施設一覧から「ショップ」を選ぶと、お店の画面へ移動できるよ。まずは場所を覚えておこう。", hint: "施設一覧の「ショップ」をタップしてね。", action: "tap" },
  { page: "shop.html?tutorialFrame=1", selector: homeBackSelector, title: "ショップは道具や装備を買う場所", description: "回復薬などの道具や、武器・盾・防具をゴールドで購入できる場所だよ。品ぞろえを見て、冒険前に必要なものを準備するときに使おう。今回は購入ボタンを押さなくて大丈夫。", hint: "光っている「ホームへ戻る」を押して、ホームへ戻ろう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "次は鍛冶屋へ", description: "ホームに戻ったら、もう一度「施設」を開こう。今度は素材から装備を作る鍛冶屋へ行ってみるよ。", hint: "「施設」をタップして一覧を開いてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./crafting.html"]', title: "鍛冶屋を選ぼう", description: "鍛冶屋も同じ施設一覧から行けるよ。素材を集めたあとに、ここで装備を作るんだ。", hint: "「鍛冶屋」をタップしてね。", action: "tap" },
  { page: "crafting.html?tutorialFrame=1", selector: homeBackSelector, title: "鍛冶屋は素材から装備を作る場所", description: "ダンジョンで集めた魔物の素材とゴールドを使い、武器や防具などを作成できるよ。レシピで必要素材を確かめて、足りない分を冒険で集めよう。今回は作成ボタンを押さず、画面を見るだけでOK。", hint: "「ホームへ戻る」を押して、施設一覧へ戻ろう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "スキル工房も施設一覧にあるよ", description: "スキル工房では、バトルで使う技を装備したり、強化・進化させたりできるよ。場所を確認するため、もう一度施設一覧を開こう。", hint: "「施設」をタップしてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./skills.html"]', title: "スキル工房を選ぼう", description: "施設一覧の「スキル工房」から技の管理画面へ移動できるよ。これからはホームではなく、ここから開こう。", hint: "「スキル工房」をタップしてね。", action: "tap" },
  { page: "skills.html?tutorialFrame=1", selector: homeBackSelector, title: "スキル工房は技を整える場所", description: "通常スキルやパッシブスキルを装備したり、ゴールドや素材を使って強化・進化させたりできるよ。今回は変更せずに、ホームへ戻ろう。", hint: "「ホームへ戻る」を押して、次の施設を見に行こう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "戦闘スタイルの場所を確認", description: "次はキャラクターの戦い方を切り替える場所を見てみよう。施設一覧を開いてね。", hint: "「施設」をタップしてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./characters.html"]', title: "戦闘スタイルを選ぼう", description: "「戦闘スタイル」を選ぶと、キャラクター一覧の画面へ移動するよ。", hint: "「戦闘スタイル」をタップしてね。", action: "tap" },
  { page: "characters.html?tutorialFrame=1", selector: homeBackSelector, title: "戦闘スタイルは戦い方を選ぶ場所", description: "キャラクターごとに得意な戦い方や専用スキルが違うよ。冒険前に自分のスタイルを選び、必要なら町に戻って変更しよう。今回はキャラクターを切り替えなくて大丈夫。", hint: "「ホームへ戻る」を押して、ホームへ戻ろう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "苦手単語帳も施設一覧から", description: "バトルで間違えた英単語を復習する場所も、施設一覧から開けるよ。もう一度メニューを開こう。", hint: "「施設」をタップして一覧を開いてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./weak-words.html"]', title: "苦手単語帳を選ぼう", description: "施設一覧の「苦手単語帳」を押すと、復習ページへ移動できるよ。", hint: "「苦手単語帳」をタップしてね。", action: "tap" },
  { page: "weak-words.html?tutorialFrame=1", selector: homeBackSelector, title: "苦手単語帳は復習する場所", description: "バトルで間違えた単語がここに記録されるよ。意味や正解を確認して覚え直し、覚えた単語はリストから卒業させられるんだ。英語の力を伸ばしたいときに活用しよう。", hint: "「ホームへ戻る」を押して、次の施設へ進もう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "ゲーム設定の場所を確認", description: "次は「ゲーム設定」を見てみよう。施設一覧を開いてね。", hint: "「施設」をタップしてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./settings.html"]', title: "ゲーム設定を選ぼう", description: "施設一覧の「ゲーム設定」から、演出やチュートリアルの設定を確認できるよ。", hint: "「ゲーム設定」をタップしてね。", action: "tap" },
  { page: "settings.html?tutorialFrame=1", selector: homeBackSelector, title: "ゲーム設定は遊び方を調整する場所", description: "タップ時の光り方などの演出を自分に合わせて変更できるよ。このページから施設編・バトル編のチュートリアルをいつでも見直せるんだ。今回は設定を変えずに戻ろう。", hint: "「ホームへ戻る」を押して、ホームへ戻ろう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: ".wfq-mobile-more, .wfq-more-trigger", title: "最後にアカウントの場所", description: "施設一覧にはアカウント管理もあるよ。最後に場所だけ確認しよう。", hint: "「施設」をタップしてね。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.wfq-drawer-link[href="./account.html"]', title: "アカウントを選ぼう", description: "「アカウント」から、ゲストプレイやGoogle連携、クラウドセーブの状態を確認できるよ。", hint: "「アカウント」をタップしてね。", action: "tap" },
  { page: "account.html?tutorialFrame=1", selector: "#accountTutorialContinue, #accountTutorialBack, " + homeBackSelector, title: "アカウントはセーブを守る場所", description: "ゲストデータの状態やGoogleアカウント連携、クラウドへの保存・復元を管理する画面だよ。端末を変えるときやデータを守りたいときに確認しよう。今回はログインや保存操作はしなくて大丈夫。", hint: "「ホームへ戻る」を押して、ホームへ戻ろう。", action: "tap" },
  { page: "index.html?tutorialFrame=1", selector: '.explore-link[href="./dungeons.html"]', title: "ダンジョンへの入口を見つけよう", description: "通常の冒険に出発するときは、ホームの「冒険へ出発する」を押すよ。ここからダンジョン選択画面へ移動するんだ。", hint: "光っている「冒険へ出発する」をタップしてね。", action: "tap" },
  { page: "dungeons.html?tutorialFrame=1", selector: ".dungeon-card", title: "挑戦するダンジョンを選ぼう", description: "ダンジョン選択画面では、森の遺跡や氷の洞窟など、解放されているエリアを選べるよ。カードを押すと、そのエリアの階層一覧に切り替わるんだ。", hint: "挑戦したいダンジョンのカードをタップしてね。", action: "tap" },
  { page: "dungeons.html?tutorialFrame=1", selector: "#floorGrid .floor-card:not(:disabled)", title: "挑戦する階層を選ぼう", description: "階層一覧から挑戦したい階を選ぶよ。解放済みの階層は何度でも挑戦できるけれど、先の階層は前の階層をクリアすると解放されるんだ。", hint: "光っている挑戦可能な階層をタップしてね。", action: "tap" },
  { page: "dungeons.html?tutorialFrame=1", selector: "#adventureButton", title: "選んだ階層へ出発しよう", description: "ダンジョンと階層が決まったら、下の「〇階から挑戦する」を押すとバトルへ進むよ。このチュートリアルでは実際の冒険は始まらないので安心してね。", hint: "光っている入場ボタンをタップして、出発方法を確認しよう。", action: "tap" },
  { page: "dungeons.html?tutorialFrame=1", selector: "#adventureButton", title: "冒険の入り方を覚えた！", description: "ホームの「冒険へ出発する」→ダンジョン選択→階層選択→「〇階から挑戦する」の順番で入場できるよ。", hint: "これで冒険の準備はOK。次は訓練用バトルで戦い方を体験しよう。", action: "complete", nextLabel: "バトル編へ", nextAction: "battle" },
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
    selector: "#skillPanel",
    count: 2,
  },
  heal: {
    title: "回復アイテムを使ってみよう",
    description: "訓練用にHPを減らし、回復薬を2個用意してあるよ。回復アイテム欄は画面の下にあるので、自動で見える位置まで移動するよ。",
    hint: "光っている「使う」をタップして、HPを回復してみよう。",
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
    selector: "#skillPanel",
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
let frameMutationObserver = null;
let spotlightUpdateQueued = false;
let hpBeforeHeal = null;
let recoveryPotionQuantityBeforeHeal = null;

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

function scheduleSpotlightUpdate() {
  if (spotlightUpdateQueued) return;
  spotlightUpdateQueued = true;
  window.requestAnimationFrame(() => {
    spotlightUpdateQueued = false;
    const step = phase === "facility" ? facilitySteps[facilityIndex] : battleSteps[battleStage];
    if (step) updateSpotlight(step.selector);
  });
}

function pointArrow(x, y, dx, dy) {
  if (phase === "battle" && battleStage === "word") {
    arrow.style.display = "none";
    return;
  }
  let length = Math.hypot(dx, dy);
  if (length < 0.001) {
    dx = 0;
    dy = 1;
    length = 1;
  }
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  arrow.style.left = x + "px";
  arrow.style.top = y + "px";
  arrow.style.transform = "translate(-50%, -50%) rotate(" + angle + "deg)";
  arrow.style.display = "grid";
}

function updateSpotlight(selector) {
  const target = findVisibleTarget(selector);
  if (!target) {
    spotlight.style.display = "none";
    arrow.style.display = "none";
    return;
  }

  const frameRect = frame.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const viewWidth = frame.contentWindow.innerWidth;
  const viewHeight = frame.contentWindow.innerHeight;
  const visibleLeft = Math.max(0, targetRect.left);
  const visibleTop = Math.max(0, targetRect.top);
  const visibleRight = Math.min(viewWidth, targetRect.right);
  const visibleBottom = Math.min(viewHeight, targetRect.bottom);
  const isOnScreen = visibleRight > visibleLeft && visibleBottom > visibleTop;

  if (isOnScreen) {
    const screenLeft = frameRect.left + visibleLeft;
    const screenTop = frameRect.top + visibleTop;
    const screenRight = frameRect.left + visibleRight;
    const screenBottom = frameRect.top + visibleBottom;
    const left = Math.max(frameRect.left + 4, screenLeft - 6);
    const top = Math.max(frameRect.top + 4, screenTop - 6);
    const right = Math.min(frameRect.right - 4, screenRight + 6);
    const bottom = Math.min(frameRect.bottom - 4, screenBottom + 6);

    spotlight.style.left = left + "px";
    spotlight.style.top = top + "px";
    spotlight.style.width = Math.max(28, right - left) + "px";
    spotlight.style.height = Math.max(28, bottom - top) + "px";
    spotlight.style.borderRadius = "13px";
    spotlight.style.background = "transparent";
    spotlight.removeAttribute("data-directional");
    spotlight.style.display = "block";

    const targetX = frameRect.left + (visibleLeft + visibleRight) / 2;
    const targetY = frameRect.top + (visibleTop + visibleBottom) / 2;
    const guideRect = guide.getBoundingClientRect();
    const guideX = guideRect.left + guideRect.width / 2;
    const guideY = guideRect.top + guideRect.height / 2;
    let dx = targetX - guideX;
    let dy = targetY - guideY;
    let distance = Math.hypot(dx, dy);
    if (distance < 1) {
      dx = 0;
      dy = 1;
      distance = 1;
    }
    const arrowOffset = Math.min(38, Math.max(24, distance * 0.14));
    pointArrow(
      targetX - dx / distance * arrowOffset,
      targetY - dy / distance * arrowOffset,
      dx,
      dy,
    );
    guide.dataset.placement = targetY > window.innerHeight * 0.52 ? "top" : "bottom";
    return;
  }

  // Never move the embedded page automatically. Show a small edge marker and
  // an arrow pointing toward the target; the player can scroll to it manually.
  const centerX = viewWidth / 2;
  const centerY = viewHeight / 2;
  let dx = (targetRect.left + targetRect.width / 2) - centerX;
  let dy = (targetRect.top + targetRect.height / 2) - centerY;
  if (Math.hypot(dx, dy) < 0.001) dy = 1;

  const halfWidth = Math.max(12, viewWidth / 2 - 22);
  const halfHeight = Math.max(12, viewHeight / 2 - 22);
  const scaleX = Math.abs(dx) > 0.001 ? halfWidth / Math.abs(dx) : Infinity;
  const scaleY = Math.abs(dy) > 0.001 ? halfHeight / Math.abs(dy) : Infinity;
  const scale = Math.min(scaleX, scaleY);
  const edgeX = centerX + dx * scale;
  const edgeY = centerY + dy * scale;
  const screenEdgeX = frameRect.left + edgeX;
  const screenEdgeY = frameRect.top + edgeY;
  const directionLength = Math.hypot(dx, dy);

  spotlight.style.left = (screenEdgeX - 10) + "px";
  spotlight.style.top = (screenEdgeY - 10) + "px";
  spotlight.style.width = "20px";
  spotlight.style.height = "20px";
  spotlight.style.borderRadius = "50%";
  spotlight.style.background = "rgba(255,224,155,.28)";
  spotlight.dataset.directional = "true";
  spotlight.style.display = "block";

  const unitX = dx / directionLength;
  const unitY = dy / directionLength;
  pointArrow(
    screenEdgeX - unitX * 28,
    screenEdgeY - unitY * 28,
    dx,
    dy,
  );
  guide.dataset.placement = edgeY > viewHeight * 0.52 ? "top" : "bottom";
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
  continueButton.hidden = config.action !== "next" && config.action !== "complete" &&
    !(phase === "facility" && config.action === "tap");
  continueButton.textContent = config.nextLabel ||
    (phase === "facility" && config.action === "tap"
      ? "操作できないときは次へ"
      : config.action === "complete" ? "完了してホームへ" : "次へ進む");
  skipButton.textContent = returnToSettings ? "終了して設定へ戻る" : "スキップしてホームへ";
  spotlight.style.display = "none";
  arrow.style.display = "none";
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
    window.setTimeout(() => updateSpotlight(step.selector), 520);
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

function readRecoveryPotionQuantity(doc) {
  const button = doc?.querySelector(
    '#inventoryItems button[data-item-action="use"][data-item-id="small-potion"]',
  );
  const label = button?.closest(".inventory-row")
    ?.querySelector(".inventory-value")?.textContent ?? "";
  const match = label.match(/×\s*(\d+)/);
  return match ? Number(match[1]) : null;
}

function focusBattleTarget(selector) {
  const doc = frameDocument();
  const target = doc?.querySelector(selector) ?? doc?.getElementById("inventoryItems");
  if (!doc || !target) return;
  try {
    // Only the battle recovery step moves its embedded page. Facility guidance
    // keeps the user's current scroll position untouched.
    const frameWindow = frame.contentWindow;
    const rect = target.getBoundingClientRect();
    const top = Math.max(
      0,
      rect.top + frameWindow.scrollY - frameWindow.innerHeight * 0.4,
    );
    frameWindow.scrollTo({ top, behavior: "smooth" });
  } catch {
    // Scrolling is an enhancement; the edge marker remains available.
  }
  window.setTimeout(() => updateSpotlight(selector), 180);
  window.setTimeout(() => updateSpotlight(selector), 520);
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
  const currentPotionQuantity = readRecoveryPotionQuantity(doc);

  if (battleStage === "start" && isSkillOpen) {
    battleStage = "skill";
    renderBattleStage();
  } else if (battleStage === "skill" && !isSkillOpen && canType) {
    hpBeforeHeal = currentHp;
    recoveryPotionQuantityBeforeHeal = currentPotionQuantity;
    battleStage = "heal";
    renderBattleStage();
    window.requestAnimationFrame(() => focusBattleTarget(battleSteps.heal.selector));
  } else if (battleStage === "heal" && didUseTutorialRecovery({
    hpBefore: hpBeforeHeal,
    hpAfter: currentHp,
    potionQuantityBefore: recoveryPotionQuantityBeforeHeal,
    potionQuantityAfter: currentPotionQuantity,
  })) {
    hpBeforeHeal = null;
    recoveryPotionQuantityBeforeHeal = null;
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
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  const target = path.find((node) => node && typeof node.closest === "function") ??
    (event.target && typeof event.target.closest === "function" ? event.target : null);
  if (!target || phase !== "facility") return;

  const step = facilitySteps[facilityIndex];
  let expectedTarget = null;
  if (step?.action === "tap") {
    try {
      expectedTarget = target.closest(step.selector);
    } catch {
      expectedTarget = null;
    }
  }

  // Keep the page safe during the tour, but do not depend on the highlight
  // being visible for the escape button in the guide to remain usable.
  if (!expectedTarget) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }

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
  frameMutationObserver?.disconnect();
  boundDocument = doc;
  doc.addEventListener("click", handleFrameClick, true);
  doc.addEventListener("scroll", scheduleSpotlightUpdate, true);
  frame.contentWindow.addEventListener("resize", scheduleSpotlightUpdate, { passive: true });

  if (doc.documentElement && frame.contentWindow.MutationObserver) {
    frameMutationObserver = new frame.contentWindow.MutationObserver(scheduleSpotlightUpdate);
    frameMutationObserver.observe(doc.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "aria-hidden", "aria-expanded"],
    });
  }
}

function handleContinue() {
  if (phase === "facility") {
    const step = facilitySteps[facilityIndex];
    if (step?.action === "tap") {
      setFacilityStep(facilityIndex + 1);
    } else if (step?.nextAction === "battle" && welcomeMode) {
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
// Only the battle tutorial needs state polling. Facility guidance updates on
// page load, step changes, resize, and user scrolling to avoid mobile layout churn.
window.setInterval(() => {
  if (phase === "battle") pollBattleState();
}, 500);

skipButton.textContent = returnToSettings ? "終了して設定へ戻る" : "スキップしてホームへ";
if (mode === "battle") {
  startBattleTutorial();
} else {
  startFacilityTutorial();
}
