import test from "node:test";
import assert from "node:assert/strict";
import { SKILL_DEFINITIONS } from "./skills.js";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../battle.html", import.meta.url), "utf8");
const statusHtml = readFileSync(new URL("../status.html", import.meta.url), "utf8");
const statusPage = readFileSync(new URL("./status-page.js", import.meta.url), "utf8");

test("battle page gives English gameplay more than half of the desktop and tablet width", () => {
  assert.match(html, /class="battle-layout"/);
  assert.match(html, /class="game-column"/);
  assert.match(html, /class="info-column"/);
  assert.match(html, /grid-template-columns:\s*minmax\(0,\s*1\.55fr\)\s+minmax\(270px,\s*1fr\)/);
  assert.match(html, /grid-template-columns:\s*minmax\(0,\s*1\.6fr\)\s+minmax\(320px,\s*1fr\)/);
  assert.match(html, /@media\s*\(min-width:\s*720px\)/);
});

test("battle layout keeps gameplay, HP, and inventory while hiding manual save controls", () => {
  for (const id of [
    "japanesePrompt", "spellingProgress", "arena", "lettersLayer", "typingInput",
    "startButton",
    "nextButton", "homeButton", "enemyImage", "enemyHp", "enemyHpFill", "playerHp", "playerHpFill",
    "enemyAttackTimer", "skipQuestionButton", "inventoryItems", "townBackLink",
  ]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  for (const id of ["saveNowButton", "loadSaveButton", "clearSaveButton", "saveMessage"]) {
    assert.doesNotMatch(html, new RegExp('id="' + id + '"'));
  }
  assert.doesNotMatch(html, /aria-label="セーブデータ"|💾 セーブデータ/);
  assert.match(html, /const initialSave = saveController\.load\(\)/);
  assert.match(html, /function saveProgress\(\)\s*\{\s*return saveController\.save\(\);\s*\}/);
});

test("戦闘中に必要な情報を優先し、詳細情報は折りたたんで残す", () => {
  for (const id of [
    "playerHp", "playerHpBar", "enemyHp", "enemyHpBar", "playerProgression",
    "elementalComboStatus", "japanesePrompt", "spellingProgress",
    "arena", "typingInput", "enemyAttackTimer",
  ]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /<details class="enemy-details">\s*<summary>敵の能力・属性の詳細<\/summary>/);
  assert.match(html, /<details class="battle-mini-details">\s*<summary>能力・戦闘効果の詳細<\/summary>/);
  assert.match(html, /<details class="battle-support-disclosure">[\s\S]*?<summary>[\s\S]*?回復アイテム・装備情報/);
  assert.match(html, /<details class="battle-support-disclosure">[\s\S]*?<summary>[\s\S]*?バトルログ・苦手単語の記録/);
  assert.doesNotMatch(html, /<details[^>]*\sopen(?:\s|>)/);
});

test("圧縮後もパネル・敵味方HP・戦闘エリアの枠が見分けやすい", () => {
  assert.match(html, /\.battle-layout \.panel\s*\{[\s\S]*?border-color:rgba\(112,145,184,\.62\)/);
  assert.match(html, /\.battle-status \.vital\s*\{[\s\S]*?border:1px solid rgba\(104,137,177,\.48\)/);
  assert.match(html, /\.battle-status \.enemy-vital\s*\{[\s\S]*?border-color:rgba\(202,126,91,\.62\)/);
  assert.match(html, /\.game-column > \.arena-wrap \.arena\s*\{[\s\S]*?border:1px solid rgba\(103,144,189,\.62\)/);
  assert.match(html, /\.battle-support-disclosure\s*\{[\s\S]*?border-color:rgba\(112,145,184,\.62\)/);
});

test("バトル状況を大きくし、技選択時の補足メッセージを表示しない", () => {
  assert.match(html, /\.battle-status \{ padding:13px 14px; \}/);
  assert.match(html, /\.battle-status > \.panel-title h2 \{ font-size:1\.06rem; \}/);
  assert.match(html, /\.battle-status \.vital \{ padding:10px; border-radius:10px; \}/);
  assert.match(html, /\.battle-status \.hp-text \{ font-size:\.82rem; \}/);
  assert.match(html, /\.is-choosing-skill \.battle-status \.message \{ display:none; \}/);
  assert.doesNotMatch(html, /次の攻撃に使う出題方式と技を選ぼう。選択中は敵の時間も止まるよ。/);
});

test("戦闘画面は街の案内やスマホ下部ナビを隠し、1画面向けに圧縮する", () => {
  assert.match(html, /body\[data-wfq-page="battle\.html"\] \.wfq-npc-stage \{ display:none !important; \}/);
  assert.match(html, /body\[data-wfq-page="battle\.html"\] \.wfq-mobile-nav \{ display:none !important; \}/);
  assert.match(html, /\.game-column > \.arena-wrap \.arena \{ height:clamp\(128px,21svh,174px\); min-height:118px; \}/);
  assert.match(html, /\.is-choosing-skill \.game-column > \.arena-wrap \.arena \{ height:76px; min-height:70px; \}/);
  assert.match(html, /document\.body\.classList\.toggle\("is-choosing-skill", !\$\("skillPanel"\)\.hidden\)/);
});

test("主人公と敵は共通画像ローダーを使い、画像未登録時は仮画像へ切り替える", () => {
  assert.match(html, /<img class="enemy-image" id="enemyImage" alt="" hidden>/);
  assert.match(html, /<img class="player" id="playerSprite" alt="主人公" hidden>/);
  assert.match(html, /import \{ setCharacterImage, clearCharacterImage \} from "\.\/src\/character-images\.js"/);
  assert.match(html, /setCharacterImage\(playerImageElement, "gou-swordsman"/);
  assert.match(html, /setCharacterImage\(enemyImage, enemy\.id/);
  assert.match(html, /clearCharacterImage\(enemyImage\)/);
  assert.match(html, /baseUrl: document\.baseURI/);
});

test("mobile layout retains a single-column fallback", () => {
  assert.match(html, /@media\s*\(max-width:\s*480px\)/);
  assert.match(html, /\.battle-layout\s*\{\s*display:flex;\s*flex-direction:column/);
  assert.match(html, /\.game-column,\s*\.info-column\s*\{\s*display:contents/);
  assert.ok(html.includes(".arena { height:clamp(205px, 34svh, 280px); min-height:205px; }"));
});

test("tablet and desktop columns remain real grid items with a compact lane frame", () => {
  assert.match(html, /\.game-column,\s*\.info-column\s*\{\s*display:\s*block;\s*min-width:\s*0;\s*\}/);
  assert.match(html, /height: clamp\(230px, 34svh, 350px\); min-height: 230px;/);
  assert.match(html, /height: clamp\(250px, 36svh, 380px\); min-height: 250px;/);
});

test("every DOM id is unique and every static script lookup resolves exactly once", () => {
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  assert.equal(ids.length, counts.size, "同じidを持つ画面部品が重複しています");
  for (const match of html.matchAll(/\$\("([^"]+)"\)/g)) {
    assert.equal(counts.get(match[1]), 1, "JavaScript参照 #" + match[1] + " は1個だけ存在する必要があります");
  }
});

test("orphaned duplicate battle markup is removed", () => {
  assert.equal(html.split('elling" id="spellingProgress"').length - 1, 1);
  const asideEnd = html.indexOf("</aside>");
  const mainEnd = html.indexOf("</main>");
  assert.ok(asideEnd >= 0 && mainEnd > asideEnd);
  assert.match(html.slice(asideEnd, mainEnd), /^<\/aside>\s*<\/div>\s*$/);
});

test("battle arena is compact at short-phone, phone, tablet, and desktop sizes", () => {
  assert.ok(html.includes("main { width: min(100%, 1280px); }"));
  assert.ok(html.includes("height:clamp(180px, 30svh, 225px); min-height:180px;"));
  assert.ok(html.includes("height:clamp(205px, 34svh, 280px); min-height:205px;"));
  assert.ok(html.includes("height:clamp(230px, 38svh, 340px); min-height:230px;"));
});


test("word battle accepts letters by typing and removes the old number/lane controls", () => {
  assert.match(html, /id="typingInput"/);
  assert.match(html, /inputmode="text"/);
  assert.match(html, /typingInput\.addEventListener\("input"/);
  assert.match(html, /window\.addEventListener\("keydown"/);
  assert.match(html, /function typeSpellingLetter\(rawLetter\)/);
  assert.match(html, /resolveTypedLetterSelection\(wordState, rawLetter\)/);
  assert.match(html, /wordState = setPlayerLane\(wordState, selection\.lane\)/);
  assert.doesNotMatch(html, /leftButton|rightButton|confirmButton|selectLaneAndConfirm|numberKey/);
  assert.doesNotMatch(html, /数字キー1〜5|レーンを1回タップ|bindLaneMoveButton/);
  assert.doesNotMatch(html, /\$\("arena"\)\.addEventListener\("click"/);
});

test("a key that is not an available choice shows a distinct typo cue without an immediate combat event", () => {
  const start = html.indexOf("function typeSpellingLetter(rawLetter)");
  const end = html.indexOf("function showTypingMistake", start);
  const handler = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(handler, /selection\.status === "not-choice" \|\| selection\.status === "disabled"/);
  assert.match(handler, /showTypingMistake\(selection\.letter/);
  assert.match(handler, /return;/);
  assert.ok(handler.indexOf("return;") < handler.indexOf("confirmLaneLetter();"));
  assert.doesNotMatch(handler, /handleWordEvents|combat\.handle/);
  assert.match(html, /judgement-feedback\.typing-error/);
  assert.match(html, /\.typing-input\.typing-mistake/);
  assert.match(html, /タイプミス！/);
});

test("enemy attack countdown shows a visible three-second warning and progress meter", () => {
  assert.match(html, /id="enemyAttackMeter"/);
  assert.match(html, /id="enemyAttackMeterFill"/);
  assert.match(html, /getEnemyAttackWarningState\(attackElapsed, attackInterval\)/);
  assert.match(html, /attackClock\.isWarning/);
  assert.match(html, /createGameIcon\("warning"\)/);
  assert.match(html, /攻撃予告！あと /);
  assert.match(html, /\.enemy-attack-timer\.warning/);
  assert.match(html, /\.enemy-attack-meter\.warning/);
});



test("PC shortcut hints appear only on visible retry, next-skill, and home buttons", () => {
  assert.match(html, /function setKeyboardShortcut\(button, key\)/);
  assert.match(html, /button\.dataset\.keyboardShortcut = key/);
  assert.match(html, /button\.dataset\.shortcutHint = key/);
  assert.match(html, /state\.phase === GAME_PHASE\.DEFEAT \|\|\s*\(state\.phase === GAME_PHASE\.VICTORY && !dungeonProgress\.floorCleared\)\s*\? "Enter"\s*:\s*null/);
  assert.match(html, /"次の敵へ"/);
  assert.match(html, /setKeyboardShortcut\([\s\S]*?state\.phase === GAME_PHASE\.VICTORY && !dungeonProgress\.floorCleared/);
  assert.match(html, /setKeyboardShortcut\(\$\("nextButton"\), \$\("nextButton"\)\.hidden \? null : "Enter"\)/);
  assert.match(html, /setKeyboardShortcut\(\$\("homeButton"\), \$\("homeButton"\)\.hidden \? null : "Backspace"\)/);
  assert.match(html, /button\[data-shortcut-hint\]::after/);
});

test("Enter, Backspace, and 1-4 only activate matching visible and labelled buttons", () => {
  const start = html.indexOf('window.addEventListener("keydown", (event) => {');
  const end = html.indexOf('store.subscribe((state, action) => {', start);
  const handler = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(handler, /event\.key === "Enter"/);
  assert.match(handler, /!button\.hidden && button\.dataset\.keyboardShortcut === "Enter"/);
  assert.match(handler, /event\.key === "Backspace"/);
  assert.match(handler, /!homeButton\.hidden && homeButton\.dataset\.keyboardShortcut === "Backspace"/);
  assert.match(handler, /\/\^\[1-4\]\$\//);
  assert.match(handler, /button\.dataset\.keyboardShortcut === event\.key/);
  assert.match(handler, /!\$\("skillPanel"\)\.hidden/);
  assert.match(handler, /enterAction\.click\(\)|homeButton\.click\(\)|skillButton\.click\(\)/);
});

test("the first four visible equipped skills display matching number-key hints", () => {
  assert.match(html, /if \(visibleSkillCount <= 4\) \{\s*button\.dataset\.keyboardShortcut = String\(visibleSkillCount\)/);
  assert.match(html, /getSkillDisplayName\(skillId, evolved\) \+\s*\(hasQuestion && visibleSkillCount <= 4 \? " \[" \+ visibleSkillCount \+ "\]" : ""\)/);
  assert.match(html, /button\.dataset\.keyboardShortcut === event\.key/);
});

test("バトル画面に一時停止ボタンや自動一時停止処理を表示しない", () => {
  assert.doesNotMatch(html, /pauseButton|toggleBattlePause|pauseBattleForInterruption/);
  assert.doesNotMatch(html, /visibilitychange/);
  assert.doesNotMatch(html, /一時停止中/);
  assert.match(html, /window\.addEventListener\("pagehide", \(\) => \{\s*saveProgress\(\);\s*\}\)/);
  assert.match(html, /\$\("startButton"\)\.hidden = inBattle/);
});

test("旧セーブが一時停止状態ならロード時に自動でバトルを再開する", () => {
  assert.match(html, /const resumedLegacyPause = initialSave\.loaded &&\s*store\.getState\(\)\.phase === GAME_PHASE\.PAUSED/);
  assert.match(html, /if \(resumedLegacyPause\) \{\s*store\.dispatch\(\{ type: GAME_ACTION\.RESUME_BATTLE \}\);\s*saveController\.save\(\);/);
});


test("英語バトルの所持品欄には所持している回復アイテムだけを表示する", () => {
  assert.match(html, /aria-label="装備・ステータスと回復アイテム"/);
  assert.match(html, /<h2>装備・ステータス<\/h2>/);
  assert.match(html, /class="inventory-section-label"><span data-game-icon="recovery" aria-hidden="true"><\/span> 回復アイテム<\/div>/);
  assert.match(html, /import \{ getBattleRecoveryItems \} from "\.\/src\/battle-inventory\.js"/);
  assert.match(html, /const recoveryItems = getBattleRecoveryItems\(state\.inventory\)/);
  assert.match(html, /回復アイテムを持っていないよ。/);
  assert.match(html, /button\.dataset\.itemAction = "use"/);
  assert.doesNotMatch(html, /EQUIPMENT_SLOT_LABELS|アイテム欄で変更|使用不可/);
});

test("バトルで選べる技はステータス画面で装備したスキルだけ", () => {
  assert.match(html, /const equippedSkillIds = state\.equippedSkillIds/);
  assert.match(html, /button\.hidden = !isEquipped/);
  assert.match(html, /currentState\.equippedSkillIds\.includes\(skillId\)/);
});

test("戦闘画面から開発者向け表示と小さな操作説明をなくす", () => {
  assert.doesNotMatch(html, /DEVELOPMENT BUILD|STEP 22 · SKILL UPGRADES|検知と保存結果/);
  assert.match(html, /WORD QUEST INFINITY<\/div>/);
  assert.doesNotMatch(html, /間違えた単語を記録して復習できるよ。/);
  assert.match(html, /まだ記録はないよ。/);
  for (const id of ["questionLabel", "learningModeNote", "coverNote", "typingHelp", "rewardSummaryHelp"]) {
    assert.match(html, new RegExp('id="' + id + '"[^>]*hidden'));
  }
  assert.doesNotMatch(html, /表示された英字から選ぶ|単語を全部入力する|英文の空欄を埋める/);
  assert.doesNotMatch(html, /技ごとの難易度は維持されるよ。|長い単語ほど完成までに時間がかかるので注意！/);
});

test("小さな説明文を減らした分、単語・技・入力欄を大きく表示する", () => {
  assert.match(html, /\.japanese \{ font-size:clamp\(1\.8rem,4\.4vw,2\.45rem\)/);
  assert.match(html, /\.skill-button \.skill-detail \{ color:#d4e4f4; font-size:\.76rem/);
  assert.match(html, /\.skill-button \.skill-preview \{ font-size:\.78rem/);
  assert.match(html, /\.typing-input \{ min-height:48px; font-size:1\.08rem; \}/);
  assert.match(html, /\.game-column > \.arena-wrap \.arena \{ height:clamp\(148px,23svh,198px\); min-height:132px; \}/);
  assert.match(html, /\.battle-log-entry \{ font-size:\.76rem; \}/);
});

test("バトルのスキル選択ボタンは4キャラクターの専用技をカタログから生成する", () => {
  assert.match(html, /id="skillOptions"/);
  assert.match(html, /function buildSkillButtons\(\)/);
  assert.match(html, /Object\.entries\(SKILL_DEFINITIONS\)/);
  assert.match(html, /button\.dataset\.skill = skillId/);
  assert.match(html, /buildSkillButtons\(\)/);
  assert.match(html, /getSkillWordDifficultyRange\(skillId, level\)/);
  assert.match(html, /getSkillEffectForLevel\(skillId, level, evolved\)/);
  assert.ok(Object.values(SKILL_DEFINITIONS).filter((skill) => skill.characterId === "gou-swordsman").length >= 15);
  assert.ok(Object.values(SKILL_DEFINITIONS).some((skill) => skill.id === "gou-heaven-one-flash"));
  assert.equal(SKILL_DEFINITIONS["regen-drain-slash"].characterId, "regen-knight");
  assert.equal(SKILL_DEFINITIONS["shadow-basic"].characterId, "shadow-blade");
  assert.equal(SKILL_DEFINITIONS["elemental-basic"].characterId, "elemental-mage");
  assert.doesNotMatch(html, /getSkillLevelDifficultyRange\(level\)/);
});

test("冒険者ステータスは通常4枠とパッシブ1枠を表示し、選択肢を分ける", () => {
  assert.match(statusHtml, /通常スキル4枠とパッシブスキル1枠/);
  assert.match(statusHtml, /スキル装備（通常4枠・パッシブ1枠）/);
  assert.match(statusPage, /PASSIVE_SKILL_EQUIP_SLOT_COUNT|SKILL_EQUIP_SLOT_COUNT/);
  assert.match(statusPage, /パッシブスキル（1枠）/);
  assert.match(statusPage, /if \(\(skill\.passive === true\) !== isPassiveSlot\) continue/);
});

test("battle status displays the selected dungeon name from the saved controller state", () => {
  assert.match(html, /dungeon\.getDungeonInfo\(\)\.name \+ " · " \+ dungeonProgress\.floor/);
  assert.match(html, /dungeon\.getDungeonInfo\(\)\.name \+ " · " \+ progress\.floor/);
});


test("ホームへ戻るボタンは階層報酬を受け取った後だけ表示・実行できる", () => {
  assert.match(html, /id="homeButton" hidden>ホームへ戻る/);
  assert.ok(html.includes('dungeonProgress.floorCleared &&\n          dungeonProgress.rewardClaimed'));
  assert.match(html, /\$\("homeButton"\)\.addEventListener\("click", returnHome\)/);

  const returnHomeStart = html.indexOf("function returnHome()");
  const returnHomeEnd = html.indexOf("function startGame()", returnHomeStart);
  const returnHome = html.slice(returnHomeStart, returnHomeEnd);
  assert.ok(returnHome.includes("progress.floorCleared && progress.rewardClaimed"));
  assert.doesNotMatch(returnHome, /claimFloorReward/);

  assert.ok(html.includes('$("homeButton").hidden = !(\n          floorCleared && dungeonProgress.rewardClaimed\n        );'));
  assert.match(html, /宝箱を開けて報酬を受け取ろう/);
  assert.match(html, /town\.returnToTown\(\);[\s\S]*?saveProgress\(\);[\s\S]*?window\.location\.assign\("\.\/index\.html"\)/);
});

test("各階クリア時は階層クリア表示とホームへの案内を出す", () => {
  assert.match(html, /dungeonProgress\.floor \+ "階クリア！"/);
  assert.match(html, /「ホームへ戻る」を選ぼう/);
  assert.ok(html.includes('$("homeButton").hidden = !(\n          floorCleared && dungeonProgress.rewardClaimed\n        );'));
});

test("敵撃破後は未制覇なら次の敵・宝箱・次階層へ進むボタンを表示する", () => {
  assert.match(html, /state\.phase === GAME_PHASE\.VICTORY\)[\s\S]*?\$\("startButton"\)\.hidden = dungeonProgress\.dungeonCleared/);
  const labelStart = html.indexOf('$("startButton").textContent =');
  const labelEnd = html.indexOf('$("nextButton").hidden =', labelStart);
  const labelLogic = html.slice(labelStart, labelEnd);
  assert.ok(labelStart >= 0 && labelEnd > labelStart, "進行ボタンの表示テキストが必要です");
  assert.match(labelLogic, /dungeonProgress\.floorCleared/);
  assert.match(labelLogic, /dungeonProgress\.rewardClaimed/);
  assert.match(labelLogic, /"次の敵へ"/);
  assert.match(labelLogic, /"宝箱を開ける"/);
  assert.match(labelLogic, /"次の階へ"/);
});

test("轟剣士の轟気は階層クリア・敗北で初期化され、同じ階層の敵の間だけ蓄積する", () => {
  assert.match(html, /restoredGoukiRunEnded = restoredPhase === GAME_PHASE\.TITLE \|\|\s*restoredPhase === GAME_PHASE\.DEFEAT \|\|\s*\(restoredPhase === GAME_PHASE\.VICTORY && restoredProgress\.floorCleared\)/);
  assert.match(html, /phaseAfterEvent === GAME_PHASE\.DEFEAT \|\|\s*\(phaseAfterEvent === GAME_PHASE\.VICTORY && progressAfterEvent\.floorCleared\)/);
  assert.match(html, /previousPhase === GAME_PHASE\.DEFEAT \|\|\s*\(previousPhase === GAME_PHASE\.VICTORY && previousProgress\.floorCleared\)/);
  assert.match(html, /goukiState = createInitialGoukiState\(\)/);
});

test("敗北してもプレイヤーの育成データを消さず、現在の階から再挑戦する", () => {
  assert.match(html, /state\.phase === GAME_PHASE\.DEFEAT \? "この階から再挑戦"/);
  assert.match(html, /if \(previousPhase === GAME_PHASE\.DEFEAT\) \{\s*\/\/ Defeat abandons[\s\S]*?GAME_ACTION\.RETURN_TO_TOWN[\s\S]*?dungeon\.reset\(\);\s*\}/);
});


test("バトル画面に最新の行動を表示するログ欄があり、報酬や遭遇も表示できる", () => {
  assert.match(html, /aria-label="バトルログ"/);
  assert.match(html, /id="battleLogList"/);
  assert.match(html, /function renderActionLog\(state\)/);
  assert.match(html, /state\.actionLog\.slice\(/);
  assert.match(html, /encounterStartIndex/);
  assert.match(html, /root\.scrollTop = root\.scrollHeight/);
  assert.match(html, /に遭遇した！/);
});


test("プレイヤー欄に攻撃・防御バフの残り回数を表示する", () => {
  assert.match(html, /state\.battleEffects\?\.attackUsesRemaining > 0/);
  assert.match(html, /state\.battleEffects\?\.defenseHitsRemaining > 0/);
  assert.match(html, /activeBuffs\.join\(" \/ "\)/);
});


test("バトル画面は共通の初期能力値HP100・攻撃力20を使う", () => {
  assert.match(html, /const store = createGameStore\(\);/);
  assert.doesNotMatch(html, /createGameStore\(\{\s*playerMaxHp:\s*3,\s*playerAttackPower:\s*1/);
  assert.match(html, /id="playerHp">HP 100 \/ 100/);
  assert.match(html, /aria-label="プレイヤーHP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"/);
  assert.match(html, /id="playerProgression">LV\.1 · EXP 0 \/ 100/);
  assert.match(html, /id="equipmentSummary">ATK 20 · DEF 0/);
});



test("スマホは表示された英字を直接タップでき、PCは従来どおり英字入力できる", () => {
  assert.match(html, /id="typingInput"/);
  assert.match(html, /lang="en"/);
  assert.match(html, /inputmode="text"/);
  assert.match(html, /typingInput\.addEventListener\("input"/);
  assert.match(html, /typingInput\.addEventListener\("keydown"/);
  assert.match(html, /window\.addEventListener\("keydown"/);
  assert.match(html, /typeSpellingLetter\(event\.key\)/);
  assert.match(html, /\$\("typingInput"\)\.disabled = !canType/);
  assert.match(html, /target === typingInput/);
  assert.match(html, /const node = document\.createElement\("button"\)/);
  assert.match(html, /node\.dataset\.letterChoice = letter\.value/);
  assert.match(html, /node\.setAttribute\("aria-label", letter\.value \+ "を選択"\)/);
  assert.match(html, /\$\("lettersLayer"\)\.addEventListener\("click"/);
  assert.match(html, /typeSpellingLetter\(button\.dataset\.letterChoice\)/);
  assert.match(html, /スマホは画面に並んだ英字を直接タップ/);
  assert.doesNotMatch(html, /数字キー1〜5/);
  assert.doesNotMatch(html, /bindLaneMoveButton|selectLaneAndConfirm|numberKey/);
  assert.doesNotMatch(html, /\$\("arena"\)\.addEventListener\("click"/);
});


test("レーン選択は控えめに光り、間違えた文字と引っかけ1つを無効化して表示する", () => {
  assert.match(html, /id="laneFocus"/);
  assert.match(html, /\.lane-focus\s*\{[\s\S]*?box-shadow:inset 0 0 18px/);
  assert.match(html, /\.lane-focus\.pulse\s*\{\s*animation:laneFocusPulse/);
  assert.match(html, /id="judgementFeedback" role="status"/);
  assert.match(html, /function showJudgementFeedback\(type, letter, expected\)/);
  assert.match(html, /"正解！"/);
  assert.match(html, /"不正解！選んだ文字と引っかけ1つを無効にしたよ。並びはそのまま！"/);
  assert.match(html, /\.lane-letter-disabled\s*\{/);
  assert.match(html, /isDisabled \? " lane-letter-disabled" : ""/);
  assert.match(html, /showJudgementFeedback\(event\.type, event\.letter, event\.expected\)/);
  assert.match(html, /type === "wrong" \? 1400 : 760/);
  assert.doesNotMatch(html, /正解は " \+ expected/);
});

test("正誤判定SEはWeb Audioで鳴り、非対応環境でもゲームを止めない", () => {
  assert.match(html, /function playJudgementSe\(type\)/);
  assert.match(html, /window\.AudioContext \|\| window\.webkitAudioContext/);
  assert.match(html, /context\.createOscillator\(\)/);
  assert.match(html, /oscillator\.frequency\.setValueAtTime/);
  assert.match(html, /context\.resume\(\)\.then\(play\)\.catch\(\(\) => \{\}\)/);
  assert.match(html, /catch \{\s*\/\/ Sound is an optional enhancement/);
  assert.match(html, /playJudgementSe\(event\.type\)/);
});


test("バトル画面は専用設定ページのレーン発光設定を読み込む", () => {
  assert.doesNotMatch(html, /id="laneFlashIntensity"/);
  assert.match(html, /href="\.\/settings\.html"><span data-game-icon="settings" aria-hidden="true"><\/span> 設定<\/a>/);
  assert.match(html, /wordFallQuestLaneFlashIntensity/);
  assert.match(html, /laneFlashIntensityOptions\.includes\(savedIntensity\)/);
  assert.match(html, /laneFocus"\)\.dataset\.flashIntensity = initialLaneFlashIntensity/);
  assert.match(html, /\.lane-focus\[data-flash-intensity="none"\]\.pulse\s*\{\s*animation:none/);
  assert.match(html, /\.lane-focus\[data-flash-intensity="weak"\]\.pulse/);
  assert.match(html, /\.lane-focus\[data-flash-intensity="normal"\]\.pulse/);
  assert.match(html, /\.lane-focus\[data-flash-intensity="strong"\]\.pulse/);
});

test("英語バトル画面の主人公画像は全画面サイズで一回り大きい", () => {
  assert.match(html, /\.player\s*\{[\s\S]*?width:72px; height:72px;[\s\S]*?margin-left:-36px/);
  assert.match(html, /\.player\s*\{ width: 62px; height: 62px; margin-left: -31px/);
  assert.match(html, /\.player\s*\{ width:48px; height:48px; margin-left:-24px/);
  assert.match(html, /object-fit:contain/);
});


test("選択ミスは単語コードだけを受信関数へ渡し、共通セーブに記録する", () => {
  assert.ok(html.includes('from "./src/weak-words.js"'));
  assert.ok(html.includes("isValidWeakWordEntries"));
  assert.ok(html.includes("receiveWeakWordCode as receiveWeakWordCodeEntry"));
  assert.ok(html.includes("resolveWeakWordAccountId"));
  assert.ok(html.includes("weakWordAccountId"));
  assert.ok(html.includes("weakWordDebugStorageKey"));
  assert.ok(html.includes("weakWords,"));
  assert.ok(html.includes('from "./src/weak-word-repository.js"'));
  assert.ok(html.includes("createWeakWordRepository"));
  assert.ok(html.includes("weakWordRepository.record(wordCode, timestamp)"));

  const eventHandlerStart = html.indexOf("function handleWordEvents(events)");
  const eventHandlerEnd = html.indexOf('$("inventoryItems")', eventHandlerStart);
  const eventHandler = html.slice(eventHandlerStart, eventHandlerEnd);
  assert.match(eventHandler, /if \(event\.type === "wrong"\)[\s\S]*?receiveWeakWordCodeFromBattle\([\s\S]*?getCurrentChallenge\(wordState\)\?\.code/);

  const receiverStart = html.indexOf("function receiveWeakWordCodeFromBattle(");
  const receiverEnd = html.indexOf("function handleWordEvents(events)", receiverStart);
  const receiver = html.slice(receiverStart, receiverEnd);
  assert.match(receiver, /function receiveWeakWordCodeFromBattle\(\s*wordCode/);
  assert.ok(receiver.includes("receiveWeakWordCodeEntry(weakWords, wordCode, timestamp)"));
  assert.ok(receiver.includes("weakWordRepository.record(wordCode, timestamp)"));
  assert.match(receiver, /snapshotSave = saveProgress\(\)/);
  assert.match(receiver, /端末保存/);
  assert.match(receiver, /pendingCloudEvents/);
  assert.doesNotMatch(receiver, /challenge\.id|challenge\.word|challenge\.japanese/);
  assert.match(html, /weakWordDebugStorageKey/);
  assert.match(html, /id="weakWordDebugLog"/);
  assert.match(html, /console\.info\("\[WQI\]\[WEAK_WORD\]"/);

  const typingStart = html.indexOf("function typeSpellingLetter(rawLetter)");
  const typingEnd = html.indexOf("function showTypingMistake", typingStart);
  const typing = html.slice(typingStart, typingEnd);
  assert.match(typing, /selection\.status === "not-choice" \|\| selection\.status === "disabled"/);
  assert.doesNotMatch(typing, /receiveWeakWordCodeFromBattle|saveProgress/);

  const confirmStart = html.indexOf("function confirmLaneLetter()");
  const confirmEnd = html.indexOf("function showJudgementFeedback", confirmStart);
  const confirm = html.slice(confirmStart, confirmEnd);
  assert.doesNotMatch(confirm, /receiveWeakWordCodeFromBattle/);
  assert.ok(confirm.includes("handleWordEvents([picked.event])"));
  assert.match(html, /\$\("lettersLayer"\)\.addEventListener\("click"[\s\S]*?typeSpellingLetter\(button\.dataset\.letterChoice\)/);
});

test("勝利後は経験値・ゴールド・素材・回復アイテムを分けた獲得報酬を表示する", () => {
  for (const id of [
    "rewardSummary", "rewardSummaryCaption", "rewardExperience", "rewardGold",
    "rewardSummaryGroups", "rewardSummaryHelp",
  ]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /function renderRewardSummary\(state, dungeonProgress\)/);
  assert.match(html, /getRewardEntriesSinceCurrentEncounter\(state\)/);
  assert.match(html, /state\.enemy\?\.experienceReward/);
  assert.match(html, /item\.type === "material"/);
  assert.match(html, /item\.effect === "heal"/);
  assert.match(html, /function getRewardGold\(entries\)/);
  assert.match(html, /dungeonProgress\.rewardClaimed \? getRewardGold\(chestRewardEntries\) : 0/);
  assert.match(html, /宝箱を開けると、ゴールドと追加アイテムもここに加わるよ。/);
});


test("ダンジョン敗北時は最後に挑戦した単語の日本語と英語の正解を表示する", () => {
  for (const id of ["defeatAnswer", "defeatAnswerJapanese", "defeatAnswerWord"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /class="defeat-answer" id="defeatAnswer" hidden/);
  assert.match(html, /function renderDefeatAnswer\(state\)/);
  const start = html.indexOf("function renderDefeatAnswer(state)");
  const end = html.indexOf("function renderStore(state)", start);
  const renderer = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(renderer, /state\.phase === GAME_PHASE\.DEFEAT && !tutorialBattle/);
  assert.match(renderer, /getCurrentChallenge\(wordState\)/);
  assert.match(renderer, /defeatAnswerJapanese.*textContent = challenge\.japanese/);
  assert.match(renderer, /defeatAnswerWord.*textContent = challenge\.word/);
  assert.match(html, /function renderStore\(state\)\s*\{\s*renderDefeatAnswer\(state\)/);
  assert.match(html, /\.defeat-answer\[hidden\] \{ display:none; \}/);
});


test("戦闘画面は3種類の英語学習モードを選べる", () => {
  assert.match(html, /id="learningModeOptions"/);
  for (const mode of ["choice", "spelling", "context"]) {
    assert.match(html, new RegExp('data-learning-mode="' + mode + '"'));
  }
  assert.match(html, /WORD_LEARNING_MODE/);
  assert.match(html, /selectedLearningMode/);
  assert.match(html, /function getSkillChallengeOptions\(skillId, floor\)/);
  assert.match(html, /learningMode: selectedLearningMode/);
  assert.match(html, /const challengeOptions = getSkillChallengeOptions\(skillId, floor\);[\s\S]*?hasSkillChallenge\(skillId, challengeOptions\)/);
});

test("全単語入力モードは選択肢を表示せず、単語全体の正誤を共通戦闘処理へ渡す", () => {
  assert.match(html, /function submitFullWord\(\)/);
  assert.match(html, /answer === challenge\.word/);
  assert.match(html, /type: correct \? "word-complete" : "wrong"/);
  assert.match(html, /function handleTypingInput\(\)/);
  assert.match(html, /typingInput\.maxLength = isFullWordMode \? challenge\.word\.length : 1/);
  assert.match(html, /answer\.length !== challenge\.word\.length/);
  assert.match(html, /fullWordReady = normalized\.length === challenge\.word\.length/);
  assert.doesNotMatch(html, /if \(normalized\.length === challenge\.word\.length\)\s*\{\s*submitFullWord\(\)/);
  assert.match(html, /\.arena\.typing-mode[\s\S]*?#lettersLayer \{ display:none/);
  assert.match(html, /handleWordEvents\(\[\{/);
  assert.match(html, /receiveWeakWordCodeFromBattle\([\s\S]*?getCurrentChallenge\(wordState\)\?\.code/);
  assert.match(html, /id="submitWordButton"/);
});

test("文脈モードは単語の例文・日本語訳と空欄を表示する", () => {
  assert.match(html, /getContextSentencePrompt\(challenge\)/);
  assert.match(html, /id="learningSentence"/);
  assert.match(html, /id="learningSentenceTranslation"/);
  assert.match(html, /learningSentenceTranslation"\)\.hidden = !isContextMode \|\| !challenge\.sentenceTranslation/);
  const rendererStart = html.indexOf("const revealContextSupport = !isContextMode");
  const rendererEnd = html.indexOf('$("typingInputLabelText")', rendererStart);
  const renderer = html.slice(rendererStart, rendererEnd);
  assert.ok(rendererStart >= 0 && rendererEnd > rendererStart);
  assert.match(renderer, /challenge\.pronunciation && !isContextMode/);
  assert.match(renderer, /learningSentenceTranslation"\)\.hidden = !isContextMode \|\| !challenge\.sentenceTranslation/);
  assert.match(html, /英文の文脈から考えよう/);
  assert.match(html, /id="wordLearningDetail"/);
  assert.match(html, /id="wordLearningRelated"/);
});


test("文脈モードは敵の時間攻撃間隔と与ダメージを20%上げ、スペル入力は与ダメージを5%上げる", () => {
  assert.match(html, /\[WORD_LEARNING_MODE\.SPELLING\]: Object\.freeze\(\{ damageMultiplier: 1\.05, enemyAttackIntervalMultiplier: 1 \}\)/);
  assert.match(html, /\[WORD_LEARNING_MODE\.CONTEXT\]: Object\.freeze\(\{ damageMultiplier: 1\.2, enemyAttackIntervalMultiplier: 1\.2 \}\)/);
  assert.match(html, /const attackInterval = getEnemyAttackInterval\(state\)/);
  assert.match(html, /return baseInterval \* getLearningModeBalance\(wordState\.learningMode\)\.enemyAttackIntervalMultiplier/);
  assert.match(html, /learningModeDamageMultiplier: getLearningModeBalance\(wordState\.learningMode\)\.damageMultiplier/);
  assert.match(html, /learningModeDamageMultiplier: getLearningModeBalance\(selectedLearningMode\)\.damageMultiplier/);
});


test("文脈モードは発音を隠し、日本語訳の全文を解答前から表示する", () => {
  const start = html.indexOf("const revealContextSupport = !isContextMode");
  const end = html.indexOf('$("typingInputLabelText")', start);
  const renderer = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(renderer, /if \(challenge\.pronunciation && !isContextMode\)/);
  assert.match(renderer, /\$\("learningSentenceTranslation"\)\.hidden = !isContextMode \|\| !challenge\.sentenceTranslation/);
  assert.doesNotMatch(renderer, /learningSentenceTranslation"\)\.hidden = isContextMode && !revealContextSupport/);
});


test("分からない問題をスキップすると敵が1回攻撃し、生き残れば技選択へ戻る", () => {
  assert.match(html, /id="skipQuestionButton"[^>]*hidden>スキップ（敵が攻撃）/);
  assert.match(html, /\$\("skipQuestionButton"\)\.hidden = !canType/);
  assert.match(html, /function performTimedEnemyAttack\(statusPrefix = ""\)/);
  const attackStart = html.indexOf("function performTimedEnemyAttack(statusPrefix = \"\")");
  const attackEnd = html.indexOf("function selectSkill(skillId)", attackStart);
  const attackHelper = html.slice(attackStart, attackEnd);
  assert.ok(attackStart >= 0 && attackEnd > attackStart);
  assert.match(attackHelper, /type: "timed-attack"/);
  assert.match(attackHelper, /enemyAttackCount \+= 1/);
  assert.match(attackHelper, /attackElapsed = 0/);

  const skipStart = html.indexOf('$("skipQuestionButton").addEventListener("click"');
  const skipEnd = html.indexOf('$("nextButton").addEventListener("click"', skipStart);
  const skipHandler = html.slice(skipStart, skipEnd);
  assert.ok(skipStart >= 0 && skipEnd > skipStart);
  assert.match(skipHandler, /awaitingSkill \|\| wordState\.phase !== "active"/);
  assert.match(skipHandler, /performTimedEnemyAttack\(\)/);
  assert.match(skipHandler, /if \(attack && !attack\.ignored && store\.getState\(\)\.phase === GAME_PHASE\.BATTLE\)/);
  assert.match(skipHandler, /awaitingSkill = true/);
  assert.match(skipHandler, /selectedSkillId = null/);
  assert.match(skipHandler, /次の技を選ぼう/);
  assert.match(html, /if \(attackElapsed >= attackInterval\) \{\s*const attack = performTimedEnemyAttack\(\)/);
});
