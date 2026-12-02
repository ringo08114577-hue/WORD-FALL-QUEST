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
  isValidWeakWordEntries,
  normalizeWeakWordEntries,
  recordWeakWordMistake as addWeakWordMistake,
  removeWeakWordEntry,
  loadWeakWordEntries,
  saveWeakWordEntries,
  mergeWeakWordEntries,
  createWeakWordRepositoryForCurrentUser,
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
    (value.goukiState === undefined || isValidGoukiState(value.goukiState))
  );
}

export async function createAccountScopedAppSession({ storage } = {}) {
  const weakWordRepository = await createWeakWordRepositoryForCurrentUser({ storage });
  return createAppSession({ storage, weakWordRepository });
}

export function createAppSession({ storage, weakWordRepository } = {}) {
  const store = createGameStore({ starterEquipment: true });
  const dungeon = createDungeonController(store);
  const town = createTownController(store, dungeon);
  let extraData = {
    ...createDefaultExtraData(),
    weakWords: weakWordRepository?.load() ?? loadWeakWordEntries(storage),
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
        ...(weakWordRepository ? { weakWordsAccountId: weakWordRepository.accountId } : {}),
      };
    },
    validateExtraData: isValidExtraData,
    restoreExtraData: (value, context = {}) => {
      let weakWords;
      if (weakWordRepository) {
        const snapshotBelongsToAccount = (
          context.source === "cloud" && context.accountId === weakWordRepository.accountId
        ) || value.weakWordsAccountId === weakWordRepository.accountId;
        const snapshotEntries = snapshotBelongsToAccount && Array.isArray(value.weakWords)
          ? value.weakWords
          : [];
        weakWords = weakWordRepository.merge(snapshotEntries).entries;
      } else {
        weakWords = Array.isArray(value.weakWords)
          ? normalizeWeakWordEntries(value.weakWords)
          : loadWeakWordEntries(storage);
      }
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
        };
      if (weakWordRepository) {
        extraData.weakWordsAccountId = weakWordRepository.accountId;
      } else {
        saveWeakWordEntries(weakWords, storage);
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
  const initialLoad = saves.load();

  // Browser pages share this session factory, so attach cloud sync here once.
  // The dynamic import keeps Node-based game tests independent from browser auth.
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    import("./auto-cloud-sync.js")
      .then(({ attachAutoCloudSync }) => attachAutoCloudSync({ saveController: saves }))
      .catch((error) => console.warn("WORD FALL QUEST cloud sync could not start:", error));
  }

  return {
    store,
    dungeon,
    town,
    saves,
    initialLoad,
    weakWordRepository,
    returnToTown() {
      const result = town.returnToTown();
      // 轟気は階層をまたいで持ち越さない。ホームへ戻った時点で必ず初期化する。
      extraData = { ...extraData, goukiState: createInitialGoukiState() };
      if (result.returned || store.getState().phase === "title") saves.save();
      return result;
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
      return weakWordRepository
        ? mergeWeakWordEntries(weakWordRepository.load(), extraData.weakWords ?? [])
        : normalizeWeakWordEntries(extraData.weakWords ?? []);
    },
    recordWeakWordMistake(challenge, timestamp = Date.now()) {
      const recorded = weakWordRepository
        ? weakWordRepository.recordMistake(challenge, timestamp, extraData.weakWords ?? [])
        : null;
      extraData = {
        ...extraData,
        weakWords: recorded?.entries ?? addWeakWordMistake(extraData.weakWords ?? [], challenge, timestamp),
      };
      const backup = recorded ?? saveWeakWordEntries(extraData.weakWords, storage);
      const snapshot = saves.save();
      return {
        words: this.getWeakWords(),
        ...snapshot,
        saved: snapshot.saved || backup.saved,
        snapshotSaved: snapshot.saved,
        backupSaved: backup.saved,
      };
    },
    markWeakWordMastered(wordId) {
      const current = this.getWeakWords();
      const repositoryResult = weakWordRepository
        ? weakWordRepository.remove(wordId, current)
        : null;
      const next = repositoryResult?.entries ?? removeWeakWordEntry(current, wordId);
      const removed = repositoryResult
        ? repositoryResult.removed
        : next.length !== current.length;
      if (!removed) return { removed: false, saved: false };
      extraData = { ...extraData, weakWords: next };
      const backup = repositoryResult ?? saveWeakWordEntries(next, storage);
      const snapshot = saves.save();
      return {
        removed: true,
        ...snapshot,
        saved: snapshot.saved || backup.saved,
        snapshotSaved: snapshot.saved,
        backupSaved: backup.saved,
      };
    },
    clearWeakWords() {
      if (this.getWeakWords().length === 0) return { cleared: false, saved: false };
      extraData = { ...extraData, weakWords: [] };
      const backup = weakWordRepository
        ? weakWordRepository.clear()
        : saveWeakWordEntries([], storage);
      const snapshot = saves.save();
      return {
        cleared: true,
        ...snapshot,
        saved: snapshot.saved || backup.saved,
        snapshotSaved: snapshot.saved,
        backupSaved: backup.saved,
      };
    },
  };
}
