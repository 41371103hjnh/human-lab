import { Researcher } from './storybook';
import SystemLinks from "./SystemLinks";
import { targetAtPoint } from "./interaction";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  organs,
  bones,
  organQuiz,
  boneQuiz,
  relays,
  scenarios,
  type Part,
  type Question,
} from "./data";
import { Anatomy, PartIcon } from "./art";
import { scrambled, shuffle, orderCorrect } from "./logic";
import {
  Button,
  GameFrame,
  Icon,
  MissionIntro,
  PracticeQuestion,
  Progress,
  useSession,
  KnowledgeButton,
} from "./ui";
export function PartGame({
  bone = false,
  go,
}: {
  bone?: boolean;
  go: (p: string) => void;
}) {
  const parts = bone ? bones : organs,
    questions = bone ? boneQuiz : organQuiz,
    session = useSession(bone ? 2 : 1);
  const [deck, setDeck] = useState(() => shuffle(parts)),
    [placed, setPlaced] = useState<string[]>([]),
    [selected, setSelected] = useState<string | null>(null),
    [errors, setErrors] = useState<Record<string, number>>({}),
    [phase, setPhase] = useState<"place" | "relearn" | "quiz">("place"),
    [question, setQuestion] = useState(0),
    [feedback, setFeedback] = useState<{
      correct: boolean;
      text: string;
    } | null>(null),
    [ghost, setGhost] = useState<{ part: Part; x: number; y: number } | null>(
      null,
    ), [posterior, setPosterior] = useState(false);
  const modelRef = useRef<HTMLElement>(null), deckRef = useRef<HTMLElement>(null);
  const scrollTo = (where: "model" | "deck") => {
    (where === "model" ? modelRef : deckRef).current?.scrollIntoView({behavior: "instant", block: "start"});
  };
  const selectPart = (id: string) => {
    setSelected(id);
    if (matchMedia("(max-width:960px)").matches) scrollTo("model");
  };
  const drag = useRef<{
    id: string;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [phase, question]);
  const reset = () => {
    session.reset();
    setDeck(shuffle(parts));
    setPlaced([]);
    setSelected(null);
    setErrors({});
    setPhase("place");
    setQuestion(0);
    setFeedback(null);
    setGhost(null);
    setPosterior(false);
    drag.current = null;
  };
  const put = (id: string, target: string) => {
    if (
      session.paused ||
      !session.active ||
      placed.includes(id) ||
      phase === "quiz"
    )
      return;
    const part = parts.find((p) => p.id === id)!;
    const correct = id === target;
    session.answer(
      bone ? "bone" : "organ",
      `${part.name}的位置`,
      `${bone ? "bone" : "organ"}-${id}`,
      correct,
    );
    if (correct) {
      setPlaced((p) => [...p, id]);
      setSelected(null);
      setFeedback({
        correct: true,
        text: `${part.name}歸位！${part.function}`,
      });
    } else {
      const count = (errors[id] ?? 0) + 1;
      setErrors((e) => ({ ...e, [id]: count }));
      setFeedback({
        correct: false,
        text: `位置還不正確。${part.hints[Math.min(count - 1, 2)]}${count >= 3 ? " 完成這輪後，會再安排一次定位練習。" : ""}`,
      });
    }
  };
  const target = (id: string) => {
    if (selected) put(selected, id);
    else
      setFeedback({
        correct: false,
        text: "先選一張圖卡，再點選人體上的定位區。也可以在大螢幕直接拖曳。",
      });
  };
  const pointerDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.focus({preventScroll:true});
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, x: e.clientX, y: e.clientY, moved: false };
  };
  const pointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) d.moved = true;
    if (d.moved) {
      setSelected(d.id);
      setGhost({
        part: parts.find((p) => p.id === d.id)!,
        x: e.clientX,
        y: e.clientY,
      });
    }
  };
  const pointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setGhost(null);
    if (!d.moved) {
      selectPart(d.id);
      return;
    }
    const hit = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-target]");
    let destination = hit?.getAttribute("data-target");
    if (!destination) {
      const svg = document.querySelector<SVGSVGElement>(
        ".game-anatomy .anatomy-svg",
      );
      if (svg) {
        const matrix = svg.getScreenCTM();
        if (matrix) {
          const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
          destination = targetAtPoint(point.x, point.y, bone) ?? undefined;
        }
      }
    }
    put(d.id, destination ?? "outside");
  };
  const allPlaced = placed.length === parts.length;
  const retry = parts.filter((p) => (errors[p.id] ?? 0) >= 3);
  const next = () => {
    if (phase === "place" && retry.length) {
      setPhase("relearn");
      setPlaced((p) => p.filter((id) => !retry.some((v) => v.id === id)));
      setFeedback({
        correct: false,
        text: `對照練習：再定位${retry.map((p) => p.name).join("、")}。先想位置，再點選。`,
      });
    } else {
      setPhase("quiz");
      setFeedback(null);
    }
  };
  return (
    <GameFrame
      session={session}
      go={go}
      progress={
        phase === "quiz"
          ? 90 + (question / questions.length) * 10
          : (placed.length / parts.length) * 85
      }
      onRestart={reset}
      onHint={
        phase === "quiz"
          ? undefined
          : () => {
              const part =
                parts.find((p) => p.id === selected) ??
                parts.find((p) => !placed.includes(p.id));
              if (part)
                setFeedback({
                  correct: false,
                  text: `觀察提示：${part.hints[Math.min(errors[part.id] ?? 0, 2)]}`,
                });
            }
      }
    >
      {!session.active ? (
        <MissionIntro
          session={session}
          icon={bone ? "bone" : "heart"}
          title={
            bone
              ? "修好支架，人體才能重新站起來。"
              : "八個器官，等你找到它們的家。"
          }
          description={
            bone
              ? "研究中心的骨架模組散落了！把九組骨骼放回正確位置，再用三道功能題檢查修復成果。"
              : "人體模擬艙的器官定位失效了！請依位置與功能完成歸位，最後通過功能檢核。"
          }
        >
          <div className="intro-tips">
            <span>
              <Icon name="move" size={17} />
              拖曳或先選卡再選定位區
            </span>
            <span>
              <Icon name="shield" size={17} />
              圖示是簡化的正面投影
            </span>
          </div>
          <p className="difficulty-description">
            {session.difficulty === "easy"
              ? bone ? "顯示名稱、形狀與位置輪廓。" : "圖卡顯示名稱與形狀，定位區答對後才顯示名稱。"
              : session.difficulty === "medium"
                ? bone ? "圖卡顯示形狀，隱藏名稱與輪廓；定位區只顯示編號。" : "圖卡顯示形狀，隱藏名稱與輪廓；定位區以問號標示。"
                : "只顯示功能線索；由你辨認構造並完成定位。"}
          </p>
        </MissionIntro>
      ) : phase === "quiz" ? (
        <div className="card quiz-card">
          <div className="section-label">
            {bone ? "骨架修復完成" : "器官定位完成"} · 功能檢核 {question + 1} /{" "}
            {questions.length}
          </div>
          <PracticeQuestion
            key={questions[question].id}
            question={questions[question]}
            onAnswer={(correct) => {
              const q = questions[question];
              session.answer(q.category, q.concept, q.id, correct);
            }}
            nextLabel={
              question === questions.length - 1 ? "完成任務" : "下一題"
            }
            onNext={() => {
              if (question === questions.length - 1) session.finish();
              else setQuestion((q) => q + 1);
            }}
          />
        </div>
      ) : (
        <>
          <div className="game-grid">
            <section className="card anatomy-card" ref={modelRef}>
              <div className="card-heading">
                <div>
                  <span className="eyebrow">SIMULATION CHAMBER / 01</span>
                  <h2>{bone ? "骨架組裝艙" : "器官定位艙"}</h2>
                </div>
                <span className="pill mint">
                  {placed.length} / {parts.length} 已修復
                </span>
              </div>
              <div className="game-anatomy">
                <Anatomy
                  bone={bone}
                  torso={!bone}
                  posterior={posterior}
                  placed={placed}
                  targets
                  difficulty={session.difficulty}
                  selected={selected}
                  onTarget={target}
                />
              </div>
              {!bone && <button className={`posterior-toggle ${posterior ? "active" : ""}`} aria-pressed={posterior} onClick={() => setPosterior(v => !v)}><Icon name="layers" size={17}/>{posterior ? "返回器官正面圖" : "查看後腹部腎臟投影"}</button>}
              <p className="anatomy-note">
                {bone
                  ? "兩側肢體骨骼以一組圖卡同時修復。骨骼比例與細節已簡化。"
                  : posterior ? "這仍是正面方向的後側投影，不是背面觀。淡化前方器官以觀察脊柱兩側的腎臟；右腎通常略低。" : "面向模型時，畫面左側是人體右側。器官已放大；腎臟在後腹部，可切換投影對照。"}
              </p>
              {feedback && <div className={`feedback mobile-feedback ${feedback.correct ? "success" : "error"}`} role="status"><Icon name={feedback.correct ? "done" : "bulb"}/><p>{feedback.text}</p></div>}
              {selected&&(errors[selected]??0)>0&&<div className="mobile-feedback"><KnowledgeButton topic={{kind:'entity',id:selected}}/></div>}
            </section>
            <section className="part-deck-section" ref={deckRef}>
              <div className="card deck-card">
                <div className="card-heading">
                  <div>
                    <span className="eyebrow">REPAIR TOOLKIT</span>
                    <h2>
                      {phase === "relearn"
                        ? "再練一次，加深印象"
                        : "等待歸位的" + (bone ? "骨骼" : "器官")}
                    </h2>
                  </div>
                  <Icon name="layers" />
                </div>
                <p className="muted small">
                  {session.difficulty === "hard"
                    ? "閱讀功能，辨認是哪個構造。"
                    : "拖曳圖卡，或點選圖卡後點人體定位區。"}
                </p>
                <div
                  className={`part-deck ${session.difficulty === "hard" ? "function-deck" : ""}`}
                >
                  {deck.map((p, i) => (
                    <button
                      key={p.id}
                      draggable={false}
                      onDragStart={e=>e.preventDefault()}
                      className={`part-card ${selected === p.id ? "selected" : ""} ${placed.includes(p.id) ? "done" : ""}`}
                      disabled={placed.includes(p.id)}
                      onPointerDown={(e) => pointerDown(e, p.id)}
                      onPointerMove={pointerMove}
                      onPointerUp={pointerUp}
                      onPointerCancel={() => {
                        drag.current = null;
                        setGhost(null);
                      }}
                      onClick={(e) => {
                        if (e.detail === 0) selectPart(p.id);
                      }}
                      aria-pressed={selected === p.id}
                      aria-label={
                        session.difficulty === "easy"
                          ? `選取${p.name}`
                          : `選取圖卡 ${i + 1}${session.difficulty === "hard" ? `：${p.function}` : ""}`
                      }
                    >
                      {session.difficulty === "hard" ? (
                        <>
                          <span className="function-number">線索 {i + 1}</span>
                          <span>{p.function}</span>
                        </>
                      ) : (
                        <>
                          <PartIcon part={p} bone={bone} />
                          <span>
                            {session.difficulty === "easy" ||
                            placed.includes(p.id)
                              ? p.name
                              : `圖卡 ${i + 1}`}
                          </span>
                        </>
                      )}
                      {placed.includes(p.id) ? (
                        <Icon name="done" size={17} />
                      ) : (
                        <span className="drag-dots">⠿</span>
                      )}
                    </button>
                  ))}
                </div>
                {selected && (
                  <div className="selection-hint">
                    <Icon name="target" size={17} />
                    {session.difficulty === "easy"
                      ? `已選取${parts.find((p) => p.id === selected)?.name}`
                      : "已選取圖卡"}
                    ，請點選定位區。
                  </div>
                )}
                {allPlaced && (
                  <Button className="full" onClick={next}>
                    {phase === "place" && retry.length
                      ? `重新練習 ${retry.length} 個構造`
                      : "進入功能檢核"}
                    <Icon name="arrow" />
                  </Button>
                )}
              </div>
              <div
                className={`feedback ${feedback ? (feedback.correct ? "success" : "error") : "neutral"}`}
                role="status"
              >
                <Icon name={feedback?.correct ? "done" : "bulb"} size={23} />
                <div>
                  <strong>
                    {feedback
                      ? feedback.correct
                        ? "修復成功"
                        : "修復提示"
                      : "實驗室小提醒"}
                  </strong>
                  <p>
                    {feedback?.text ??
                      "不確定位置時，先想它的功能與附近的構造。答錯後會提供逐步線索，試著說出你的判斷理由。"}
                  </p>
                </div>
              </div>
              {selected&&(errors[selected]??0)>0&&<KnowledgeButton topic={{kind:'entity',id:selected}} label={'查看'+parts.find(p=>p.id===selected)?.name+'知識卡'}/>}
            </section>
          </div>
          <div className="mobile-action-bar"><span><Icon name="target" size={18}/>{selected ? (session.difficulty === "easy" ? `已選：${parts.find(p=>p.id === selected)?.name}` : "已選取圖卡") : allPlaced ? "定位完成，進入功能檢核" : "先選卡，再定位"}</span><button onClick={() => scrollTo("deck")}>{allPlaced ? "功能檢核" : "選圖卡"}</button><button disabled={!selected} onClick={() => scrollTo("model")}>前往定位</button></div>
          {ghost && (
            <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
              <PartIcon part={ghost.part} bone={bone} />
            </div>
          )}
        </>
      )}
    </GameFrame>
  );
}
export function RelayGame({ go }: { go: (p: string) => void }) {
  const session = useSession(3);
  const [round, setRound] = useState(0),
    [order, setOrder] = useState(() => scrambled(relays[0].items)),
    [correct, setCorrect] = useState(false),
    [checks, setChecks] = useState(0),
    [feedback, setFeedback] = useState(""),
    [linksDone, setLinksDone] = useState(false);
  const dragging = useRef<number | null>(null);
  const data = relays[round];
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [round]);
  const reset = () => {
    session.reset();
    setRound(0);
    setOrder(scrambled(relays[0].items));
    setCorrect(false);
    setChecks(0);
    setFeedback("");
    setLinksDone(false);
  };
  const move = (from: number, to: number) => {
    if (
      correct ||
      session.paused ||
      from === to ||
      to < 0 ||
      to >= order.length
    )
      return;
    setOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setFeedback("");
  };
  const check = () => {
    if (correct) return;
    const ok = orderCorrect(
      order.map((x) => x.id),
      data.items.map((x) => x.id),
    );
    order.forEach((item, i) =>
      session.answer(
        "system",
        `${data.title}：${item.label}`,
        `${data.id}-${item.id}`,
        item.id === data.items[i].id,
      ),
    );
    setChecks((n) => n + 1);
    setCorrect(ok);
    if (ok) setFeedback(data.explanation);
    else {
      const i = order.findIndex((v, i) => v.id !== data.items[i].id);
      setFeedback(
        `第 ${i + 1} 個步驟的前後關係需要調整。${i === 0 ? "先找出這個旅程的起點。" : `它的前一站應該能接上「${i > 0 ? data.items[i - 1].label : ""}」的功能。`}${data.hint}`,
      );
    }
  };
  return (
    <GameFrame
      session={session}
      go={go}
      progress={
        ((round + (correct ? (round === 2 && !linksDone ? 0.65 : 1) : 0)) / 3) *
        100
      }
      onRestart={reset}
    >
      {!session.active ? (
        <MissionIntro
          session={session}
          title="修復器官之間的合作路線。"
          description="完成消化道、呼吸通道與呼吸循環合作三段接力。拖動左側把手，或使用上下按鈕調整順序；檢查時會指出流程關係。"
          icon="route"
        />
      ) : (
        <>
          <div className="relay-tabs">
            {relays.map((r, i) => (
              <span
                key={r.id}
                className={i === round ? "active" : i < round ? "complete" : ""}
              >
                <span>{i < round ? "✓" : i + 1}</span>
                {r.title}
              </span>
            ))}
          </div>
          <div className="relay-grid">
            <section className="card relay-card">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">SYSTEM / 0{round + 1}</span>
                  <h2>{data.subtitle}</h2>
                </div>
                <span className="pill">{order.length} 個步驟</span>
              </div>
              <p className="muted">由上到下排列：拖曳把手，或點選 ↑ ↓。</p>
              <ol className={`order-list ${correct ? "flowing" : ""}`}>
                {order.map((item, i) => (
                  <li
                    key={item.id}
                    data-order-index={i}
                    className={correct ? "complete" : ""}
                  >
                    <button
                      draggable={false}
                      onDragStart={e=>e.preventDefault()}
                      className="order-grip"
                      disabled={correct}
                      aria-label={`拖曳${item.label}`}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.currentTarget.focus({preventScroll:true});
                        dragging.current = i;
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerUp={(e) => {
                        if (dragging.current === null) return;
                        const target = document
                          .elementFromPoint(e.clientX, e.clientY)
                          ?.closest("[data-order-index]");
                        if (target)
                          move(
                            dragging.current,
                            Number(target.getAttribute("data-order-index")),
                          );
                        dragging.current = null;
                      }}
                      onPointerCancel={() => {
                        dragging.current = null;
                      }}
                    >
                      <Icon name="move" size={16} />
                    </button>
                    <span className="order-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <strong>{item.label}</strong>
                      {correct && <p>{item.detail}</p>}
                    </div>
                    <div className="order-controls">
                      <button
                        onClick={() => move(i, i - 1)}
                        disabled={correct || i === 0}
                        aria-label={`${item.label}往前移`}
                      >
                        <Icon name="up" size={17} />
                      </button>
                      <button
                        onClick={() => move(i, i + 1)}
                        disabled={correct || i === order.length - 1}
                        aria-label={`${item.label}往後移`}
                      >
                        <Icon name="down" size={17} />
                      </button>
                    </div>
                    {correct && <Icon name="done" size={20} />}
                  </li>
                ))}
              </ol>
              {round === 2 && correct && (
                <SystemLinks
                  answer={(concept, id, ok) =>
                    session.answer("system", concept, id, ok)
                  }
                  done={() => setLinksDone(true)}
                />
              )}
              {!correct ? (
                <Button className="full" onClick={check}>
                  檢查系統路線
                  <Icon name="check" />
                </Button>
              ) : (
                <Button
                  className="full"
                  disabled={round === 2 && !linksDone}
                  onClick={() => {
                    if (round === 2) session.finish();
                    else {
                      const next = round + 1;
                      setRound(next);
                      setOrder(scrambled(relays[next].items));
                      setCorrect(false);
                      setChecks(0);
                      setFeedback("");
                    }
                  }}
                >
                  {round === 2 ? "完成系統修復" : "啟動下一段接力"}
                  <Icon name="arrow" />
                </Button>
              )}
            </section>
            <aside className="relay-aside">
              <div className="system-visual">
                <Icon
                  name={round === 0 ? "meal" : round === 1 ? "wind" : "heart"}
                  size={92}
                />
                <span className="system-orbit" />
                <span className="pill">
                  {round === 0
                    ? "食物的旅程"
                    : round === 1
                      ? "空氣的旅程"
                      : "氧氣的旅程"}
                </span>
              </div>
              <div
                className={`feedback ${correct ? "success" : "neutral"}`}
                role="status"
              >
                <Icon name={correct ? "done" : "bulb"} />
                <div>
                  <strong>
                    {correct ? "系統連線成功！" : "觀察前後的關係"}
                  </strong>
                  <p>{feedback || data.hint}</p>
                  {!correct && checks >= 3 && (
                    <p className="guide-answer">
                      完整引導：{data.items.map((x) => x.label).join(" → ")}
                      。請依此重新排列並檢查。
                    </p>
                  )}
                </div>
              </div>
              {correct && (
                <div className="card learning-note">
                  <span className="eyebrow">讓理解再前進一步</span>
                  <h3>說給同學聽</h3>
                  <p>
                    如果少掉其中一個步驟，後面的流程會受到什麼影響？請選一站，用自己的話解釋。
                  </p>
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </GameFrame>
  );
}
export function ScenarioGame({ go }: { go: (p: string) => void }) {
  const session = useSession(4);
  const [index, setIndex] = useState(0),
    [phase, setPhase] = useState<"answer" | "reason" | "summary">("answer"),
    [hint, setHint] = useState(false);
  const item = scenarios[index];
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [index, phase]);
  const reset = () => {
    session.reset();
    setIndex(0);
    setPhase("answer");
    setHint(false);
  };
  const question: Question =
    phase === "reason"
      ? {
          ...item,
          id: `${item.id}-reason`,
          prompt: "哪個科學理由能支持你的答案？",
          options: item.reasonOptions,
          answer: item.reasonAnswer,
          hint: item.reasonHint,
        }
      : item;
  return (
    <GameFrame
      session={session}
      go={go}
      progress={
        ((index + (phase === "summary" ? 1 : 0)) / scenarios.length) * 100
      }
      onRestart={reset}
      onHint={() => setHint(true)}
    >
      {!session.active ? (
        <MissionIntro
          session={session}
          title="在生活事件中，找到科學證據。"
          description="六個事件、兩層推理。先做出判斷，再選擇支持答案的科學理由。每次嘗試都有線索，理解後才算完成修復。"
          icon="search"
        />
      ) : (
        <>
          <div className="scenario-progress">
            {scenarios.map((s, i) => (
              <span
                key={s.id}
                className={i === index ? "active" : i < index ? "complete" : ""}
              >
                <Icon name={s.icon} size={19} />
                <span>{i + 1}</span>
              </span>
            ))}
          </div>
          <div className="scenario-grid">
            <aside className="story-card">
              <div className="eyebrow">CASE FILE / 0{index + 1}</div>
              <div className="story-illustration">
                <div className="story-circle">
                  <Researcher pose={index===0?'run':index===1?'observe':'think'}/>
                </div>
                <span className="story-dot one" />
                <span className="story-dot two" />
              </div>
              <h2>{item.title}</h2>
              <p>{item.story}</p>
              <div className="story-status">
                <span className={phase === "answer" ? "active" : "done"}>
                  01 提出判斷
                </span>
                <span
                  className={
                    phase === "reason"
                      ? "active"
                      : phase === "summary"
                        ? "done"
                        : ""
                  }
                >
                  02 科學理由
                </span>
              </div>
              <small>本情境用於科學教育，並非個人醫療判斷。</small>
            </aside>
            <section className="card scenario-question">
              {phase !== "summary" ? (
                <>
                  <PracticeQuestion
                    key={`${item.id}-${phase}`}
                    question={question}
                    onAnswer={(correct) =>
                      session.answer(
                        "scenario",
                        phase === "reason"
                          ? `${item.concept}：科學理由`
                          : item.concept,
                        question.id,
                        correct,
                      )
                    }
                    nextLabel={
                      phase === "answer" ? "選擇科學理由" : "查看事件結論"
                    }
                    onNext={() => {
                      setPhase(phase === "answer" ? "reason" : "summary");
                      setHint(false);
                    }}
                  />
                  {hint && (
                    <div className="feedback neutral" role="status">
                      <Icon name="bulb" />
                      <p>{question.hint}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="case-summary">
                  <div className="result-burst small-burst">
                    <Icon name="done" size={40} />
                  </div>
                  <span className="pill mint">事件已解謎</span>
                  <h2>{item.takeaway}</h2>
                  <p>{item.explanation}</p>
                  <div className="review-box">
                    <Icon name="book" />
                    <div>
                      <strong>換你來解釋</strong>
                      <p>
                        試著使用「因為……所以……」說明這個事件，並指出哪些構造一起合作。
                      </p>
                    </div>
                  </div>
                  <div className="button-row">
                    <Button
                      onClick={() => {
                        if (index === scenarios.length - 1) session.finish();
                        else {
                          setIndex((i) => i + 1);
                          setPhase("answer");
                        }
                      }}
                    >
                      {index === scenarios.length - 1
                        ? "完成生活事件修復"
                        : "調查下一個事件"}
                      <Icon name="arrow" />
                    </Button>
                    <Button variant="ghost" onClick={() => setPhase("answer")}>
                      <Icon name="reset" />
                      再挑戰這個事件
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </GameFrame>
  );
}
