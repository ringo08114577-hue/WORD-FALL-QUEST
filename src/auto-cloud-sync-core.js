/**
 * Chooses a safe direction for the first cloud reconciliation.
 * Account-mismatched or legacy unscoped local saves must never overwrite
 * the signed-in player's existing cloud save.
 */
export function chooseAutoSyncAction({ local, cloud, currentUserId = null }) {
  if (!cloud?.available) return "wait";
  const localExists = local?.exists === true;
  const cloudExists = cloud?.exists === true;

  if (!localExists && !cloudExists) return "idle";
  // Never upload a save positively marked as belonging to another account,
  // even when the destination account has no cloud row yet.
  if (localExists && typeof currentUserId === "string" &&
      currentUserId.length > 0 &&
      typeof local.weakWordsAccountId === "string" &&
      local.weakWordsAccountId.length > 0 &&
      local.weakWordsAccountId !== currentUserId) {
    return cloudExists ? "download" : "wait";
  }
  if (localExists && !cloudExists) return "upload";
  if (!localExists && cloudExists) return "download";

  // A missing marker is an old shared-device save. It cannot be proven to
  // belong to the current account, so recover from that account's cloud save.
  if (typeof currentUserId === "string" &&
      currentUserId.length > 0 &&
      local.weakWordsAccountId !== currentUserId) {
    return "download";
  }

  const localTime = Date.parse(local.savedAt ?? "");
  const cloudTime = Date.parse(cloud.updatedAt ?? "");
  if (!Number.isFinite(localTime) || !Number.isFinite(cloudTime)) return "conflict";
  if (localTime > cloudTime) return "upload";
  if (cloudTime > localTime) return "download";
  return "none";
}
