import atlas00 from "./art-data/atlas-00.js";
import atlas01 from "./art-data/atlas-01.js";
import atlas02 from "./art-data/atlas-02.js";
import atlas03 from "./art-data/atlas-03.js";
import atlas04 from "./art-data/atlas-04.js";
import atlas05 from "./art-data/atlas-05.js";
import highDetail00 from "./art-data/high-detail-00.js";
import highDetail01 from "./art-data/high-detail-01.js";
import highDetail02 from "./art-data/high-detail-02.js";
import highDetail03 from "./art-data/high-detail-03.js";

/**
 * Shared image catalog for every visible character in WORD FALL QUEST.
 * Use null for characters whose dedicated artwork has not been registered yet.
 */
export const DEFAULT_CHARACTER_IMAGE = "assets/characters/placeholder.svg";

export const CHARACTER_IMAGE_CATALOG = Object.freeze({
  hero: Object.freeze({ image: "assets/characters/hero.webp" }),
  "gou-swordsman": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 0 }),
  "regen-knight": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 5, spriteAtlas: "high-detail" }),
  "shadow-blade": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 6, spriteAtlas: "high-detail" }),
  "elemental-mage": Object.freeze({ image: "assets/characters/elemental-mage.svg" }),
  slime: Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 4 }),
  "plain-slime": Object.freeze({ image: null }),
  "orange-slime": Object.freeze({ image: "assets/enemies/orange-slime.webp" }),
  bat: Object.freeze({ image: "assets/enemies/ghost-bat.webp" }),
  goblin: Object.freeze({ image: "assets/enemies/goblin.webp" }),
  orc: Object.freeze({ image: "assets/enemies/orc.webp" }),
  "moss-golem": Object.freeze({ image: "assets/enemies/moss-golem.webp" }),
  "poison-mushroom": Object.freeze({ image: "assets/enemies/poison-mushroom.webp" }),
  "forest-spider": Object.freeze({ image: "assets/enemies/forest-spider.webp" }),
  grandvel: Object.freeze({ image: "assets/enemies/grandvel.webp" }),
  morgal: Object.freeze({ image: "assets/enemies/morgal.webp" }),
  loggar: Object.freeze({ image: "assets/enemies/loggar.webp" }),
  volgrif: Object.freeze({ image: "assets/enemies/volgrif.webp" }),
  "forest-dragon": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 12, spriteAtlas: "high-detail" }),
  "leaf-wolf": Object.freeze({ image: "assets/enemies/leaf-wolf.svg" }),
  "thorn-boar": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 10 }),
  "amber-scorpion": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 9 }),
  "glow-fairy": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 14, spriteAtlas: "high-detail" }),
  "emerald-lizard": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 0, spriteAtlas: "high-detail" }),
  "black-panther": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 1, spriteAtlas: "high-detail" }),
  "elder-ent": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 2, spriteAtlas: "high-detail" }),
  "thorn-queen": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 3, spriteAtlas: "high-detail" }),
  "moon-stag": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 4, spriteAtlas: "high-detail" }),
  "shadow-wolf": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 13, spriteAtlas: "high-detail" }),
  "crystal-mantis": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 10, spriteAtlas: "high-detail" }),
  "mist-serpent": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 9, spriteAtlas: "high-detail" }),
  "root-tortoise": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 8, spriteAtlas: "high-detail" }),
  "spirit-guardian": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 11, spriteAtlas: "high-detail" }),
  "forest-overlord": Object.freeze({ image: "assets/enemies/forest-overlord.svg" }),
  "worldtree-guardian": Object.freeze({ image: "assets/art/high-detail-character-atlas.webp", spriteIndex: 7, spriteAtlas: "high-detail" }),
  "ice-wolf": Object.freeze({ image: "assets/enemies/ice-wolf.webp" }),
  "ice-golem": Object.freeze({ image: "assets/enemies/ice-golem.webp" }),
  "ice-dragon": Object.freeze({ image: "assets/enemies/ice-dragon.webp" }),
  "ice-bat": Object.freeze({ image: "assets/enemies/ice-bat.svg" }),
  "snow-wisp": Object.freeze({ image: "assets/enemies/snow-wisp.svg" }),
  "frost-fox": Object.freeze({ image: "assets/enemies/frost-fox.svg" }),
  "glacier-troll": Object.freeze({ image: "assets/enemies/glacier-troll.svg" }),
  "crystal-serpent": Object.freeze({ image: "assets/enemies/crystal-serpent.svg" }),
  "frost-knight": Object.freeze({ image: "assets/enemies/frost-knight.svg" }),
  "aurora-stag": Object.freeze({ image: "assets/enemies/aurora-stag.svg" }),
  "frost-hermit": Object.freeze({ image: "assets/enemies/frost-hermit.svg" }),
  "blizzard-harpy": Object.freeze({ image: "assets/enemies/blizzard-harpy.svg" }),
  "ice-bison": Object.freeze({ image: "assets/enemies/ice-bison.svg" }),
  "rime-ghost": Object.freeze({ image: "assets/enemies/rime-ghost.svg" }),
  "azure-golem": Object.freeze({ image: "assets/enemies/azure-golem.svg" }),
  "frozen-mammoth": Object.freeze({ image: "assets/enemies/frozen-mammoth.svg" }),
  "ice-storm-roc": Object.freeze({ image: "assets/enemies/ice-storm-roc.svg" }),
  "crystal-colossus": Object.freeze({ image: "assets/enemies/crystal-colossus.svg" }),
  "frost-witch": Object.freeze({ image: "assets/enemies/frost-witch.svg" }),
  "glacier-titan": Object.freeze({ image: "assets/enemies/glacier-titan.svg" }),
  "aurora-guardian": Object.freeze({ image: "assets/enemies/aurora-guardian.svg" }),
  "ancient-frost-dragon": Object.freeze({ image: "assets/enemies/ancient-frost-dragon.svg" }),
  "eternal-frost-king": Object.freeze({ image: "assets/enemies/eternal-frost-king.svg" }),
});

export function getCharacterImagePath(characterId) {
  const definition = typeof characterId === "string" &&
    Object.hasOwn(CHARACTER_IMAGE_CATALOG, characterId)
    ? CHARACTER_IMAGE_CATALOG[characterId]
    : null;
  return definition?.image || DEFAULT_CHARACTER_IMAGE;
}

export function getCharacterImageFrame(characterId) {
  const definition = typeof characterId === "string" &&
    Object.hasOwn(CHARACTER_IMAGE_CATALOG, characterId)
    ? CHARACTER_IMAGE_CATALOG[characterId]
    : null;
  return Number.isInteger(definition?.spriteIndex) ? definition.spriteIndex : null;
}

export function getCharacterImageAtlas(characterId) {
  const definition = typeof characterId === "string" &&
    Object.hasOwn(CHARACTER_IMAGE_CATALOG, characterId)
    ? CHARACTER_IMAGE_CATALOG[characterId]
    : null;
  return Number.isInteger(definition?.spriteIndex)
    ? (definition.spriteAtlas === "high-detail" ? "high-detail" : "legacy")
    : null;
}

export const CHARACTER_ATLAS_BASE64 = [atlas00, atlas01, atlas02, atlas03, atlas04, atlas05].join("");
export const CHARACTER_ATLAS_DATA_URI = "data:image/jpeg;base64," + CHARACTER_ATLAS_BASE64;
export const HIGH_DETAIL_ATLAS_BASE64 = [highDetail00, highDetail01, highDetail02, highDetail03].join("");
export const HIGH_DETAIL_ATLAS_DATA_URI = "data:image/webp;base64," + HIGH_DETAIL_ATLAS_BASE64;

const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const LEGACY_ATLAS_COLUMNS = 5;
const HIGH_DETAIL_ATLAS_COLUMNS = 4;
const ATLAS_ROWS = 4;

export function setCharacterImage(element, characterId, { alt = "", baseUrl } = {}) {
  if (!element || typeof element !== "object" || !element.dataset) {
    throw new TypeError("画像要素を指定してください。");
  }
  if (typeof baseUrl !== "string" || !baseUrl) {
    throw new TypeError("画像の基準URLを指定してください。");
  }

  const imagePath = getCharacterImagePath(characterId);
  const spriteIndex = getCharacterImageFrame(characterId);
  const spriteAtlas = getCharacterImageAtlas(characterId);
  element.alt = alt;
  if (
    element.dataset.characterId === String(characterId) &&
    element.dataset.characterImagePath === imagePath &&
    element.dataset.characterImageFrame === String(spriteIndex) &&
    element.dataset.characterImageAtlas === String(spriteAtlas)
  ) {
    return imagePath;
  }

  const resolve = (path) => new URL(path.replace(/^\/+/, ""), baseUrl).href;
  element.dataset.characterId = String(characterId);
  element.dataset.characterImagePath = imagePath;
  element.dataset.characterImageFrame = String(spriteIndex);
  element.dataset.characterImageAtlas = String(spriteAtlas);
  element.dataset.characterUsingPlaceholder = String(imagePath === DEFAULT_CHARACTER_IMAGE);
  element.dataset.characterImageFailed = "false";
  element.hidden = true;
  element.style ??= {};
  element.style.backgroundImage = "";
  element.style.backgroundSize = "";
  element.style.backgroundPosition = "";
  element.style.backgroundRepeat = "";

  element.onload = () => {
    element.hidden = false;
  };
  element.onerror = () => {
    if (element.dataset.characterUsingPlaceholder === "true") {
      element.hidden = true;
      element.dataset.characterImageFailed = "true";
      return;
    }
    element.style.backgroundImage = "";
    element.style.backgroundSize = "";
    element.style.backgroundPosition = "";
    element.style.backgroundRepeat = "";
    element.dataset.characterUsingPlaceholder = "true";
    element.src = resolve(DEFAULT_CHARACTER_IMAGE);
  };

  if (spriteIndex !== null) {
    const isHighDetail = spriteAtlas === "high-detail";
    const columns = isHighDetail ? HIGH_DETAIL_ATLAS_COLUMNS : LEGACY_ATLAS_COLUMNS;
    const atlasDataUri = isHighDetail ? HIGH_DETAIL_ATLAS_DATA_URI : CHARACTER_ATLAS_DATA_URI;
    const column = spriteIndex % columns;
    const row = Math.floor(spriteIndex / columns);
    element.style.backgroundImage = 'url("' + atlasDataUri + '")';
    element.style.backgroundSize = columns * 100 + "% " + ATLAS_ROWS * 100 + "%";
    element.style.backgroundPosition =
      (column / (columns - 1) * 100) + "% " +
      (row / (ATLAS_ROWS - 1) * 100) + "%";
    element.style.backgroundRepeat = "no-repeat";
    element.src = TRANSPARENT_PIXEL;
  } else {
    element.src = resolve(imagePath);
  }
  return imagePath;
}

export function clearCharacterImage(element) {
  if (!element || typeof element !== "object" || !element.dataset) {
    throw new TypeError("画像要素を指定してください。");
  }
  element.hidden = true;
  element.alt = "";
  element.onload = null;
  element.onerror = null;
  element.style ??= {};
  element.style.backgroundImage = "";
  element.style.backgroundSize = "";
  element.style.backgroundPosition = "";
  element.style.backgroundRepeat = "";
  element.removeAttribute?.("src");
  if (!element.removeAttribute) element.src = "";
  delete element.dataset.characterId;
  delete element.dataset.characterImagePath;
  delete element.dataset.characterImageFrame;
  delete element.dataset.characterImageAtlas;
  delete element.dataset.characterUsingPlaceholder;
  delete element.dataset.characterImageFailed;
}
