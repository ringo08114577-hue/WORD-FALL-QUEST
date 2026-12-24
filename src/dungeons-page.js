import { createAccountScopedAppSession } from "./app-session.js";
import { DUNGEON_DEFINITIONS } from "./data/dungeons.js";
import { GAME_PHASE } from "./game-state.js";
import { createGameIcon } from "./game-icons.js";
import { createWeakWordRepository } from "./weak-word-repository.js";

const $ = (id) => document.getElementById(id);
const session = await createAccountScopedAppSession();
session.returnToTown();
const { store, dungeon, saves } = session;
let reviewRepository = session.weakWordAccountId
  ? createWeakWordRepository({ accountId: session.weakWordAccountId, client: null })
  : null;
let selectedFloor = dungeon.getProgress().floor;

function renderReviewEntry(count, checking = false) {
  const status = document.querySelector(".review-dungeon-status");
  const link = $("reviewDungeonLink");
  if (!status || !link) return;
  status.textContent = checking
    ? "単語を確認中"
    : count > 0 ? "復習対象 " + count + "語" : "復習対象なし";
  link.textContent = checking
    ? "単語を確認中…"
    : count > 0 ? "復習に挑戦する →" : "復習単語がありません";
  link.setAttribute("aria-disabled", String(checking || count === 0));
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
function saveAndRender(message) {
  const result = saves.save();
  $("feedback").textContent = message + (result.saved ? " 自動保存したよ。" : " 保存に失敗したよ。");
  render();
}
function renderDungeons() {
  const root = $("dungeonGrid");
  root.replaceChildren();
  const allProgress = dungeon.getAllProgress();
  for (const info of Object.values(DUNGEON_DEFINITIONS)) {
    const progress = allProgress[info.id];
    const isUnlocked = progress.unlocked !== false;
    const button = node("button", "dungeon-card" +
      (info.id === dungeon.getDungeonInfo().id ? " selected" : "") +
      (!isUnlocked ? " dungeon-card--locked" : ""));
    button.type = "button";
    button.disabled = !isUnlocked;
    button.dataset.dungeonId = info.id;
    button.setAttribute("aria-pressed", String(info.id === dungeon.getDungeonInfo().id));
    const art = node("span", "dungeon-card-art");
    art.setAttribute("aria-hidden", "true");
    const artImage = document.createElement("img");
    artImage.src = info.art ?? "";
    artImage.alt = "";
    artImage.loading = "lazy";
    artImage.decoding = "async";
    art.append(artImage);

    const shade = node("span", "dungeon-card-shade");
    shade.setAttribute("aria-hidden", "true");

    const heading = node("span", "dungeon-card-head");
    heading.append(
      (() => { const icon = node("span", "dungeon-icon"); icon.append(createGameIcon(info.iconKey ?? "adventure")); return icon; })(),
      node("strong", "dungeon-name", info.name)
    );

    const footer = node("span", "dungeon-card-footer");
    const recommendedRange = info.recommendedLevelRange ?? String(info.recommendedLevel);
    footer.append(
      node("span", "dungeon-meta", info.difficulty + " · 推奨 LV." + recommendedRange),
      node("span", "dungeon-progress",
        !isUnlocked
          ? "🔒 " + (info.unlockRequirementLabel ?? "未解放")
          : progress.cleared
            ? "✓ 制覇済み"
            : "解放 " + progress.unlockedFloor + " / " + progress.maxFloors + "階")
    );
    button.setAttribute("aria-label", info.name + "、" + info.difficulty + "、推奨レベル " +
      recommendedRange + (isUnlocked ? "" : "、" + (info.unlockRequirementLabel ?? "未解放")));
    button.append(art, shade, heading, footer);
    root.append(button);
  }
}
function renderFloors() {
  const info = dungeon.getDungeonInfo();
  const progress = dungeon.getProgress();
  const root = $("floorGrid");
  root.replaceChildren();
  $("dungeonPage").dataset.dungeonTheme = info.theme ?? "default";
  $("floorHeading").textContent = info.name + " · 階層選択";
  $("floorHint").textContent = "各階の推奨レベルを参考に準備しよう。大ボス階層は通常より手ごわいので注意。";
  selectedFloor = progress.floor;

  for (let floor = 1; floor <= progress.maxFloors; floor += 1) {
    const unlocked = floor <= progress.unlockedFloor;
    const isSelected = floor === selectedFloor;
    const bossInterval = info.encounterPlan?.majorBossEveryFloors ?? progress.maxFloors;
    const isBoss = floor === progress.maxFloors || floor % bossInterval === 0;
    const recommendedLevel = String(info.recommendedLevelsByFloor?.[floor - 1] ?? info.recommendedLevel ?? 1);
    const isCleared = unlocked && floor < progress.unlockedFloor;
    const stateClass = !unlocked ? "floor-card--locked" : isCleared ? "floor-card--cleared" : "floor-card--available";
    const classes = ["floor-card", stateClass, isBoss ? "floor-card--boss" : "", isSelected ? "selected" : ""]
      .filter(Boolean).join(" ");
    const button = node("button", classes);
    button.type = "button";
    button.dataset.floor = String(floor);
    button.dataset.floorState = !unlocked ? "locked" : isCleared ? "cleared" : "available";
    button.disabled = !unlocked || store.getState().phase !== GAME_PHASE.TITLE;
    button.setAttribute("aria-pressed", String(isSelected));
    const statusText = !unlocked ? "未解放" :
      (isBoss && progress.dungeonCleared ? "撃破済み" :
        isCleared ? "クリア済み" : isBoss ? "ボス挑戦" : "挑戦可能");
    button.setAttribute("aria-label", info.name + " " + floor + "階" +
      (isBoss ? (floor === progress.maxFloors ? "、最深部・大ボス階層" : "、大ボス階層") : "") +
      "、推奨レベル " + recommendedLevel + "、" + statusText);
    button.append(node("strong", "floor-name",
      isBoss ? (floor === progress.maxFloors ? floor + "階 · 最深部" : floor + "階 · 大ボス") : floor + "階"));
    button.append(node("span", "floor-recommended-level", "Lv." + recommendedLevel));
    const floorStatus = node("span", "floor-status");
    if (!unlocked) floorStatus.append(createGameIcon("lock"));
    else if (isBoss && progress.dungeonCleared) floorStatus.append(createGameIcon("crown"));
    floorStatus.append(document.createTextNode(" " + statusText));
    button.append(floorStatus);
    if (isBoss) button.append(node("span", "boss-note", "BOSS"));
    root.append(button);
  }

  $("selectedDungeonName").replaceChildren(createGameIcon(info.iconKey ?? "adventure"), document.createTextNode(" " + info.name));
  const selectedRecommendedLevel = String(info.recommendedLevelsByFloor?.[selectedFloor - 1] ?? info.recommendedLevel ?? 1);
  $("selectedFloorLabel").textContent = selectedFloor + "階を選択中 · 推奨Lv." + selectedRecommendedLevel;
  const battleUrl = new URL("./battle.html", window.location.href);
  battleUrl.searchParams.set("launch", "1");
  battleUrl.searchParams.set("dungeon", info.id);
  battleUrl.searchParams.set("floor", String(selectedFloor));
  $("adventureButton").href = battleUrl.href;
  $("adventureButton").textContent = selectedFloor + "階から挑戦する →";
  $("adventureButton").setAttribute("aria-disabled", "false");
}
function render() {
  $("goldValue").textContent = store.getState().inventory.gold + " G";
  renderDungeons();
  renderFloors();
}
$("dungeonGrid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-dungeon-id]");
  if (!button || button.disabled) return;
  const id = button.dataset.dungeonId;
  if (id === dungeon.getDungeonInfo().id) return;
  const result = dungeon.selectDungeon(id);
  if (!result.selected) {
    $("feedback").textContent = result.reason === "dungeon-locked"
      ? (DUNGEON_DEFINITIONS[id].unlockRequirementLabel ?? "このダンジョンはまだ解放されていないよ。")
      : "今はダンジョンを変更できないよ。";
    return;
  }
  selectedFloor = 1;
  saveAndRender(result.dungeon.name + "を選んだよ。");
});
$("floorGrid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-floor]");
  if (!button || button.disabled) return;
  const result = dungeon.selectFloor(Number(button.dataset.floor));
  if (!result.selected) {
    $("feedback").textContent = result.reason === "floor-locked"
      ? "この階層はまだ解放されていないよ。" : "階層を選択できなかったよ。";
    return;
  }
  selectedFloor = result.floor;
  saveAndRender(result.floor + "階を選んだよ。");
});
$("adventureButton").addEventListener("click", () => {
  // Returning to town is safer than blocking the only route into battle when
  // an old or partially restored state is still active.
  if (store.getState().phase !== GAME_PHASE.TITLE) {
    session.returnToTown();
  }
  const saved = saves.save();
  if (!saved.saved) {
    // The selected dungeon/floor is also carried in the URL, so a local-save
    // problem must not make the battle page unreachable.
    document.documentElement.classList.remove("wfq-navigating");
    $("feedback").textContent = "保存できなかったけれど、選択した階層から冒険を始めるよ。";
    console.warn("[WQI][DUNGEON_ENTRY] local save failed; continuing to battle", saved.reason);
  }
});
store.subscribe(render);
render();
if (session.initialLoad.loaded) $("feedback").textContent = "冒険データを読み込んだよ。";
renderReviewEntry(reviewRepository?.getEntries().length ?? session.getWeakWords().length, !reviewRepository);
if (reviewRepository) {
  const accountId = session.weakWordAccountId;
  const legacyEntries = session.getWeakWords();
  reviewRepository.importLegacy(legacyEntries);
  // Load Supabase only in the background. Dungeon selection remains usable
  // with its local notebook if the external CDN or cloud service is down.
  void import("./supabase-auth.js").then(({ supabase }) => {
    reviewRepository = createWeakWordRepository({ accountId, client: supabase });
    return reviewRepository.sync();
  }).then((result) => {
    renderReviewEntry(reviewRepository.getEntries().length);
    if (!result?.synced && reviewRepository.getPendingCount() > 0) {
      $("feedback").textContent = "復習単語のクラウド同期は保留中。保存済みの単語はそのまま使えるよ。";
    }
  }).catch((error) => {
    console.warn("[WQI][REVIEW] 復習単語の同期を保留しました", error);
    renderReviewEntry(reviewRepository.getEntries().length);
  });
}
$("reviewDungeonLink").addEventListener("click", (event) => {
  if ($("reviewDungeonLink").getAttribute("aria-disabled") === "true") {
    event.preventDefault();
    $("feedback").textContent = "復習対象の単語が登録されていないよ。";
  }
});
window.addEventListener("pagehide", () => saves.save());
