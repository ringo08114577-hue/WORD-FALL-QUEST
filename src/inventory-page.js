import { createAccountScopedAppSession } from "./app-session.js";
import { GAME_ACTION, GAME_PHASE } from "./game-state.js";
import { ITEM_DEFINITIONS, EQUIPMENT_SLOTS, EQUIPMENT_SLOT_LABELS, getEquipmentSpecialEffects } from "./items.js";
import { DUNGEON_DEFINITIONS } from "./data/dungeons.js";
import { ENEMY_DEFINITIONS } from "./data/enemies.js";
import { ENEMY_DROP_TABLES } from "./data/enemy-drops.js";
import { INVENTORY_CATEGORIES, getOwnedInventoryItems } from "./inventory.js";
import { createSellController } from "./sell.js";
import { compareEquipment } from "./equipment-comparison.js";
import { CRAFTING_RECIPES } from "./crafting.js";
import { sortCraftingRecipesByTier } from "./crafting-order.js";
import { ELEMENT_IDS, ELEMENT_LABELS, getElementLabel } from "./elements.js";

const $ = (id) => document.getElementById(id);
const session = await createAccountScopedAppSession();
session.returnToTown();
const { store, saves } = session;
const sellController = createSellController(store);

let activeCategory = "weapon";
let selectedOtherItemId = null;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function getItemEffects(item) {
  const effects = [];
  if (Number.isSafeInteger(item.attackBonus) && item.attackBonus !== 0) {
    effects.push("攻撃力 +" + item.attackBonus);
  }
  if (Number.isSafeInteger(item.defenseBonus) && item.defenseBonus !== 0) {
    effects.push("防御力 +" + item.defenseBonus);
  }
  if (Number.isSafeInteger(item.maxHpBonus) && item.maxHpBonus !== 0) {
    effects.push("最大HP +" + item.maxHpBonus);
  }
  if (Number.isSafeInteger(item.magicBonus) && item.magicBonus !== 0) {
    effects.push("魔力 +" + item.magicBonus);
  }
  if (item.equipmentRank) {
    effects.push("装備ランク " + ["", "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ", "Ⅶ"][item.equipmentRank]);
  }
  if (item.specialAbility) {
    effects.push("特殊能力「" + item.specialAbility.name + "」：" + item.specialAbility.description);
  }
  if (Number.isSafeInteger(item.healAmount) && item.healAmount > 0) {
    effects.push("HPを " + item.healAmount + " 回復");
  }
  if (item.attackElement) effects.push(getElementLabel(item.attackElement) + "属性攻撃");
  for (const element of ELEMENT_IDS) {
    const attackBonus = item.elementalAttackBonus?.[element];
    if (Number.isFinite(attackBonus) && attackBonus !== 0) {
      effects.push(ELEMENT_LABELS[element] + "属性ダメージ " +
        (attackBonus > 0 ? "+" : "") + Math.round(attackBonus * 100) + "%");
    }
    const resistance = item.elementalResistance?.[element];
    if (Number.isFinite(resistance) && resistance !== 0) {
      effects.push(ELEMENT_LABELS[element] + (resistance > 0 ? "属性耐性 +" : "属性弱点 ") +
        Math.round(Math.abs(resistance) * 100) + "%");
    }
  }
  return effects.join(" · ");
}

function getItemTypeLabel(item) {
  if (item.slot) return EQUIPMENT_SLOT_LABELS[item.slot] ?? "装備";
  if (item.type === "consumable") return "消費アイテム";
  if (item.type === "material") return "素材";
  return "その他";
}

function getItemSources(itemId, item) {
  const sources = [];
  for (const dungeon of Object.values(DUNGEON_DEFINITIONS)) {
    const reward = dungeon.reward;
    if (reward?.oddFloorItemId === itemId || reward?.evenFloorItemId === itemId) {
      sources.push(dungeon.name + "の宝箱");
    }
    if (dungeon.clearReward?.itemId === itemId) {
      sources.push(dungeon.name + "の初回制覇報酬");
    }
  }
  for (const [enemyId, drops] of Object.entries(ENEMY_DROP_TABLES)) {
    if (drops.some((drop) => drop.itemId === itemId)) {
      const enemyName = ENEMY_DEFINITIONS[enemyId]?.name;
      if (enemyName) sources.push(enemyName + "のドロップ");
    }
  }
  if (item.shopPrice) sources.push("ショップ");
  if (item.startingQuantity) sources.push("冒険開始時の所持品");
  return [...new Set(sources)].join("・") || "冒険で入手";
}

function createEquipmentComparison(item, inventory) {
  const currentId = inventory.equipment?.[item.slot];
  const currentItem = currentId ? ITEM_DEFINITIONS[currentId] : null;
  const comparison = compareEquipment(item, currentItem);
  if (!comparison) return null;

  const container = node("section", "item-comparison");
  const title = comparison.currentItemName
    ? "現在の「" + comparison.currentItemName + "」と比較"
    : "未装備からの変化";
  container.append(node("p", "item-comparison-title", title));

  const values = node("div", "comparison-stats");
  for (const stat of comparison.stats) {
    const value = stat.difference > 0
      ? "+" + stat.difference
      : stat.difference < 0
        ? String(stat.difference)
        : "±0";
    const stateClass = stat.difference > 0
      ? "is-better"
      : stat.difference < 0
        ? "is-worse"
        : "is-same";
    values.append(node("span", "comparison-stat " + stateClass,
      stat.label + " " + value));
  }
  container.append(values);
  return container;
}

function createOtherItemRow(item) {
  const canSell = item.type === "material" &&
    Number.isSafeInteger(item.sellPrice) && item.sellPrice > 0;
  const row = node("article", "other-item-wrap");
  const toggle = node("button", "other-item-row");
  toggle.type = "button";
  toggle.dataset.otherItemToggle = item.itemId;
  toggle.setAttribute("aria-expanded", String(selectedOtherItemId === item.itemId));
  toggle.append(node("span", "other-item-name", item.name));
  toggle.append(node("span", "other-item-count", "× " + item.quantity));
  toggle.append(node(
    "span",
    "other-item-price",
    canSell ? item.sellPrice + " G / 個" : "売却不可",
  ));
  row.append(toggle);

  if (selectedOtherItemId === item.itemId) {
    const actions = node("section", "other-item-actions");
    actions.setAttribute("aria-label", item.name + "の操作");
    if (item.description) {
      actions.append(node("p", "other-item-description", item.description));
    }

    if (canSell) {
      actions.append(node("strong", "other-item-prompt", "売却する？"));
      const sellOne = node("button", "sell-button",
        "1個売る · +" + item.sellPrice + " G");
      sellOne.type = "button";
      sellOne.dataset.sellItem = item.itemId;
      sellOne.dataset.sellQuantity = "1";
      actions.append(sellOne);

      if (item.quantity > 1) {
        const allPrice = item.sellPrice * item.quantity;
        const canSellAll = Number.isSafeInteger(allPrice);
        const sellAll = node(
          "button",
          "sell-button",
          canSellAll ? "全部売る · +" + allPrice + " G" : "全部売る（上限超過）",
        );
        sellAll.type = "button";
        sellAll.dataset.sellItem = item.itemId;
        sellAll.dataset.sellQuantity = "all";
        sellAll.disabled = !canSellAll;
        actions.append(sellAll);
      }
    } else {
      actions.append(node(
        "p",
        "other-item-unavailable",
        "このアイテムは売却できないよ。鍛冶屋などで使う可能性があるので保管しておこう。",
      ));
    }

    const keepButton = node("button", "other-item-cancel", "売らない");
    keepButton.type = "button";
    keepButton.dataset.otherItemCancel = "true";
    actions.append(keepButton);
    row.append(actions);
  }

  return row;
}

function createItemCard(item, inventory) {
  const card = node("article", "item-card");
  const head = node("div", "item-card-head");
  head.append(node("strong", "item-name", item.name));
  head.append(node("span", "item-quantity", item.equipped ? "装備中" : "× " + item.quantity));
  card.append(head);

  const tags = node("div", "item-tags");
  tags.append(node("span", "item-tag", getItemTypeLabel(item)));
  if (Number.isSafeInteger(item.equipmentTier) && item.equipmentTier > 0) {
    tags.append(node("span", "item-tag", "第" + item.equipmentTier + "段階"));
  }
  card.append(tags);

  if (item.description) card.append(node("p", "item-description", item.description));
  const effects = getItemEffects(item);
  if (effects) card.append(node("p", "item-effect", effects));
  if (item.slot && !item.equipped) {
    const comparison = createEquipmentComparison(item, inventory);
    if (comparison) card.append(comparison);
  }
  card.append(node("p", "item-source", "入手先：" + getItemSources(item.itemId, ITEM_DEFINITIONS[item.itemId])));

  if (item.slot && !item.equipped) {
    const controls = node("div", "equip-controls");
    const equipButton = node("button", "equip-button",
      "街で装備する");
    equipButton.type = "button";
    equipButton.dataset.equipItem = item.itemId;
    equipButton.disabled = store.getState().phase !== GAME_PHASE.TITLE ||
      item.quantity <= 0;
    controls.append(equipButton);
    card.append(controls);
  }

  if (item.type === "material" &&
      Number.isSafeInteger(item.sellPrice) && item.sellPrice > 0) {
    card.append(node("p", "item-sell-price", "売値：1個 " + item.sellPrice + " G"));
    const controls = node("div", "sell-controls");
    const sellOne = node("button", "sell-button", "1個売る（+" + item.sellPrice + "G）");
    sellOne.type = "button";
    sellOne.dataset.sellItem = item.itemId;
    sellOne.dataset.sellQuantity = "1";
    controls.append(sellOne);

    if (item.quantity > 1) {
      const allPrice = item.sellPrice * item.quantity;
      const canSellAll = Number.isSafeInteger(allPrice);
      const sellAll = node(
        "button",
        "sell-button sell-all-button",
        canSellAll ? "全部売る（+" + allPrice + "G）" : "全部売る（上限超過）",
      );
      sellAll.type = "button";
      sellAll.dataset.sellItem = item.itemId;
      sellAll.dataset.sellQuantity = "all";
      sellAll.disabled = !canSellAll;
      controls.append(sellAll);
    }
    card.append(controls);
  }
  return card;
}

function renderEquipmentOverview(inventory) {
  const grid = $("equipmentOverview");
  grid.replaceChildren();

  for (const slot of EQUIPMENT_SLOTS) {
    const itemId = inventory.equipment?.[slot];
    const item = itemId ? ITEM_DEFINITIONS[itemId] : null;
    const card = node(
      "div",
      "equipment-slot-card " + (item ? "is-equipped" : "is-empty"),
    );
    card.append(node("span", "equipment-slot-label", EQUIPMENT_SLOT_LABELS[slot] ?? "装備"));
    card.append(node(
      "strong",
      "equipment-slot-name",
      item?.name ?? (itemId ? "装備データなし" : "未装備"),
    ));

    const effects = item ? getItemEffects(item) : "";
    if (effects) {
      card.append(node("p", "equipment-slot-effect", effects));
    } else if (!item) {
      card.append(node("p", "equipment-slot-empty", "装備品を選んでね"));
    }
    grid.append(card);
  }

  const buildEffects = getEquipmentSpecialEffects(inventory.equipment);
  const synergyCard = node("div", "equipment-slot-card " +
    (buildEffects.activeSynergies.length > 0 ? "is-equipped" : "is-empty"));
  synergyCard.append(node("span", "equipment-slot-label", "装備共鳴"));
  if (buildEffects.activeSynergies.length > 0) {
    synergyCard.append(node("strong", "equipment-slot-name", "発動中：" + buildEffects.activeSynergies.length + "種類"));
    for (const synergy of buildEffects.activeSynergies) {
      synergyCard.append(node("p", "equipment-slot-effect", synergy));
    }
  } else {
    synergyCard.append(node("strong", "equipment-slot-name", "未発動"));
    synergyCard.append(node("p", "equipment-slot-empty", "特定のボス装備を組み合わせると共鳴効果が発動するよ。"));
  }
  grid.append(synergyCard);
}

function updateCategoryCounts(inventory) {
  let totalKinds = 0;
  for (const category of INVENTORY_CATEGORIES) {
    const items = getOwnedInventoryItems(inventory, category.id);
    const count = items.length;
    totalKinds += count;
    $(category.id + "Count").textContent = count + "種類";
  }
  $("ownedSummary").textContent = totalKinds + "種類";
}

function render(state = store.getState()) {
  $("levelValue").textContent = "LV." + state.player.level;
  $("hpValue").textContent = "HP " + state.player.hp + " / " + state.player.maxHp;
  $("goldValue").textContent = state.inventory.gold + " G";
  updateCategoryCounts(state.inventory);
  const equipmentManagement = $("equipmentManagement");
  equipmentManagement.hidden = activeCategory !== "weapon";
  if (activeCategory === "weapon") renderEquipmentOverview(state.inventory);

  for (const category of INVENTORY_CATEGORIES) {
    const button = document.querySelector('button[data-category="' + category.id + '"]');
    button.setAttribute("aria-pressed", String(activeCategory === category.id));
  }

  const noteByCategory = {
    weapon: "装備タブには、武器・盾・鎧・アクセサリーをまとめて表示するよ。第1段階から第7段階の順に並んでいるよ。",
    tool: "回復薬など、使うことができる道具を表示するよ。",
    other: "アイテムをタップすると、売却するか選べるよ。鍛冶素材に使うものは残しておこう。",
  };
  $("categoryNote").textContent = noteByCategory[activeCategory];

  const ownedItems = getOwnedInventoryItems(state.inventory, activeCategory);
  const owned = activeCategory === "weapon"
    ? sortCraftingRecipesByTier(ownedItems.map((item) => [item.itemId, null]))
        .map(([itemId]) => ownedItems.find((item) => item.itemId === itemId))
    : ownedItems;
  if (!owned.some((item) => item.itemId === selectedOtherItemId)) {
    selectedOtherItemId = null;
  }
  const grid = $("inventoryGrid");
  grid.classList.toggle("is-other-list", activeCategory === "other");
  grid.replaceChildren();
  for (const item of owned) {
    grid.append(activeCategory === "other"
      ? createOtherItemRow(item)
      : createItemCard(item, state.inventory));
  }

  const empty = $("emptyState");
  empty.hidden = owned.length > 0;
  if (owned.length === 0) {
    empty.textContent = {
      weapon: "まだ装備品を持っていないよ。ショップで装備を手に入れよう。",
      tool: "まだ道具を持っていないよ。ショップやダンジョンの宝箱を探してみよう。",
      other: "まだ素材などを持っていないよ。敵を倒したり、ダンジョンを探索したりして鍛冶屋で使う素材を集めよう。",
    }[activeCategory];
  }
}

$("inventoryGrid").addEventListener("click", (event) => {
  const equipButton = event.target.closest("button[data-equip-item]");
  if (equipButton && !equipButton.disabled) {
    const itemId = equipButton.dataset.equipItem;
    const item = ITEM_DEFINITIONS[itemId];
    const before = store.getState();
    const after = store.dispatch({
      type: GAME_ACTION.PREPARE_EQUIPMENT,
      itemId,
    });
    if (after === before) {
      $("feedback").textContent = "装備を変更できなかったよ。所持数を確認してね。";
      return;
    }
    const saved = saves.save();
    $("feedback").textContent = item.name + "を装備したよ。" +
      (saved.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
    render();
    return;
  }

  const itemToggle = event.target.closest("button[data-other-item-toggle]");
  if (itemToggle) {
    selectedOtherItemId = selectedOtherItemId === itemToggle.dataset.otherItemToggle
      ? null
      : itemToggle.dataset.otherItemToggle;
    render();
    return;
  }

  const cancelButton = event.target.closest("button[data-other-item-cancel]");
  if (cancelButton) {
    selectedOtherItemId = null;
    render();
    return;
  }

  const button = event.target.closest("button[data-sell-item]");
  if (!button || button.disabled) return;

  const itemId = button.dataset.sellItem;
  const item = ITEM_DEFINITIONS[itemId];
  const currentQuantity = store.getState().inventory.items[itemId] ?? 0;
  const quantity = button.dataset.sellQuantity === "all" ? currentQuantity : 1;
  if (!item || quantity <= 0) return;

  const result = sellController.sell(itemId, quantity);
  if (!result.sold) {
    const message = {
      "not-in-town": "街にいるときだけ素材を売却できるよ。",
      "not-enough-items": "素材の所持数が足りないよ。",
      "gold-limit": "ゴールドの上限を超えるため売却できないよ。",
    }[result.reason] ?? "この素材は売却できなかったよ。";
    $("feedback").textContent = message;
    return;
  }

  $("feedback").textContent =
    result.item.name + " ×" + result.quantity + "を売却！ +" +
    result.totalPrice + "Gを獲得したよ。";
  saves.save();
});

document.querySelector(".category-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button || !INVENTORY_CATEGORIES.some(({ id }) => id === button.dataset.category)) return;
  activeCategory = button.dataset.category;
  selectedOtherItemId = null;
  render();
});

store.subscribe(render);
render();
if (session.initialLoad.loaded) $("feedback").textContent = "冒険データから所持アイテムを読み込んだよ。";
else if (session.initialLoad.reason === "invalid-save") $("feedback").textContent = "保存データを読み込めなかったよ。";
window.addEventListener("pagehide", () => saves.save());
