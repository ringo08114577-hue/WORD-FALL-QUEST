/**
 * First-time onboarding flow after a new player selects a job.
 */
export const FIRST_TIME_TUTORIAL_PENDING_KEY = "wordQuestInfinityTutorialPending";

export function isFirstTimePlayerLoad(initialLoad) {
  return initialLoad?.reason === "save-not-found";
}

export function getPostJobSelectionUrl(initialLoad) {
  return isFirstTimePlayerLoad(initialLoad)
    ? "./tutorial.html?mode=welcome"
    : "./index.html";
}

export function markFirstTimeTutorialPending(storage) {
  try {
    storage?.setItem(FIRST_TIME_TUTORIAL_PENDING_KEY, "1");
    return true;
  } catch {
    // The tutorial can still be opened directly when storage is unavailable.
    return false;
  }
}
