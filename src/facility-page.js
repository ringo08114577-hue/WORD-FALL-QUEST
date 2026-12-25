import { createAccountScopedAppSession } from "./app-session.js";
import { GAME_ACTION, GAME_PHASE } from "./game-state.js";
import { getElementLabel } from "./elements.js";
import { ITEM_DEFINITIONS, EQUIPMENT_SLOTS } from "./items.js";
import { createShopController, SHOP_CATALOG } from "./shop.js";
import { createCraftingController, CRAFTING_RECIPES } from "./crafting.js";
import { sortCraftingRecipesByTier } from "./crafting-order.js";
import { getCraftingRecipesAvailableByUnlockedFloors } from "./crafting-availability.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";
import {
  SKILL_DEFINITIONS, SKILL_CATEGORY_LABELS, SKILL_EQUIP_SLOT_COUNT,
  PASSIVE_SKILL_EQUIP_SLOT_COUNT, getSkillsForCharacter, getSkillUpgradeCost,
  getSkillWordDifficultyRange, getSkillEffectForLevel, getSkillEffectLabel, getSkillCalculationText,
  getSkillEvolutionRecipe, getSkillDisplayName,
} from "./skills.js";
import { createGameIcon } from "./game-icons.js";

const $ = (id) => document.getElementById(id);
const session = await createAccountScopedAppSession();
session.returnToTown();
const { store, dungeon, saves } = session;
const shop = createShopController(store, dungeon);
const crafting = createCraftingController(store);
const page = document.body.dataset.facility;
const CRAFTING_CATEGORY_LABELS = Object.freeze({
  weapon: "剣",
  shield: "盾",
  armor: "鎧",
  accessory: "アクセサリー",
});
const MATERIAL_DROP_RANKS = new Map();
for (const [enemyId, drops] of Object.entries(ENEMY_DROP_TABLES)) {
  const rank = ENEMY_DEFINITIONS[enemyId]?.rank ?? "normal";
  for (const entry of drops) {
    const ranks = MATERIAL_DROP_RANKS.get(entry.itemId) ?? new Set();
    ranks.add(rank);
    MATERIAL_DROP_RANKS.set(entry.itemId, ranks);
  }
}

function getRecipeBossRequirementLabel(recipe) {
  let requiresMiniBoss = false;
  let requiresBoss = false;

  for (const materialId of Object.keys(recipe?.materials ?? {})) {
    const ranks = MATERIAL_DROP_RANKS.get(materialId);
    if (!ranks || [...ranks].some(rank => rank !== "miniBoss" && rank !== "boss")) continue;
    if (ranks.has("miniBoss")) requiresMiniBoss = true;
    if (ranks.has("boss")) requiresBoss = true;
  }

  if (requiresMiniBoss && requiresBoss) return "中ボス・大ボス素材必須";
  if (requiresMiniBoss) return "中ボス素材必須";
  if (requiresBoss) return "大ボス素材必須";
  return null;
}

const SHOP_CATEGORY_OPTIONS = Object.freeze([
  { id: "weapon", label: "武器", icon: "weapon", description: "攻撃力や魔力を高める武器" },
  { id: "shield", label: "盾", icon: "shield", description: "敵の攻撃を防ぐ盾" },
  { id: "armor", label: "鎧", icon: "armor", description: "防御力や最大HPを高める鎧" },
  { id: "accessory", label: "アクセサリー", icon: "gem", description: "能力を補強する装飾品" },
  { id: "consumable", label: "道具", icon: "potion", description: "冒険で使う回復アイテム" },
]);
let selectedCraftSlot = null;
// null means every currently unlocked rank is selected; a Set supports multi-select filtering.
let selectedCraftRanks = null;
let selectedShopCategory = null;
let lastCraftClickAt = Number.NEGATIVE_INFINITY;
const CRAFT_CLICK_LOCK_MS = 250;
const titleByPage = {
  shop: ["ショップ", "武器・防具・アクセサリー・道具をまとめて購入できるよ。"],
  crafting: ["鍛冶屋", "モンスターから集めた素材とゴールドで、自分だけの装備を作ろう。"],
  skills: ["スキル工房", "選択中のキャラクター専用の技を確認・装備・強化しよう。"],
};
const [title, subtitle] = titleByPage[page] ?? titleByPage.shop;
$("pageTitle").textContent = title;
$("pageSubtitle").textContent = subtitle;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function iconText(iconName, text, tag = "span", className = "") {
  const element = node(tag, className);
  element.append(createGameIcon(iconName), document.createTextNode(" " + text));
  return element;
}

function addCard(root, heading, description, footer, button) {
  const card = node("article", "offer-card");
  card.append(node("strong", "offer-name", heading));
  card.append(node("p", "offer-description", description));
  card.append(node("p", "offer-meta", footer));
  card.append(button);
  root.append(card);
}


function canCraftRecipe(recipe, state) {
  const hasMaterials = Object.entries(recipe?.materials ?? {}).every(([materialId, required]) =>
    Number.isSafeInteger(required) && required > 0 &&
    (state.inventory.items[materialId] ?? 0) >= required
  );
  return state.phase === GAME_PHASE.TITLE &&
    hasMaterials &&
    Number.isSafeInteger(recipe?.gold) &&
    recipe.gold >= 0 &&
    state.inventory.gold >= recipe.gold;
}

function getEquipmentRank(item) {
  if (Number.isSafeInteger(item?.equipmentRank) && item.equipmentRank > 0) {
    return item.equipmentRank;
  }
  if (Number.isSafeInteger(item?.equipmentTier) && item.equipmentTier > 0) {
    return item.equipmentTier;
  }
  return 0;
}

function getEquipmentRankLabel(rank) {
  return rank > 0 ? "T" + rank : "旧装備";
}

function hasPartialMaterials(recipe, state) {
  const requiredMaterials = Object.entries(recipe?.materials ?? {});
  if (requiredMaterials.length === 0) return false;
  const ownsAnyMaterial = requiredMaterials.some(([materialId]) =>
    (state.inventory.items[materialId] ?? 0) > 0
  );
  const missingSomeMaterials = requiredMaterials.some(([materialId, required]) =>
    (state.inventory.items[materialId] ?? 0) < required
  );
  return ownsAnyMaterial && missingSomeMaterials;
}

function getEquipmentEffectText(item) {
  const effects = [];
  if (item.attackBonus) effects.push("攻撃力 +" + item.attackBonus);
  if (item.magicBonus) effects.push("魔力 +" + item.magicBonus);
  if (item.defenseBonus) effects.push("防御力 +" + item.defenseBonus);
  if (item.maxHpBonus) effects.push("最大HP +" + item.maxHpBonus);
  const itemRank = getEquipmentRank(item);
  if (itemRank) effects.push("装備ランク T" + itemRank);
  if (item.specialAbility) {
    effects.push("特殊能力「" + item.specialAbility.name + "」：" + item.specialAbility.description);
  }
  return effects.join(" · ");
}

function renderCrafting(state) {
  const root = $("facilityContent");
  root.replaceChildren();
  const availableRecipes = getCraftingRecipesAvailableByUnlockedFloors(
    CRAFTING_RECIPES,
    dungeon.getAllProgress(),
  );

  // Step 1: ask the player which equipment category they want to make.
  if (selectedCraftSlot === null) {
    const categoryPanel = node("section", "subpanel");
    categoryPanel.append(node("h2", "", "何を作る？"));
    categoryPanel.append(node("p", "muted", "装備の種類を選んだあと、Tランクを選べるよ。複数のTランクを同時に選べるよ。"));
    const categoryGrid = node("div", "offer-grid");
    for (const slot of EQUIPMENT_SLOTS) {
      // Unknown recipe IDs are ignored safely instead of crashing the full page.
      const recipes = Object.entries(availableRecipes)
        .filter(([itemId]) => ITEM_DEFINITIONS[itemId]?.slot === slot);
      const immediatelyCraftable = recipes.filter(([, recipe]) => canCraftRecipe(recipe, state)).length;
      const partialMaterials = recipes.filter(([, recipe]) => hasPartialMaterials(recipe, state)).length;
      const button = node("button", recipes.length > 0 ? "primary-button" : "secondary-button",
        recipes.length > 0 ? CRAFTING_CATEGORY_LABELS[slot] + "を見る" : "現在レシピなし");
      button.type = "button";
      button.dataset.craftCategory = slot;
      button.disabled = recipes.length === 0 || state.phase !== GAME_PHASE.TITLE;
      const card = node("article", "offer-card");
      card.append(node("strong", "offer-name", CRAFTING_CATEGORY_LABELS[slot]));
      card.append(node("p", "offer-description",
        slot === "weapon" ? "攻撃力を高める武器を作る。" :
          slot === "shield" ? "敵の攻撃から身を守る盾を作る。" :
            slot === "armor" ? "防御力や最大HPを高める鎧を作る。" :
              "攻撃力・防御力などを補うアクセサリーを作る。"));
      card.append(node("p", "offer-meta",
        "レシピ " + recipes.length + "種類 · 今すぐ作れる " + immediatelyCraftable +
        "種類 · 素材一部あり " + partialMaterials + "種類"));
      card.append(button);
      categoryGrid.append(card);
    }
    categoryPanel.append(categoryGrid);
    root.append(categoryPanel);
    return;
  }

  const slot = selectedCraftSlot;
  const recipes = sortCraftingRecipesByTier(Object.entries(availableRecipes)
    .filter(([itemId]) => ITEM_DEFINITIONS[itemId]?.slot === slot));
  const rankOptions = [...new Set(recipes.map(([itemId]) =>
    getEquipmentRank(ITEM_DEFINITIONS[itemId])
  ))].sort((a, b) => a - b);

  // On first entry, show all available ranks. Players can then select any
  // combination of ranks without losing the current category.
  if (selectedCraftRanks === null) selectedCraftRanks = new Set(rankOptions);
  else selectedCraftRanks = new Set([...selectedCraftRanks].filter(rank => rankOptions.includes(rank)));

  const rankFilteredRecipes = recipes.filter(([itemId]) =>
    selectedCraftRanks.has(getEquipmentRank(ITEM_DEFINITIONS[itemId]))
  );
  const immediatelyCraftable = rankFilteredRecipes.filter(([, recipe]) =>
    canCraftRecipe(recipe, state)
  ).length;
  const partialMaterials = rankFilteredRecipes.filter(([, recipe]) =>
    hasPartialMaterials(recipe, state)
  ).length;

  const categoryPanel = node("section", "subpanel");
  const backButton = node("button", "secondary-button", "← 種類選択に戻る");
  backButton.type = "button";
  backButton.dataset.craftBack = "true";
  categoryPanel.append(backButton);
  categoryPanel.append(node("h2", "", CRAFTING_CATEGORY_LABELS[slot] + "を作る"));
  categoryPanel.append(node("p", "muted",
    "表示したいTランクを選んでね。複数のTランクを同時に選べるよ。選択したTランクの装備だけが下に表示されるよ。"));

  const rankPanel = node("section", "crafting-rank-panel");
  rankPanel.append(node("h3", "crafting-rank-title", "Tランク"));
  const rankButtons = node("div", "crafting-rank-controls");
  for (const rank of rankOptions) {
    const selected = selectedCraftRanks.has(rank);
    const count = recipes.filter(([itemId]) =>
      getEquipmentRank(ITEM_DEFINITIONS[itemId]) === rank
    ).length;
    const rankButton = node("button",
      "crafting-rank-chip" + (selected ? " is-selected" : ""),
      getEquipmentRankLabel(rank) + "（" + count + "）");
    rankButton.type = "button";
    rankButton.dataset.craftRank = String(rank);
    rankButton.setAttribute("aria-pressed", String(selected));
    rankButtons.append(rankButton);
  }
  if (rankOptions.length === 0) {
    rankButtons.append(node("p", "muted", "現在解放されているTランクのレシピはないよ。"));
  }
  rankPanel.append(rankButtons);

  const rankActions = node("div", "crafting-rank-actions");
  const selectAllRanks = node("button", "secondary-button", "すべて選択");
  selectAllRanks.type = "button";
  selectAllRanks.dataset.craftRankAction = "all";
  const clearRanks = node("button", "secondary-button", "選択を解除");
  clearRanks.type = "button";
  clearRanks.dataset.craftRankAction = "clear";
  rankActions.append(selectAllRanks, clearRanks);
  rankPanel.append(rankActions);
  categoryPanel.append(rankPanel);
  root.append(categoryPanel);

  const recipePanel = node("section", "subpanel");
  recipePanel.append(node("h2", "", CRAFTING_CATEGORY_LABELS[slot] + "のレシピ"));

  const summary = node("div", "crafting-summary-grid");
  const summaryItems = [
    { label: "表示中の装備", value: rankFilteredRecipes.length + "種類", className: "" },
    { label: "今すぐ作れる", value: immediatelyCraftable + "種類", className: "is-ready" },
    { label: "素材を一部所持", value: partialMaterials + "種類", className: "is-partial" },
  ];
  for (const metric of summaryItems) {
    const metricCard = node("div", "crafting-summary-item " + metric.className);
    metricCard.append(node("span", "crafting-summary-label", metric.label));
    metricCard.append(node("strong", "crafting-summary-value", metric.value));
    summary.append(metricCard);
  }
  recipePanel.append(summary);
  recipePanel.append(node("p", "muted",
    "解放済み階層で素材を入手できる装備だけを表示しているよ。中ボス・大ボス素材が必要な装備は、その素材を入手しないと作れないよ。素材が一部そろっている装備数には、必要素材のうち1種類以上を所持していて、まだ不足がある装備を数えているよ。"));

  const recipeGrid = node("div", "offer-grid crafting-recipe-grid");
  for (const [itemId, recipe] of rankFilteredRecipes) {
    const item = ITEM_DEFINITIONS[itemId];
    const canCraft = canCraftRecipe(recipe, state);
    const hasMaterials = Object.entries(recipe.materials ?? {}).every(([materialId, required]) =>
      (state.inventory.items[materialId] ?? 0) >= required
    );
    const hasGold = Number.isSafeInteger(recipe.gold) && state.inventory.gold >= recipe.gold;
    const button = node("button", canCraft ? "primary-button" : "secondary-button",
      state.phase !== GAME_PHASE.TITLE ? "街に戻ると作成できるよ" :
        !hasMaterials ? "素材が足りない" : !hasGold ? "ゴールドが足りない" : "この装備を作る");
    button.type = "button";
    button.dataset.craftItem = itemId;
    button.disabled = !canCraft;
    const description = (item.description ?? "") + " 効果：" + getEquipmentEffectText(item);
    const recipeType = getRecipeBossRequirementLabel(recipe) ?? "通常素材レシピ";
    const tierLabel = Number.isSafeInteger(item.equipmentTier) && item.equipmentTier > 0
      ? "T" + item.equipmentTier
      : "旧装備";

    const materialList = node("div", "crafting-material-list");
    for (const [materialId, required] of Object.entries(recipe.materials ?? {})) {
      const material = ITEM_DEFINITIONS[materialId];
      const owned = state.inventory.items[materialId] ?? 0;
      const isEnough = owned >= required;
      const row = node("div", "crafting-material " + (isEnough ? "is-enough" : "is-short"));
      row.append(
        node("span", "crafting-material-name", material?.name ?? materialId),
        node("strong", "crafting-material-count",
          "所持 " + owned + " / " + required + " · " + (isEnough ? "足りている" : "不足")),
      );
      row.setAttribute("aria-label",
        (material?.name ?? materialId) + "：所持 " + owned + "、必要 " + required +
        (isEnough ? "、足りています" : "、不足しています"));
      materialList.append(row);
    }

    const card = node("article", "offer-card");
    card.append(node("strong", "offer-name", item.name));
    card.append(node("p", "offer-description", description));
    card.append(materialList);
    card.append(node("p", "offer-meta crafting-recipe-meta",
      tierLabel + " · " + recipeType + " · 必要ゴールド " + recipe.gold +
      "G · 所持 " + (state.inventory.items[itemId] ?? 0)));
    card.append(button);
    recipeGrid.append(card);
  }
  if (rankFilteredRecipes.length === 0) {
    recipeGrid.append(node("p", "muted",
      selectedCraftRanks.size === 0
        ? "Tランクを1つ以上選んでね。"
        : "選択したTランクの装備レシピは現在解放されていないよ。"));
  }
  recipePanel.append(recipeGrid);
  root.append(recipePanel);
}

function renderShop(state) {
  const root = $("facilityContent");
  root.replaceChildren();

  const getOffers = (category) => Object.entries(SHOP_CATALOG).filter(([itemId]) => {
    const item = ITEM_DEFINITIONS[itemId];
    return category === "consumable"
      ? item.type === "consumable"
      : item.slot === category;
  });

  if (selectedShopCategory === null) {
    const categoryPanel = node("section", "subpanel");
    categoryPanel.append(node("h2", "", "何を買う？"));
    categoryPanel.append(node("p", "muted", "購入したい商品の種類を選んでね。選んだ種類の商品だけが表示されるよ。"));
    const categoryGrid = node("div", "offer-grid");
    for (const category of SHOP_CATEGORY_OPTIONS) {
      const offers = getOffers(category.id);
      const button = node("button", "primary-button", category.label + "を見る");
      button.type = "button";
      button.dataset.shopCategory = category.id;
      const card = node("article", "offer-card");
      card.append(iconText(category.icon, category.label, "strong", "offer-name"));
      card.append(node("p", "offer-description", category.description));
      card.append(node("p", "offer-meta", "商品 " + offers.length + "種類"));
      card.append(button);
      categoryGrid.append(card);
    }
    categoryPanel.append(categoryGrid);
    root.append(categoryPanel);
    return;
  }

  const category = SHOP_CATEGORY_OPTIONS.find((option) => option.id === selectedShopCategory);
  if (!category) {
    selectedShopCategory = null;
    renderShop(state);
    return;
  }
  const categoryPanel = node("section", "subpanel");
  const backButton = node("button", "secondary-button", "← 種類選択に戻る");
  backButton.type = "button";
  backButton.dataset.shopBack = "true";
  categoryPanel.append(backButton);
  categoryPanel.append(iconText(category.icon, category.label + "を購入", "h2"));
  categoryPanel.append(node("p", "muted", "商品を選んで購入しよう。購入した装備はこの画面から装備できるよ。"));
  root.append(categoryPanel);

  const offers = getOffers(category.id);
  const offerPanel = node("section", "subpanel");
  offerPanel.append(node("h2", "", category.label + "の商品"));
  const offerGrid = node("div", "offer-grid");
  for (const [itemId, offer] of offers) {
    const item = ITEM_DEFINITIONS[itemId];
    const count = state.inventory.items[itemId] ?? 0;
    const button = node("button", "primary-button", item.name + "を購入");
    button.type = "button";
    button.dataset.shopItem = itemId;
    button.disabled = state.phase !== GAME_PHASE.TITLE || state.inventory.gold < offer.cost;
    const effect = item.slot ? " 効果：" + getEquipmentEffectText(item) : "";
    addCard(offerGrid, item.name, (item.description ?? "冒険に役立つアイテム。") + effect,
      "所持数 " + count + " · " + offer.cost + "G", button);
  }
  if (offers.length === 0) offerGrid.append(node("p", "muted", "この種類の商品は準備中だよ。"));
  offerPanel.append(offerGrid);
  root.append(offerPanel);

}

function renderSkills(state) {
  const root = $("facilityContent");
  root.replaceChildren();

  const character = session.getSelectedCharacter();
  const characterId = session.getSelectedCharacterId();
  const characterSkills = getSkillsForCharacter(characterId);
  const equippedSkillIds = state.equippedSkillIds ?? [];
  const activeSkills = characterSkills.filter(([, skill]) => skill.passive !== true);
  const passiveSkills = characterSkills.filter(([, skill]) => skill.passive === true);

  function appendSkillSlots(panel, skillList, firstSlotIndex, slotCount, labelPrefix) {
    const loadoutGrid = node("div", "skill-loadout-grid");
    for (let localIndex = 0; localIndex < slotCount; localIndex += 1) {
      const slotIndex = firstSlotIndex + localIndex;
      const slotCard = node("div", "skill-slot-card");
      const label = node("label", "skill-slot-label", labelPrefix + " " + (localIndex + 1));
      const select = node("select", "skill-slot-select");
      select.dataset.skillSlot = String(slotIndex);
      select.setAttribute("aria-label", labelPrefix + " " + (localIndex + 1));
      select.disabled = state.phase !== GAME_PHASE.TITLE;
      const emptyOption = node("option", "", "未装備");
      emptyOption.value = "";
      select.append(emptyOption);
      for (const [skillId, skill] of skillList) {
        const option = node("option", "", skill.name);
        option.value = skillId;
        option.disabled = equippedSkillIds.some((equippedId, equippedIndex) =>
          equippedIndex !== slotIndex && equippedId === skillId);
        select.append(option);
      }
      // Keep a saved equipped ID visible even when it is not in this filtered list.
      const equippedId = equippedSkillIds[slotIndex] ?? null;
      if (equippedId && !skillList.some(([id]) => id === equippedId)) {
        const equippedDefinition = SKILL_DEFINITIONS[equippedId];
        const option = node("option", "",
          (equippedDefinition?.name ?? equippedId) + "（現在の装備）");
        option.value = equippedId;
        select.append(option);
      }
      select.value = equippedId ?? "";
      const hasAvailableSkill = skillList.some(([id]) =>
        !equippedSkillIds.some((equippedId, equippedIndex) =>
          equippedIndex !== slotIndex && equippedId === id));
      if (!hasAvailableSkill && !select.value) {
        select.disabled = true;
        label.textContent += skillList.length === 0 ? " · 技なし" : " · 空きなし";
      }
      label.htmlFor = "skillSlot-" + slotIndex;
      select.id = "skillSlot-" + slotIndex;
      slotCard.append(label, select);
      loadoutGrid.append(slotCard);
    }
    panel.append(loadoutGrid);
  }

  const loadoutPanel = node("section", "subpanel");
  loadoutPanel.append(node("h2", "", character.name + "の通常スキル枠"));
  loadoutPanel.append(node("p", "muted",
    "通常の技を4つまで装備できるよ。戦闘中に使う技をここで選ぼう。"));
  appendSkillSlots(loadoutPanel, activeSkills, 0, SKILL_EQUIP_SLOT_COUNT, "スキル枠");
  root.append(loadoutPanel);

  const passivePanel = node("section", "subpanel");
  passivePanel.append(node("h2", "", "パッシブ専用枠"));
  passivePanel.append(node("p", "muted",
    "通常スキル枠とは別に、パッシブ技を1つ装備できるよ。装備中は常に効果が発動するよ。"));
  appendSkillSlots(passivePanel, passiveSkills, SKILL_EQUIP_SLOT_COUNT,
    PASSIVE_SKILL_EQUIP_SLOT_COUNT, "パッシブ枠");
  root.append(passivePanel);

  const grid = node("div", "offer-grid");
  for (const [skillId, skill] of characterSkills) {
    const level = state.skillLevels[skillId] ?? skill.startingLevel ?? 1;
    const evolved = state.evolvedSkillIds?.includes(skillId) === true;
    const displayName = getSkillDisplayName(skillId, evolved);
    const range = getSkillWordDifficultyRange(skillId, level);
    const effect = getSkillEffectForLevel(skillId, level, evolved);
    const category = SKILL_CATEGORY_LABELS[skill.category] ?? "スキル";
      const calculationText = getSkillCalculationText(skillId, level, evolved);
    const upgradeCost = getSkillUpgradeCost(skillId, level);
    const upgradeButton = node("button", upgradeCost === null ? "secondary-button" : "primary-button",
      upgradeCost === null ? "最大レベル" : "スキルを強化（" + upgradeCost + "G）");
    upgradeButton.type = "button";
    upgradeButton.disabled = upgradeCost === null || state.phase !== GAME_PHASE.TITLE ||
      state.inventory.gold < upgradeCost;
    if (upgradeCost !== null) upgradeButton.dataset.skillUpgrade = skillId;
    const recipe = getSkillEvolutionRecipe(skillId);
    const material = ITEM_DEFINITIONS[recipe.materialId];
    const ownedMaterial = state.inventory.items[recipe.materialId] ?? 0;
    const canEvolve = level === (skill.maxLevel ?? 5) && !evolved &&
      ownedMaterial >= recipe.materialQuantity && state.inventory.gold >= recipe.gold &&
      state.phase === GAME_PHASE.TITLE;
    const evolutionLabel = evolved ? "進化済み" :
      level < (skill.maxLevel ?? 5) ? "Lv." + (skill.maxLevel ?? 5) + "で進化可能" :
      "進化する（" + material.name + " ×" + recipe.materialQuantity + "・" + recipe.gold + "G）";
    const evolutionButton = node("button", evolved ? "secondary-button" : "primary-button", evolutionLabel);
    evolutionButton.type = "button";
    evolutionButton.disabled = evolved || !canEvolve;
    if (!evolved) evolutionButton.dataset.skillEvolve = skillId;
    const card = node("article", "offer-card");
    card.append(node("strong", "offer-name",
      displayName + " · Lv." + level + " · " + category + (evolved ? " · 進化済み" : "")));
    card.append(node("p", "offer-description", skill.description));
    card.append(node("p", "offer-description",
      "単語難易度 Lv." + range.min + "〜Lv." + range.max));
    card.append(node("p", "offer-calculation", "計算：" + calculationText));
    card.append(node("p", "offer-meta", skill.passive
      ? "パッシブ：装備中は常に効果が発動するよ。"
      : evolved
        ? "進化によって効果が上昇しているよ。"
      : "進化素材：" + material.name + " ×" + recipe.materialQuantity +
        "（所持 " + ownedMaterial + "） · " + recipe.gold + "G"));
    card.append(upgradeButton, evolutionButton);
    grid.append(card);
  }
  root.append(grid);
  root.append(node("p", "muted",
    "スキルはLv.5になると進化できるよ。進化すると効果が永久に上がり、素材とゴールドを消費するよ。"));
}

function render() {
  const state = store.getState();
  $("goldValue").textContent = state.inventory.gold + " G";
  $("levelValue").textContent = "LV." + state.player.level;
  $("hpValue").textContent = "HP " + state.player.hp + " / " + state.player.maxHp;
  if (page === "crafting") {
    window.WFQ_BLACKSMITH_CONTEXT = {
      phase: state.phase,
      inventory: {
        gold: state.inventory.gold,
        items: { ...state.inventory.items },
        equipment: { ...state.inventory.equipment },
      },
    };
    window.dispatchEvent(new Event("wfq:blacksmith-context-updated"));
  }
  if (page === "shop") {
    window.WFQ_MERCHANT_CONTEXT = {
      phase: state.phase,
      player: {
        hp: state.player.hp,
        maxHp: state.player.maxHp,
      },
      inventory: {
        gold: state.inventory.gold,
        items: { ...state.inventory.items },
        equipment: { ...state.inventory.equipment },
      },
    };
    window.dispatchEvent(new Event("wfq:merchant-context-updated"));
  }
  if (page === "skills") renderSkills(state);
  else if (page === "crafting") renderCrafting(state);
  else if (page === "shop") renderShop(state);

}

$("facilityContent").addEventListener("change", (event) => {
  const slotSelect = event.target.closest("select[data-skill-slot]");
  if (!slotSelect || page !== "skills") return;

  const slotIndex = Number(slotSelect.dataset.skillSlot);
  const skillId = slotSelect.value || null;
  if (skillId && SKILL_DEFINITIONS[skillId]?.characterId !== session.getSelectedCharacterId()) {
    $("feedback").textContent = "別のキャラクターの技は装備できないよ。";
    render();
    return;
  }
  const before = store.getState();
  const after = store.dispatch({
    type: GAME_ACTION.EQUIP_SKILL,
    slotIndex,
    skillId,
    characterId: session.getSelectedCharacterId(),
  });
  if (after === before) {
    $("feedback").textContent = "そのスキルは装備できないよ。枠や重複を確認してね。";
    render();
    return;
  }
  const saved = saves.save();
  const skillName = skillId ? SKILL_DEFINITIONS[skillId]?.name ?? "スキル" : "未装備";
  const slotLabel = slotIndex < SKILL_EQUIP_SLOT_COUNT
    ? "スキル枠 " + (slotIndex + 1)
    : "パッシブ枠 " + (slotIndex - SKILL_EQUIP_SLOT_COUNT + 1);
  $("feedback").textContent = slotLabel + " を" + skillName +
    "に変更したよ。" + (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
  render();
});

$("facilityContent").addEventListener("click", (event) => {
  const shopCategoryButton = event.target.closest("button[data-shop-category]");
  if (shopCategoryButton && page === "shop" &&
      SHOP_CATEGORY_OPTIONS.some((category) => category.id === shopCategoryButton.dataset.shopCategory)) {
    selectedShopCategory = shopCategoryButton.dataset.shopCategory;
    $("feedback").textContent = "";
    render();
    return;
  }

  const shopBackButton = event.target.closest("button[data-shop-back]");
  if (shopBackButton && page === "shop") {
    selectedShopCategory = null;
    $("feedback").textContent = "";
    render();
    return;
  }

  const categoryButton = event.target.closest("button[data-craft-category]");
  if (categoryButton && page === "crafting" &&
      EQUIPMENT_SLOTS.includes(categoryButton.dataset.craftCategory)) {
    selectedCraftSlot = categoryButton.dataset.craftCategory;
    selectedCraftRanks = null;
    $("feedback").textContent = "";
    render();
    return;
  }

  const rankButton = event.target.closest("button[data-craft-rank]");
  if (rankButton && page === "crafting" && selectedCraftSlot !== null) {
    const rank = Number(rankButton.dataset.craftRank);
    if (Number.isSafeInteger(rank)) {
      if (!(selectedCraftRanks instanceof Set)) selectedCraftRanks = new Set();
      if (selectedCraftRanks.has(rank)) selectedCraftRanks.delete(rank);
      else selectedCraftRanks.add(rank);
      $("feedback").textContent = "";
      render();
    }
    return;
  }

  const rankActionButton = event.target.closest("button[data-craft-rank-action]");
  if (rankActionButton && page === "crafting" && selectedCraftSlot !== null) {
    const availableForSlot = getCraftingRecipesAvailableByUnlockedFloors(
      CRAFTING_RECIPES,
      dungeon.getAllProgress(),
    );
    const ranks = [...new Set(Object.keys(availableForSlot)
      .filter(itemId => ITEM_DEFINITIONS[itemId]?.slot === selectedCraftSlot)
      .map(itemId => getEquipmentRank(ITEM_DEFINITIONS[itemId])))];
    selectedCraftRanks = rankActionButton.dataset.craftRankAction === "all"
      ? new Set(ranks)
      : new Set();
    $("feedback").textContent = "";
    render();
    return;
  }

  const backButton = event.target.closest("button[data-craft-back]");
  if (backButton && page === "crafting") {
    selectedCraftSlot = null;
    selectedCraftRanks = null;
    $("feedback").textContent = "";
    render();
    return;
  }

  const craftButton = event.target.closest("button[data-craft-item]");
  if (craftButton && page === "crafting" && !craftButton.disabled) {
    const now = Date.now();
    if (now - lastCraftClickAt < CRAFT_CLICK_LOCK_MS) return;
    lastCraftClickAt = now;
    const result = crafting.craft(craftButton.dataset.craftItem);
    if (!result.crafted) {
      $("feedback").textContent = {
        "not-enough-materials": "必要な素材が足りないよ。",
        "not-enough-gold": "ゴールドが足りないよ。",
        "not-at-smithy": "街に戻ってから鍛冶屋を利用してね。",
      }[result.reason] ?? "装備を作成できなかったよ。";
      return;
    }
    const saved = saves.save();
    $("feedback").textContent = result.item.name + "を作成したよ！所持品から装備できるよ。" +
      (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
    // store.subscribe(render) has already refreshed the screen exactly once.
    return;
  }

  const shopButton = event.target.closest("button[data-shop-item]");
  if (shopButton && !shopButton.disabled) {
    const result = shop.buy(shopButton.dataset.shopItem);
    if (!result.purchased) {
      $("feedback").textContent = result.reason === "not-enough-gold"
        ? "ゴールドが足りないよ。" : "購入できなかったよ。";
      return;
    }
    const saved = saves.save();
    $("feedback").textContent = result.item.name + "を購入したよ。" +
      (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
    render();
    return;
  }

  const skillButton = event.target.closest("button[data-skill-upgrade]");
  if (skillButton && !skillButton.disabled) {
    const skillId = skillButton.dataset.skillUpgrade;
    if (SKILL_DEFINITIONS[skillId]?.characterId !== session.getSelectedCharacterId()) return;
    const before = store.getState();
    const after = store.dispatch({ type: GAME_ACTION.UPGRADE_SKILL, skillId });
    if (after === before) {
      $("feedback").textContent = "強化できなかったよ。ゴールドを確認してね。";
      return;
    }
    const level = after.skillLevels[skillId];
    const range = getSkillWordDifficultyRange(skillId, level);
    const effect = getSkillEffectForLevel(skillId, level);
    const saved = saves.save();
    const effectText = getSkillEffectLabel(effect);
    $("feedback").textContent = SKILL_DEFINITIONS[skillId].name + "がLv." + level +
      "になったよ。単語難易度 " + range.min + "〜" + range.max + " · " + effectText + "。" +
      (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
    render();
    return;
  }

  const evolutionButton = event.target.closest("button[data-skill-evolve]");
  if (evolutionButton && !evolutionButton.disabled) {
    const skillId = evolutionButton.dataset.skillEvolve;
    if (SKILL_DEFINITIONS[skillId]?.characterId !== session.getSelectedCharacterId()) return;
    const before = store.getState();
    const after = store.dispatch({ type: GAME_ACTION.EVOLVE_SKILL, skillId });
    if (after === before) {
      $("feedback").textContent = "進化できなかったよ。レベル・素材・ゴールドを確認してね。";
      return;
    }
    const saved = saves.save();
    $("feedback").textContent = getSkillDisplayName(skillId, true) +
      "に進化したよ！効果が強くなったよ。" +
      (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
    render();
  }
});

store.subscribe(render);
render();
if (session.initialLoad.loaded) $("feedback").textContent = "冒険データを読み込んだよ。";
else if (session.initialLoad.reason === "invalid-save") $("feedback").textContent = "保存データを読み込めなかったよ。";
window.addEventListener("pagehide", () => saves.save());
