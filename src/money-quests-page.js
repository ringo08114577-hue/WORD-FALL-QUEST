import { createAccountScopedAppSession } from "./app-session.js";
import { createGameIcon, mountGameIcons } from "./game-icons.js";
import { getTokyoDateKey } from "./money-quests.js";

mountGameIcons();

const $ = (id) => document.getElementById(id);

try {
  const session = await createAccountScopedAppSession();
  await session.initialLoad;
  session.returnToTown();
  const state = session.store.getState();
  if (!session.getSelectedJobId()) {
    window.location.replace("./job-selection.html");
  } else {
    const dateKey = getTokyoDateKey();
    $("questDate").textContent = dateKey.replaceAll("-", ".");
    $("levelValue").textContent = "LV." + state.player.level;
    $("hpValue").textContent =
      "HP " + state.player.hp.toLocaleString("ja-JP") + " / " + state.player.maxHp.toLocaleString("ja-JP");
    $("goldValue").textContent = state.inventory.gold.toLocaleString("ja-JP") + " G";

    const feedback = $("feedback");
    const questList = $("questList");

    function render() {
      const current = session.store.getState();
      $("levelValue").textContent = "LV." + current.player.level;
      $("hpValue").textContent =
        "HP " + current.player.hp.toLocaleString("ja-JP") + " / " + current.player.maxHp.toLocaleString("ja-JP");
      $("goldValue").textContent = current.inventory.gold.toLocaleString("ja-JP") + " G";
      const daily = session.getDailyMoneyQuestState();
      $("questDate").textContent = daily.dateKey.replaceAll("-", ".");
      questList.replaceChildren();

      for (const quest of daily.quests) {
        const card = document.createElement("article");
        card.className = "quest-card" + (quest.claimed ? " is-claimed" : "");
        const head = document.createElement("div");
        head.className = "quest-head";
        const icon = document.createElement("span");
        icon.className = "quest-icon";
        const questIcons = {
          defeat: "adventure",
          materials: "gem",
          gold: "coin",
          sell: "shop",
          floor: "forest",
        };
        icon.append(createGameIcon(questIcons[quest.type] ?? "coin"));
        const title = document.createElement("h3");
        title.className = "quest-title";
        title.textContent = quest.title;
        head.append(icon, title);

        const description = document.createElement("p");
        description.className = "quest-description";
        description.textContent = quest.description;

        const meta = document.createElement("div");
        meta.className = "quest-meta";
        const target = document.createElement("span");
        target.textContent = "目標 " + quest.goal + quest.unit;
        const reward = document.createElement("span");
        reward.textContent = "報酬 " + quest.reward + "G";
        meta.append(target, reward);

        const progressText = document.createElement("p");
        progressText.className = "progress-text";
        progressText.textContent = "進捗 " + quest.progress + " / " + quest.goal + quest.unit;
        const track = document.createElement("div");
        track.className = "progress-track";
        track.setAttribute("role", "progressbar");
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", String(quest.goal));
        track.setAttribute("aria-valuenow", String(quest.progress));
        track.setAttribute("aria-label", quest.title + "の進捗");
        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = Math.round(quest.progress / quest.goal * 100) + "%";
        track.append(fill);

        const button = document.createElement("button");
        button.type = "button";
        button.className = quest.completed && !quest.claimed ? "primary-button" : "secondary-button";
        button.dataset.claimQuest = quest.id;
        button.disabled = !quest.completed || quest.claimed;
        button.textContent = quest.claimed ? "受け取り済み" :
          quest.completed ? "報酬を受け取る" : "依頼進行中";
        card.append(head, description, meta, progressText, track, button);
        questList.append(card);
      }
    }

    function createGlyph(value) {
      const glyph = document.createElement("span");
      glyph.textContent = value;
      glyph.setAttribute("aria-hidden", "true");
      return glyph;
    }

    questList.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-claim-quest]");
      if (!button) return;
      const result = session.claimDailyMoneyQuest(button.dataset.claimQuest);
      if (result.claimed) {
        feedback.textContent = result.saved
          ? result.reward + "Gを受け取ったよ！"
          : result.reward + "Gを受け取ったけれど、セーブを確認できなかったよ。";
      } else if (result.reason === "already-claimed") {
        feedback.textContent = "この依頼の報酬は受け取り済みだよ。";
      } else if (result.reason === "not-complete") {
        feedback.textContent = "依頼の条件を達成してから受け取ってね。";
      } else if (result.reason === "not-in-town") {
        feedback.textContent = "町に戻ってから受け取ってね。";
      } else {
        feedback.textContent = "この依頼は受け取れなかったよ。";
      }
      render();
    });

    session.store.subscribe(render);
    render();
    window.addEventListener("pagehide", () => session.save());
  }
} catch (error) {
  console.error("Money quests could not load:", error);
  $("feedback").textContent = "クエストを読み込めませんでした。ホームに戻って、もう一度開いてね。";
}
