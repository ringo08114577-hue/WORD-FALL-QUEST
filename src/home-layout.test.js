import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");


test("旧店舗リンクはアイテム欄に表示しない", () => {
  const html = read("inventory.html");
  assert.doesNotMatch(html, /道具屋へ/);
  assert.doesNotMatch(html, /武器・防具屋へ/);
  assert.doesNotMatch(html, /href="\.\/items\.html"/);
  assert.doesNotMatch(html, /href="\.\/equipment\.html"/);
  assert.match(html, /href="\.\/index\.html"/);
});

test("アイテム欄の入手先と空表示は統合後のショップ名に統一する", () => {
  const script = read("src/inventory-page.js");
  assert.match(script, /sources\.push\("ショップ"\)/);
  assert.match(script, /ショップで装備を手に入れよう/);
  assert.match(read("inventory.html"), /data-category="weapon"[^>]*>装備<span id="weaponCount">/);
  assert.match(script, /装備タブには、武器・盾・鎧・アクセサリー/);
  assert.doesNotMatch(script, /武器タブ/);
  assert.match(script, /ショップやダンジョンの宝箱/);
  assert.doesNotMatch(script, /道具屋|武器・防具屋/);
});

test("装備4枠は装備タブ内だけに表示し、装備変更もそこで扱う", () => {
  const html = read("inventory.html");
  const script = read("src/inventory-page.js");
  const tabsIndex = html.indexOf('class="category-tabs"');
  const managementIndex = html.indexOf('id="equipmentManagement"');
  const itemsIndex = html.indexOf('id="inventoryGrid"');
  assert.ok(tabsIndex >= 0 && managementIndex > tabsIndex && itemsIndex > managementIndex);
  assert.match(html, /id="equipmentManagement"[^>]*hidden/);
  assert.match(html, /id="equipmentOverview"/);
  assert.match(script, /equipmentManagement\.hidden = activeCategory !== "weapon"/);
  assert.match(script, /if \(activeCategory === "weapon"\) renderEquipmentOverview/);
  assert.match(script, /equipButton\.dataset\.equipItem = item\.itemId/);
  assert.match(script, /GAME_ACTION\.PREPARE_EQUIPMENT/);
});

test("アイテム欄の未装備カードには現在の装備との能力比較を表示する", () => {
  const html = read("inventory.html");
  const script = read("src/inventory-page.js");
  const helper = read("src/equipment-comparison.js");
  assert.match(html, /\.item-comparison\{/);
  assert.match(html, /\.comparison-stat\.is-better/);
  assert.match(html, /\.comparison-stat\.is-worse/);
  assert.match(script, /compareEquipment\(item, currentItem\)/);
  assert.match(script, /現在の「/);
  assert.match(script, /未装備からの変化/);
  assert.match(script, /createItemCard\(item, state\.inventory\)/);
  assert.match(helper, /difference: after - before/);
  assert.match(helper, /hasChanges: stats\.some/);
});

test("アイテム欄の素材カードには1個売却とまとめ売却の操作がある", () => {
  const html = read("inventory.html");
  const script = read("src/inventory-page.js");
  assert.match(html, /sell-controls/);
  assert.match(script, /1個売る/);
  assert.match(script, /全部売る/);
  assert.match(script, /sellController\.sell\(itemId, quantity\)/);
  assert.match(script, /saves\.save\(\)/);
});

test("ホームは共通NPC案内の下に冒険エリア・ステータスを配置し、準備メニューは置かない", () => {
  const html = read("index.html");
  const shared = read("src/shared-layout.js");
  const scene = html.indexOf('class="world-scene"');
  const stats = html.indexOf('class="field-strip"');
  assert.match(html, /<main id="homePage">/);
  assert.ok(scene >= 0 && scene < stats);
  assert.doesNotMatch(html, /class="shortcuts"|冒険の準備|PREPARE YOURSELF|装備・道具/);
  assert.match(shared, /"index\.html": \{[\s\S]*?guild-receptionist\.webp/);
  assert.match(shared, /wfq:home-context-updated/);
  assert.match(html, /id="hpText"/);
  assert.match(html, /id="goldText"/);
  assert.match(html, /id="levelText"/);
  assert.match(html, /id="fieldStatusTitle">冒険者ステータス/);
  assert.match(html, /class="field-overview"/);
  assert.match(html, /class="field-meters"/);
  assert.match(html, /id="expText"/);
  assert.match(html, /id="expBar"/);
  assert.match(html, /id="hpLine" role="progressbar"/);
  assert.match(html, /id="expLine" role="progressbar"/);
  assert.match(html, /冒険へ出発する/);
  assert.match(html, /createAccountScopedAppSession/);
  assert.match(html, /session\.returnToTown\(\)/);
  assert.doesNotMatch(html, /guildTitle|talkButton|clerk-panel/);
  assert.doesNotMatch(html, /宿屋|innRestButton/);
});

test("ホームは他ページと同じ共通ナビゲーションを使う", () => {
  const html = read("index.html");
  const shared = read("src/shared-layout.js");
  assert.ok(html.includes('href="./dungeons.html"'), "home has an adventure destination");
  assert.ok(shared.includes('file: "inventory.html"'), "items remain available in the shared main navigation");
  assert.match(html, /冒険へ出発する/);
  assert.match(html, /shared-layout\.css/);
  assert.match(html, /field-guide-theme\.css/);
  assert.match(html, /shared-layout\.js/);
  for (const route of ["dungeons.html", "status.html", "shop.html", "crafting.html"]) {
    assert.ok(shared.includes('file: "' + route + '"'), route + " shared navigation");
  }
  assert.ok(shared.includes('file: "characters.html"'), "battle style is a facility item");
  assert.ok(shared.includes('file: "skills.html"'), "skill workshop is a facility item");
  assert.match(shared, /label: "スキル工房", note: "技の装備・強化・進化"/);
  assert.ok(shared.includes('label: "戦闘スタイル"'), "battle style has a clear facility label");
  for (const route of ["weak-words.html", "settings.html", "account.html"]) {
    assert.ok(shared.includes('file: "' + route + '"'), route + " shared facility menu");
  }
  assert.doesNotMatch(html, /class="bottom-nav"|id="facilityDrawer"|id="menuButton"/);
  assert.match(html, /session\.returnToTown\(\)/);
});

test("その他メニューには苦手単語帳・設定・アカウントをまとめ、施設メニューと重複させない", () => {
  const script = read("src/shared-layout.js");
  const menu = script.match(/const MORE_ITEMS = Object\.freeze\(\[([\s\S]*?)\]\);/)[1];
  assert.match(menu, /weak-words\.html/);
  assert.match(menu, /settings\.html[\s\S]*account\.html/);
  for (const file of ["shop.html", "crafting.html", "skills.html"]) {
    assert.doesNotMatch(menu, new RegExp(file.replace(".", "\\.")));
  }
});



test("共通レイアウトはページごとにNPCの立ち絵とセリフを切り替える", () => {
  const script = read("src/shared-layout.js");
  for (const [page, portrait] of [
    ["index.html", "guild-receptionist.webp"],
    ["dungeons.html", "guild-receptionist.webp"],
    ["shop.html", "merchant.webp"],
    ["crafting.html", "blacksmith.webp"],
    ["inventory.html", "quartermaster.svg"],
    ["status.html", "trainer.svg"],
    ["skills.html", "arcanist.svg"],
    ["settings.html", "guild-receptionist.webp"],
    ["account.html", "guild-receptionist.webp"],
  ]) {
    assert.match(script, new RegExp('"' + page + '"[\\s\\S]*?' + portrait));
  }
  assert.match(script, /createNpcStage\(current\)/);
  assert.match(script, /wfq-npc-stage/);
  const css = read("src/shared-layout.css");
  assert.match(css, /\.wfq-npc-portrait/);
  assert.match(css, /\.wfq-npc-dialogue/);
  assert.match(css, /\.wfq-npc-next/);
  assert.match(css, /@keyframes wfq-npc-line-in/);
  assert.match(script, /lineIndex = \(lineIndex \+ 1\) % lines\.length/);
  assert.ok(existsSync(new URL("assets/npcs/guild-receptionist.webp", root)), "受付嬢のWebP画像が存在する");
  assert.ok(existsSync(new URL("assets/npcs/merchant.webp", root)), "商人のWebP画像が存在する");
  assert.ok(existsSync(new URL("assets/npcs/blacksmith.webp", root)), "鍛冶師のWebP画像が存在する");
  for (const file of [
    "assets/npcs/blacksmith.svg",
    "assets/npcs/quartermaster.svg",
    "assets/npcs/trainer.svg",
    "assets/npcs/arcanist.svg",
  ]) assert.ok(read(file).includes("<svg"), file);
});

test("統合ショップ・鍛冶屋・スキル工房はそれぞれ独立したHTMLページを持つ", () => {
  for (const [file, facility] of [
    ["shop.html", "shop"],
    ["crafting.html", "crafting"],
    ["skills.html", "skills"],
  ]) {
    const html = read(file);
    assert.match(html, new RegExp('data-facility="' + facility + '"'));
    assert.match(html, /facility-page\.js/);
    assert.match(html, /index\.html/);
  }
});

test("ショップのスマホ表示は幅360px以下でも商品カードを2列にする", () => {
  const html = read("shop.html");
  assert.match(html, /@media\(max-width:360px\)[\s\S]*?\.offer-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(html, /\.offer-card button\{padding:8px 6px/);
});

test("ショップは商品を種類ごとに選択して購入だけできる", () => {
  const html = read("shop.html");
  const script = read("src/facility-page.js");
  assert.match(html, /data-facility="shop"/);
  assert.match(html, /ショップ/);
  assert.match(script, /SHOP_CATEGORY_OPTIONS/);
  assert.match(script, /何を買う？/);
  assert.match(script, /data-shop-category/);
  assert.match(script, /data-shop-back/);
  assert.match(script, /item\.type === "consumable"/);
  assert.match(script, /item\.slot === category/);
  assert.match(script, /shop\.buy\(shopButton\.dataset\.shopItem\)/);
  assert.doesNotMatch(script, /data-equip-item|PREPARE_EQUIPMENT|EQUIP_ITEM/);
  assert.match(script, /saves\.save\(\)/);
});

test("装備変更はアイテム欄に集約し、装備中の装備と付け替えボタンを表示する", () => {
  const html = read("inventory.html");
  const script = read("src/inventory-page.js");
  assert.match(html, /\.equip-button\{/);
  assert.match(script, /item\.equipped \? "装備中"/);
  assert.match(script, /equipButton.dataset.equipItem = item.itemId/);
  assert.match(script, /GAME_ACTION\.PREPARE_EQUIPMENT/);
  assert.match(script, /saves\.save\(\)/);
});

test("旧店舗URLは旧店舗名を表示せず、統合ショップへ転送する", () => {
  for (const file of ["items.html", "equipment.html"]) {
    const html = read(file);
    assert.match(html, /http-equiv="refresh"/);
    assert.match(html, /window\.location\.replace\("\.\/shop\.html"\)/);
    assert.match(html, /href="\.\/shop\.html"/);
    assert.match(html, /このページはショップに統合されました/);
    assert.doesNotMatch(html, /道具屋|武器・防具屋/);
  }
});

test("鍛冶屋は素材とゴールドを使った装備作成だけを行う", () => {
  const html = read("crafting.html");
  const script = read("src/facility-page.js");
  assert.match(html, /data-facility="crafting"/);
  assert.match(script, /renderCrafting/);
  assert.match(script, /何を作る？/);
  assert.match(script, /data-craft-category/);
  assert.match(script, /data-craft-back/);
  assert.match(script, /CRAFTING_CATEGORY_LABELS/);
  assert.match(script, /ITEM_DEFINITIONS\[itemId\]\?\.slot === slot/);
  assert.match(script, /crafting\.craft\(craftButton\.dataset\.craftItem\)/);
  assert.doesNotMatch(script, /data-equip-item|PREPARE_EQUIPMENT|EQUIP_ITEM/);
  assert.match(script, /saves.save()/);
});

test("ダンジョンカードは専用背景画像とコンパクトな進行情報を表示する", () => {
  const html = read("dungeons.html");
  const script = read("src/dungeons-page.js");
  const catalog = read("src/data/dungeons.js");
  assert.match(html, /<main id="dungeonPage">/);
  assert.match(html, /id="dungeonGrid"/);
  assert.match(html, /id="floorGrid"/);
  assert.match(html, /id="selectedDungeonName"/);
  assert.match(html, /id="selectedFloorLabel"/);
  assert.match(html, /id="adventureButton" href="\.\/battle\.html"/);
  assert.match(html, /repeat\(auto-fill,minmax\(145px,1fr\)\)/);
  assert.match(html, /repeat\(auto-fill,minmax\(130px,1fr\)\)/);
  assert.match(html, /\.dungeon-card-art img/);
  assert.match(html, /\.dungeon-card-shade/);
  assert.match(script, /artImage\.src = info\.art/);
  assert.match(script, /dungeon-card-head/);
  assert.match(script, /dungeon-card-footer/);
  assert.match(catalog, /art: "\.\/assets\/dungeons\/forest-ruins\.svg"/);
  assert.match(catalog, /art: "\.\/assets\/dungeons\/frozen-cavern\.svg"/);
  for (const path of ["assets/dungeons/forest-ruins.svg","assets/dungeons/frozen-cavern.svg"]) {
    assert.ok(existsSync(new URL(path, root)), path + " artwork exists");
    assert.match(read(path), /<svg[\s\S]*viewBox=/);
  }
  assert.doesNotMatch(script, /info\.description|dungeon-reward/);
  assert.match(script, /dungeon\.selectDungeon\(id\)/);
  assert.match(script, /dungeon\.selectFloor\(Number\(button\.dataset\.floor\)\)/);
  assert.match(script, /progress\.unlockedFloor/);
  assert.match(script, /\$\("selectedFloorLabel"\)\.textContent/);
  assert.match(script, /saves\.save\(\)/);
});

test("階層選択の背景・カード配色・ボス表示は選択中ダンジョンのテーマに連動する", () => {
  const html = read("dungeons.html");
  const script = read("src/dungeons-page.js");
  const catalog = read("src/data/dungeons.js");
  assert.ok(catalog.includes('id: "forest-ruins"'));
  assert.ok(catalog.includes('theme: "forest"'));
  assert.ok(catalog.includes('id: "frozen-cavern"'));
  assert.ok(catalog.includes('theme: "ice"'));
  assert.ok(script.includes('$("dungeonPage").dataset.dungeonTheme = info.theme ?? "default";'));
  assert.ok(script.includes("floor-card--boss"));
  assert.ok(script.includes("floor-card--locked"));
  assert.ok(script.includes("floor-card--cleared"));
  assert.ok(script.includes("button.dataset.floorState"));
  assert.ok(script.includes('button.setAttribute("aria-label", info.name'));
  assert.ok(html.includes('#dungeonPage[data-dungeon-theme="forest"] .floor-panel'));
  assert.ok(html.includes('#dungeonPage[data-dungeon-theme="ice"] .floor-panel'));
  assert.ok(html.includes('url("./assets/dungeons/forest-ruins.svg")'));
  assert.ok(html.includes('url("./assets/dungeons/frozen-cavern.svg")'));
  assert.ok(html.includes('#dungeonPage[data-dungeon-theme="ice"] .floor-card.selected'));
  assert.ok(html.includes(".floor-card.floor-card--boss"));
  assert.ok(html.includes("@media(prefers-reduced-motion:reduce)"));
  assert.ok(html.includes("#dungeonPage .dungeon-card,#dungeonPage .floor-card { transition:none; }"));
});

test("施設ページのID参照先がすべてHTML内に存在する", () => {
  const html = read("index.html");
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
});

test("ステータス画面は4枠のスキル装備を行い、強化はスキル工房に分ける", () => {
  const html = read("status.html");
  const script = read("src/status-page.js");
  assert.match(html, /冒険者ステータス/);
  assert.match(html, /status-page\.js/);
  assert.match(script, /GAME_ACTION\.EQUIP_SKILL/);
  assert.match(script, /equippedSkillIds/);
  assert.match(script, /skillLevels/);
  assert.match(read("skills.html"), /スキル工房/);
});

test("ホームには開発用画面へのリンクを表示せず、開発用ページも含めない", () => {
  const html = read("index.html");
  assert.ok(!html.includes("debug-state.html"));
  assert.doesNotMatch(html, /開発用画面/);
  assert.throws(() => read("debug-state.html"), { code: "ENOENT" });
});

test("ホームと各施設の初期表示は新しい冒険者の能力値と一致する", () => {
  const home = read("index.html");
  assert.match(home, /id="hpText">100 \/ 100</, "ホームの初期HP表示");
  assert.match(home, /id="levelText">LV\. 1</, "ホームの初期レベル表示");
  assert.match(home, /id="goldText">0 G</, "ホームの初期所持金表示");
  assert.match(home, /id="expText">0 \/ 100</, "ホームの初期経験値表示");
  assert.match(home, /経験値/);
  assert.match(home, /state\.player\.experience/);
  assert.match(home, /state\.player\.nextLevelXp/);
  for (const file of ["status.html", "skills.html", "shop.html", "crafting.html"]) {
    const html = read(file);
    assert.match(html, /HP 100 \/ 100/, file + " の初期HP表示");
    assert.doesNotMatch(html, /HP 3 \/ 3/, file + " に古いHP表示を残さない");
  }

  assert.match(read("status.html"), /id="attackValue">20/, "ステータス画面の初期攻撃力表示");
  const status = read("status.html");
  assert.match(status, /EXP 0 \/ 100/);
  assert.match(status, /aria-valuemax="100" aria-valuenow="0" id="expBar"/);
});

test("ゲーム設定ページは演出設定を保存し、ホームへ戻れる", () => {
  const html = read("settings.html");
  assert.match(html, /ゲーム設定/);
  assert.match(html, /id="laneFlashIntensity"/);
  assert.match(html, /<option value="none">なし<\/option>/);
  assert.match(html, /<option value="weak">弱<\/option>/);
  assert.match(html, /<option value="normal">標準<\/option>/);
  assert.match(html, /<option value="strong">強<\/option>/);
  assert.match(html, /wordFallQuestLaneFlashIntensity/);
  assert.match(html, /localStorage\.setItem\(laneFlashStorageKey, intensity\)/);
  assert.match(html, /href="\.\/index\.html"/);
  assert.doesNotMatch(html, /href="\.\/battle\.html"/);
});

test("ホームは共通NPC表示を使い、ステータスは主人公画像ローダーを使う", () => {
  const home = read("index.html");
  const status = read("status.html");
  const statusScript = read("src/status-page.js");
  const imageLoader = read("src/character-images.js");
  const shared = read("src/shared-layout.js");
  assert.match(shared, /"index\.html": \{[\s\S]*?portrait: "\.\/assets\/npcs\/guild-receptionist\.webp"/);
  assert.match(shared, /createNpcStage\(current\)/);
  assert.doesNotMatch(home, /heroAvatar|setCharacterImage/);
  assert.match(status, /<img id="heroAvatar" alt="主人公" hidden>/);
  assert.match(statusScript, /import \{ setCharacterImage \} from "\.\/character-images\.js"/);
  assert.ok(statusScript.includes('setCharacterImage($("heroAvatar"), "hero"'));
  assert.match(imageLoader, /hero: Object\.freeze\(\{ image: "assets\/characters\/hero\.webp" \}\)/);
});

test("共通UIにカードへ重なる円形の装飾ラインを表示しない", () => {
  const css = read("src/shared-layout.css");
  assert.doesNotMatch(css, /\.wfq-npc-stage::after/);
  assert.doesNotMatch(css, /\.wfq-content \.facility-link::after/);
  assert.doesNotMatch(css, /border-radius:\s*50%/);
});

test("ホームと通常ページは同じ共通レイアウトを読み込む", () => {
  const home = read("index.html");
  assert.match(home, /shared-layout\.css/);
  assert.match(home, /field-guide-theme\.css/);
  assert.match(home, /shared-layout\.js/);
  assert.match(home, /<main id="homePage">/);
  assert.doesNotMatch(home, /class="bottom-nav"|id="facilityDrawer"|page-shell/);
  const pages = ["inventory.html","shop.html","crafting.html","dungeons.html","status.html","skills.html","settings.html","account.html","weak-words.html","characters.html"];
  for (const page of pages) {
    const html = read(page);
    assert.ok(html.includes("shared-layout.css"), page + " stylesheet");
    assert.ok(html.includes("shared-layout.js"), page + " navigation");
    assert.ok(html.includes("<main"), page + " main content");
  }
  const css = read("src/shared-layout.css");
  assert.ok(css.includes("--wfq-page: #09121b"));
  assert.ok(css.includes("--wfq-green:"));
  assert.ok(css.includes("--wfq-gold: #e0b45b"));
  assert.ok(css.includes("color-scheme: dark"));
  assert.ok(css.includes(".wfq-mobile-nav"));
  assert.ok(css.includes("grid-template-columns:232px minmax(0,1fr)"));
});

test("PCメインメニューは6項目、スマホは4項目で、スキル工房は施設ドロワーに置く", () => {
  const script = read("src/shared-layout.js");
  const css = read("src/shared-layout.css");
  for (const file of ["index.html","dungeons.html","inventory.html","status.html","skills.html","shop.html","crafting.html"]) {
    assert.ok(script.includes(file), file + " main navigation");
  }
  const primaryItems = script.match(/const NAV_ITEMS = Object\.freeze\(\[([\s\S]*?)\]\);/)[1];
  const facilityItems = script.match(/const FACILITY_ITEMS = Object\.freeze\(\[([\s\S]*?)\]\);/)[1];
  assert.doesNotMatch(primaryItems, /skills\.html/);
  assert.match(facilityItems, /skills\.html[\s\S]*?スキル工房/);
  assert.match(script, /const MOBILE_NAV_ITEMS = Object\.freeze\(NAV_ITEMS\.slice\(0, 4\)\)/);
  assert.match(script, /const FACILITY_ITEMS = Object\.freeze\(\[/);
  assert.match(script, /createDrawerNav\(\[\.\.\.FACILITY_ITEMS, \.\.\.MORE_ITEMS\], "施設一覧"\)/);
  assert.match(script, /label: "ショップ", note: "道具・武器を購入"/);
  assert.match(script, /label: "鍛冶屋", note: "素材から装備を作成"/);
  assert.match(script, /label: "苦手単語帳", note: "間違えた単語を復習"/);
  assert.match(script, /label: "ゲーム設定", note: "操作・演出を調整"/);
  assert.match(script, /label: "アカウント", note: "セーブと連携を管理"/);
  assert.doesNotMatch(script, /wfq-drawer-caption/);
  assert.match(script, /aria-current/);
  assert.match(script, /aria-expanded/);
  assert.ok(script.includes('event.key === "Escape"'));
  assert.match(script, /wfqFacilityDrawer/);
  assert.match(css, /grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /align-items:flex-end/);
  assert.match(css, /justify-content:center/);
  assert.match(css, /border-top:2px solid #a58754/);
  assert.match(css, /width:min\(100%,640px\)/);
  assert.match(css, /overflow-y:auto; overscroll-behavior:contain/);
});

test("バトル画面には通常ナビゲーションを追加せず、戦闘操作を優先する", () => {
  const html = read("battle.html");
  assert.doesNotMatch(html, /shared-layout\\.js|shared-layout\\.css/);
});

test("元素術師のバトル画面は合成候補・16種類の合成と共鳴一覧・専用発動演出を表示する", () => {
  const battle = read("battle.html");
  const combos = read("src/elemental-combo.js");
  const combat = read("src/combat.js");
  assert.match(battle, /id="elementalComboPanel"/);
  assert.match(battle, /id="elementalComboOptions"/);
  assert.match(battle, /id="elementalComboCatalog"/);
  assert.match(battle, /function renderElementalComboPanel/);
  assert.match(battle, /showBattleEffect\([\s\S]*?"elemental-combo"/);
  assert.match(battle, /playBattleSe\("elemental-combo"\)/);
  assert.match(combat, /elementalComboPair/);
  assert.equal((combos.match(/effectLabel:/g) ?? []).length, 16);
  assert.match(combos, /sameElementResonance: true/);
  assert.match(battle, /属性共鳴/);
});


test("ホームのギルド受付は共通NPC案内として最初に表示され、会話を切り替えられる", () => {
  const html = read("index.html");
  const shared = read("src/shared-layout.js");
  assert.match(html, /shared-layout\.js/);
  assert.match(shared, /"index\.html": \{[\s\S]*?name: "リリア"/);
  assert.match(shared, /talkButton|wfq-npc-next/);
  assert.match(shared, /lineIndex = \(lineIndex \+ 1\) % lines\.length/);
  assert.match(shared, /wfq-npc-stage--home/);
  assert.match(html, /wfq:home-context-updated/);
});

test("受付嬢のおすすめ表示は現在のレベルとクリア状況に合わせて変わる", () => {
  const script = read("src/receptionist-advisor.js");
  assert.match(script, /推奨LV\.3/);
  assert.match(script, /HPが少なくなっています/);
  assert.match(script, /forestProgress\.cleared/);
  assert.match(script, /frozenProgress\.cleared/);
  assert.match(script, /presentation-only/);
});


test("鍛冶師NPCは素材・ゴールド・装備状況に応じた案内を表示する", () => {
  const script = read("src/shared-layout.js");
  const html = read("crafting.html");
  const facility = read("src/facility-page.js");
  assert.match(script, /getBlacksmithAdvice\(window\.WFQ_BLACKSMITH_CONTEXT/);
  assert.match(script, /wfq-npc-stage--blacksmith/);
  assert.match(script, /ガルドの鍛冶アドバイス/);
  assert.match(facility, /WFQ_BLACKSMITH_CONTEXT/);
  assert.match(facility, /wfq:blacksmith-context-updated/);
  assert.match(script, /blacksmith\.webp/);
});

test("鍛冶師のおすすめは装備・レシピを参照し、ゲーム状態を変更しない", () => {
  const script = read("src/blacksmith-advisor.js");
  assert.match(script, /CRAFTING_RECIPES/);
  assert.match(script, /ITEM_DEFINITIONS/);
  assert.match(script, /missingMaterials/);
  assert.match(script, /equipmentPower/);
  assert.match(script, /never spends gold, crafts items, or changes equipment/);
});


test("商人ロウは所持HP・回復薬・装備・素材に応じた案内を表示する", () => {
  const script = read("src/shared-layout.js");
  const facility = read("src/facility-page.js");
  const html = read("shop.html");
  assert.match(script, /getMerchantAdvice\(window\.WFQ_MERCHANT_CONTEXT/);
  assert.match(script, /wfq-npc-advice--merchant/);
  assert.match(script, /wfq:merchant-context-updated/);
  assert.match(facility, /WFQ_MERCHANT_CONTEXT/);
  assert.match(facility, /state\.player\.hp/);
  assert.match(script, /素材を売却する/);
  assert.match(html, /data-facility="shop"/);
});

test("商人の案内は購入や売却を自動実行せず、アイテム欄の売却画面へ案内する", () => {
  const script = read("src/merchant-advisor.js");
  assert.match(script, /ITEM_SHOP_PRICES/);
  assert.match(script, /sellPrice/);
  assert.match(script, /never purchases items or sells materials/);
  assert.match(script, /inventory\.html/);
  assert.match(script, /small-potion/);
  assert.match(script, /equipment/);
});



test("ショップのロウの画像・会話・おすすめ・操作ボタンは一つのパネルにまとまる", () => {
  const script = read("src/shared-layout.js");
  const css = read("src/shared-layout.css");
  assert.match(script, /wfq-npc-stage--merchant/);
  assert.match(script, /wfq-npc-advice-actions/);
  assert.match(script, /素材を売却する/);
  assert.match(css, /grid-template-areas:[\s\S]*"portrait dialogue"[\s\S]*"advice advice"/);
  assert.match(css, /\.wfq-npc-stage--merchant \.wfq-npc-dialogue[\s\S]*background:transparent/);
  assert.match(css, /@media\(max-width:480px\)[\s\S]*\.wfq-npc-stage--merchant/);
});


test("苦手単語帳ページはその他メニューから開けて、答えの確認と覚えた単語の卒業ができる", () => {
  const html = read("weak-words.html");
  const script = read("src/weak-words-page.js");
  const shared = read("src/shared-layout.js");
  assert.ok(html.includes('id="weakWordsHeadingIcon"'));
  assert.ok(html.includes("苦手単語帳"));
  assert.ok(html.includes('id="weakWordList"'));
  assert.ok(script.includes("repository?.getEntries()"));
  assert.ok(script.includes("createWeakWordRepository"));
  assert.ok(script.includes("repository.sync()"));
  assert.ok(script.includes('dataset.action = "reveal"'));
  assert.ok(script.includes('dataset.action = "mastered"'));
  assert.ok(script.includes("repository?.markMastered(wordCode)"));
  assert.ok(script.includes("session.markWeakWordMastered(wordCode)"));
  assert.ok(shared.includes('file: "weak-words.html"'));
  assert.ok(shared.includes('label: "苦手単語帳"'));
});


test("戦闘スタイルはホーム準備メニューではなく施設一覧から開く", () => {
  const script = read("src/shared-layout.js");
  const home = read("index.html");
  assert.doesNotMatch(home, /href="\.\/characters\.html"/);
  assert.match(script, /FACILITY_ITEMS = Object\.freeze\(\[[\s\S]*?file: "characters\.html"[\s\S]*?label: "戦闘スタイル"/);
  assert.match(script, /createDrawerNav\(\[\.\.\.FACILITY_ITEMS, \.\.\.MORE_ITEMS\], "施設一覧"\)/);
  assert.match(script, /"characters\.html": \{/);
  assert.match(read("characters.html"), /キャラクターを選ぶ/);
});


test("通常の施設画面はフィールドガイドの共通テーマを読み込む", () => {
  const pages = [
    "shop.html","inventory.html","skills.html","status.html",
    "characters.html","dungeons.html","weak-words.html","settings.html","account.html",
  ];
  for (const page of pages) {
    const html = read(page);
    assert.ok(html.includes('href="./src/field-guide-theme.css"'), page + " field guide theme");
  }
  assert.ok(!read("crafting.html").includes('href="./src/field-guide-theme.css"'),
    "鍛冶屋は元のダーク配色を保つ");
  const theme = read("src/field-guide-theme.css");
  assert.match(theme, /--wfq-page: #f1ecdf/);
  assert.match(theme, /--wfq-green-deep: #244a36/);
  assert.ok(theme.includes(".wfq-npc-stage") && theme.includes("background:#e8e1d1"));
  assert.ok(theme.includes(".wfq-mobile-nav") && theme.includes("background:rgba(246,242,231,.97)"));
  assert.match(theme, /fieldGuideFlashStrong/);
});

test("職業選択も同じ紙と深緑のテーマを使い、バトル画面の配色は独立させる", () => {
  const selection = read("job-selection.html");
  assert.ok(selection.includes('class="job-selection-page"'));
  assert.ok(selection.includes('href="./src/field-guide-theme.css"'));
  assert.ok(!read("battle.html").includes("field-guide-theme.css"));
});


test("標準絵文字ではなく、独自SVGアイコンを共通UIで使う", () => {
  const icons = read("src/game-icons.js");
  for (const key of ["home","adventure","inventory","status","skill","shop","forge","menu","weak-words","settings","account","forest","ice","boss","potion"]) {
    assert.ok(icons.includes(key === "weak-words" ? `  "weak-words":` : `  ${key}:`), key + " icon exists");
  }
  assert.ok(icons.includes("createGameIcon"));
  assert.ok(icons.includes("mountGameIcons"));
  const shared = read("src/shared-layout.js");
  assert.match(shared, /createGameIcon/);
  assert.doesNotMatch(shared, /🏡|🗺️|🎒|🧑‍🌾|✨|🛒|⚒️|⚔️|📖|⚙️|🔐/);
  const facility = read("src/facility-page.js");
  assert.match(facility, /import \{ createGameIcon \} from "\.\/game-icons\.js"/);
  assert.match(facility, /iconText\(category\.icon, category\.label/);
  assert.match(facility, /icon: "potion"/);
  const dungeonPage = read("src/dungeons-page.js");
  assert.match(dungeonPage, /createGameIcon\("lock"\)/);
  assert.match(dungeonPage, /createGameIcon\("crown"\)/);
  assert.match(read("characters.html"), /currentCharacterIcon/);
  assert.match(read("weak-words.html"), /weakWordsHeadingIcon/);
});


test("各施設ページの施設ボタンは共通レイアウトの施設メニューと同じ横並びデザインに統一する", () => {
  const home = read("index.html");
  const theme = read("src/field-guide-theme.css");
  const shared = read("src/shared-layout.js");
  assert.match(home, /shared-layout\.js/);
  assert.ok(shared.includes('el("a", "wfq-drawer-link")'));
  assert.ok(shared.includes('createDrawerNav([...FACILITY_ITEMS, ...MORE_ITEMS], "施設一覧")'));
  assert.match(shared, /label: "ショップ"/);
  assert.match(shared, /label: "鍛冶屋"/);
  const facilityTheme = theme.slice(theme.indexOf("Match the facility buttons on every town page"));
  for (const rule of [
    ".wfq-drawer-grid",
    "grid-template-columns:repeat(2,minmax(0,1fr))",
    ".wfq-drawer-link",
    "min-height:54px",
    "border-bottom:1px solid #cfc4ae",
    ".wfq-drawer-icon",
    "border-radius:50%",
    ".wfq-drawer-copy strong",
  ]) {
    assert.ok(facilityTheme.includes(rule), rule);
  }
  for (const page of ["shop.html","inventory.html","skills.html","status.html","dungeons.html","characters.html","weak-words.html","settings.html","account.html"]) {
    assert.ok(read(page).includes('href="./src/field-guide-theme.css"'), page + " uses the shared facility menu style");
  }
  assert.ok(!read("crafting.html").includes('href="./src/field-guide-theme.css"'),
    "鍛冶屋はshared-layout.cssの暗色レイアウトを使う");
});


test("施設編は実画面で施設一覧・ホームへの戻り方・各施設の役割を案内する", () => {
  const home = read("index.html");
  const tutorial = read("tutorial.html");
  const tutorialPage = read("src/tutorial-page.js");
  const settings = read("settings.html");

  assert.match(tutorial, /iframe id="gameFrame"/);
  assert.match(tutorial, /tutorialSpotlight/);
  assert.match(tutorial, /id="tutorialArrow"/);
  assert.match(tutorial, /\.tutorial-arrow/);
  for (const facility of ["shop.html", "crafting.html", "skills.html", "characters.html", "weak-words.html", "settings.html", "account.html"]) {
    assert.ok(tutorialPage.includes('href="./' + facility + '"'), facility + " is visited from the facility list");
  }
  assert.ok(tutorialPage.includes('href="./skills.html"'), "skill workshop is visited from the facility menu");
  assert.doesNotMatch(tutorialPage, /a\.shortcut\[href="\.\/inventory\.html"\]/);
  assert.doesNotMatch(tutorialPage, /a\.shortcut\[href="\.\/skills\.html"\]/);
  assert.match(tutorialPage, /index\.html\?tutorialFrame=1/);
  assert.match(tutorialPage, /homeBackSelector/);
  assert.match(tutorialPage, /pointArrow/);
  assert.match(tutorialPage, /MutationObserver/);
  assert.match(tutorialPage, /event\.composedPath/);
  assert.match(tutorialPage, /操作できないときは次へ/);
  assert.match(tutorialPage, /step\?\.action === "tap"\) \{\s*setFacilityStep\(facilityIndex \+ 1\)/);
  assert.match(tutorialPage, /account\.html\?tutorialFrame=1/);
  assert.match(tutorialPage, /accountTutorialContinue/);
  assert.match(tutorialPage, /window\.setInterval\(\(\) => \{\s*if \(phase === "battle"\) pollBattleState\(\);\s*\}, 500\)/);
  assert.doesNotMatch(tutorialPage, /window\.setInterval\(\(\) => \{\s*installFrameListeners\(\)/);
  assert.match(tutorialPage, /Math\.atan2/);
  assert.doesNotMatch(tutorialPage, /scrollIntoView\s*\(/);
  assert.match(tutorialPage, /data-directional/);
  assert.match(tutorialPage, /revealTutorialBackLinks/);
  assert.match(tutorialPage, /link\.hidden = false/);
  assert.match(tutorialPage, /event\.preventDefault\(\)/);
  assert.match(tutorialPage, /event\.stopImmediatePropagation\(\)/);
  assert.match(tutorialPage, /setFacilityStep\(nextIndex\)/);
  assert.match(tutorialPage, /購入ボタンを押さなくて大丈夫/);
  assert.match(tutorialPage, /作成ボタンを押さず/);
  assert.match(tutorialPage, /今回はログインや保存操作はしなくて大丈夫/);
  const account = read("account.html");
  assert.match(account, /tutorialFrame/);
  assert.match(account, /accountTutorialContinue/);
  assert.match(account, /actionPanel\.hidden = true/);
  assert.doesNotMatch(account, /^import \{ supabase/m);
  assert.match(tutorialPage, /スキル工房は技を整える場所/);
  assert.match(tutorialPage, /スキル工房も施設一覧にあるよ/);
  assert.doesNotMatch(tutorialPage, /装備・道具はホームからも開ける/);
  assert.match(settings, /tutorial\.html\?mode=facility&amp;return=settings/);
  assert.match(settings, /tutorial\.html\?mode=battle&amp;return=settings/);
  assert.match(home, /wordQuestInfinityTutorialPending/);
  assert.match(home, /tutorial\.html\?mode=welcome/);
});

test("施設編はホームからダンジョンを選び、階層を決めて入場する流れも案内する", () => {
  const tutorialPage = read("src/tutorial-page.js");
  const entranceStep = tutorialPage.indexOf("selector: '.explore-link[href=\"./dungeons.html\"]'");
  const dungeonStep = tutorialPage.indexOf('selector: ".dungeon-card"');
  const floorStep = tutorialPage.indexOf('selector: "#floorGrid .floor-card:not(:disabled)"');
  const enterStep = tutorialPage.indexOf('selector: "#adventureButton"');
  const finishStep = tutorialPage.indexOf('title: "冒険の入り方を覚えた！"');

  assert.ok(entranceStep >= 0, "home adventure link is guided");
  assert.ok(dungeonStep > entranceStep, "dungeon selection follows the home link");
  assert.ok(floorStep > dungeonStep, "floor selection follows dungeon selection");
  assert.ok(enterStep > floorStep, "entry button follows floor selection");
  assert.ok(finishStep > enterStep, "the tutorial explains the complete route");
  assert.match(tutorialPage, /dungeons\.html\?tutorialFrame=1/);
  assert.match(tutorialPage, /このチュートリアルでは実際の冒険は始まらない/);
});

test("通常バトルとダンジョン選択はSupabaseの読み込み失敗で起動を止めない", () => {
  const battle = read("battle.html");
  const dungeons = read("src/dungeons-page.js");
  assert.doesNotMatch(battle, /import \{ (?:attachAutoCloudSync|supabase) \} from "\.\/src\/(?:auto-cloud-sync|supabase-auth)\.js"/);
  assert.match(battle, /await import\("\.\/src\/supabase-auth\.js"\)/);
  assert.match(battle, /void import\("\.\/src\/auto-cloud-sync\.js"\)\.then/);
  assert.doesNotMatch(battle, /await import\("\.\/src\/auto-cloud-sync\.js"\)/);
  assert.match(battle, /window\.addEventListener\("error"/);
  assert.match(battle, /window\.addEventListener\("unhandledrejection"/);
  const startHandler = battle.match(/\$\("startButton"\)\.addEventListener\("click", \(\) => \{([\s\S]*?)\n    \}\);/)?.[1] ?? "";
  assert.match(startHandler, /try \{/);
  assert.match(startHandler, /catch \(error\)/);
  assert.doesNotMatch(dungeons, /import \{ supabase \} from "\.\/supabase-auth\.js"/);
  assert.match(dungeons, /void import\("\.\/supabase-auth\.js"\)/);
  assert.match(dungeons, /classList\.remove\("wfq-navigating"\)/);
  assert.match(dungeons, /searchParams\.set\("launch", "1"\)/);
  assert.match(dungeons, /searchParams\.set\("dungeon", info\.id\)/);
  assert.match(battle, /launchRequested/);
  assert.match(battle, /startGame\(\);/);
  const entryHandler = dungeons.match(/\$\("adventureButton"\)\.addEventListener\("click", \(\) => \{([\s\S]*?)\n\}\);/)?.[1] ?? "";
  assert.doesNotMatch(entryHandler, /preventDefault/);
});

test("バトル編は引き続き専用訓練戦闘を使い、セーブへ反映しない", () => {
  const tutorialPage = read("src/tutorial-page.js");
  const battle = read("battle.html");
  assert.match(tutorialPage, /battle\.html\?tutorial=1/);
  assert.match(battle, /tutorialBattle/);
  assert.match(battle, /tutorial-training-slime/);
  assert.match(battle, /small-potion/);
  assert.match(battle, /saveController\.save = \(\) => false/);
  assert.match(battle, /let cloudSyncHandle = null/);
  assert.match(battle, /createWeakWordRepository/);
  assert.match(battle, /if \(weakWordRepository\)/);
});

test("バトル編は攻撃スキルを光らせ、英字選択中だけ矢印を隠す", () => {
  const tutorialPage = read("src/tutorial-page.js");
  const battle = read("battle.html");
  assert.equal((tutorialPage.match(/selector: "#skillPanel"/g) ?? []).length, 2);
  assert.match(tutorialPage, /phase === "battle" && battleStage === "word"/);
  assert.match(tutorialPage, /arrow\.style\.display = "none"/);
  assert.match(battle, /tutorial-skill-glow/);
  assert.match(battle, /@keyframes tutorialSkillGlow/);
  assert.match(battle, /tutorialBattle && active && awaitingSkill && isEquipped && canAffordGouki/);
});



test("全画面の遷移中は前画面を隠し、初期化後に表示する", () => {
  const pages = [
    "index.html","battle.html","dungeons.html","review-dungeon.html","inventory.html","shop.html","crafting.html",
    "skills.html","characters.html","settings.html","status.html","weak-words.html",
    "account.html","tutorial.html","job-selection.html","items.html","equipment.html",
  ];
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /wfq-page-transition-guard/, page + " has transition cover");
    assert.match(html, /wfq-booting/, page + " hides initial markup");
    assert.match(html, /wfq-navigating/, page + " covers outgoing page");
    assert.match(html, /DOMContentLoaded/, page + " waits for initialization");
    assert.match(html, /pageshow/, page + " restores back-forward cache");
  }
  const tutorial = read("src/tutorial-page.js");
  for (const page of ["shop.html","crafting.html","characters.html","weak-words.html","settings.html","account.html","skills.html"]) {
    assert.ok(tutorial.includes('page: "' + page + '?tutorialFrame=1"'), page + " avoids transition guard inside tutorial");
  }
  assert.match(read("src/shared-layout.js"), /portrait\.loading = "lazy"/);
});


test("チュートリアル内の画面には遷移時の非表示処理を適用せず、操作不能を回避できる", () => {
  const pages = [
    "index.html","shop.html","crafting.html","characters.html","weak-words.html",
    "settings.html","account.html","skills.html","battle.html",
  ];
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /if \(embeddedTutorial\) return/ , page + " disables transition cover in tutorial iframe");
  }
  const tutorialPage = read("src/tutorial-page.js");
  assert.match(tutorialPage, /MutationObserver/);
  assert.match(tutorialPage, /scheduleSpotlightUpdate/);
  assert.match(tutorialPage, /操作できないときは次へ/);
});


test("ホームの冒険エリアから復習ダンジョンへ移動できる", () => {
  const home = read("index.html");
  assert.match(home, /class="scene-actions"/);
  assert.ok(home.includes('class="review-explore-link" href="./dungeons.html#reviewDungeon"'));
  assert.match(home, /復習ダンジョン/);
});

test("復習ダンジョンは単独画面で苦手単語を使い、共通技と割合報酬を採用する", () => {
  const selector = read("dungeons.html");
  const html = read("review-dungeon.html");
  const script = read("src/review-dungeon-page.js");
  const core = read("src/review-dungeon-core.js");
  assert.match(selector, /id="reviewDungeon"/);
  assert.match(selector, /href="\.\/review-dungeon\.html"/);
  assert.match(html, /記憶の訓練人形/);
  assert.match(html, /敵は攻撃せず/);
  assert.match(html, /元の職業・パッシブ・通常スキルの効果は使わず/);
  assert.match(script, /createWeakWordRepository/);
  assert.match(script, /getFloorEnemyIds/);
  assert.match(script, /createEnemy/);
  assert.match(script, /ADD_EXPERIENCE/);
  assert.match(core, /calculateReviewReward/);
  assert.match(core, /REVIEW_SKILL/);
  assert.doesNotMatch(script, /GAME_ACTION\.DAMAGE_PLAYER/);
  assert.doesNotMatch(script, /resolveCombatEvent/);
});
