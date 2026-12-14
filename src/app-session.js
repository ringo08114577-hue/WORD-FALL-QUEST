/**
 * Shared browser session for home, facility, and dungeon-selection pages.
 * The extra payload intentionally matches battle.html's autosave format.
 */
import { createGameStore, GAME_ACTION, GAME_PHASE } from "./game-state.js";
import { createDungeonController } from "./dungeon.js";
import { createSaveController } from "./save-system.js";
import { createTownController } from "./town.js";
import { createInitialGoukiState, isValidGoukiState, normalizeGoukiState } from "./gouki.js";
import { createWordBattleState, isValidSavedWordBattleState } from "./word-battle.js";
import { SKILL_DEFINITIONS, createInitialCharacterSkillLoadouts, isValidCharacterSkillLoadouts, normalizeCharacterSkillLoadouts, normalizeEquippedSkillIds } from "./skills.js";
import { DEFAULT_CHARACTER_ID, getCharacterDefinition, isValidCharacterId, normalizeCharacterId } from "./characters.js";
import { DEFAULT_JOB_ID, getJobDefinition, isValidJobId } from "./jobs.js";
import {
  buildDailyMoneyQuestState, createDefaultMoneyQuestClaims,
  getDailyMoneyQuestDefinitions, getTokyoDateKey, isValidMoneyQuestClaims,
  MONEY_QUEST_REWARD_SOURCE, normalizeMoneyQuestClaims,
} from "./money-quests.js";
import {
  isValidWeakWordEntries,
  normalizeWeakWordEntries,
  receiveWeakWordCode as receiveWeakWordCodeEntry,
  removeWeakWordEntry,
  resolveWeakWordAccountId,
} from "./weak-words.js";

function createDefaultExtraData() {
  return {
    wordState: createWordBattleState(),
    spawnElapsed: 0,
    attackElapsed: 0,
    awaitingSkill: false,
    selectedSkillId: null,
    weakWords: [],
    characterId: DEFAULT_CHARACTER_ID,
    jobId: null,
    characterSkillLoadouts: createInitialCharacterSkillLoadouts(),
    goukiState: createInitialGoukiState(),
    moneyQuestClaims: createDefaultMoneyQuestClaims(),
  };
}

function isValidExtraData(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  // Some STEP 20-22 town saves used an empty extra object. They are safe to
  // migrate because a town save has no active battle to resume.
  if (Object.keys(value).length === 0) return true;
  return Boolean(
    isValidSavedWordBattleState(value.wordState) &&
    Number.isFinite(value.spawnElapsed) && value.spawnElapsed >= 0 &&
    value.spawnElapsed < 900 &&
    (value.attackElapsed === undefined ||
      (Number.isFinite(value.attackElapsed) && value.attackElapsed >= 0 && value.attackElapsed < 9000)) &&
    (value.awaitingSkill === undefined || typeof value.awaitingSkill === "boolean") &&
    (value.selectedSkillId === undefined || value.selectedSkillId === null || typeof value.selectedSkillId === "string") &&
    (value.weakWords === undefined ||
      (Array.isArray(value.weakWords) &&
        isValidWeakWordEntries(normalizeWeakWordEntries(value.weakWords)))) &&
    (value.weakWordsAccountId === undefined || value.weakWordsAccountId === null ||
      typeof value.weakWordsAccountId === "string") &&
    (value.characterId === undefined || isValidCharacterId(value.characterId)) &&
    (value.jobId === undefined || value.jobId === null || isValidJobId(value.jobId)) &&
    (value.characterSkillLoadouts === undefined || isValidCharacterSkillLoadouts(value.characterSkillLoadouts)) &&
    (value.goukiState === undefined || isValidGoukiState(value.goukiState)) &&
    (value.moneyQuestClaims === undefined || isValidMoneyQuestClaims(value.moneyQuestClaims))
  );
}

export async function createAccountScopedAppSession({ storage } = {}) {
  const weakWordAccountId = await resolveWeakWordAccountId();
  return createAppSession({ storage, weakWordAccountId });
}

export function createAppSession({
  storage,
  weakWordAccountId = null,
  holdWeakWordsUntilAccountVerified = false,
  autoCloudSync = true,
} = {}) {
  weakWordAccountId = typeof weakWordAccountId === "string" && weakWordAccountId.trim()
    ? weakWordAccountId
    : null;
  const store = createGameStore({ starterEquipment: true });
  const dungeon = createDungeonController(store);
  const town = createTownController(store, dungeon);
  let weakWordsAccessible = !(holdWeakWordsUntilAccountVerified && !weakWordAccountId);
  let extraData = {
    ...createDefaultExtraData(),
    ...(typeof weakWordAccountId === "string" && weakWordAccountId
      ? { weakWordsAccountId: weakWordAccountId }
      : {}),
  };
  const saves = createSaveController({
    store,
    storage,
    dungeon,
    getExtraData: () => {
      const characterId = normalizeCharacterId(extraData.characterId);
      return {
        ...extraData,
        characterId,
        jobId: extraData.jobId ?? null,
        characterSkillLoadouts: {
          ...normalizeCharacterSkillLoadouts(extraData.characterSkillLoadouts),
          [characterId]: normalizeEquippedSkillIds(store.getState().equippedSkillIds, characterId),
        },
        ...(typeof weakWordAccountId === "string" && weakWordAccountId
          ? { weakWordsAccountId: weakWordAccountId }
          : {}),
      };
    },
    validateExtraData: isValidExtraData,
    restoreExtraData: (value, context = {}) => {
      const isOwnedCloudSnapshot = context.source === "cloud" &&
        typeof context.accountId === "string" && context.accountId.length > 0 &&
        (!weakWordAccountId || context.accountId === weakWordAccountId);
      const hasNoAccountOwner = value.weakWordsAccountId === undefined ||
        value.weakWordsAccountId === null || value.weakWordsAccountId === "";
      const hasKnownAccount = typeof weakWordAccountId === "string" && weakWordAccountId.length > 0;
      const isOwnedLocalSnapshot = hasKnownAccount
        ? value.weakWordsAccountId === weakWordAccountId
        : hasNoAccountOwner;
      const snapshotBelongsToAccount = Object.keys(value).length === 0 ||
        isOwnedCloudSnapshot || (context.source !== "cloud" && isOwnedLocalSnapshot);
      // When the current account is known, start with that account's words
      // (empty if the local cache belongs to someone else). When identity is
      // unknown, preserve foreign words without exposing or modifying them.
      weakWordsAccessible = holdWeakWordsUntilAccountVerified && !hasKnownAccount
        ? false
        : hasKnownAccount || snapshotBelongsToAccount;
      const preserveUnverifiedWords = !hasKnownAccount && !snapshotBelongsToAccount;
      const weakWords = Array.isArray(value.weakWords) &&
        (snapshotBelongsToAccount || preserveUnverifiedWords)
        ? normalizeWeakWordEntries(value.weakWords)
        : [];
      extraData = Object.keys(value).length === 0
        ? {
          ...createDefaultExtraData(),
          jobId: DEFAULT_JOB_ID,
          weakWords,
        }
        : {
          ...value,
          weakWords,
          characterId: normalizeCharacterId(value.characterId),
          jobId: value.jobId === undefined ? DEFAULT_JOB_ID : value.jobId,
          characterSkillLoadouts: normalizeCharacterSkillLoadouts(value.characterSkillLoadouts),
          goukiState: normalizeGoukiState(value.goukiState),
          moneyQuestClaims: normalizeMoneyQuestClaims(value.moneyQuestClaims),
        };
      if (typeof weakWordAccountId === "string" && weakWordAccountId) {
        extraData.weakWordsAccountId = weakWordAccountId;
      }
      if (store.getState().phase === GAME_PHASE.TITLE) {
        const activeId = normalizeCharacterId(value.characterId);
        const preferred = normalizeCharacterSkillLoadouts(value.characterSkillLoadouts)[activeId];
        if (store.getState().equippedSkillIds.some((id, index) => id !== preferred[index])) {
          store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, skillIds: preferred, characterId: activeId });
        }
      }
    },
  });
  // A deferred notebook session may contain quarantined words from an
  // unknown or different account. Never let pagehide or another caller write
  // that snapshot until the active account has been verified.
  if (holdWeakWordsUntilAccountVerified) {
    const saveAfterVerification = saves.save.bind(saves);
    saves.save = (...args) => {
      if (!weakWordAccountId) {
        return { saved: false, reason: "weak-word-account-unverified" };
      }
      return saveAfterVerification(...args);
    };
  }

  const initialLoad = saves.load();

  // Cloud sync can be delayed until the notebook has confirmed the account.
  // Local save loading above is synchronous and never waits for network auth.
  let cloudSyncPromise = null;
  function startAutoCloudSync() {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return Promise.resolve(null);
    }
    if (cloudSyncPromise) return cloudSyncPromise;
    cloudSyncPromise = import("./auto-cloud-sync.js")
      .then(({ attachAutoCloudSync }) => attachAutoCloudSync({ saveController: saves }))
      .catch((error) => {
        cloudSyncPromise = null;
        console.warn("WORD FALL QUEST cloud sync could not start:", error);
        return null;
      });
    return cloudSyncPromise;
  }
  if (autoCloudSync) void startAutoCloudSync();

  return {
    store,
    dungeon,
    town,
    saves,
    initialLoad,
    get weakWordAccountId() {
      return weakWordAccountId;
    },
    setWeakWordAccountId(accountId) {
      if (typeof accountId !== "string" || accountId.trim().length === 0) {
        return { updated: false, reason: "invalid-account-id" };
      }
      const ownsLoadedWords = extraData.weakWordsAccountId === accountId;
      extraData = {
        ...extraData,
        weakWords: ownsLoadedWords
          ? normalizeWeakWordEntries(extraData.weakWords ?? [])
          : [],
        weakWordsAccountId: accountId,
      };
      weakWordAccountId = accountId;
      weakWordsAccessible = true;
      return { updated: true, preserved: ownsLoadedWords };
    },
    startAutoCloudSync,
    returnToTown() {
      const result = town.returnToTown();
      // 轟気は階層をまたいで持ち越さない。ホームへ戻った時点で必ず初期化する。
      extraData = { ...extraData, goukiState: createInitialGoukiState() };
      if (result.returned || store.getState().phase === "title") saves.save();
      return result;
    },
    getDailyMoneyQuestState(now = new Date()) {
      const dateKey = getTokyoDateKey(now);
      const claims = normalizeMoneyQuestClaims(extraData.moneyQuestClaims);
      const claimedQuestIds = claims.dateKey === dateKey ? claims.claimedQuestIds : [];
      return buildDailyMoneyQuestState({
        dateKey,
        actionLog: store.getState().actionLog,
        claimedQuestIds,
      });
    },
    claimDailyMoneyQuest(questId, now = new Date()) {
      if (store.getState().phase !== GAME_PHASE.TITLE) {
        return { claimed: false, reason: "not-in-town" };
      }
      const daily = this.getDailyMoneyQuestState(now);
      const quest = daily.quests.find((entry) => entry.id === questId);
      if (!quest) return { claimed: false, reason: "invalid-quest" };
      if (quest.claimed) return { claimed: false, reason: "already-claimed" };
      if (!quest.completed) return { claimed: false, reason: "not-complete" };

      const before = store.getState();
      const after = store.dispatch({
        type: GAME_ACTION.ADD_GOLD,
        amount: quest.reward,
        sourceLabel: MONEY_QUEST_REWARD_SOURCE,
      });
      if (after === before) return { claimed: false, reason: "reward-failed" };

      const claims = normalizeMoneyQuestClaims(extraData.moneyQuestClaims);
      const claimedQuestIds = claims.dateKey === daily.dateKey ? claims.claimedQuestIds : [];
      extraData = {
        ...extraData,
        moneyQuestClaims: {
          dateKey: daily.dateKey,
          claimedQuestIds: [...new Set([...claimedQuestIds, quest.id])],
        },
      };
      const saved = saves.save();
      return {
        claimed: true,
        questId: quest.id,
        reward: quest.reward,
        gold: after.inventory.gold,
        saved: saved.saved,
      };
    },
    save() { return saves.save(); },
    getSelectedJobId() {
      return extraData.jobId ?? null;
    },
    getSelectedJob() {
      return getJobDefinition(extraData.jobId);
    },
    selectJob(jobId) {
      if (!isValidJobId(jobId)) return { selected: false, changed: false, reason: "invalid-job" };
      if (store.getState().phase !== GAME_PHASE.TITLE) {
        return { selected: false, changed: false, reason: "not-in-town" };
      }
      if (extraData.jobId !== null && extraData.jobId !== undefined) {
        if (extraData.jobId !== jobId) {
          return { selected: false, changed: false, reason: "already-selected" };
        }
        return { selected: true, changed: false, job: getJobDefinition(jobId), ...saves.save() };
      }
      const job = getJobDefinition(jobId);
      const characterResult = this.selectCharacter(job.characterId);
      if (!characterResult.selected) {
        return { selected: false, changed: false, reason: characterResult.reason ?? "character-selection-failed" };
      }
      extraData = { ...extraData, jobId };
      return { selected: true, changed: true, job, ...saves.save() };
    },
    getSelectedCharacterId() {
      return normalizeCharacterId(extraData.characterId);
    },
    getSelectedCharacter() {
      return getCharacterDefinition(extraData.characterId);
    },
    selectCharacter(characterId) {
      if (!isValidCharacterId(characterId)) return { selected: false, changed: false, reason: "invalid-character" };
      if (store.getState().phase !== "title") return { selected: false, changed: false, reason: "not-in-town" };
      if (extraData.characterId === characterId) {
        return { selected: true, changed: false, saved: true, character: getCharacterDefinition(characterId) };
      }
      const currentId = normalizeCharacterId(extraData.characterId);
      const loadouts = normalizeCharacterSkillLoadouts(extraData.characterSkillLoadouts);
      loadouts[currentId] = normalizeEquippedSkillIds(store.getState().equippedSkillIds, currentId);
      const nextLoadout = loadouts[characterId];
      const previousState = store.getState();
      const nextState = store.dispatch({ type: GAME_ACTION.SET_EQUIPPED_SKILLS, skillIds: nextLoadout, characterId });
      if (nextState === previousState && nextLoadout.some((id, index) => id !== previousState.equippedSkillIds[index])) {
        return { selected: false, changed: false, reason: "skill-loadout-switch-failed" };
      }
      loadouts[characterId] = [...nextLoadout];
      extraData = { ...extraData, characterId, characterSkillLoadouts: loadouts };
      return { selected: true, changed: true, character: getCharacterDefinition(characterId), ...saves.save() };
    },
    getWeakWords() {
      return weakWordsAccessible ? normalizeWeakWordEntries(extraData.weakWords ?? []) : [];
    },
    receiveWeakWordCode(wordCode, timestamp = Date.now()) {
      if (!weakWordsAccessible) {
        return { words: [], saved: false, snapshotSaved: false, reason: "weak-word-account-unverified" };
      }
      extraData = {
        ...extraData,
        weakWords: receiveWeakWordCodeEntry(extraData.weakWords ?? [], wordCode, timestamp),
      };
      const snapshot = saves.save();
      return {
        words: this.getWeakWords(),
        ...snapshot,
        snapshotSaved: snapshot.saved,
      };
    },
    markWeakWordMastered(wordCode) {
      if (!weakWordsAccessible) {
        return { removed: false, saved: false, reason: "weak-word-account-unverified" };
      }
      const current = this.getWeakWords();
      const next = removeWeakWordEntry(current, wordCode);
      const removed = next.length !== current.length;
      if (!removed) return { removed: false, saved: false };
      extraData = { ...extraData, weakWords: next };
      const snapshot = saves.save();
      return {
        removed: true,
        ...snapshot,
        snapshotSaved: snapshot.saved,
      };
    },
    clearWeakWords() {
      if (!weakWordsAccessible || this.getWeakWords().length === 0) return { cleared: false, saved: false };
      extraData = { ...extraData, weakWords: [] };
      const snapshot = saves.save();
      return {
        cleared: true,
        ...snapshot,
        snapshotSaved: snapshot.saved,
      };
    },
  };
}
