import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  CHARACTER_IMAGE_CATALOG,
  DEFAULT_CHARACTER_IMAGE,
  clearCharacterImage,
  getCharacterImagePath,
  getCharacterImageFrame,
  getCharacterImageAtlas,
  setCharacterImage,
  CHARACTER_ATLAS_BASE64,
  CHARACTER_ATLAS_DATA_URI,
  HIGH_DETAIL_ATLAS_BASE64,
  HIGH_DETAIL_ATLAS_DATA_URI,
} from "./character-images.js";

function createFakeImage() {
  return {
    dataset: {}, style: {}, hidden: true, alt: "", src: "", onload: null, onerror: null,
    removeAttribute(name) { if (name === "src") this.src = ""; },
  };
}

test("スプライトシートはJPEGデータとして完全に読み込まれる", () => {
  assert.equal(CHARACTER_ATLAS_BASE64.length, 29608);
  assert.ok(CHARACTER_ATLAS_DATA_URI.startsWith("data:image/jpeg;base64,"));
  const bytes = Buffer.from(CHARACTER_ATLAS_BASE64, "base64");
  assert.equal(bytes.length, 22204);
  assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff]);
  assert.deepEqual([...bytes.subarray(-2)], [0xff, 0xd9]);
});

test("新しい高精細スプライトシートは透明WebPとして完全に読み込まれる", () => {
  assert.equal(HIGH_DETAIL_ATLAS_BASE64.length, 52192);
  assert.ok(HIGH_DETAIL_ATLAS_DATA_URI.startsWith("data:image/webp;base64,"));
  const bytes = Buffer.from(HIGH_DETAIL_ATLAS_BASE64, "base64");
  assert.equal(bytes.length, 39144);
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  assert.equal(bytes.toString("ascii", 12, 16), "VP8X");
  assert.equal(bytes[20] & 0x10, 0x10, "WebPのアルファチャンネルが有効");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "2c2db5e52b8243408c5a8d9c3428668a6e86d701c27f58315882cbb274899160",
    "結合した画像データが元の透過WebPと一致する",
  );
  assert.deepEqual([...bytes.subarray(-8)], [0x16, 0x54, 0xe9, 0x18, 0, 0, 0, 0]);
});

test("主人公を含む全キャラクターに画像登録枠がある", () => {
  assert.ok(Object.hasOwn(CHARACTER_IMAGE_CATALOG, "hero"));
  assert.ok(Object.isFrozen(CHARACTER_IMAGE_CATALOG));
  for (const definition of Object.values(CHARACTER_IMAGE_CATALOG)) {
    assert.ok(Object.isFrozen(definition));
    assert.ok(definition.image === null || typeof definition.image === "string");
  }
});

test("既存・追加キャラクターの専用画像パスとスプライト位置が正しく登録されている", () => {
  assert.equal(getCharacterImagePath("hero"), "assets/characters/hero.webp");
  assert.equal(getCharacterImagePath("ice-wolf"), "assets/enemies/ice-wolf.webp");
  assert.equal(getCharacterImagePath("eternal-frost-king"), "assets/enemies/eternal-frost-king.svg");

  const highDetailIds = [
    "emerald-lizard", "black-panther", "elder-ent", "thorn-queen", "moon-stag",
    "regen-knight", "shadow-blade", "worldtree-guardian", "root-tortoise",
    "mist-serpent", "crystal-mantis", "spirit-guardian", "forest-dragon",
    "shadow-wolf", "glow-fairy",
  ];
  for (const [index, id] of highDetailIds.entries()) {
    assert.equal(getCharacterImagePath(id), "assets/art/high-detail-character-atlas.webp", id);
    assert.equal(getCharacterImageFrame(id), index, id);
    assert.equal(getCharacterImageAtlas(id), "high-detail", id);
  }

  const legacyIds = {
    "gou-swordsman": 0,
    slime: 4,
    "amber-scorpion": 9,
    "thorn-boar": 10,
  };
  for (const [id, index] of Object.entries(legacyIds)) {
    assert.equal(getCharacterImagePath(id), "assets/art/character-enemy-atlas.jpg", id);
    assert.equal(getCharacterImageFrame(id), index, id);
    assert.equal(getCharacterImageAtlas(id), "legacy", id);
  }

  assert.equal(getCharacterImagePath("elemental-mage"), "assets/characters/elemental-mage.svg");
  assert.equal(getCharacterImageFrame("elemental-mage"), null);
  assert.equal(getCharacterImageAtlas("elemental-mage"), null);
  assert.equal(getCharacterImageFrame("forest-dragon"), 12);
  assert.equal(getCharacterImagePath("goblin"), "assets/enemies/goblin.webp");
  assert.equal(getCharacterImagePath("moss-golem"), "assets/enemies/moss-golem.webp");
  assert.equal(getCharacterImagePath("poison-mushroom"), "assets/enemies/poison-mushroom.webp");
  assert.equal(getCharacterImagePath("forest-spider"), "assets/enemies/forest-spider.webp");
  assert.equal(getCharacterImagePath("grandvel"), "assets/enemies/grandvel.webp");
  assert.equal(getCharacterImagePath("morgal"), "assets/enemies/morgal.webp");
  assert.equal(getCharacterImagePath("loggar"), "assets/enemies/loggar.webp");
  assert.equal(getCharacterImagePath("volgrif"), "assets/enemies/volgrif.webp");
  assert.equal(getCharacterImagePath("ice-golem"), "assets/enemies/ice-golem.webp");
  assert.equal(getCharacterImagePath("ice-dragon"), "assets/enemies/ice-dragon.webp");
});

test("登録済みのキャラクター画像は存在し、画像形式も正しい", () => {
  for (const [characterId, definition] of Object.entries(CHARACTER_IMAGE_CATALOG)) {
    if (!definition.image || Number.isInteger(definition.spriteIndex)) continue;
    assert.ok(/\.(webp|svg)$/.test(definition.image), characterId + " の画像形式はWebPまたはSVGである");
    const assetUrl = new URL("../" + definition.image, import.meta.url);
    assert.ok(existsSync(assetUrl), characterId + " の画像ファイルがありません");

    if (definition.image.endsWith(".webp")) {
      const bytes = readFileSync(assetUrl);
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF", characterId + " のWebPヘッダーが不正です");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP", characterId + " のWebP形式が不正です");
    } else if (definition.image.endsWith(".svg")) {
      const svg = readFileSync(assetUrl, "utf8");
      assert.match(svg, /<svg\s/, characterId + " のSVG画像が不正です");
      assert.match(svg, /viewBox=/, characterId + " のSVGにviewBoxがありません");
    } else {
      assert.fail(characterId + " の画像形式が未対応です: " + definition.image);
    }
  }
});
test("画像未登録・未知のキャラクターは共通仮画像を返す", () => {
  assert.equal(getCharacterImagePath("plain-slime"), DEFAULT_CHARACTER_IMAGE);
  assert.equal(getCharacterImagePath("not-registered"), DEFAULT_CHARACTER_IMAGE);
  assert.equal(getCharacterImagePath(null), DEFAULT_CHARACTER_IMAGE);
});

test("専用画像をGitHub Pagesのサブパス基準で読み込む", () => {
  const image = createFakeImage();
  setCharacterImage(image, "slime", {
    alt: "グリーンスライムの画像",
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  assert.equal(image.src, "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=");
  assert.equal(image.style.backgroundImage, 'url("' + CHARACTER_ATLAS_DATA_URI + '")');
  assert.equal(image.style.backgroundSize, "500% 400%");
  assert.equal(image.style.backgroundPosition, "100% 0%");
  assert.equal(image.alt, "グリーンスライムの画像");
  assert.equal(image.hidden, true);
  image.onload();
  assert.equal(image.hidden, false);
});

test("高精細の透過スプライトは4列のWebPシートから正しい位置で表示する", () => {
  const image = createFakeImage();
  setCharacterImage(image, "emerald-lizard", {
    alt: "エメラルドリザード",
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  assert.equal(image.src, "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=");
  assert.equal(image.style.backgroundImage, 'url("' + HIGH_DETAIL_ATLAS_DATA_URI + '")');
  assert.equal(image.style.backgroundSize, "400% 400%");
  assert.equal(image.style.backgroundPosition, "0% 0%");
  assert.equal(image.dataset.characterImageAtlas, "high-detail");
  assert.equal(image.hidden, true);
  image.onload();
  assert.equal(image.hidden, false);
});

test("専用画像の読み込みに失敗したら共通仮画像へ一度だけ切り替える", () => {
  const image = createFakeImage();
  setCharacterImage(image, "slime", {
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  image.onerror();
  assert.equal(image.src, "https://example.com/WORD-FALL-QUEST/assets/characters/placeholder.svg");
  assert.equal(image.dataset.characterUsingPlaceholder, "true");
  image.onerror();
  assert.equal(image.hidden, true);
  assert.equal(image.dataset.characterImageFailed, "true");
  assert.equal(image.src, "https://example.com/WORD-FALL-QUEST/assets/characters/placeholder.svg");
});

test("仮画像自体が読み込めない場合は再試行を繰り返さず非表示にする", () => {
  const image = createFakeImage();
  setCharacterImage(image, "plain-slime", {
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  const originalSource = image.src;
  image.onerror();
  assert.equal(image.src, originalSource);
  assert.equal(image.hidden, true);
  assert.equal(image.dataset.characterImageFailed, "true");
});

test("画像をクリアしたあと同じキャラクターを再設定できる", () => {
  const image = createFakeImage();
  setCharacterImage(image, "slime", {
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  clearCharacterImage(image);
  assert.equal(image.hidden, true);
  assert.equal(image.src, "");
  assert.equal(image.dataset.characterId, undefined);
  setCharacterImage(image, "slime", {
    baseUrl: "https://example.com/WORD-FALL-QUEST/battle.html",
  });
  assert.equal(image.style.backgroundSize, "500% 400%");
  assert.equal(image.dataset.characterImageFrame, "4");
});

test("共通仮画像はSVGファイルとして登録されている", () => {
  const path = new URL("../" + DEFAULT_CHARACTER_IMAGE, import.meta.url);
  assert.ok(existsSync(path), "共通仮画像ファイルがありません");
  const svg = readFileSync(path, "utf8");
  assert.match(svg, /<svg\s/);
  assert.match(svg, /viewBox=/);
});
