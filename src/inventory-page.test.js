import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("その他タブはアイテムをタップした時だけ売却操作を開く", () => {
  const script = read("./inventory-page.js");
  assert.match(script, /function createOtherItemRow\(item\)/);
  assert.match(script, /data-other-item-toggle/);
  assert.match(script, /aria-expanded/);
  assert.match(script, /data-other-item-cancel/);
  assert.ok(script.includes("dataset.sellQuantity"));
  assert.match(script, /1個売る/);
  assert.match(script, /全部売る/);
  assert.match(script, /selectedOtherItemId = selectedOtherItemId === itemToggle\.dataset\.otherItemToggle/);
});

test("その他タブでは売却できない記念品も説明を見て保管できる", () => {
  const script = read("./inventory-page.js");
  assert.match(script, /このアイテムは売却できないよ/);
  assert.match(script, /鍛冶屋などで使う可能性があるので保管しておこう/);
  assert.match(script, /selectedOtherItemId = null/);
});

test("その他一覧は1列のコンパクトなタップ行で表示する", () => {
  const html = read("../inventory.html");
  const script = read("./inventory-page.js");
  const theme = read("./field-guide-theme.css");
  assert.match(html, /data-category="other"/);
  assert.match(script, /classList\.toggle\("is-other-list", activeCategory === "other"\)/);
  assert.match(theme, /\.inventory-grid\.is-other-list\s*\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)/);
  assert.match(theme, /\.other-item-row\s*\{[\s\S]*?min-height:45px/);
  assert.match(theme, /\.other-item-actions\s*\{[\s\S]*?flex-wrap:wrap/);
});


test("装備タブは鍛冶屋と同じ作りやすさ順で表示する", () => {
  const script = read("./inventory-page.js");
  assert.match(script, /sortCraftingRecipesByEase/);
  assert.match(script, /activeCategory === "weapon"/);
  assert.match(script, /CRAFTING_RECIPES\[item\.itemId\] \?\? null/);
});
