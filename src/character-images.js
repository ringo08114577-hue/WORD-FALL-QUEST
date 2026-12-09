import atlas00 from "./art-data/atlas-00.js";
import atlas01 from "./art-data/atlas-01.js";
import atlas02 from "./art-data/atlas-02.js";
import atlas03 from "./art-data/atlas-03.js";
import atlas04 from "./art-data/atlas-04.js";
import atlas05 from "./art-data/atlas-05.js";

/**
 * Shared image catalog for every visible character in WORD FALL QUEST.
 * Use null for characters whose dedicated artwork has not been registered yet.
 */
export const DEFAULT_CHARACTER_IMAGE = "assets/characters/placeholder.svg";

export const CHARACTER_IMAGE_CATALOG = Object.freeze({
  hero: Object.freeze({ image: "assets/characters/hero.webp" }),
  "gou-swordsman": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 0 }),
  "regen-knight": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 1 }),
  "shadow-blade": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 2 }),
  "elemental-mage": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 3 }),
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
  "forest-dragon": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 16 }),
  "leaf-wolf": Object.freeze({ image: "assets/enemies/leaf-wolf.svg" }),
  "thorn-boar": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 10 }),
  "amber-scorpion": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 9 }),
  "glow-fairy": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 18 }),
  "emerald-lizard": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 5 }),
  "black-panther": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 6 }),
  "elder-ent": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 7 }),
  "thorn-queen": Object.freeze({ image: "assets/enemies/thorn-queen.svg" }),
  "moon-stag": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 8 }),
  "shadow-wolf": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 17 }),
  "crystal-mantis": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 14 }),
  "mist-serpent": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 15 }),
  "root-tortoise": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 12 }),
  "spirit-guardian": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 13 }),
  "forest-overlord": Object.freeze({ image: "assets/enemies/forest-overlord.svg" }),
  "worldtree-guardian": Object.freeze({ image: "assets/art/character-enemy-atlas.jpg", spriteIndex: 11 }),
  "ice-wolf": Object.freeze({ image: "assets/enemies/ice-wolf.webp" }),
  "ice-golem": Object.freeze({ image: "assets/enemies/ice-golem.webp" }),
  "ice-dragon": Object.freeze({ image: "assets/enemies/ice-dragon.webp" }),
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

export const CHARACTER_ATLAS_BASE64 = [atlas00, atlas01, atlas02, atlas03, atlas04, atlas05].join("");
export const CHARACTER_ATLAS_DATA_URI = "data:image/jpeg;base64," + CHARACTER_ATLAS_BASE64;

const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const ATLAS_COLUMNS = 5;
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
  element.alt = alt;
  if (
    element.dataset.characterId === String(characterId) &&
    element.dataset.characterImagePath === imagePath &&
    element.dataset.characterImageFrame === String(spriteIndex)
  ) {
    return imagePath;
  }

  const resolve = (path) => new URL(path.replace(/^\/+/, ""), baseUrl).href;
  element.dataset.characterId = String(characterId);
  element.dataset.characterImagePath = imagePath;
  element.dataset.characterImageFrame = String(spriteIndex);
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
    const column = spriteIndex % ATLAS_COLUMNS;
    const row = Math.floor(spriteIndex / ATLAS_COLUMNS);
    element.style.backgroundImage = 'url("' + CHARACTER_ATLAS_DATA_URI + '")';
    element.style.backgroundSize = ATLAS_COLUMNS * 100 + "% " + ATLAS_ROWS * 100 + "%";
    element.style.backgroundPosition =
      (column / (ATLAS_COLUMNS - 1) * 100) + "% " +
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
  delete element.dataset.characterUsingPlaceholder;
  delete element.dataset.characterImageFailed;
}
