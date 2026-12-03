import {
  mergeWeakWordEntries,
  normalizeWeakWordEntries,
  receiveWeakWordCode,
  removeWeakWordEntry,
} from "./weak-words.js";

export const WEAK_WORD_STORAGE_PREFIX = "wqi.weak-words.v1.";

function makeEventId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (slot) => {
    const random = Math.floor(Math.random() * 16);
    return (slot === "x" ? random : (random & 0x3) | 0x8).toString(16);
  });
}

function getDefaultStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function readState(storage, key, accountId) {
  try {
    const raw = storage?.getItem(key);
    if (!raw) return { version: 1, accountId, entries: [], pendingEvents: [], pendingDeletes: [], pendingImports: [], legacyMigrationPending: true };
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || parsed.accountId !== accountId) {
      return { version: 1, accountId, entries: [], pendingEvents: [], pendingDeletes: [], pendingImports: [], legacyMigrationPending: true };
    }
    return {
      version: 1,
      accountId,
      entries: normalizeWeakWordEntries(parsed.entries),
      pendingEvents: Array.isArray(parsed.pendingEvents)
        ? parsed.pendingEvents.filter((event) =>
          typeof event?.id === "string" && typeof event?.wordCode === "string" &&
          Number.isSafeInteger(event?.timestamp) && event.timestamp >= 0)
        : [],
      pendingDeletes: Array.isArray(parsed.pendingDeletes)
        ? [...new Set(parsed.pendingDeletes.filter((code) => typeof code === "string"))]
        : [],
      pendingImports: Array.isArray(parsed.pendingImports)
        ? parsed.pendingImports.filter((entry) => normalizeWeakWordEntries([entry]).length === 1)
        : [],
      legacyMigrationPending: parsed.legacyMigrationPending !== false,
    };
  } catch {
    return { version: 1, accountId, entries: [], pendingEvents: [], pendingDeletes: [], pendingImports: [], legacyMigrationPending: true };
  }
}

export function createWeakWordRepository({
  accountId,
  storage = getDefaultStorage(),
  client = null,
  createEventId = makeEventId,
} = {}) {
  if (typeof accountId !== "string" || !accountId.trim()) {
    throw new TypeError("苦手単語帳には確認済みアカウントIDが必要です。");
  }
  const key = WEAK_WORD_STORAGE_PREFIX + encodeURIComponent(accountId);
  let state = readState(storage, key, accountId);
  let syncPromise = null;

  function persist() {
    try {
      if (!storage || typeof storage.setItem !== "function") return false;
      storage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function getEntries() {
    return normalizeWeakWordEntries(state.entries);
  }

  function record(wordCode, timestamp = Date.now()) {
    const nextEntries = receiveWeakWordCode(state.entries, wordCode, timestamp);
    const event = { id: createEventId(), wordCode, timestamp };
    state = {
      ...state,
      entries: nextEntries,
      pendingDeletes: state.pendingDeletes,
      pendingEvents: [...state.pendingEvents, event],
    };
    const saved = persist();
    return { saved, entries: getEntries(), eventId: event.id };
  }

  function markMastered(wordCode) {
    const before = state.entries.length;
    const entries = removeWeakWordEntry(state.entries, wordCode);
    if (entries.length === before) return { removed: false, saved: false };
    state = {
      ...state,
      entries,
      pendingEvents: state.pendingEvents.filter((event) => event.wordCode !== wordCode),
      pendingDeletes: [...new Set([...state.pendingDeletes, wordCode])],
    };
    return { removed: true, saved: persist() };
  }

  function importLegacy(entries) {
    const legacy = normalizeWeakWordEntries(entries);
    if (legacy.length === 0) return { imported: 0, saved: true };
    const alreadyKnown = new Set(state.entries.map((entry) => entry.wordCode));
    const newImports = legacy.filter((entry) => !alreadyKnown.has(entry.wordCode));
    state = {
      ...state,
      entries: mergeWeakWordEntries(state.entries, legacy),
      pendingImports: mergeWeakWordEntries(state.pendingImports, legacy),
    };
    return { imported: newImports.length, saved: persist() };
  }

  async function sync() {
    if (!client || typeof client.from !== "function" || typeof client.rpc !== "function") {
      return { synced: false, reason: "cloud-unavailable" };
    }
    if (syncPromise) return syncPromise;
    syncPromise = (async () => {
      try {
        if (state.legacyMigrationPending) {
          const { error } = await client.rpc("merge_player_weak_words", {
            p_entries: state.pendingImports,
          });
          if (error) return { synced: false, reason: "legacy-import-failed", error };
          state = { ...state, pendingImports: [], legacyMigrationPending: false };
          persist();
        }

        for (const wordCode of [...state.pendingDeletes]) {
          const { error } = await client.from("player_weak_words")
            .delete().eq("user_id", accountId).eq("word_code", wordCode);
          if (error) return { synced: false, reason: "delete-failed", error };
          state = {
            ...state,
            pendingDeletes: state.pendingDeletes.filter((item) => item !== wordCode),
          };
          persist();
        }

        for (const event of [...state.pendingEvents]) {
          const { error } = await client.rpc("record_player_weak_word_mistake", {
            p_event_id: event.id,
            p_word_code: event.wordCode,
            p_occurred_at: event.timestamp,
          });
          if (error) return { synced: false, reason: "event-upload-failed", error };
          state = {
            ...state,
            pendingEvents: state.pendingEvents.filter((item) => item.id !== event.id),
          };
          persist();
        }

        const { data, error } = await client.from("player_weak_words")
          .select("word_code, mistakes, first_missed_at, last_missed_at")
          .eq("user_id", accountId);
        if (error) return { synced: false, reason: "cloud-read-failed", error };

        const remoteEntries = (Array.isArray(data) ? data : []).map((row) => ({
          wordCode: row.word_code,
          mistakes: row.mistakes,
          firstMissedAt: Number(row.first_missed_at),
          lastMissedAt: Number(row.last_missed_at),
        }));
        const deleted = new Set(state.pendingDeletes);
        // The cloud is authoritative except for events/deletions created while
        // this request was in flight. Keep those pending local operations visible.
        let reconciledEntries = remoteEntries;
        for (const event of state.pendingEvents) {
          reconciledEntries = receiveWeakWordCode(
            reconciledEntries, event.wordCode, event.timestamp,
          );
        }
        state = {
          ...state,
          entries: reconciledEntries.filter((entry) => !deleted.has(entry.wordCode)),
        };
        const saved = persist();
        return { synced: true, saved, entries: getEntries() };
      } catch (error) {
        return { synced: false, reason: "sync-failed", error };
      } finally {
        syncPromise = null;
      }
    })();
    return syncPromise;
  }

  return {
    accountId,
    storageKey: key,
    getEntries,
    record,
    markMastered,
    importLegacy,
    sync,
    getPendingCount() {
      return state.pendingEvents.length + state.pendingDeletes.length +
        state.pendingImports.length + (state.legacyMigrationPending ? 1 : 0);
    },
  };
}
