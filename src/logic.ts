import type { Category, Difficulty } from "./data";
export type Attempt = {
  id: string;
  at: string;
  playerId: string;
  stage: number;
  category: Category;
  concept: string;
  questionId: string;
  correct: boolean;
  mode: "practice" | "assessment" | "league";
};
export type Result = {
  id: string;
  stage: number;
  at: string;
  score: number;
  stars: number;
  correct: number;
  total: number;
  errors: number;
  seconds: number;
  review: string[];
  difficulty: Difficulty;
};
export type Assessment = {
  id: string;
  kind: "pre" | "post";
  at: string;
  answers: number[];
  correct: number;
  total: number;
};
export type Player = {
  id: string;
  nickname: string;
  avatar: number;
  createdAt: string;
  results: Result[];
  assessments: Assessment[];
};
export type Team = {
  name: string;
  members: number;
  score: number;
  completed: number;
  reasons: { round: number; text: string; points: number; max: number }[];
};
export type Match = {
  id: string;
  at: string;
  teams: Team[];
  rounds: number;
  difficulty: Difficulty;
  questionsPerRound: number;
  secondsPerQuestion: number;
};
export type Model = {
  version: 1;
  currentId: string | null;
  players: Player[];
  attempts: Attempt[];
  matches: Match[];
  settings: { sound: boolean; reduced: boolean; explore: boolean; projection?: boolean };
};
export const KEY = "human-lab-v1";
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const emptyModel = (): Model => ({
  version: 1,
  currentId: null,
  players: [],
  attempts: [],
  matches: [],
  settings: {
    sound: false,
    reduced:
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    explore: false,
    projection: false,
  },
});
export function accuracy(correct: number, total: number) {
  return total > 0 ? Math.round((100 * correct) / total) : 0;
}
export function starsFor(score: number) {
  return score >= 90 ? 3 : score >= 70 ? 2 : 1;
}
export function completedStages(player?: Player) {
  return new Set(player?.results.map((r) => r.stage) ?? []);
}
export function bestResult(player: Player | undefined, stage: number) {
  return player?.results
    .filter((r) => r.stage === stage)
    .sort((a, b) => b.score - a.score || a.seconds - b.seconds)[0];
}
export function canPlay(
  stage: number,
  player: Player | undefined,
  explore: boolean,
) {
  return (
    stage === 1 ||
    stage === 5 ||
    explore ||
    completedStages(player).has(stage - 1)
  );
}
export function certified(player?: Player) {
  const done = completedStages(player);
  return [1, 2, 3, 4].every((i) => done.has(i));
}
export function reviewConcepts(attempts: Attempt[], playerId?: string) {
  const map = new Map<string, { wrong: number; total: number }>();
  attempts
    .filter(
      (a) => (!playerId || a.playerId === playerId) && a.mode === "practice",
    )
    .forEach((a) => {
      const row = map.get(a.concept) ?? { wrong: 0, total: 0 };
      row.total++;
      if (!a.correct) row.wrong++;
      map.set(a.concept, row);
    });
  return [...map.entries()]
    .map(([concept, v]) => ({ concept, ...v }))
    .filter((r) => r.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong);
}
export function makeResult(
  stage: number,
  correct: number,
  total: number,
  seconds: number,
  review: string[],
  difficulty: Difficulty,
): Result {
  const score = accuracy(correct, total);
  return {
    id: uid(),
    stage,
    at: new Date().toISOString(),
    score,
    stars: starsFor(score),
    correct,
    total,
    errors: total - correct,
    seconds,
    review: [...new Set(review)],
    difficulty,
  };
}
export function validateModel(value: unknown): value is Model {
  if (!value || typeof value !== "object") return false;
  const m = value as Model;
  if (
    m.version !== 1 ||
    !Array.isArray(m.players) ||
    !Array.isArray(m.attempts) ||
    !Array.isArray(m.matches) ||
    !m.settings ||
    !["sound", "reduced", "explore"].every(
      (k) => typeof m.settings[k as keyof Model["settings"]] === "boolean",
    )
  )
    return false;
  if (m.settings.projection !== undefined && typeof m.settings.projection !== "boolean") return false;
  if (
    m.players.length > 300 ||
    m.attempts.length > 100000 ||
    m.matches.length > 1000
  )
    return false;
  const validDate = (v: unknown) =>
    typeof v === "string" && Number.isFinite(Date.parse(v));
  const num = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) && v >= 0;
  const str = (v: unknown) => typeof v === "string" && v.length <= 1000;
  if (
    !m.players.every(
      (p) =>
        str(p.id) &&
        str(p.nickname) &&
        p.nickname.trim().length > 0 &&
        p.nickname.length <= 16 &&
        Number.isInteger(p.avatar) &&
        p.avatar >= 0 &&
        p.avatar < 6 &&
        validDate(p.createdAt) &&
        Array.isArray(p.results) &&
        p.results.every(
          (r) =>
            str(r.id) &&
            [1, 2, 3, 4, 5].includes(r.stage) &&
            validDate(r.at) &&
            num(r.score) &&
            r.score <= 100 &&
            [1, 2, 3].includes(r.stars) &&
            num(r.correct) &&
            num(r.total) &&
            r.total > 0 &&
            r.correct <= r.total &&
            r.errors === r.total - r.correct &&
            r.score === accuracy(r.correct, r.total) &&
            r.stars === starsFor(r.score) &&
            num(r.seconds) &&
            ["easy", "medium", "hard"].includes(r.difficulty) &&
            Array.isArray(r.review) &&
            r.review.every(str),
        ) &&
        Array.isArray(p.assessments) &&
        p.assessments.every(
          (a) =>
            str(a.id) &&
            ["pre", "post"].includes(a.kind) &&
            validDate(a.at) &&
            a.total === 10 &&
            num(a.correct) &&
            a.correct <= 10 &&
            Array.isArray(a.answers) &&
            a.answers.length === 10 &&
            a.answers.every((v) => Number.isInteger(v) && v >= 0 && v <= 3),
        ),
    )
  )
    return false;
  if (new Set(m.players.map((p) => p.id)).size !== m.players.length)
    return false;
  if (m.currentId !== null && !m.players.some((p) => p.id === m.currentId))
    return false;
  if (
    !m.attempts.every(
      (a) =>
        str(a.id) &&
        str(a.playerId) &&
        validDate(a.at) &&
        Number.isInteger(a.stage) &&
        a.stage >= 0 &&
        a.stage <= 5 &&
        ["organ", "bone", "system", "scenario"].includes(a.category) &&
        str(a.concept) &&
        str(a.questionId) &&
        typeof a.correct === "boolean" &&
        ["practice", "assessment", "league"].includes(a.mode),
    )
  )
    return false;
  if (
    !m.matches.every(
      (x) =>
        str(x.id) &&
        validDate(x.at) &&
        num(x.rounds) &&
        ["easy", "medium", "hard"].includes(x.difficulty) &&
        num(x.questionsPerRound) &&
        num(x.secondsPerQuestion) &&
        Array.isArray(x.teams) &&
        x.teams.every(
          (t) =>
            str(t.name) &&
            num(t.members) &&
            num(t.score) &&
            num(t.completed) &&
            Array.isArray(t.reasons) &&
            t.reasons.every(
              (r) =>
                num(r.round) &&
                str(r.text) &&
                num(r.points) &&
                num(r.max) &&
                r.points <= r.max,
            ),
        ),
    )
  )
    return false;
  return true;
}
export function loadModel(): { model: Model; warning: string } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { model: emptyModel(), warning: "" };
    const v = JSON.parse(raw);
    if (!validateModel(v)) throw Error();
    return { model: v, warning: "" };
  } catch {
    return {
      model: emptyModel(),
      warning: "無法讀取先前資料。原資料仍留在本機，請先匯出備份或聯絡教師。",
    };
  }
}
export function mergeModels(base: Model, incoming: Model): Model {
  const unique = <T extends { id: string }>(a: T[], b: T[]) => [
    ...a,
    ...b.filter((x) => !a.some((y) => y.id === x.id)),
  ];
  return {
    ...base,
    players: unique(base.players, incoming.players).map((p) => {
      const source = incoming.players.find((x) => x.id === p.id);
      return source
        ? {
            ...p,
            results: unique(p.results, source.results),
            assessments: unique(p.assessments, source.assessments),
          }
        : p;
    }),
    attempts: unique(base.attempts, incoming.attempts),
    matches: unique(base.matches, incoming.matches),
  };
}
export function saveModel(m: Model) {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
    return true;
  } catch {
    return false;
  }
}
export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}
export function csvCell(value: unknown) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function attemptsCSV(model: Model) {
  const headers = [
    "時間",
    "玩家暱稱／隊伍",
    "關卡",
    "類別",
    "概念",
    "題目代碼",
    "是否正確",
    "紀錄類型",
  ];
  return (
    "\uFEFF" +
    [
      headers,
      ...model.attempts.map((a) => [
        a.at,
        model.players.find((p) => p.id === a.playerId)?.nickname ?? a.playerId,
        a.stage,
        a.category,
        a.concept,
        a.questionId,
        a.correct ? "正確" : "錯誤",
        a.mode,
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n")
  );
}
export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function scrambled<T>(items: T[]): T[] {
  const shuffled = shuffle(items);
  return shuffled.every((x, i) => x === items[i])
    ? [...items.slice(1), items[0]]
    : shuffled;
}
export function orderCorrect(actual: string[], expected: string[]) {
  return (
    actual.length === expected.length &&
    actual.every((id, i) => id === expected[i])
  );
}
