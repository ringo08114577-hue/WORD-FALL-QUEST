import test from "node:test";
import assert from "node:assert/strict";
import { MERCHANT_PORTRAIT_BASE64, MERCHANT_PORTRAIT_DATA_URI } from "./merchant-art.js";

test("ショップ用商人画像はWebPデータとして正しく読み込まれる", () => {
  assert.equal(MERCHANT_PORTRAIT_BASE64.length, 8788);
  assert.ok(MERCHANT_PORTRAIT_DATA_URI.startsWith("data:image/webp;base64,"));
  const bytes = Buffer.from(MERCHANT_PORTRAIT_BASE64, "base64");
  assert.equal(bytes.length, 6590);
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
});
