import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("鍛冶屋は必要素材を所持数と必要数で表示し、不足は赤・充足は緑に分ける", () => {
  const script = read("src/facility-page.js");
  const html = read("crafting.html");
  assert.match(script, /crafting-material-list/);
  assert.match(script, /isEnough \? "is-enough" : "is-short"/);
  assert.match(script, /"所持 " \+ owned \+ " \/ " \+ required/);
  assert.match(html, /\.crafting-material\.is-enough[\s\S]*?color:#86efac/);
  assert.match(html, /\.crafting-material\.is-short[\s\S]*?color:#fca5a5/);
});

test("鍛冶屋は場所ではなくTランクで装備を表示し、ボス素材必須を明示する", () => {
  const script = read("src/facility-page.js");
  assert.match(script, /return rank > 0 \? "T" \+ rank/);
  assert.match(script, /"T" \+ item\.equipmentTier/);
  assert.match(script, /中ボス素材必須/);
  assert.match(script, /大ボス素材必須/);
  assert.match(script, /その素材を入手しないと作れないよ/);
  assert.doesNotMatch(script, /"第" \+ item\.equipmentTier \+ "段階"/);
});

test("鍛冶屋の作成結果メッセージはウォレット直後に表示される", () => {
  const html = read("crafting.html");
  const walletEnd = html.indexOf("</section>", html.indexOf('id="goldValue"'));
  const feedback = html.indexOf('id="feedback"');
  const content = html.indexOf('id="facilityContent"');
  assert.ok(walletEnd >= 0 && feedback > walletEnd && content > feedback);
  assert.equal((html.match(/id="feedback"/g) ?? []).length, 1);
});

test("スマホ幅480px以下では鍛冶屋のレシピ一覧だけを1列にする", () => {
  const html = read("crafting.html");
  assert.match(html, /@media\(max-width:480px\)\{\.crafting-recipe-grid\{grid-template-columns:minmax\(0,1fr\)\}\}/);
  assert.match(read("src/facility-page.js"), /offer-grid crafting-recipe-grid/);
});

test("装備作成の連続クリックは250ミリ秒ロックする", () => {
  const script = read("src/facility-page.js");
  assert.match(script, /const CRAFT_CLICK_LOCK_MS = 250/);
  assert.match(script, /now - lastCraftClickAt < CRAFT_CLICK_LOCK_MS/);
  assert.match(script, /lastCraftClickAt = now/);
});

test("成功時の再描画はstore購読に任せて二重renderしない", () => {
  const script = read("src/facility-page.js");
  const start = script.indexOf('const craftButton = event.target.closest("button[data-craft-item]")');
  const end = script.indexOf('const shopButton = event.target.closest("button[data-shop-item]")', start);
  assert.ok(start >= 0 && end > start);
  const handler = script.slice(start, end);
  assert.doesNotMatch(handler, /render\(\)/);
  assert.match(script, /store\.subscribe\(render\)/);
});

test("装備カテゴリはレシピ件数と今すぐ作れる件数を別々に表示し、0件は選択不可", () => {
  const script = read("src/facility-page.js");
  assert.match(script, /"レシピ " \+ recipes\.length \+ "種類 · 今すぐ作れる " \+ immediatelyCraftable/);
  assert.match(script, /recipes\.length === 0 \|\| state\.phase !== GAME_PHASE\.TITLE/);
  assert.match(script, /function canCraftRecipe\(recipe, state\)/);
});

test("一覧外でも現在装備中のスキルIDを選択肢に残す", () => {
  const script = read("src/facility-page.js");
  assert.match(script, /現在の装備/);
  assert.match(script, /equippedId && !skillList\.some/);
  assert.match(script, /select\.value = equippedId \?\? ""/);
});

test("未登録レシピIDがあっても装備カテゴリ抽出で例外を起こさない", () => {
  const script = read("src/facility-page.js");
  assert.match(script, /ITEM_DEFINITIONS\[itemId\]\?\.slot === slot/);
  assert.match(script, /ITEM_DEFINITIONS\[itemId\]\?\.slot === slot/);
});

test("鍛冶屋はダーク配色を保ち、共通レイアウトCSSだけを利用する", () => {
  const html = read("crafting.html");
  assert.match(html, /href="\.\/src\/shared-layout\.css"/);
  assert.doesNotMatch(html, /href="\.\/src\/field-guide-theme\.css"/);
  assert.match(html, /background:#0b1220/);
});
