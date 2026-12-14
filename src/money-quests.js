import { ITEM_DEFINITIONS } from "./items.js";

const JST_TIME_ZONE = "Asia/Tokyo";
export const MONEY_QUEST_REWARD_SOURCE = "金策クエスト報酬";
const QUEST_TYPES = new Set(["defeat", "materials", "gold", "sell", "floor"]);
const MATERIAL_NAMES = Object.values(ITEM_DEFINITIONS)
  .filter((item) => item.type === "material")
  .map((item) => item.name);

function isRecord(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export function isValidTokyoDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function getTokyoDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

function getDayNumber(dateKey) {
  if (!isValidTokyoDateKey(dateKey)) throw new TypeError("日付はYYYY-MM-DD形式で指定してください。");
  return Math.floor(
    (Date.parse(dateKey + "T00:00:00+09:00") -
      Date.parse("1970-01-01T00:00:00+09:00")) / 86_400_000,
  );
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const QUEST_TEMPLATES = Object.freeze([
  {
    id: "defeat",
    title: "魔物討伐",
    description: "ダンジョンで魔物を倒して依頼を進めよう。",
    unit: "体",
    goal: (day) => 5 + (day % 3),
    reward: (day) => 70 + (day % 3) * 10,
  },
  {
    id: "materials",
    title: "素材収集",
    description: "魔物から素材を集めよう。素材の種類は問いません。",
    unit: "個",
    goal: (day) => 3 + (day % 2),
    reward: (day) => 60 + (day % 2) * 10,
  },
  {
    id: "gold",
    title: "冒険の報酬",
    description: "敵やダンジョンの報酬でゴールドを稼ごう。",
    unit: "G",
    goal: (day) => 100 + (day % 4) * 20,
    reward: (day) => 70 + (day % 3) * 10,
  },
  {
    id: "sell",
    title: "素材の整理",
    description: "使わない素材を売却してゴールドに換えよう。",
    unit: "G",
    goal: (day) => 60 + (day % 3) * 20,
    reward: (day) => 80 + (day % 2) * 10,
  },
  {
    id: "floor",
    title: "階層攻略",
    description: "ダンジョンの階層を最後まで攻略しよう。",
    unit: "階",
    goal: () => 1,
    reward: () => 100,
  },
]);

export function getDailyMoneyQuestDefinitions(dateKey) {
  const day = getDayNumber(dateKey);
  const start = ((day % QUEST_TEMPLATES.length) + QUEST_TEMPLATES.length) % QUEST_TEMPLATES.length;
  return [0, 2, 4].map((offset) => {
    const template = QUEST_TEMPLATES[(start + offset) % QUEST_TEMPLATES.length];
    const goal = template.goal(day);
    return Object.freeze({
      id: template.id,
      type: template.id,
      title: template.title,
      description: template.description,
      goal,
      unit: template.unit,
      reward: template.reward(day),
    });
  });
}

function isEntryFromDate(entry, startAt, endAt) {
  return isRecord(entry) &&
    Number.isSafeInteger(entry.timestamp) &&
    entry.timestamp >= startAt &&
    entry.timestamp < endAt;
}

function countMaterialAcquisitions(entries) {
  let total = 0;
  for (const entry of entries) {
    if (entry.category !== "reward" || typeof entry.message !== "string") continue;
    const message = entry.message;
    if (!message.endsWith("を手に入れた！")) continue;
    const itemName = MATERIAL_NAMES.find((name) => message.includes(name + " ×"));
    if (!itemName) continue;
    const match = message.match(new RegExp(escapeRegExp(itemName) + " ×(\\d+)を手に入れた！$"));
    total += match ? Number(match[1]) : 1;
  }
  return total;
}

export function getDailyMoneyQuestProgress(quest, actionLog, dateKey) {
  if (!quest || !QUEST_TYPES.has(quest.type)) return 0;
  const startAt = Date.parse(dateKey + "T00:00:00+09:00");
  if (!Number.isFinite(startAt)) return 0;
  const endAt = startAt + 86_400_000;
  const entries = (Array.isArray(actionLog) ? actionLog : [])
    .filter((entry) => isEntryFromDate(entry, startAt, endAt));

  switch (quest.type) {
    case "defeat":
      return entries.filter((entry) =>
        entry.category === "combat" && typeof entry.message === "string" &&
        entry.message.includes("を撃破！")
      ).length;
    case "materials":
      return countMaterialAcquisitions(entries);
    case "gold":
      return entries.reduce((total, entry) => {
        if (entry.category !== "reward" || typeof entry.message !== "string" ||
            entry.message.startsWith(MONEY_QUEST_REWARD_SOURCE + "：")) return total;
        const match = entry.message.match(/(\d+)Gを手に入れた！$/);
        return total + (match ? Number(match[1]) : 0);
      }, 0);
    case "sell":
      return entries.reduce((total, entry) => {
        if (entry.category !== "item" || typeof entry.message !== "string") return total;
        const match = entry.message.match(/売却（\+(\d+)G）$/);
        return total + (match ? Number(match[1]) : 0);
      }, 0);
    case "floor":
      return entries.filter((entry) =>
        entry.category === "progress" && typeof entry.message === "string" &&
        (entry.message.includes("階が解放された") || entry.message.includes("を制覇！"))
      ).length;
    default:
      return 0;
  }
}

export function buildDailyMoneyQuestState({
  dateKey,
  actionLog = [],
  claimedQuestIds = [],
} = {}) {
  const definitions = getDailyMoneyQuestDefinitions(dateKey);
  const claimed = new Set(Array.isArray(claimedQuestIds) ? claimedQuestIds : []);
  return {
    dateKey,
    quests: definitions.map((quest) => {
      const rawProgress = getDailyMoneyQuestProgress(quest, actionLog, dateKey);
      const progress = Math.min(quest.goal, rawProgress);
      return {
        ...quest,
        progress,
        completed: rawProgress >= quest.goal,
        claimed: claimed.has(quest.id),
      };
    }),
  };
}

export function createDefaultMoneyQuestClaims() {
  return { dateKey: null, claimedQuestIds: [] };
}

export function isValidMoneyQuestClaims(value) {
  if (!isRecord(value) ||
      !(value.dateKey === null || isValidTokyoDateKey(value.dateKey)) ||
      !Array.isArray(value.claimedQuestIds) ||
      value.claimedQuestIds.length > QUEST_TYPES.size ||
      new Set(value.claimedQuestIds).size !== value.claimedQuestIds.length ||
      value.claimedQuestIds.some((id) => !QUEST_TYPES.has(id))) return false;
  return value.dateKey !== null || value.claimedQuestIds.length === 0;
}

export function normalizeMoneyQuestClaims(value) {
  if (!isValidMoneyQuestClaims(value)) return createDefaultMoneyQuestClaims();
  return {
    dateKey: value.dateKey,
    claimedQuestIds: [...value.claimedQuestIds],
  };
}
