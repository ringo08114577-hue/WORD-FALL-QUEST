/**
 * Playable starting professions.
 * IDs remain stable so existing saves using "swordsman" keep working.
 */
export const DEFAULT_JOB_ID = "swordsman";

export const JOBS = Object.freeze([
  Object.freeze({
    id: "swordsman",
    characterId: "gou-swordsman",
    name: "轟剣士",
    title: "蓄積・一撃必殺",
    icon: "gou-swordsman",
    description: "轟気を蓄え、最後に一気に解放する高火力型の職業。",
    strength: "轟気を使った強力な一撃",
    note: "選択可能",
  }),
  Object.freeze({
    id: "regen-knight",
    characterId: "regen-knight",
    name: "再生騎士",
    title: "回復・持久戦",
    icon: "regen-knight",
    description: "回復と防御を組み合わせ、粘り強く戦う職業。",
    strength: "HP管理と長期戦",
    note: "選択可能",
  }),
  Object.freeze({
    id: "shadow-blade",
    characterId: "shadow-blade",
    name: "影刃",
    title: "会心・高速連撃",
    icon: "shadow-blade",
    description: "素早い攻撃と会心を重ねてダメージを狙う職業。",
    strength: "会心率と連続攻撃",
    note: "選択可能",
  }),
  Object.freeze({
    id: "elemental-mage",
    characterId: "elemental-mage",
    name: "元素術師",
    title: "属性・魔法連鎖",
    icon: "elemental-mage",
    description: "炎・水・風・土の4つの基本魔法を使い、順番で12種類の合成魔法、同じ属性の連続で4種類の属性共鳴を発動する職業。",
    strength: "異なる属性の合成魔法12種類に加え、同じ属性でも燃焼・回復・会心・敵弱体の共鳴効果を発動できる。",
    note: "選択可能",
  }),
]);

const JOB_BY_ID = Object.freeze(Object.fromEntries(JOBS.map((job) => [job.id, job])));

export function isValidJobId(value) {
  return typeof value === "string" && Object.hasOwn(JOB_BY_ID, value);
}

export function getJobDefinition(value) {
  return isValidJobId(value) ? JOB_BY_ID[value] : null;
}

/** Resolve the one-to-one profession for a playable character. */
export function getJobIdForCharacter(characterId) {
  return JOBS.find((job) => job.characterId === characterId)?.id ?? null;
}
