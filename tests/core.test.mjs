import test from "node:test";
import assert from "node:assert/strict";
import {
  accuracy,
  starsFor,
  makeResult,
  emptyModel,
  validateModel,
  canPlay,
  certified,
  bestResult,
  csvCell,
  attemptsCSV,
  scrambled,
  orderCorrect,
  mergeModels,
} from "../src/logic.ts";
import {
  organs,
  bones,
  relays,
  pretest,
  posttest,
  scenarios,
} from "../src/data.ts";
test("front-view anatomy uses the model’s right and left, including posterior kidneys", () => {
  assert.ok(organs.find((p) => p.id === "liver").x < 180);
  assert.ok(organs.find((p) => p.id === "stomach").x > 180);
  assert.ok(organs.find((p) => p.id === "heart").x > 180);
  assert.ok(organs.find((p) => p.id === "kidneys").position.includes("後腹部"));
});
test("no data produces no invented accuracy", () =>
  assert.equal(accuracy(0, 0), 0));
test("accuracy includes incorrect retries and is rounded", () =>
  assert.equal(accuracy(10, 14), 71));
test("stars depend on accuracy rather than speed", () => {
  assert.equal(starsFor(90), 3);
  assert.equal(starsFor(89), 2);
  assert.equal(starsFor(70), 2);
  assert.equal(starsFor(69), 1);
  assert.equal(starsFor(0), 1);
});
test("results retain real attempts, errors, and unique review concepts", () => {
  const r = makeResult(1, 10, 14, 54, ["大腦", "大腦", "小腸"], "easy");
  assert.equal(r.errors, 4);
  assert.equal(r.score, 71);
  assert.equal(r.stars, 2);
  assert.deepEqual(r.review, ["大腦", "小腸"]);
});
test("empty model validates, and invalid backup is rejected", () => {
  assert.ok(validateModel(emptyModel()));
  for (const m of [
    {},
    null,
    { ...emptyModel(), version: 2 },
    { ...emptyModel(), currentId: "missing" },
    { ...emptyModel(), settings: {} },
  ])
    assert.equal(validateModel(m), false);
});
const player = () => ({
  id: "test-player",
  nickname: "測試玩家",
  avatar: 0,
  createdAt: new Date().toISOString(),
  results: [],
  assessments: [],
});
test("only preceding actual completion unlocks the next main mission", () => {
  const p = player();
  assert.equal(canPlay(1, p, false), true);
  assert.equal(canPlay(2, p, false), false);
  p.results.push(makeResult(1, 9, 9, 100, [], "easy"));
  assert.equal(canPlay(2, p, false), true);
  assert.equal(canPlay(3, p, false), false);
});
test("teacher exploration unlocks content without certifying completion", () => {
  const p = player();
  assert.equal(canPlay(4, p, true), true);
  assert.equal(certified(p), false);
});
test("all four distinct main missions are necessary for certification", () => {
  const p = player();
  p.results = [1, 1, 2, 3, 5].map((n) => makeResult(n, 1, 1, 1, [], "easy"));
  assert.equal(certified(p), false);
  p.results.push(makeResult(4, 1, 1, 1, [], "easy"));
  assert.equal(certified(p), true);
});
test("best result prioritizes accuracy, then time", () => {
  const p = player();
  p.results = [
    makeResult(1, 9, 10, 20, [], "easy"),
    makeResult(1, 10, 10, 100, [], "easy"),
  ];
  assert.equal(bestResult(p, 1).score, 100);
});
test("backup cannot contain impossible scoring or duplicate players", () => {
  const p = player();
  p.results = [makeResult(1, 1, 1, 2, [], "easy")];
  const m = { ...emptyModel(), players: [p], currentId: p.id };
  assert.ok(validateModel(m));
  p.results[0].score = 80;
  assert.equal(validateModel(m), false);
  p.results[0].score = 100;
  m.players = [p, p];
  assert.equal(validateModel(m), false);
});
test("CSV output quotes commas and guards formula injection", () => {
  assert.equal(csvCell("a,b"), '"a,b"');
  assert.equal(csvCell("=1+2"), '"\'=1+2"');
  assert.equal(csvCell('x"y'), '"x""y"');
  assert.ok(attemptsCSV(emptyModel()).startsWith("\uFEFF"));
});
test("sorting rejects reversed order, omissions, and duplicates", () => {
  const correct = relays[0].items.map((i) => i.id);
  assert.ok(orderCorrect(correct, correct));
  assert.equal(orderCorrect([...correct].reverse(), correct), false);
  assert.equal(orderCorrect(correct.slice(1), correct), false);
  assert.equal(
    orderCorrect(
      correct.map(() => correct[0]),
      correct,
    ),
    false,
  );
});
test("relay begins scrambled and retains every item", () => {
  const source = relays[0].items;
  for (let i = 0; i < 30; i++) {
    const result = scrambled(source);
    assert.notDeepEqual(result, source);
    assert.equal(new Set(result.map((x) => x.id)).size, source.length);
  }
});
test("scientific routes contain the expected digestive and respiratory order", () => {
  assert.deepEqual(
    relays[0].items.map((x) => x.label),
    ["口腔", "咽", "食道", "胃", "小腸", "大腸", "直腸", "肛門"],
  );
  assert.deepEqual(
    relays[1].items.map((x) => x.label),
    ["鼻腔", "咽", "喉", "氣管", "支氣管", "肺內較細的氣道", "肺泡"],
  );
});
test("question bank has unique IDs, valid answer indexes, explanations, and parallel pre/post concepts", () => {
  assert.equal(pretest.length, 10);
  assert.equal(posttest.length, 10);
  assert.equal(scenarios.length, 6);
  const qs = [...pretest, ...posttest, ...scenarios];
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
  for (const q of qs) {
    assert.ok(q.answer >= 0 && q.answer < q.options.length);
    assert.ok(q.explanation.length > 10);
    assert.ok(q.hint.length > 5);
  }
  assert.deepEqual(
    pretest.map((q) => q.concept),
    posttest.map((q) => q.concept),
  );
  for (const s of scenarios)
    assert.ok(s.reasonAnswer >= 0 && s.reasonAnswer < s.reasonOptions.length);
});
test("content includes eight organs and nine bone groups with unique placement targets", () => {
  assert.equal(organs.length, 8);
  assert.equal(bones.length, 9);
  for (const list of [organs, bones]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    assert.ok(
      list.every(
        (p) =>
          p.hints.length === 3 && p.x > 0 && p.y > 0 && p.function.length > 0,
      ),
    );
  }
});

test("manual record merge is idempotent and preserves local settings", () => {
  const base = emptyModel();
  const p = player();
  p.results = [makeResult(1, 9, 9, 10, [], "easy")];
  base.players = [p];
  base.currentId = p.id;
  const incoming = structuredClone(base);
  incoming.settings.explore = true;
  incoming.players[0].results.push(makeResult(2, 12, 12, 20, [], "easy"));
  const once = mergeModels(base, incoming),
    twice = mergeModels(once, incoming);
  assert.equal(twice.players.length, 1);
  assert.equal(twice.players[0].results.length, 2);
  assert.equal(twice.settings.explore, false);
  assert.equal(twice.currentId, p.id);
  assert.ok(validateModel(twice));
});

test("paired bone hit regions reject empty torso and gaps between legs", async () => {
  const { targetAtPoint } = await import('../src/interaction.ts');
  assert.notEqual(targetAtPoint(180, 250, true), 'humerus');
  assert.notEqual(targetAtPoint(180, 300, true), 'forearm');
  assert.equal(targetAtPoint(180, 410, true), null);
  assert.equal(targetAtPoint(110, 200, true), 'humerus');
  assert.equal(targetAtPoint(250, 200, true), 'humerus');
  assert.equal(targetAtPoint(98, 310, true), 'forearm');
  assert.equal(targetAtPoint(262, 310, true), 'forearm');
  assert.equal(targetAtPoint(160, 410, true), 'femur');
  assert.equal(targetAtPoint(200, 410, true), 'femur');
});
test("overlapping chest and intestinal targets keep anatomical distinctions", async () => {
  const { targetAtPoint } = await import('../src/interaction.ts');
  assert.equal(targetAtPoint(180, 170, true), 'sternum');
  assert.equal(targetAtPoint(150, 170, true), 'ribs');
  assert.equal(targetAtPoint(180, 250, true), 'spine');
  assert.equal(targetAtPoint(190, 185, false), 'heart');
  assert.equal(targetAtPoint(145, 165, false), 'lungs');
  assert.equal(targetAtPoint(180, 310, false), 'small');
  assert.equal(targetAtPoint(143, 310, false), 'large');
  assert.equal(targetAtPoint(-1, 310, false), null);
  assert.equal(targetAtPoint(NaN, 310, false), null);
});
test("projection preference remains compatible with existing v1 learning records", () => {
  const old = emptyModel();
  delete old.settings.projection;
  assert.ok(validateModel(old));
  assert.ok(validateModel({...old, settings:{...old.settings, projection:true}}));
  assert.equal(validateModel({...old, settings:{...old.settings, projection:'yes'}}), false);
});
