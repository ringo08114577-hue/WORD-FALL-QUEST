/**
 * Shared image catalog for every visible character in WORD FALL QUEST.
 * Use null for characters whose dedicated artwork has not been registered yet.
 */
export const DEFAULT_CHARACTER_IMAGE = "assets/characters/placeholder.svg";

export const CHARACTER_IMAGE_CATALOG = Object.freeze({
  hero: Object.freeze({ image: "assets/characters/hero.webp" }),
  "gou-swordsman": Object.freeze({ image: "assets/characters/hero.webp" }),
  "regen-knight": Object.freeze({ image: "assets/characters/regen-knight.webp" }),
  "shadow-blade": Object.freeze({ image: "assets/characters/shadow-blade.webp" }),
  "elemental-mage": Object.freeze({ image: "assets/characters/elemental-mage.webp" }),
  slime: Object.freeze({ image: "assets/enemies/green-slime.webp" }),
  "plain-slime": Object.freeze({ image: "assets/enemies/plain-slime.webp" }),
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
  "forest-dragon": Object.freeze({ image: "assets/enemies/forest-dragon.webp" }),
  "leaf-wolf": Object.freeze({ image: "assets/enemies/leaf-wolf.svg" }),
  "thorn-boar": Object.freeze({ image: "assets/enemies/thorn-boar.svg" }),
  "amber-scorpion": Object.freeze({ image: "assets/enemies/amber-scorpion.svg" }),
  "glow-fairy": Object.freeze({ image: "assets/enemies/glow-fairy.svg" }),
  "emerald-lizard": Object.freeze({ image: "assets/enemies/emerald-lizard.svg" }),
  "black-panther": Object.freeze({ image: "assets/enemies/black-panther.svg" }),
  "elder-ent": Object.freeze({ image: "assets/enemies/elder-ent.svg" }),
  "thorn-queen": Object.freeze({ image: "assets/enemies/thorn-queen.svg" }),
  "moon-stag": Object.freeze({ image: "assets/enemies/moon-stag.svg" }),
  "shadow-wolf": Object.freeze({ image: "assets/enemies/shadow-wolf.svg" }),
  "crystal-mantis": Object.freeze({ image: "assets/enemies/crystal-mantis.svg" }),
  "mist-serpent": Object.freeze({ image: "assets/enemies/mist-serpent.svg" }),
  "root-tortoise": Object.freeze({ image: "assets/enemies/root-tortoise.svg" }),
  "spirit-guardian": Object.freeze({ image: "assets/enemies/spirit-guardian.svg" }),
  "forest-overlord": Object.freeze({ image: "assets/enemies/forest-overlord.svg" }),
  "worldtree-guardian": Object.freeze({ image: "assets/enemies/worldtree-guardian.svg" }),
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

export function setCharacterImage(element, characterId, { alt = "", baseUrl } = {}) {
  if (!element || typeof element !== "object" || !element.dataset) {
    throw new TypeError("画像要素を指定してください。");
  }
  if (typeof baseUrl !== "string" || !baseUrl) {
    throw new TypeError("画像の基準URLを指定してください。");
  }

  const imagePath = getCharacterImagePath(characterId);
  element.alt = alt;
  if (
    element.dataset.characterId === String(characterId) &&
    element.dataset.characterImagePath === imagePath
  ) {
    return imagePath;
  }

  const resolve = (path) => new URL(path.replace(/^\/+/, ""), baseUrl).href;
  element.dataset.characterId = String(characterId);
  element.dataset.characterImagePath = imagePath;
  element.dataset.characterUsingPlaceholder = String(imagePath === DEFAULT_CHARACTER_IMAGE);
  element.dataset.characterImageFailed = "false";
  element.hidden = true;

  element.onload = () => {
    element.hidden = false;
  };
  element.onerror = () => {
    if (element.dataset.characterUsingPlaceholder === "true") {
      element.hidden = true;
      element.dataset.characterImageFailed = "true";
      return;
    }
    element.dataset.characterUsingPlaceholder = "true";
    element.src = resolve(DEFAULT_CHARACTER_IMAGE);
  };

  element.src = resolve(imagePath);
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
  element.removeAttribute?.("src");
  if (!element.removeAttribute) element.src = "";
  delete element.dataset.characterId;
  delete element.dataset.characterImagePath;
  delete element.dataset.characterUsingPlaceholder;
  delete element.dataset.characterImageFailed;
}
