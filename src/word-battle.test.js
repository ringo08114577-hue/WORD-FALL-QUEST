import test from "node:test";
import assert from "node:assert/strict";

import {
  WORD_CHALLENGES,
  WORD_BATTLE_PHASE,
  WORD_LEARNING_MODE,
  createWordBattleState,
  getCurrentChallenge,
  getExpectedLetter,
  getSpawnLetterPool,
  getSpellingProgress,
  spawnFallingLetter,
  movePlayer,
  setPlayerLane,
  collectLetter,
  advanceFallingLetters,
  advanceToNextChallenge,
  isValidSavedWordBattleState,
  restoreWordBattleState,
  selectChallengeForSkill,
  getSkillChallengeCount,
  getSkillChallengeDifficulties,
  hasSkillChallenge,
  getContextSentencePrompt,
  getTarget1400RangeForFloor,
  spawnLaneWave,
  advanceLaneWave,
  canCollectCurrentLaneLetter,
  collectCurrentLaneLetter,
} from "./word-battle.js";

function addLetter(state, { id = 1, value, lane = state.playerLane, y = 0, speed = 100 }) {
  return {
    ...state,
    nextLetterId: Math.max(state.nextLetterId, id + 1),
    letters: [...state.letters, { id, value, lane, y, speed }],
  };
}

test("単語データには日本語のお題と英単語が入っている", () => {
  assert.deepEqual(
    WORD_CHALLENGES.slice(0, 3).map((item) => [item.japanese, item.word]),
    [["りんご", "APPLE"], ["いぬ", "DOG"], ["ねこ", "CAT"]],
  );
});

test("階層ごとにTarget1400の番号範囲を切り替え、技の難易度レベルは維持する", () => {
  const bands = [
    { floors: [1, 5], min: 1, max: 400 },
    { floors: [6, 10], min: 401, max: 900 },
    { floors: [11, 15], min: 901, max: 1400 },
  ];

  for (const band of bands) {
    for (const floor of band.floors) {
      assert.deepEqual(getTarget1400RangeForFloor(floor), {
        min: band.min,
        max: band.max,
      });
    }
    for (const [skillId, expectedLevel] of [
      ["gou-slash", 1],
      ["gou-overlord", 5],
    ]) {
      const selected = selectChallengeForSkill(createWordBattleState(), skillId, {
        floor: band.floors[0],
        random: () => 0.99,
      });
      const challenge = getCurrentChallenge(selected);
      assert.ok(
        challenge.targetNumber >= band.min && challenge.targetNumber <= band.max,
        skillId + " / " + band.min + "-" + band.max,
      );
      assert.equal(challenge.difficulty, expectedLevel, skillId);
    }
  }

  assert.equal(getTarget1400RangeForFloor(0), null);
  assert.equal(getTarget1400RangeForFloor(16), null);
  assert.throws(() => selectChallengeForSkill(createWordBattleState(), "gou-slash", {
    floor: 16,
  }), RangeError);
});

test("開始時は最初のお題と先頭文字が設定される", () => {
  const state = createWordBattleState();
  assert.equal(getCurrentChallenge(state).word, "APPLE");
  assert.equal(getExpectedLetter(state), "A");
  assert.equal(getSpellingProgress(state), "_ _ _ _ _");
});

test("出現する文字の種類は最大4種類で、必要文字が最も出やすい", () => {
  const pool = getSpawnLetterPool(createWordBattleState());
  assert.ok(pool.length <= 4);
  assert.equal(pool[0].letter, "A");
  assert.equal(pool[0].weight, 6);
  assert.ok(pool.some((item) => item.role === "future-word"));
  assert.ok(pool.some((item) => item.role === "distractor"));
});

test("乱数を指定して落下文字を再現できる", () => {
  const state = createWordBattleState();
  const spawned = spawnFallingLetter(state, {
    random: () => 0,
    speed: 100,
  });
  assert.equal(spawned.letters.length, 1);
  assert.equal(spawned.letters[0].value, "A");
  assert.equal(spawned.letters[0].lane, 0);
  assert.equal(spawned.letters[0].y, -36);
  assert.equal(spawned.nextLetterId, 2);
});

test("左右移動はレーン端で止まり、直接レーン指定もできる", () => {
  let state = createWordBattleState({ laneCount: 5 });
  assert.equal(state.playerLane, 2);
  state = setPlayerLane(state, 0);
  assert.equal(state.playerLane, 0);
  assert.equal(movePlayer(state, -1), state);
  state = movePlayer(state, 1);
  assert.equal(state.playerLane, 1);
});

test("正しい文字を拾うとスペルが1文字進み、得点が入る", () => {
  let state = addLetter(createWordBattleState(), { value: "A" });
  const result = collectLetter(state, 1);
  assert.equal(result.result, "correct");
  assert.equal(result.state.progressIndex, 1);
  assert.equal(result.state.score, 10);
  assert.equal(getExpectedLetter(result.state), "P");
  assert.equal(getSpellingProgress(result.state), "A _ _ _ _");
});

test("間違った文字を拾ってもスペルは進まず、ミス数だけ増える", () => {
  let state = addLetter(createWordBattleState(), { value: "Z" });
  const result = collectLetter(state, 1);
  assert.equal(result.result, "wrong");
  assert.equal(result.state.progressIndex, 0);
  assert.equal(result.state.mistakes, 1);
  assert.equal(result.expected, "A");
});

test("最後の文字を拾うと単語完成になり、ボーナス得点が入る", () => {
  let state = createWordBattleState();
  for (const [index, value] of ["A", "P", "P", "L"].entries()) {
    state = addLetter(state, { id: index + 1, value });
    state = collectLetter(state, index + 1).state;
  }
  state = addLetter(state, { id: 5, value: "E" });
  const result = collectLetter(state, 5);
  assert.equal(result.result, "word-complete");
  assert.equal(result.state.phase, WORD_BATTLE_PHASE.WORD_COMPLETE);
  assert.equal(result.state.score, 70);
  assert.equal(getExpectedLetter(result.state), null);
});

test("落下文字がプレイヤーのレーンで取得ラインを越えると判定される", () => {
  const base = createWordBattleState();
  const state = addLetter(base, {
    value: "A",
    lane: base.playerLane,
    y: 260,
    speed: 100,
  });
  const result = advanceFallingLetters(state, 200, {
    boardHeight: 340,
    catchLine: 274,
  });
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].type, "correct");
  assert.equal(result.state.progressIndex, 1);
  assert.equal(result.state.letters.length, 0);
});

test("別レーンの文字は取得されず、画面外で消える", () => {
  const base = createWordBattleState();
  const otherLane = (base.playerLane + 1) % base.laneCount;
  let state = addLetter(base, {
    value: "A",
    lane: otherLane,
    y: 330,
    speed: 100,
  });
  const result = advanceFallingLetters(state, 200, {
    boardHeight: 340,
    catchLine: 274,
  });
  assert.equal(result.events.length, 0);
  assert.equal(result.state.letters.length, 0);
  assert.equal(result.state.progressIndex, 0);
});

test("単語完成後は次のお題に進み、進捗と落下文字がリセットされる", () => {
  let state = createWordBattleState();
  for (const [index, value] of ["A", "P", "P", "L", "E"].entries()) {
    state = addLetter(state, { id: index + 1, value });
    state = collectLetter(state, index + 1).state;
  }
  const next = advanceToNextChallenge(state);
  assert.equal(getCurrentChallenge(next).word, "DOG");
  assert.equal(next.phase, WORD_BATTLE_PHASE.ACTIVE);
  assert.equal(next.progressIndex, 0);
  assert.equal(next.letters.length, 0);
  assert.equal(getExpectedLetter(next), "D");
});

test("完成後や未登録の文字IDでは状態が変わらない", () => {
  const state = createWordBattleState();
  assert.equal(collectLetter(state, 999).state, state);
  const complete = { ...state, phase: WORD_BATTLE_PHASE.WORD_COMPLETE };
  assert.equal(spawnFallingLetter(complete), complete);
  assert.equal(advanceToNextChallenge(state), state);
});

test("時間とレーンの不正な値を拒否する", () => {
  const state = createWordBattleState();
  assert.throws(() => movePlayer(state, 0), RangeError);
  assert.throws(() => setPlayerLane(state, 9), RangeError);
  assert.throws(() => advanceFallingLetters(state, -1), RangeError);
  assert.throws(() => spawnFallingLetter(state, { random: () => 1 }), RangeError);
});

test("同じフレームに取得ラインを越えた文字を複数拾わない", () => {
  const base = createWordBattleState();
  const lane = base.playerLane;
  let state = addLetter(base, {
    id: 1,
    value: "Z",
    lane,
    y: 260,
    speed: 100,
  });
  state = addLetter(state, {
    id: 2,
    value: "Y",
    lane,
    y: 265,
    speed: 100,
  });

  const result = advanceFallingLetters(state, 200, {
    boardHeight: 340,
    catchLine: 274,
  });

  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].type, "wrong");
  assert.equal(result.events[0].letter, "Y");
  assert.equal(result.state.mistakes, 1);
  assert.equal(result.state.letters.length, 1);
  assert.equal(result.state.letters[0].value, "Z");

  // Once a letter has passed the catch line, later frames cannot pick it up.
  const next = advanceFallingLetters(result.state, 200, {
    boardHeight: 340,
    catchLine: 274,
  });
  assert.equal(next.events.length, 0);
  assert.equal(next.state.mistakes, 1);
});

test("取得イベントには同じ文字を二重処理しないためのIDが付く", () => {
  const base = createWordBattleState();
  const state = addLetter(base, {
    id: 77,
    value: "Z",
    lane: base.playerLane,
    y: 260,
    speed: 100,
  });
  const result = advanceFallingLetters(state, 200, {
    boardHeight: 340,
    catchLine: 274,
  });
  assert.equal(result.events[0].eventId, "challenge-0-letter-77");
});


test("乱数関数がNaNや無限大を返した場合は拒否する", () => {
  const state = createWordBattleState();
  assert.throws(
    () => spawnFallingLetter(state, { random: () => Number.NaN }),
    RangeError,
  );
  assert.throws(
    () => spawnFallingLetter(state, { random: () => Number.POSITIVE_INFINITY }),
    RangeError,
  );
});


test("セーブした英単語進行を検証して正しく復元できる", () => {
  const state = createWordBattleState();
  assert.equal(isValidSavedWordBattleState(state), true);
  assert.deepEqual(restoreWordBattleState(state), state);

  const invalid = { ...state, playerLane: 99 };
  assert.equal(isValidSavedWordBattleState(invalid), false);
  assert.equal(restoreWordBattleState(invalid), null);
});


test("各キャラクターの基本技は3〜4文字の英単語を出題する", () => {
  const skills = [
    "gou-slash", "regen-drain-slash", "shadow-basic", "elemental-basic",
  ];
  for (const skillId of skills) {
    const selected = selectChallengeForSkill(createWordBattleState(), skillId, {
      skillLevel: 1, random: () => 0,
    });
    const challenge = getCurrentChallenge(selected);
    assert.ok(challenge.word.length >= 3 && challenge.word.length <= 4);
    assert.equal(challenge.difficulty, 1);
  }
  assert.throws(() => selectChallengeForSkill(createWordBattleState(), "unknown-skill"), RangeError);
});

test("スキル強化レベルを変えても出題単語の難易度は変わらない", () => {
  for (const skillId of ["gou-slash", "regen-drain-slash", "shadow-basic", "elemental-basic"]) {
    for (const skillLevel of [1, 3, 5]) {
      const selected = selectChallengeForSkill(createWordBattleState(), skillId, {
        skillLevel, random: () => 0.99,
      });
      const challenge = getCurrentChallenge(selected);
      assert.ok(challenge.word.length >= 3 && challenge.word.length <= 4);
      assert.equal(challenge.difficulty, 1);
    }
  }
});

test("元素術師の合成1つ目・2つ目は指定された難易度帯の単語を選ぶ", () => {
  const firstRange = { min: 1, max: 2 };
  const secondRange = { min: 3, max: 4 };

  assert.deepEqual(
    getSkillChallengeDifficulties("elemental-basic", { wordDifficultyRange: firstRange }),
    [1, 2],
  );
  assert.deepEqual(
    getSkillChallengeDifficulties("elemental-basic", { wordDifficultyRange: secondRange }),
    [3, 4],
  );
  for (const wordDifficultyRange of [firstRange, secondRange]) {
    const selected = selectChallengeForSkill(createWordBattleState(), "elemental-basic", {
      wordDifficultyRange,
      random: () => 0.5,
    });
    const challenge = getCurrentChallenge(selected);
    assert.ok(challenge.difficulty >= wordDifficultyRange.min);
    assert.ok(challenge.difficulty <= wordDifficultyRange.max);
    assert.ok(challenge.word.length >= (wordDifficultyRange.min === 1 ? 3 : 7));
    assert.ok(challenge.word.length <= (wordDifficultyRange.max === 2 ? 6 : 8));
  }
});

test("技の威力に応じて要求する単語レベルが高くなる", () => {
  const cases = [
    ["gou-slash", 1],
    ["gou-heavy-blow", 2],
    ["gou-break-army", 3],
    ["gou-collapse", 4],
    ["gou-overlord", 5],
    ["gou-heaven-one-flash", 5],
  ];
  for (const [skillId, expectedLevel] of cases) {
    const selected = selectChallengeForSkill(createWordBattleState(), skillId, {
      skillLevel: 1, random: () => 0,
    });
    assert.equal(getCurrentChallenge(selected).difficulty, expectedLevel, skillId);
  }
});

test("未登録のスキルは拒否するが、技レベルは出題難易度に影響しない", () => {
  const state = createWordBattleState();
  assert.throws(() => selectChallengeForSkill(state, "unknown-skill"), RangeError);
  const selected = selectChallengeForSkill(state, "gou-slash", { skillLevel: 6, random: () => 0 });
  assert.equal(getCurrentChallenge(selected).difficulty, 1);
});

test("5レーンに固定された文字が出て、必要な文字は1レーンだけに配置される", () => {
  const state = createWordBattleState();
  const wave = spawnLaneWave(state, { random: () => 0 });
  assert.equal(wave.letters.length, 5);
  assert.deepEqual(wave.letters.map((letter) => letter.lane), [0, 1, 2, 3, 4]);
  assert.equal(wave.letters.filter((letter) => letter.role === "needed").length, 1);
  assert.equal(wave.letters.filter((letter) => letter.value === "A").length, 1);
  assert.ok(wave.letters.every((letter) => letter.y === 0 && letter.speed === 0));
});

test("時間が経過しても5レーンの文字は位置も内容も変わらない", () => {
  const wave = spawnLaneWave(createWordBattleState(), { random: () => 0 });
  const afterTime = advanceLaneWave(wave, 10000, {
    boardHeight: 270, catchLine: 206, window: 42,
  });
  assert.equal(afterTime.state, wave);
  assert.equal(afterTime.expired, false);
  assert.deepEqual(afterTime.state.letters, wave.letters);
});

test("決定ボタンで選択中レーンの固定文字を1つ判定し、行全体を更新待ちにする", () => {
  let state = spawnLaneWave(createWordBattleState(), { random: () => 0 });
  state = { ...state, playerLane: 0 };
  assert.equal(canCollectCurrentLaneLetter(state), true);
  const result = collectCurrentLaneLetter(state);
  assert.equal(result.result, "correct");
  assert.equal(result.event.type, "correct");
  assert.equal(result.state.progressIndex, 1);
  assert.equal(result.state.letters.length, 0);

  const refreshed = spawnLaneWave(result.state, { random: () => 0 });
  assert.equal(refreshed.letters.length, 5);
  assert.equal(refreshed.letters.filter((letter) => letter.role === "needed")[0].value, "P");
});

test("間違えた文字と引っかけ1つだけを無効化し、文字の位置と並びを維持する", () => {
  let state = spawnLaneWave(createWordBattleState(), { random: () => 0 });
  const originalOrder = state.letters.map(({ lane, value }) => ({ lane, value }));
  const correctLetter = state.letters.find((letter) => letter.role === "needed");
  const wrongLetter = state.letters.find((letter) => letter.role === "distractor");
  state = { ...state, playerLane: wrongLetter.lane };

  const wrong = collectCurrentLaneLetter(state, { random: () => 0 });
  assert.equal(wrong.result, "wrong");
  assert.equal(wrong.event.type, "wrong");
  assert.equal(wrong.state.progressIndex, 0);
  assert.equal(wrong.state.mistakes, 1);
  assert.equal(wrong.state.letters.length, 5);
  assert.deepEqual(
    wrong.state.letters.map(({ lane, value }) => ({ lane, value })),
    originalOrder,
  );

  const disabled = wrong.state.letters.filter((letter) => letter.disabled === true);
  assert.equal(disabled.length, 2);
  assert.ok(disabled.some((letter) => letter.id === wrongLetter.id));
  assert.ok(disabled.some((letter) => letter.id !== wrongLetter.id && letter.role === "distractor"));
  assert.equal(correctLetter.disabled, undefined);
  assert.equal(wrong.state.letters.find((letter) => letter.id === correctLetter.id).disabled, undefined);
  assert.equal(wrong.state.letters.filter((letter) => letter.disabled !== true).length, 3);

  const blocked = collectCurrentLaneLetter(wrong.state);
  assert.equal(blocked.result, "disabled");
  assert.equal(blocked.event, null);
  assert.equal(blocked.state, wrong.state);
  const directBlocked = collectLetter(wrong.state, disabled[0].id);
  assert.equal(directBlocked.result, "ignored");
  assert.equal(directBlocked.state, wrong.state);

  const correctTry = collectCurrentLaneLetter(
    { ...wrong.state, playerLane: correctLetter.lane },
  );
  assert.equal(correctTry.result, "correct");
  assert.equal(correctTry.state.progressIndex, 1);
  assert.equal(correctTry.state.letters.length, 0);
  const refreshed = spawnLaneWave(correctTry.state, { random: () => 0 });
  assert.equal(refreshed.letters.length, 5);
  assert.equal(refreshed.letters.find((letter) => letter.role === "needed").value, "P");
});

test("選択中レーンに文字がない場合は何も消費しない", () => {
  const state = { ...createWordBattleState(), letters: [] };
  const result = collectCurrentLaneLetter(state);
  assert.equal(result.result, "waiting");
  assert.equal(result.state, state);
  assert.equal(result.event, null);
});

test("轟剣士の基本斬撃は3〜4文字の単語を選ぶ", () => {
  const selected = selectChallengeForSkill(createWordBattleState(), "gou-slash", {
    skillLevel: 5,
    random: () => 0,
  });
  const challenge = getCurrentChallenge(selected);
  assert.ok(challenge.word.length >= 3 && challenge.word.length <= 4);
});


test("轟剣士の溜め技・必殺技は技ごとの文字数範囲を選ぶ", () => {
  const charge = selectChallengeForSkill(createWordBattleState(), "gou-focus", {
    skillLevel: 1, random: () => 0,
  });
  assert.ok(getCurrentChallenge(charge).word.length >= 3 && getCurrentChallenge(charge).word.length <= 4);
  const finisher = selectChallengeForSkill(createWordBattleState(), "gou-heaven-one-flash", {
    skillLevel: 1, random: () => 0,
  });
  assert.ok(getCurrentChallenge(finisher).word.length >= 7 && getCurrentChallenge(finisher).word.length <= 14);
});


test("選択・スペル入力・文脈モードは同じ技の単語長と階層の制限を守る", () => {
  for (const floor of [1, 6, 11]) {
    const band = getTarget1400RangeForFloor(floor);
    const contextCount = getSkillChallengeCount("gou-slash", {
      floor,
      learningMode: WORD_LEARNING_MODE.CONTEXT,
    });
    assert.ok(contextCount > 0);
    assert.equal(
      getSkillChallengeCount("gou-slash", { floor, learningMode: WORD_LEARNING_MODE.SPELLING }),
      getSkillChallengeCount("gou-slash", { floor, learningMode: WORD_LEARNING_MODE.CHOICE }),
    );
    const selected = selectChallengeForSkill(createWordBattleState(), "gou-slash", {
      floor,
      learningMode: WORD_LEARNING_MODE.CONTEXT,
      random: () => 0,
    });
    const challenge = getCurrentChallenge(selected);
    assert.equal(selected.learningMode, WORD_LEARNING_MODE.CONTEXT);
    assert.ok(challenge.word.length >= 3 && challenge.word.length <= 4);
    assert.ok(challenge.targetNumber >= band.min && challenge.targetNumber <= band.max);
    assert.ok(getContextSentencePrompt(challenge).includes("＿＿＿"));
  }
});

test("長い技にも例文付きの単語があり、文脈モードでは空欄のある英文を返す", () => {
  assert.ok(getSkillChallengeCount("gou-heaven-one-flash", {
    floor: 1,
    learningMode: WORD_LEARNING_MODE.CONTEXT,
  }) > 0);
  const selected = selectChallengeForSkill(createWordBattleState(), "gou-heaven-one-flash", {
    floor: 1,
    learningMode: WORD_LEARNING_MODE.CONTEXT,
    random: () => 0,
  });
  const challenge = getCurrentChallenge(selected);
  assert.ok(challenge.word.length >= 7 && challenge.word.length <= 14);
  assert.ok(getContextSentencePrompt(challenge));
  assert.equal(
    selectChallengeForSkill(createWordBattleState(), "gou-heaven-one-flash", {
      floor: 1,
      learningMode: WORD_LEARNING_MODE.SPELLING,
      random: () => 0,
    }).learningMode,
    WORD_LEARNING_MODE.SPELLING,
  );
});

test("学習モードはセーブから復元でき、旧セーブは選択モードとして扱う", () => {
  const contextState = createWordBattleState({
    learningMode: WORD_LEARNING_MODE.CONTEXT,
  });
  assert.equal(isValidSavedWordBattleState(contextState), true);
  assert.equal(
    restoreWordBattleState(contextState).learningMode,
    WORD_LEARNING_MODE.CONTEXT,
  );

  const legacyState = { ...createWordBattleState() };
  delete legacyState.learningMode;
  assert.equal(isValidSavedWordBattleState(legacyState), true);
  assert.equal(
    restoreWordBattleState(legacyState).learningMode,
    WORD_LEARNING_MODE.CHOICE,
  );
  assert.equal(
    isValidSavedWordBattleState({ ...contextState, learningMode: "unknown" }),
    false,
  );
  assert.throws(() => createWordBattleState({ learningMode: "unknown" }), RangeError);
});

test("上級選択モードでは誤答後も選択肢が減らず、何度でも選び直せる", () => {
  let state = spawnLaneWave(createWordBattleState(), { random: () => 0.2 });
  const initialLetterCount = state.letters.length;
  const wrongLane = state.letters.find((letter) => letter.role === "distractor").lane;
  state = setPlayerLane(state, wrongLane);
  const result = collectCurrentLaneLetter(state, {
    random: () => 0,
    eliminateDistractors: false,
  });

  assert.equal(result.event.type, "wrong");
  assert.equal(result.state.letters.length, initialLetterCount);
  assert.equal(result.state.letters.some((letter) => letter.disabled === true), false);
  assert.equal(result.state.mistakes, 1);
});

test("選択肢を維持する設定にはbooleanのみ指定できる", () => {
  const state = spawnLaneWave(createWordBattleState(), { random: () => 0.2 });
  assert.throws(
    () => collectCurrentLaneLetter(state, { eliminateDistractors: "false" }),
    TypeError,
  );
});


test("技の戦闘予測に使う難易度候補は階層と出題方式に合った重複なしの一覧になる", () => {
  const choice = getSkillChallengeDifficulties("gou-slash", {
    floor: 1,
    learningMode: WORD_LEARNING_MODE.CHOICE,
  });
  const context = getSkillChallengeDifficulties("gou-slash", {
    floor: 1,
    learningMode: WORD_LEARNING_MODE.CONTEXT,
  });

  assert.ok(choice.length > 0);
  assert.deepEqual(choice, [...new Set(choice)].sort((a, b) => a - b));
  assert.ok(choice.every((level) => Number.isInteger(level) && level >= 1 && level <= 5));
  assert.ok(context.every((level) => choice.includes(level)));
  assert.deepEqual(getSkillChallengeDifficulties("missing-skill"), []);
});
