import { getReceptionistAdvice } from "./receptionist-advisor.js";
import { getBlacksmithAdvice } from "./blacksmith-advisor.js";
import { getMerchantAdvice } from "./merchant-advisor.js";
import { isValidJobId } from "./jobs.js";
import { createGameIcon } from "./game-icons.js";
import { MERCHANT_PORTRAIT_DATA_URI } from "./merchant-art.js";

const NAV_ITEMS = Object.freeze([
  { href: "./index.html", file: "index.html", icon: "home", label: "ホーム" },
  { href: "./dungeons.html", file: "dungeons.html", icon: "adventure", label: "冒険" },
  { href: "./inventory.html", file: "inventory.html", icon: "inventory", label: "アイテム" },
  { href: "./status.html", file: "status.html", icon: "status", label: "能力" },
  { href: "./shop.html", file: "shop.html", icon: "shop", label: "ショップ" },
  { href: "./crafting.html", file: "crafting.html", icon: "forge", label: "鍛冶屋" },
]);
const MOBILE_NAV_ITEMS = Object.freeze(NAV_ITEMS.slice(0, 4));
const FACILITY_ITEMS = Object.freeze([
  { href: "./shop.html", file: "shop.html", icon: "shop", label: "ショップ", note: "道具・武器を購入" },
  { href: "./crafting.html", file: "crafting.html", icon: "forge", label: "鍛冶屋", note: "素材から装備を作成" },
  { href: "./characters.html", file: "characters.html", icon: "character", label: "戦闘スタイル", note: "戦い方を切り替える" },
  { href: "./skills.html", file: "skills.html", icon: "skill", label: "スキル工房", note: "技の装備・強化・進化" },
  { href: "./money-quests.html", file: "money-quests.html", icon: "coin", label: "金策クエスト", note: "毎日の依頼でゴールド獲得" },
]);

const NPC_PAGES = Object.freeze({
  "index.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "おかえりなさい！今日はどんな冒険に出かけますか？",
    lines: ["おかえりなさい！今日はどんな冒険に出かけますか？", "森の奥では、見慣れない魔物が目撃されています。準備は念入りに！", "装備やスキルの確認も忘れずに。今日の冒険も応援しています！"]
  },
  "dungeons.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "新しい依頼が届いていますよ。準備ができたら出発しましょう！",
    lines: ["新しい依頼が届いていますよ。準備ができたら出発しましょう！", "ダンジョンごとに現れる魔物も手に入る素材も違います。", "無理は禁物です。帰ってきたら報酬を確認しましょうね！"]
  },
  "shop.html": {
    name: "ロウ", role: "道具屋の店主", portrait: "./assets/npcs/merchant.webp",
    line: "武器も道具も揃ってるよ。必要なものを選んでいってくれ！",
    lines: ["武器も道具も揃ってるよ。必要なものを選んでいってくれ！", "回復アイテムは冒険の前に用意しておくと安心だ。", "素材を売ってゴールドにするのも忘れずにな！"]
  },
  "crafting.html": {
    name: "ガルド", role: "熟練の鍛冶職人", portrait: "./assets/npcs/blacksmith.webp",
    line: "素材を持ってきたな。よし、腕によりをかけて仕上げてやる！",
    lines: ["素材を持ってきたな。よし、腕によりをかけて仕上げてやる！", "強い装備を作るには、ダンジョンで珍しい素材を集めるんだ。", "作成した装備はアイテム欄から確認できるぞ！"]
  },
  "inventory.html": {
    name: "セシル", role: "ギルド倉庫係", portrait: "./assets/npcs/quartermaster.svg",
    line: "持ち物を整理しましょう。装備の付け替えもここでできますよ。",
    lines: ["持ち物を整理しましょう。装備の付け替えもここでできますよ。", "新しい装備を手に入れたら、今の装備と能力を比べてみましょう。", "素材はショップで売却できます。持ち物をすっきりさせましょう！"]
  },
  "status.html": {
    name: "エルナ", role: "冒険者ギルド教官", portrait: "./assets/npcs/trainer.svg",
    line: "自分の能力を知ることも、強くなるための大切な一歩よ。",
    lines: ["自分の能力を知ることも、強くなるための大切な一歩よ。", "装備やスキルの組み合わせで、戦い方も変わってくるわ。", "次の冒険に向けて、自分の成長を確かめていきましょう！"]
  },
  "skills.html": {
    name: "ノア", role: "魔法研究家", portrait: "./assets/npcs/arcanist.svg",
    line: "スキルを磨けば、強敵との戦いも有利に進められるぞ。",
    lines: ["スキルを磨けば、強敵との戦いも有利に進められるぞ。", "攻撃スキルは威力だけでなく、使いやすさも考えて選ぶんだ。", "育てたスキルを装備して、次の冒険で試してみよう！"]
  },
  "settings.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "操作や演出は、遊びやすいように調整できますよ。",
    lines: ["操作や演出は、遊びやすいように調整できますよ。", "画面の光り方などは、ゲーム設定から変えられます。", "自分に合った設定で、ゆっくり冒険を楽しんでくださいね！"]
  },
  "account.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "冒険の記録は大切に保管しましょう。セーブの設定はこちらです。",
    lines: ["冒険の記録は大切に保管しましょう。セーブの設定はこちらです。", "アカウントを連携すると、冒険の記録を引き継ぎやすくなります。", "困ったときは、ここでセーブの状態を確認してくださいね。"]
  },
  "characters.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "戦い方を選んで、自分に合ったスタイルで冒険しましょう！",
    lines: ["戦い方を選んで、自分に合ったスタイルで冒険しましょう！", "4つのスタイルは、それぞれ得意な戦い方が違います。", "気分や相手に合わせて、町で自由に切り替えられますよ。"]
  },
  "money-quests.html": {
    name: "リリア", role: "冒険者ギルド受付", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "今日の金策依頼を用意しました。達成して報酬を受け取ってくださいね！",
    lines: ["今日の金策依頼を用意しました。達成して報酬を受け取ってくださいね！", "依頼は毎日切り替わります。冒険や素材集めでゴールドを稼ぎましょう。", "報酬の受け取り忘れに気をつけてくださいね！"]
  },
  "weak-words.html": {
    name: "リリア", role: "英単語の復習案内", portrait: "./assets/npcs/guild-receptionist.webp",
    line: "バトルで間違えた単語は、ここで何度でも復習できますよ。",
    lines: ["バトルで間違えた単語は、ここで何度でも復習できますよ。", "答えを声に出したり、何度も書いたりして覚えていきましょう。", "覚えた単語は「覚えた！」を押してリストから卒業させましょう。"]
  }
});

const MORE_ITEMS = Object.freeze([
  { href: "./weak-words.html", file: "weak-words.html", icon: "weak-words", label: "苦手単語帳", note: "間違えた単語を復習" },
  { href: "./settings.html", file: "settings.html", icon: "settings", label: "ゲーム設定", note: "操作・演出を調整" },
  { href: "./account.html", file: "account.html", icon: "account", label: "アカウント", note: "セーブと連携を管理" },
]);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function pageFile() {
  return window.location.pathname.split("/").filter(Boolean).pop() || "index.html";
}
function navLink(item, current, className) {
  const link = el("a", className);
  link.href = item.href;
  if (item.file === current) link.setAttribute("aria-current", "page");
  const icon = el("span", "wfq-nav-icon");
  icon.append(createGameIcon(item.icon));
  link.append(icon, el("span", "wfq-nav-label", item.label));
  return link;
}


function createNpcStage(current) {
  const npc = NPC_PAGES[current] ?? NPC_PAGES["index.html"];
  const homeAdvice = current === "index.html"
    ? getReceptionistAdvice(window.WFQ_HOME_CONTEXT ?? {})
    : null;
  const blacksmithAdvice = current === "crafting.html"
    ? getBlacksmithAdvice(window.WFQ_BLACKSMITH_CONTEXT ?? {})
    : null;
  const merchantAdvice = current === "shop.html"
    ? getMerchantAdvice(window.WFQ_MERCHANT_CONTEXT ?? {})
    : null;
  const dynamicAdvice = homeAdvice ?? blacksmithAdvice ?? merchantAdvice;
  const lines = dynamicAdvice
    ? [dynamicAdvice.greeting, ...(npc.lines ?? []).slice(1)]
    : (Array.isArray(npc.lines) && npc.lines.length ? npc.lines : [npc.line]);
  const stage = el("section", "wfq-npc-stage");
  if (npc.portrait.endsWith("guild-receptionist.webp")) stage.classList.add("wfq-npc-stage--reception");
  if (homeAdvice) stage.classList.add("wfq-npc-stage--home");
  if (blacksmithAdvice) stage.classList.add("wfq-npc-stage--blacksmith");
  if (current === "shop.html") stage.classList.add("wfq-npc-stage--merchant");
  stage.setAttribute("aria-label", npc.name + "の案内");

  const portraitFrame = el("div", "wfq-npc-portrait");
  const portrait = document.createElement("img");
  portrait.src = current === "shop.html" ? MERCHANT_PORTRAIT_DATA_URI : npc.portrait;
  portrait.alt = npc.name;
  // Portraits are decorative and should not delay the first usable screen.
  portrait.loading = "lazy";
  portrait.decoding = "async";
  portrait.fetchPriority = "low";
  portraitFrame.append(portrait);

  const dialogue = el("div", "wfq-npc-dialogue");
  const identity = el("div", "wfq-npc-identity");
  identity.append(el("strong", "wfq-npc-name", npc.name), el("span", "wfq-npc-role", npc.role));
  const line = el("p", "wfq-npc-line", "「" + lines[0] + "」");
  line.setAttribute("aria-live", "polite");
  const nextButton = el("button", "wfq-npc-next", "つぎの話　›");
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", npc.name + "の会話を進める");
  let lineIndex = 0;
  nextButton.addEventListener("click", () => {
    lineIndex = (lineIndex + 1) % lines.length;
    line.textContent = "「" + lines[lineIndex] + "」";
    stage.classList.remove("is-talking");
    void line.offsetWidth;
    stage.classList.add("is-talking");
  });
  dialogue.append(identity, line, nextButton);
  stage.append(portraitFrame, dialogue);

  const createAdviceCard = (advice, isBlacksmith) => {
    const card = el("aside", "wfq-npc-advice");
    card.setAttribute("aria-label", isBlacksmith ? "ガルドの鍛冶アドバイス" : "リリアのおすすめ冒険先");
    const copy = el("div", "wfq-npc-advice-copy");
    copy.append(
      el("span", "wfq-npc-advice-label",
        isBlacksmith
          ? advice.status === "ready" ? "今すぐ作成できる装備" : "次に作るおすすめ装備"
          : "本日のおすすめ"
      ),
      (() => {
        const title = el("strong", "wfq-npc-advice-title");
        title.append(createGameIcon(isBlacksmith ? "forge" : advice.dungeonIcon), document.createTextNode(" " + (isBlacksmith ? advice.itemName : advice.dungeonName)));
        return title;
      })(),
      el("p", "wfq-npc-advice-detail", advice.detail),
      el("span", "wfq-npc-advice-meta", advice.meta)
    );
    const link = el("a", "wfq-npc-advice-link",
      isBlacksmith ? "レシピを見る　›" : "冒険先を見る　›"
    );
    link.href = isBlacksmith ? "#facilityContent" : "./dungeons.html";
    card.append(copy, link);
    return card;
  };

  if (homeAdvice) {
    const card = createAdviceCard(homeAdvice, false);
    stage.append(card);
    window.addEventListener("wfq:home-context-updated", () => {
      const updated = getReceptionistAdvice(window.WFQ_HOME_CONTEXT ?? {});
      if (lineIndex === 0) line.textContent = "「" + updated.greeting + "」";
      lines[0] = updated.greeting;
      card.replaceWith(createAdviceCard(updated, false));
    });
  }
  if (blacksmithAdvice) {
    const card = createAdviceCard(blacksmithAdvice, true);
    stage.append(card);
    window.addEventListener("wfq:blacksmith-context-updated", () => {
      const updated = getBlacksmithAdvice(window.WFQ_BLACKSMITH_CONTEXT ?? {});
      if (lineIndex === 0) line.textContent = "「" + updated.greeting + "」";
      card.replaceWith(createAdviceCard(updated, true));
    });
  }
  if (merchantAdvice) {
    const createMerchantCard = (advice) => {
      const card = el("aside", "wfq-npc-advice wfq-npc-advice--merchant");
      card.setAttribute("aria-label", "ロウのおすすめ商品と売却案内");
      const copy = el("div", "wfq-npc-advice-copy");
      copy.append(
        el("span", "wfq-npc-advice-label", advice.label),
        (() => {
          const title = el("strong", "wfq-npc-advice-title");
          title.append(createGameIcon("shop"), document.createTextNode(" " + advice.itemName));
          return title;
        })(),
        el("p", "wfq-npc-advice-detail", advice.detail),
        el("span", "wfq-npc-advice-meta", advice.meta)
      );
      if (advice.sellableSummary) {
        copy.append(el("p", "wfq-npc-advice-sell", advice.sellableSummary));
      }
      const actions = el("div", "wfq-npc-advice-actions");
      const link = el("a", "wfq-npc-advice-link", advice.actionLabel);
      link.href = advice.actionHref;
      actions.append(link);
      if (advice.hasSellableMaterials) {
        const sellLink = el("a", "wfq-npc-advice-sell-link", "素材を売却する　›");
        sellLink.href = "./inventory.html";
        actions.append(sellLink);
      }
      card.append(copy, actions);
      return card;
    };
    const card = createMerchantCard(merchantAdvice);
    stage.append(card);
    window.addEventListener("wfq:merchant-context-updated", () => {
      const updated = getMerchantAdvice(window.WFQ_MERCHANT_CONTEXT ?? {});
      if (lineIndex === 0) line.textContent = "「" + updated.greeting + "」";
      card.replaceWith(createMerchantCard(updated));
    });
  }
  return stage;
}
function needsInitialJobSelection(current) {
  if (current === "job-selection.html") return false;
  try {
    const raw = window.localStorage.getItem("word-fall-quest.save.v1");
    if (!raw) return true;
    const snapshot = JSON.parse(raw);
    const extra = snapshot?.extra;
    // Saves created before the job system are migrated to the starting swordsman.
    if (!extra || !Object.hasOwn(extra, "jobId")) return false;
    return !isValidJobId(extra.jobId);
  } catch {
    return true;
  }
}

function setupSharedLayout() {
  const main = document.querySelector("main");
  if (!main || document.querySelector(".wfq-app-shell")) return;

  const current = pageFile();
  if (needsInitialJobSelection(current)) {
    window.location.replace("./job-selection.html");
    return;
  }
  const moreActive = MORE_ITEMS.some(item => item.file === current);
  const facilityActive = FACILITY_ITEMS.some(item => item.file === current);
  const mobileMenuActive = moreActive || facilityActive;
  const pageTitle = document.title.split("|")[1]?.trim() || "冒険者の拠点";
  document.body.dataset.wfqPage = current;
  if (facilityActive) main.classList.add("wfq-facility-window");


  const shell = el("div", "wfq-app-shell");
  const sidebar = el("aside", "wfq-sidebar");
  const brand = el("a", "wfq-brand");
  brand.href = "./index.html";
  const brandMark = el("span", "wfq-brand-mark");
  brandMark.append(createGameIcon("leaf"));
  brand.append(brandMark);
  const brandText = el("span", "wfq-brand-copy");
  brandText.append(el("strong", "", "WORD QUEST INFINITY"), el("small", "", "ADVENTURER'S HUB"));
  brand.append(brandText);
  sidebar.append(brand, el("div", "wfq-current-label", pageTitle), el("div", "wfq-nav-caption", "メインメニュー"));

  const sideNav = el("nav", "wfq-side-nav");
  sideNav.setAttribute("aria-label", "メインメニュー");
  for (const item of NAV_ITEMS) sideNav.append(navLink(item, current, "wfq-nav-link"));
  sidebar.append(sideNav, el("div", "wfq-nav-caption wfq-facility-caption", "街の施設"));

  const moreSide = el("button", "wfq-more-trigger");
  moreSide.append(createGameIcon("settings"), document.createTextNode("　街の施設"));
  moreSide.type = "button";
  moreSide.setAttribute("aria-expanded", "false");
  moreSide.setAttribute("aria-controls", "wfqFacilityDrawer");
  if (moreActive) moreSide.classList.add("is-active");
  sidebar.append(moreSide, el("div", "wfq-sidebar-spacer"), el("div", "wfq-sidebar-footer", "冒険の準備を整えよう！"));

  const content = el("div", "wfq-content");
  content.append(createNpcStage(current), main);
  shell.append(sidebar, content);
  document.body.insertBefore(shell, document.body.firstChild);

  const mobileNav = el("nav", "wfq-mobile-nav");
  mobileNav.setAttribute("aria-label", "メインメニュー");
  for (const item of MOBILE_NAV_ITEMS) mobileNav.append(navLink(item, current, "wfq-mobile-link"));
  const moreMobile = el("button", "wfq-mobile-more");
  moreMobile.type = "button";
  moreMobile.setAttribute("aria-label", "施設メニューを開く");
  moreMobile.setAttribute("aria-expanded", "false");
  moreMobile.setAttribute("aria-controls", "wfqFacilityDrawer");
  const mobileFacilityIcon = el("span", "wfq-mobile-icon");
  mobileFacilityIcon.append(createGameIcon("menu"));
  moreMobile.append(mobileFacilityIcon, el("span", "wfq-mobile-label", "施設"));
  if (mobileMenuActive) moreMobile.classList.add("is-active");
  mobileNav.append(moreMobile);
  document.body.append(mobileNav);

  const layer = el("div", "wfq-drawer-layer");
  layer.hidden = true;
  const backdrop = el("button", "wfq-drawer-backdrop");
  backdrop.type = "button";
  backdrop.setAttribute("aria-label", "施設メニューを閉じる");
  layer.append(backdrop);

  const drawer = el("section", "wfq-drawer");
  drawer.id = "wfqFacilityDrawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-labelledby", "wfqDrawerTitle");
  const header = el("div", "wfq-drawer-head");
  const title = el("h2", "wfq-drawer-title", "街の施設");
  title.id = "wfqDrawerTitle";
  const close = el("button", "wfq-drawer-close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "閉じる");
  header.append(title, close);
  drawer.append(header, el("p", "wfq-drawer-description", "行きたい施設を選んでください。"));

  const createDrawerNav = (items, label) => {
    const nav = el("nav", "wfq-drawer-grid");
    nav.setAttribute("aria-label", label);
    for (const item of items) {
      const link = el("a", "wfq-drawer-link");
      link.href = item.href;
      if (item.file === current) link.setAttribute("aria-current", "page");
      const icon = el("span", "wfq-drawer-icon");
      icon.append(createGameIcon(item.icon));
      link.append(icon);
      const copy = el("span", "wfq-drawer-copy");
      copy.append(el("strong", "", item.label), el("small", "", item.note ?? ""));
      link.append(copy);
      nav.append(link);
    }
    return nav;
  };
  drawer.append(
    createDrawerNav([...FACILITY_ITEMS, ...MORE_ITEMS], "施設一覧"),
  );
  layer.append(drawer);
  document.body.append(layer);

  let isOpen = false;
  const setOpen = open => {
    isOpen = Boolean(open);
    layer.hidden = !isOpen;
    document.body.classList.toggle("wfq-drawer-open", isOpen);
    moreSide.setAttribute("aria-expanded", String(isOpen));
    moreMobile.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) close.focus();
  };
  const toggle = () => setOpen(!isOpen);
  moreSide.addEventListener("click", toggle);
  moreMobile.addEventListener("click", toggle);
  backdrop.addEventListener("click", () => setOpen(false));
  close.addEventListener("click", () => setOpen(false));
  drawer.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen) {
      setOpen(false);
      moreSide.focus();
    }
  });

  // The shared navigation replaces old "back to home" links on normal pages.
  for (const link of main.querySelectorAll(".topline .back, .topline .back-link, main > .back")) {
    link.hidden = true;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupSharedLayout, { once: true });
} else {
  setupSharedLayout();
}
