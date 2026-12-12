import {useImmersive} from './useImmersive';
import {CourseReturn} from './classroomBridgeUI';
import { useKnowledge } from './knowledgeContext';
import { recommendations, type Topic } from './knowledgeData';
import { useEffect, useRef, useState } from "react";
import { useLeaveGuard } from "./navigation";
import { organs, bones, relays, scenarios, type Difficulty } from "./data";
import { Anatomy, PartIcon } from "./art";
import { usePlayer, useStore } from "./store";
import {
  accuracy,
  formatTime,
  makeResult,
  orderCorrect,
  scrambled,
  uid,
  type Team,
} from "./logic";
import { Button, Empty, Icon, Modal, Progress, playTone, KnowledgeButton } from "./ui";
const roundNames = ["器官定位", "骨骼拼裝", "系統排序", "生活推理"];
const roundScores = [10, 10, 15, 20];
export function League({ go }: { go: (p: string) => void }) {
  const { model, attempt, complete, match } = useStore();
  const player = usePlayer();
  const knowledgeOpen = Boolean(useKnowledge().topic);
  const [phase, setPhase] = useState<"setup" | "playing" | "finished">("setup"),
    [teamCount, setTeamCount] = useState(2),
    [names, setNames] = useState([
      "青綠修復隊",
      "珊瑚探索隊",
      "星際研究隊",
      "骨骼工程隊",
      "氧氣聯盟",
      "細胞探險隊",
    ]),
    [members, setMembers] = useState(3),
    [difficulty, setDifficulty] = useState<Difficulty>("easy"),
    [perRound, setPerRound] = useState(1),
    [limit, setLimit] = useState(90),
    [teams, setTeams] = useState<Team[]>([]),
    [turn, setTurn] = useState(0),
    [paused, setPaused] = useState(false),
    [endConfirm, setEndConfirm] = useState(false),
    [remaining, setRemaining] = useState(90),
    [answered, setAnswered] = useState<boolean | null>(null),
    [explanation, setExplanation] = useState(""),
    [reason, setReason] = useState(""),
    [teacherPoints, setTeacherPoints] = useState(0),
    [error, setError] = useState(""),
    [order, setOrder] = useState(() => scrambled(relays[0].items)),
    [selected, setSelected] = useState<number | null>(null),
    [fullFinish, setFullFinish] = useState(false);
  const view=useImmersive(phase==="playing");
  const counts = useRef({ correct: 0, total: 0, seconds: 0 });
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [turn, phase]);
  useLeaveGuard(phase === "playing");
  useEffect(() => {
    const hide = () => { if (document.hidden && phase === "playing") setPaused(true); };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [phase]);
  const totalTurns = teamCount * perRound * 4,
    round = Math.min(3, Math.floor(turn / (teamCount * perRound))),
    teamIndex = turn % teamCount,
    questionIndex = Math.floor(turn / teamCount) % perRound;
  const part = (round === 0 ? organs : bones)[
    (questionIndex * 3 + teamIndex * 2 + (difficulty === "hard" ? 1 : 0)) %
      (round === 0 ? organs.length : bones.length)
  ];
  const relay = relays[questionIndex % 3];
  const scenario =
    scenarios[(questionIndex * 2 + teamIndex) % scenarios.length];
  const knowledgeTopic: Topic = round <= 1 ? {kind:'entity',id:part.id} : round === 2 ? {kind:'system',id:['digestive','respiratory','circulatory'][questionIndex % 3]} : recommendations([scenario.concept],4)[0] ?? {kind:'system',id:'circulatory'};
  const evaluate = (
    correct: boolean,
    detail: string,
    concept: string,
    id: string,
  ) => {
    if (answered !== null || paused || knowledgeOpen || phase !== "playing") return;
    setAnswered(correct);
    setExplanation(detail);
    counts.current.total++;
    if (correct) counts.current.correct++;
    attempt(
      5,
      round === 0
        ? "organ"
        : round === 1
          ? "bone"
          : round === 2
            ? "system"
            : "scenario",
      concept,
      `league-${id}`,
      correct,
      "league",
      `隊伍：${teams[teamIndex].name}`,
    );
    playTone(correct, model.settings.sound);
    setTeams((prev) =>
      prev.map((t, i) =>
        i === teamIndex
          ? {
              ...t,
              score: t.score + (correct ? roundScores[round] : 0),
              completed: t.completed + 1,
            }
          : t,
      ),
    );
  };
  const evaluation = useRef(evaluate);
  evaluation.current = evaluate;
  useEffect(() => {
    if (phase !== "playing" || paused || knowledgeOpen || answered !== null) return;
    const id = setInterval(() => {
      counts.current.seconds++;
      if (limit) setRemaining((v) => Math.max(0, v - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, paused, knowledgeOpen, answered, turn, limit]);
  useEffect(() => {
    if (phase === "playing" && !paused && !knowledgeOpen && limit && remaining === 0 && answered === null)
      evaluation.current(
        false,
        "作答時間結束。請和老師討論這一題的科學概念，再進入下一題。",
        round === 0 || round === 1 ? `${part.name}的位置` : roundNames[round],
        `timeout-${turn}`,
      );
  }, [remaining, phase, answered, limit, paused, knowledgeOpen]);
  const start = () => {
    const n = names.slice(0, teamCount).map((v) => v.trim());
    if (n.some((v) => !v) || new Set(n).size !== n.length) {
      setError("請為每隊設定不同的隊名。");
      return;
    }
    setTeams(
      n.map((name) => ({ name, members, score: 0, completed: 0, reasons: [] })),
    );
    setError("");
    setTurn(0);
    setAnswered(null);
    setExplanation("");
    setReason("");
    setTeacherPoints(0);
    setSelected(null);
    setPaused(false);
    setFullFinish(false);
    counts.current = { correct: 0, total: 0, seconds: 0 };
    setRemaining(limit);
    setOrder(scrambled(relays[0].items));
    setPhase("playing");
  };
  const saveEnd = (updated: Team[], finished: boolean) => {
    match({
      id: uid(),
      at: new Date().toISOString(),
      teams: updated,
      rounds: finished ? 4 : round,
      difficulty,
      questionsPerRound: perRound,
      secondsPerQuestion: limit,
    });
    if (finished)
      complete(
        makeResult(
          5,
          counts.current.correct,
          counts.current.total,
          counts.current.seconds,
          [],
          difficulty,
        ),
      );
    setTeams(updated);
    setFullFinish(finished);
    setPhase("finished");
    setPaused(false);
    setEndConfirm(false);
  };
  const advance = () => {
    if (teacherPoints > 0 && !reason.trim()) {
      setError("請先記錄科學理由，才能給予理由分數。");
      return;
    }
    const updated = teams.map((t, i) =>
      i === teamIndex
        ? {
            ...t,
            score: t.score + teacherPoints,
            reasons: [
              ...t.reasons,
              {
                round: round + 1,
                text: reason.trim(),
                points: teacherPoints,
                max: 5,
              },
            ],
          }
        : t,
    );
    setTeams(updated);
    setError("");
    if (turn + 1 === totalTurns) {
      saveEnd(updated, true);
      return;
    }
    const next = turn + 1;
    setTurn(next);
    setAnswered(null);
    setExplanation("");
    setReason("");
    setTeacherPoints(0);
    setSelected(null);
    setRemaining(limit);
    const nextQ = Math.floor(next / teamCount) % perRound;
    setOrder(scrambled(relays[nextQ % 3].items));
  };
  const move = (i: number, offset: number) =>
    setOrder((prev) => {
      const to = i + offset;
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[to]] = [next[to], next[i]];
      return next;
    });
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const board = (
    <div className="card scoreboard">
      <div className="card-heading">
        <h2>
          <Icon name="award" />
          {phase === "finished" ? "本場最終成績" : "同機即時積分"}
        </h2>
        <span className="pill">真實作答計分</span>
      </div>
      {teams.length ? (
        <div className="scoreboard-rows">
          {sorted.map((t, i) => (
            <div
              key={t.name}
              className={
                teams[teamIndex]?.name === t.name && phase === "playing"
                  ? "active"
                  : ""
              }
            >
              <span className="rank">
                {i > 0 && sorted[i - 1].score === t.score ? "＝" : i + 1}
              </span>
              <div>
                <strong>{t.name}</strong>
                <small>
                  {t.members} 位組員 · 已完成 {t.completed} 題
                </small>
              </div>
              <strong className="team-score">
                {t.score}
                <small>分</small>
              </strong>
            </div>
          ))}
        </div>
      ) : (
        <Empty text="開始比賽後顯示實際隊伍積分" />
      )}
      <p className="small muted">
        依答案與科學理由計分。時間只控制回合長度，不提供速度加分。
      </p>
    </div>
  );
  return (
    <section className={view.immersive?"league-activity immersive-game":"league-activity"}>
      {phase==="playing"&&<div className="league-view-tools"><CourseReturn go={go}/><button className="mode-switch" aria-pressed={view.immersive} onClick={view.toggle}>{view.immersive?"切回教學閱讀":"切換沉浸操作"}</button></div>}
      <div className="page-heading">
        <div>
          <div className="eyebrow">修復任務 05 ／ REPAIR ALLIANCE</div>
          <h1>人體修復聯盟賽</h1>
          <p>一臺裝置、一起討論。讓每個人的科學理由都被聽見。</p>
        </div>
        <span className="pill lavender">
          <Icon name="monitor" size={16} />
          同機輪流競賽
        </span>
      </div>
      <div className="notice">
        <Icon name="users" />
        <p>
          <strong>這是同機小組版本。</strong>
          教師操作同一臺裝置，各隊輪流討論作答。尚未提供跨裝置房間代碼與即時連線；沒有模擬對手或假排行榜。
        </p>
      </div>
      {phase === "setup" ? (
        <div className="league-grid">
          <section className="card league-setup">
            <span className="eyebrow">CLASSROOM CONTROL</span>
            <h2>建立課堂聯盟賽</h2>
            <p className="muted">
              四回合依序整合器官、骨骼、系統與生活推理。{player?.nickname}{" "}
              將擔任本機小組代表；完整賽事結束才會記錄第五關完成。
            </p>
            <div className="form-grid">
              <label>
                隊伍數量
                <select
                  value={teamCount}
                  onChange={(e) => setTeamCount(Number(e.target.value))}
                >
                  {[2, 3, 4, 5, 6].map((v) => (
                    <option key={v} value={v}>
                      {v} 隊
                    </option>
                  ))}
                </select>
              </label>
              <label>
                每隊人數
                <select
                  value={members}
                  onChange={(e) => setMembers(Number(e.target.value))}
                >
                  <option value={3}>3 人</option>
                  <option value={4}>4 人</option>
                </select>
              </label>
              <label>
                難度
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                >
                  <option value="easy">初級：有名稱與輪廓</option>
                  <option value="medium">中級：減少位置提示</option>
                  <option value="hard">高級：從功能辨認</option>
                </select>
              </label>
              <label>
                每隊每回合題數
                <select
                  value={perRound}
                  onChange={(e) => setPerRound(Number(e.target.value))}
                >
                  {[1, 2, 3].map((v) => (
                    <option key={v} value={v}>
                      {v} 題（每隊共 {v * 4} 題）
                    </option>
                  ))}
                </select>
              </label>
              <label>
                每題討論時間
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                >
                  <option value={0}>不限時</option>
                  {[30, 60, 90, 120, 180].map((v) => (
                    <option key={v} value={v}>
                      {v} 秒
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="team-name-inputs">
              {names.slice(0, teamCount).map((n, i) => (
                <label key={i}>
                  第 {i + 1} 隊隊名
                  <input
                    maxLength={16}
                    value={n}
                    onChange={(e) =>
                      setNames((prev) =>
                        prev.map((x, j) => (i === j ? e.target.value : x)),
                      )
                    }
                  />
                </label>
              ))}
            </div>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <Button onClick={start}>
              開始四回合競賽
              <Icon name="play" />
            </Button>
          </section>
          <aside>
            {board}
            <div className="card rubric">
              <h3>每個人的理解都值得分數</h3>
              {roundNames.map((n, i) => (
                <div key={n}>
                  <span>{n}</span>
                  <strong>{roundScores[i]} 分／題</strong>
                </div>
              ))}
              <div>
                <span>教師科學理由評分</span>
                <strong>0–5 分／題</strong>
              </div>
              <p>
                0 分：未說明；1–2 分：部分相關；3–4 分：概念正確；5
                分：概念正確且清楚連結構造與功能。
              </p>
            </div>
          </aside>
        </div>
      ) : phase === "finished" ? (
        <>
          <section className="card match-finish">
            <div className="result-burst">
              <Icon name="users" size={46} />
            </div>
            <h2>{fullFinish ? "聯盟修復完成！" : "本場比賽已提早結束"}</h2>
            <p>
              {fullFinish
                ? "四回合的真實分數與科學理由已保存。謝謝每一位隊友的觀察、討論與解釋。"
                : "已完成題目與已確認的理由分數已保存；未記錄第五關完成。當前未確認的理由不計分。"}
            </p>
            <div className="button-row">
              <Button
                onClick={() => {
                  setPhase("setup");
                  setAnswered(null);
                  setTurn(0);
                }}
              >
                再辦一場比賽
              </Button>
              <Button variant="secondary" onClick={() => go("hub")}>
                返回任務中心
              </Button>
            </div>
          </section>
          {board}
        </>
      ) : (
        <>
          <div className="match-top">
            <div>
              <span className="eyebrow">ROUND 0{round + 1} / 04</span>
              <h2>
                {roundNames[round]}
                <span className="pill">
                  第 {questionIndex + 1} / {perRound} 題
                </span>
              </h2>
            </div>
            <div className="button-row">
              <span className="timer">
                <Icon name="clock" />
                {limit ? formatTime(remaining) : "不限時"}
              </span>
              <Button variant="secondary" onClick={() => setPaused(true)}>
                <Icon name="pause" />
                暫停
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setPaused(true);
                  setEndConfirm(true);
                }}
              >
                結束比賽
              </Button>
            </div>
          </div>
          <Progress value={(turn / totalTurns) * 100} label="本場進度" />
          <div className="in-game-knowledge"><span><Icon name="book"/>先討論，再用知識找證據</span><KnowledgeButton topic={knowledgeTopic} label="觀察這回合的知識"/><small>開卡暫停計時｜關閉保留隊伍、題目、分數與理由</small></div>
          <div className="league-grid match-grid">
            <section className="card match-question">
              <span className="pill mint">輪到 {teams[teamIndex].name}</span>
              {round <= 1 ? (
                <>
                  <h2>
                    {difficulty === "hard"
                      ? `哪個定位區對應這個功能？${part.function}`
                      : `請將「${part.name}」放回正確位置。`}
                  </h2>
                  <p className="muted small">
                    點選人體上的定位區，即代表這隊的定位答案。
                  </p>
                  <div className="match-anatomy">
                    <Anatomy
                      bone={round === 1}
                      targets
                      difficulty={difficulty}
                      placed={answered === true ? [part.id] : []}
                      onTarget={(id) =>
                        evaluate(
                          id === part.id,
                          `${part.name}：${part.position}。${part.function}`,
                          `${part.name}的位置`,
                          part.id,
                        )
                      }
                    />
                  </div>
                  {difficulty !== "hard" && (
                    <div className="match-part">
                      <PartIcon part={part} bone={round === 1} />
                      <span>{part.name}</span>
                    </div>
                  )}
                </>
              ) : round === 2 ? (
                <>
                  <h2>請完成「{relay.title}」的正確順序。</h2>
                  <ol className="order-list compact-order">
                    {order.map((o, i) => (
                      <li key={o.id}>
                        <span className="order-number">{i + 1}</span>
                        <strong>{o.label}</strong>
                        <div className="order-controls">
                          <button
                            disabled={answered !== null || i === 0}
                            onClick={() => move(i, -1)}
                            aria-label={`${o.label}往前移`}
                          >
                            <Icon name="up" size={16} />
                          </button>
                          <button
                            disabled={
                              answered !== null || i === order.length - 1
                            }
                            onClick={() => move(i, 1)}
                            aria-label={`${o.label}往後移`}
                          >
                            <Icon name="down" size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <Button
                    disabled={answered !== null}
                    onClick={() =>
                      evaluate(
                        orderCorrect(
                          order.map((x) => x.id),
                          relay.items.map((x) => x.id),
                        ),
                        `${relay.items.map((x) => x.label).join(" → ")}。${relay.explanation}`,
                        relay.title,
                        relay.id,
                      )
                    }
                  >
                    送出路線
                  </Button>
                </>
              ) : (
                <>
                  <div className="case-mini">
                    <Icon name={scenario.icon} size={50} />
                    <p>{scenario.story}</p>
                  </div>
                  <h2>{scenario.prompt}</h2>
                  <div className="answer-options">
                    {scenario.options.map((o, i) => (
                      <button
                        key={i}
                        disabled={answered !== null}
                        className={
                          selected === i
                            ? answered
                              ? "correct"
                              : "incorrect"
                            : ""
                        }
                        onClick={() => {
                          setSelected(i);
                          evaluate(
                            i === scenario.answer,
                            scenario.explanation,
                            scenario.concept,
                            scenario.id,
                          );
                        }}
                      >
                        <span className="option-letter">{"ABCD"[i]}</span>
                        {o}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {answered === false && <div className="league-remedy"><KnowledgeButton topic={knowledgeTopic}/><p className="small">找回科學線索，再用自己的話說明｜閱讀不改變本題已判定的答案分數</p></div>}
              {answered !== null && (
                <>
                  <div
                    className={`feedback ${answered ? "success" : "error"}`}
                    role="status"
                  >
                    <Icon name={answered ? "done" : "bulb"} />
                    <div>
                      <strong>
                        {answered
                          ? `答案正確，獲得 ${roundScores[round]} 分`
                          : "這題未得答案分，仍可以解釋理由"}
                      </strong>
                      <p>{explanation}</p>
                    </div>
                  </div>
                  <div className="teacher-scoring">
                    <label>
                      隊伍的科學理由（可由教師代為記錄）
                      <textarea
                        maxLength={500}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="因為……所以……我們認為……"
                      />
                    </label>
                    <label>
                      教師理由評分
                      <select
                        value={teacherPoints}
                        onChange={(e) =>
                          setTeacherPoints(Number(e.target.value))
                        }
                      >
                        {[0, 1, 2, 3, 4, 5].map((v) => (
                          <option key={v} value={v}>
                            {v} 分
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="small muted">
                      0 未說明／1–2 部分相關／3–4 概念正確／5
                      正確且清楚連結構造與功能。由教師實際評分，系統不自動假定理由正確。
                    </p>
                  </div>
                  {error && (
                    <p role="alert" className="error-text">
                      {error}
                    </p>
                  )}
                  <Button className="full" onClick={advance}>
                    確認理由分數，
                    {turn + 1 === totalTurns ? "完成比賽" : "交棒下一隊"}
                    <Icon name="arrow" />
                  </Button>
                </>
              )}
            </section>
            <aside>
              {board}
              <div className="card rubric">
                <h3>合作任務提醒</h3>
                <p>
                  每隊先討論，再由一位代表操作。請輪流擔任觀察員、操作員與解釋員。
                </p>
                <p>
                  當前回合：{round + 1}／4。作答後記錄科學理由，教師再給 0–5
                  分。
                </p>
              </div>
            </aside>
          </div>
        </>
      )}
      {paused && !endConfirm && (
        <Modal title="聯盟賽已暫停" onClose={() => setPaused(false)}>
          <p>本題計時已停止。請等所有隊伍準備完成後再繼續。</p>
          <Button onClick={() => setPaused(false)}>
            繼續比賽
            <Icon name="play" />
          </Button>
        </Modal>
      )}
      {endConfirm && (
        <Modal
          title="提早結束比賽？"
          onClose={() => {
            setEndConfirm(false);
            setPaused(false);
          }}
        >
          <p>
            保存已確認的成績。這場未完成四回合，因此不會解鎖第五關完成紀錄。
          </p>
          <div className="button-row">
            <Button
              variant="secondary"
              onClick={() => {
                setEndConfirm(false);
                setPaused(false);
              }}
            >
              繼續比賽
            </Button>
            <Button onClick={() => saveEnd(teams, false)}>保存並結束</Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
