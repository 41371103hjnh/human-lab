import {ConceptDiagnosis} from './ConceptDiagnosis';
import { useEffect, useRef, useState } from "react";
import { useLeaveGuard } from "./navigation";
import { KnowledgeRecords, KnowledgeTeacher, KnowledgeExport } from './knowledgeProgress';
import { useKnowledge } from './knowledgeContext';
import {
  pretest,
  posttest,
  categoryNames,
  missions,
  sources,
  type Category,
} from "./data";
import { usePlayer, useStore } from "./store";
import {
  accuracy,
  attemptsCSV,
  bestResult,
  certified,
  completedStages,
  emptyModel,
  formatTime,
  reviewConcepts,
  uid,
  validateModel,
  mergeModels,
  type Assessment,
  type Model,
  type Player,
} from "./logic";
import {
  Button,
  Empty,
  Icon,
  Modal,
  Progress,
  Stars,
  dateLabel,
  downloadFile,
} from "./ui";
export function AssessmentPage({
  kind,
  go,
}: {
  kind: "pre" | "post";
  go: (p: string) => void;
}) {
  const { assessment, attempt } = useStore();
  const [started, setStarted] = useState(false),
    [answers, setAnswers] = useState<number[]>([]),
    [selected, setSelected] = useState<number | null>(null),
    [result, setResult] = useState<Assessment | null>(null),
    [exit, setExit] = useState(false);
  const qs = kind === "pre" ? pretest : posttest;
  const index = answers.length;
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [index, started]);
  const releaseGuard = useLeaveGuard(started && !result);
  const submit = () => {
    if (selected === null) return;
    const next = [...answers, selected];
    setAnswers(next);
    setSelected(null);
    if (next.length === qs.length) {
      const r = {
        id: uid(),
        kind,
        at: new Date().toISOString(),
        answers: next,
        correct: next.filter((a, i) => a === qs[i].answer).length,
        total: qs.length,
      };
      qs.forEach((q, i) =>
        attempt(
          0,
          q.category,
          q.concept,
          q.id,
          next[i] === q.answer,
          "assessment",
        ),
      );
      assessment(r);
      setResult(r);
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            LEARNING CHECK / {kind === "pre" ? "BEFORE" : "AFTER"}
          </div>
          <h1>{kind === "pre" ? "任務前測" : "修復後測"}</h1>
          <p>
            {kind === "pre"
              ? "先了解你的起點，答錯也沒關係。"
              : "換一種情境，看看你是否真的理解。"}
          </p>
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            if (started && !result) setExit(true);
            else go("hub");
          }}
        >
          <Icon name="back" />
          返回
        </Button>
      </div>
      {!started ? (
        <section className="card assessment-intro">
          <div className="intro-symbol">
            <Icon name="book" size={48} />
          </div>
          <h2>
            {kind === "pre"
              ? "先觀察，留下學習的起點。"
              : "修復完成後，驗證你的理解。"}
          </h2>
          <p>
            共 10
            題，涵蓋器官位置、骨骼功能與系統合作。每題選擇一個最適合的答案。測驗不計時，答案與科學解釋會在全部完成後顯示。
          </p>
          <p className="muted">
            前後測採相同概念、不同題幹及相近難度。所有結果都以真實作答記錄；未完成的測驗不列入比較。
          </p>
          <Button onClick={() => setStarted(true)}>
            開始{kind === "pre" ? "前測" : "後測"}
            <Icon name="arrow" />
          </Button>
        </section>
      ) : result ? (
        <>
          <div className="card assessment-result">
            <span className="pill mint">測驗已保存</span>
            <h2>每個結果，都是下一步的線索。</h2>
            <div className="result-stats">
              <div>
                <strong>{result.correct} / 10</strong>
                <span>正確題數</span>
              </div>
              <div>
                <strong>{accuracy(result.correct, 10)}%</strong>
                <span>本次正確率</span>
              </div>
            </div>
            <div className="button-row">
              <Button onClick={() => go("records")}>查看學習歷程</Button>
              <Button variant="secondary" onClick={() => go("hub")}>
                返回任務中心
              </Button>
            </div>
          </div>
          <div className="assessment-review">
            {qs.map((q, i) => (
              <div
                key={q.id}
                className={`card assessment-item ${result.answers[i] === q.answer ? "right" : "wrong"}`}
              >
                <div className="section-label">
                  <Icon
                    name={result.answers[i] === q.answer ? "done" : "bulb"}
                    size={18}
                  />
                  第 {i + 1} 題・
                  {result.answers[i] === q.answer ? "正確" : "需要複習"}
                </div>
                <h3>{q.prompt}</h3>
                <p>你的答案：{q.options[result.answers[i]]}</p>
                {result.answers[i] !== q.answer && (
                  <p>
                    <strong>正確答案：{q.options[q.answer]}</strong>
                  </p>
                )}
                <p className="muted">{q.explanation}</p>
                {result.answers[i] !== q.answer && (
                  <Button
                    variant="ghost"
                    onClick={() => go(missions[q.unit - 1].page)}
                  >
                    複習：{missions[q.unit - 1].title}
                    <Icon name="arrow" size={16} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <section className="card assessment-quiz">
          <Progress
            value={(index / 10) * 100}
            label={`第 ${index + 1} 題 / 10 題`}
          />
          <div className="section-label">
            {categoryNames[qs[index].category]}
          </div>
          <h2>{qs[index].prompt}</h2>
          <div className="answer-options">
            {qs[index].options.map((o, i) => (
              <button
                key={i}
                className={selected === i ? "selected" : ""}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <span className="option-letter">{"ABCD"[i]}</span>
                {o}
              </button>
            ))}
          </div>
          <Button
            disabled={selected === null}
            className="full"
            onClick={submit}
          >
            {index === 9 ? "完成測驗並查看解釋" : "確認答案，下一題"}
            <Icon name="arrow" />
          </Button>
        </section>
      )}
      {exit && (
        <Modal title="離開這次測驗？" onClose={() => setExit(false)}>
          <p>
            這份測驗尚未完成，暫不儲存或列入學習成效。已完成的歷次測驗仍會保留。
          </p>
          <div className="button-row">
            <Button variant="secondary" onClick={() => setExit(false)}>
              繼續作答
            </Button>
            <Button onClick={() => { releaseGuard(); go("hub"); }}>離開測驗</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
function paired(p: Player) {
  const post = [...p.assessments]
    .filter((a) => a.kind === "post")
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  const pre = post
    ? [...p.assessments]
        .filter((a) => a.kind === "pre" && a.at <= post.at)
        .sort((a, b) => b.at.localeCompare(a.at))[0]
    : undefined;
  return { pre, post };
}
function exportJSON(m: Model, name = "HUMAN_LAB_學習紀錄.json") {
  downloadFile(name, JSON.stringify(m, null, 2), "application/json");
}
function assessmentCSV(m: Model) {
  const rows = [
    ["玩家暱稱", "測驗", "時間", "正確題數", "總題數", "正確率"],
    ...m.players.flatMap((p) =>
      p.assessments.map((a) => [
        p.nickname,
        a.kind === "pre" ? "前測" : "後測",
        a.at,
        a.correct,
        a.total,
        accuracy(a.correct, a.total),
      ]),
    ),
  ];
  return (
    "\uFEFF" +
    rows
      .map((r) =>
        r
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[=+\-@]/, "'")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
export function Records({ go }: { go: (p: string) => void }) {
  const { model } = useStore();
  const player = usePlayer();
  if (!player) return <Empty text="先設定玩家，建立你的學習歷程。" />;
  const reviews = reviewConcepts(model.attempts, player.id);
  const practice = model.attempts.filter(
    (a) => a.playerId === player.id && a.mode === "practice",
  );
  const done = completedStages(player);
  const pair = paired(player);
  const own: Model = {
    ...model,
    players: [player],
    attempts: model.attempts.filter((a) => a.playerId === player.id),
    matches: [],
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR BODY EXPEDITION</div>
          <h1>{player.nickname} 的人體探險手冊</h1>
          <p>看見每一次嘗試，也看見你已經修好的部分。</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => exportJSON(own, `HUMAN_LAB_個人學習紀錄.json`)}
        >
          <Icon name="download" />
          匯出個人 JSON
        </Button>
      </div>
      <KnowledgeRecords go={go}/>
      <div className="stats-grid">
        <Stat icon="done" value={`${done.size} / 5`} label="已完成不同關卡" />
        <Stat
          icon="star"
          value={String(
            missions.reduce(
              (sum, m) => sum + (bestResult(player, m.id)?.stars ?? 0),
              0,
            ),
          )}
          label="各關最佳累積星星"
        />
        <Stat
          icon="target"
          value={
            practice.length
              ? `${accuracy(practice.filter((a) => a.correct).length, practice.length)}%`
              : "尚無資料"
          }
          label={`練習判定正確率（${practice.length} 次，含重試）`}
        />
        <Stat
          icon="reset"
          value={String(player.results.length)}
          label="完成任務的挑戰次數"
        />
      </div>
      <div className="records-grid">
        <section className="card">
          <div className="card-heading">
            <h2>你的修復進度</h2>
            <Icon name="activity" />
          </div>
          <Progress value={(done.size / 5) * 100} />
          <div className="record-missions">
            {missions.map((m) => {
              const best = bestResult(player, m.id),
                count = player.results.filter((r) => r.stage === m.id).length;
              return (
                <div key={m.id}>
                  <span
                    className="mini-mission-icon"
                    style={{ background: m.color + "20", color: m.color }}
                  >
                    <Icon name={m.icon} />
                  </span>
                  <div>
                    <strong>{m.title}</strong>
                    <small>
                      {best
                        ? `完成 ${count} 次 · 最佳 ${best.score}% · ${formatTime(best.seconds)}`
                        : "尚未完成"}
                    </small>
                  </div>
                  {best ? (
                    <Stars count={best.stars} />
                  ) : (
                    <Button variant="ghost" onClick={() => go(m.page)}>
                      前往
                      <Icon name="arrow" size={16} />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
          {certified(player) && (
            <Button className="full" onClick={() => go("certificate")}>
              <Icon name="award" />
              領取人體修復師認證
            </Button>
          )}
        </section>
        <section className="card">
          <div className="card-heading">
            <h2>下一步，複習什麼？</h2>
            <Icon name="book" />
          </div>
          <p className="muted small">
            依練習中實際答錯的概念整理。錯誤次數會保留，用來觀察學習過程，並不代表你現在仍不會。
          </p>
          {reviews.length ? (
            <div className="review-list">
              {reviews.slice(0, 10).map((r) => (
                <div key={r.concept}>
                  <span>{r.concept}</span>
                  <strong>{r.wrong} 次待釐清</strong>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              text={
                practice.length
                  ? "目前沒有答錯紀錄，繼續挑戰吧！"
                  : "開始任務後，這裡會出現你的複習線索。"
              }
              icon="bulb"
            />
          )}
        </section>
      </div>
      <section className="card">
        <div className="card-heading">
          <h2>前測 × 後測</h2>
          <div className="button-row">
            <Button variant="ghost" onClick={() => go("pretest")}>
              進行前測
            </Button>
            <Button variant="ghost" onClick={() => go("posttest")}>
              進行後測
            </Button>
          </div>
        </div>
        {pair.pre && pair.post ? (
          <div className="comparison">
            <div>
              <strong>{pair.pre.correct * 10}%</strong>
              <span>配對前測</span>
            </div>
            <Icon name="arrow" size={28} />
            <div>
              <strong>{pair.post.correct * 10}%</strong>
              <span>最近後測</span>
            </div>
            <span className="pill">
              {(pair.post.correct - pair.pre.correct) * 10 >= 0 ? "+" : ""}
              {(pair.post.correct - pair.pre.correct) * 10} 個百分點
            </span>
          </div>
        ) : (
          <Empty text="尚未有可配對的完整前後測。請先做前測，再完成後測。" />
        )}
        <p className="small muted">
          配對規則：最近一次後測，對照該後測之前最近一次前測；不以先做後測的紀錄推估進步。
        </p>
        {player.assessments.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>日期</th>
                  <th>類型</th>
                  <th>正確題數</th>
                  <th>正確率</th>
                </tr>
              </thead>
              <tbody>
                {[...player.assessments].reverse().map((a) => (
                  <tr key={a.id}>
                    <td>{dateLabel(a.at)}</td>
                    <td>{a.kind === "pre" ? "前測" : "後測"}</td>
                    <td>
                      {a.correct} / {a.total}
                    </td>
                    <td>{accuracy(a.correct, a.total)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
function Stat({
  icon,
  value,
  label,
}: {
  icon: string;
  value: string;
  label: string;
}) {
  return (
    <div className="stat card">
      <span className="stat-icon">
        <Icon name={icon} />
      </span>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
export function Teacher({ go }: { go: (p: string) => void }) {
  const { model, update } = useStore();
  const knowledge=useKnowledge();
  const [tab, setTab] = useState<"analysis" | "teaching" | "data" | "knowledge" | "diagnosis">("analysis"),
    [message, setMessage] = useState(""),
    [reset, setReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const practice = model.attempts.filter((a) => a.mode === "practice");
  const pairs = model.players
    .map(paired)
    .filter((p): p is { pre: Assessment; post: Assessment } =>
      Boolean(p.pre && p.post),
    );
  const readFile = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setMessage("檔案過大，請選擇小於 20 MB 的 HUMAN LAB JSON。");
      return;
    }
    try {
      const incoming: unknown = JSON.parse(await file.text());
      if (!validateModel(incoming)) throw Error();
      const v = incoming;
      update((m) => mergeModels(m, v));
      setMessage(
        "已合併學習紀錄。相同紀錄 ID 不會重複匯入；同名但不同 ID 的玩家會各自保留。",
      );
    } catch {
      setMessage(
        "無法匯入：檔案格式或紀錄內容不符合 HUMAN LAB v1。原有資料未變更。",
      );
    }
    if (fileRef.current) fileRef.current.value = "";
  };
  const confusion = (cat: Category) => {
    const map = new Map<string, { total: number; errors: number }>();
    practice
      .filter((a) => a.category === cat)
      .forEach((a) => {
        const row = map.get(a.concept) ?? { total: 0, errors: 0 };
        row.total++;
        if (!a.correct) row.errors++;
        map.set(a.concept, row);
      });
    return [...map.entries()]
      .filter(([, v]) => v.errors > 0)
      .sort((a, b) => b[1].errors - a[1].errors)
      .slice(0, 5);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">TEACHER WORKSPACE</div>
          <h1>看見學習，讓教學更有方向。</h1>
          <p>
            依據這個瀏覽器實際保存或手動匯入的紀錄，找到下一次教學的切入點。
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            downloadFile(
              "HUMAN_LAB_作答明細.csv",
              attemptsCSV(model),
              "text/csv;charset=utf-8",
            )
          }
        >
          <Icon name="download" />
          匯出作答 CSV
        </Button>
      </div>
      <div className="notice">
        <Icon name="shield" />
        <p>
          此區沒有登入與班級權限隔離，僅供同一臺教室裝置檢視。暱稱不必是真名。資料不會自動上傳；請由教師自行保管匯出的檔案。
        </p>
      </div>
      <div className="tab-bar">
        {(
          [
            ["analysis", "學習分析", "chart"],
            ["knowledge", "知識教材與紀錄", "layers"],
            ["diagnosis", "班級概念診斷", "target"],
            ["teaching", "四節課教學", "book"],
            ["data", "資料與設定", "settings"],
          ] as const
        ).map(([t, label, icon]) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            <Icon name={icon} size={18} />
            {label}
          </button>
        ))}
      </div>
      {tab === 'diagnosis'?<ConceptDiagnosis go={go}/>:tab === 'knowledge'?<KnowledgeTeacher go={go}/>:tab === "analysis" ? (
        <>
          <div className="stats-grid">
            <Stat
              icon="users"
              value={String(model.players.length)}
              label="玩家紀錄數（非線上人數）"
            />
            <Stat
              icon="done"
              value={String(model.players.filter(certified).length)}
              label="完成四關主線的玩家"
            />
            <Stat
              icon="target"
              value={
                practice.length
                  ? `${accuracy(practice.filter((a) => a.correct).length, practice.length)}%`
                  : "尚無資料"
              }
              label={`練習判定正確率（含重試 ${practice.length} 次）`}
            />
            <Stat
              icon="book"
              value={String(pairs.length)}
              label="可配對的完整前後測"
            />
          </div>
          <div className="dashboard-grid">
            <section className="card">
              <div className="card-heading">
                <h2>各關卡完成情況</h2>
                <span className="pill">真實玩家紀錄</span>
              </div>
              {model.players.length ? (
                missions.map((m) => {
                  const count = model.players.filter((p) =>
                    completedStages(p).has(m.id),
                  ).length;
                  return (
                    <div className="analysis-bar-row" key={m.id}>
                      <div>
                        <span>
                          0{m.id} {m.title}
                        </span>
                        <strong>
                          {count} / {model.players.length} 人
                        </strong>
                      </div>
                      <Progress value={(count / model.players.length) * 100} />
                    </div>
                  );
                })
              ) : (
                <Empty />
              )}
            </section>
            <section className="card">
              <div className="card-heading">
                <h2>各類題目正確率</h2>
                <Icon name="chart" />
              </div>
              {practice.length ? (
                (Object.keys(categoryNames) as Category[]).map((cat) => {
                  const rows = practice.filter((a) => a.category === cat);
                  return (
                    <div className="analysis-bar-row" key={cat}>
                      <div>
                        <span>{categoryNames[cat]}</span>
                        <strong>
                          {rows.length
                            ? `${accuracy(rows.filter((a) => a.correct).length, rows.length)}%`
                            : "尚無資料"}{" "}
                          <small>（{rows.length} 次）</small>
                        </strong>
                      </div>
                      <Progress
                        value={accuracy(
                          rows.filter((a) => a.correct).length,
                          rows.length,
                        )}
                      />
                    </div>
                  );
                })
              ) : (
                <Empty />
              )}
              <p className="small muted">
                統計單人練習的每次判定，包含重試；前後測及聯盟賽另列，不混為第一次作答正確率。
              </p>
            </section>
          </div>
          <div className="confusion-grid">
            {(
              [
                ["organ", "最容易答錯的器官"],
                ["bone", "最容易混淆的骨骼"],
                ["system", "常見系統流程錯誤"],
              ] as const
            ).map(([cat, title]) => (
              <section className="card" key={cat}>
                <h3>{title}</h3>
                {confusion(cat).length ? (
                  <div className="review-list">
                    {confusion(cat).map(([name, v]) => (
                      <div key={name}>
                        <span>{name}</span>
                        <strong>
                          {v.errors} / {v.total} 次
                        </strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty text="尚無錯誤資料" />
                )}
              </section>
            ))}
          </div>
          <section className="card">
            <div className="card-heading">
              <h2>前後測比較</h2>
              <Button
                variant="ghost"
                onClick={() =>
                  downloadFile(
                    "HUMAN_LAB_前後測.csv",
                    assessmentCSV(model),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                <Icon name="download" size={16} />
                匯出評量 CSV
              </Button>
            </div>
            {pairs.length ? (
              <div className="comparison">
                <div>
                  <strong>
                    {Math.round(
                      (pairs.reduce((n, p) => n + p.pre.correct, 0) /
                        pairs.length) *
                        10,
                    )}
                    %
                  </strong>
                  <span>配對前測平均</span>
                </div>
                <Icon name="arrow" size={28} />
                <div>
                  <strong>
                    {Math.round(
                      (pairs.reduce((n, p) => n + p.post.correct, 0) /
                        pairs.length) *
                        10,
                    )}
                    %
                  </strong>
                  <span>配對後測平均</span>
                </div>
                <span className="pill">樣本 {pairs.length} 人</span>
              </div>
            ) : (
              <Empty text="尚無可配對的前後測資料，不推估學習成效。" />
            )}
            <p className="small muted">
              使用各玩家最近後測與其之前最近前測配對。這是課堂描述性結果，不代表已證明因果或排除重複練習影響。
            </p>
          </section>
          <section className="card">
            <div className="card-heading">
              <h2>玩家學習概況</h2>
              <Icon name="users" />
            </div>
            {model.players.length ? (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>玩家暱稱</th>
                      <th>完成關卡</th>
                      <th>完成挑戰次數</th>
                      <th>前測／後測次數</th>
                      <th>主線認證</th>
                    </tr>
                  </thead>
                  <tbody>
                    {model.players.map((p) => (
                      <tr key={p.id}>
                        <td>
                          {p.nickname}
                          <small className="block muted">
                            ID {p.id.slice(0, 6)}
                          </small>
                        </td>
                        <td>{completedStages(p).size} / 5</td>
                        <td>{p.results.length}</td>
                        <td>
                          {p.assessments.filter((a) => a.kind === "pre").length}{" "}
                          /{" "}
                          {
                            p.assessments.filter((a) => a.kind === "post")
                              .length
                          }
                        </td>
                        <td>{certified(p) ? "已符合" : "尚未符合"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty />
            )}
          </section>
          <section className="card">
            <h2>已保存的同機聯盟賽</h2>
            {model.matches.length ? (
              <div className="match-history">
                {[...model.matches].reverse().map((m) => (
                  <div key={m.id}>
                    <strong>
                      {dateLabel(m.at)} ·{" "}
                      {m.rounds === 4 ? "完整四回合" : "提早結束"}
                    </strong>
                    <p>
                      {m.teams
                        .map(
                          (t) => `${t.name} ${t.score} 分（${t.completed} 題）`,
                        )
                        .join(" ／ ")}
                    </p>
                    <details>
                      <summary>查看實際記錄的科學理由與教師評分</summary>
                      {m.teams.map((t) => (
                        <div key={t.name}>
                          <h4>{t.name}</h4>
                          {t.reasons.map((r, i) => (
                            <p key={i}>
                              第 {r.round} 回合：{r.text || "未記錄理由"}（
                              {r.points} / {r.max} 分）
                            </p>
                          ))}
                        </div>
                      ))}
                    </details>
                  </div>
                ))}
              </div>
            ) : (
              <Empty text="尚無已結束的比賽資料" />
            )}
          </section>
        </>
      ) : tab === "teaching" ? (
        <div className="teaching-content">
          <section className="card"><span className="pill mint">繪本教材對照</span><h2>將圖鑑、知識館與四節課接起來</h2><p>第一節：器官圖鑑＋器官歸位；第二節：骨骼圖鑑＋骨骼與肌肉知識；第三節：消化、循環、呼吸知識館＋接力；第四節：情境、聯盟賽、後測與成果。完整教材與50分鐘時間對照可在「知識教材與紀錄」查看。</p><Button variant="secondary" onClick={()=>setTab('knowledge')}>查看教材、迷思與課次對照<Icon name="arrow" size={17}/></Button></section>
          <section className="card">
            <span className="eyebrow">4 LESSONS × 50 MINUTES</span>
            <h2>從拼對人體，到真正理解人體。</h2>
            <div className="lesson-grid">
              {[
                [
                  "01",
                  "器官的位置與功能",
                  "前測 10 分 → 故事導入 5 分 → 器官歸位 20 分 → 同儕解釋 10 分 → 統整 5 分",
                  "能以解剖學左右描述主要器官位置，並連結基本功能。",
                  "organ",
                ],
                [
                  "02",
                  "骨骼的支持與保護",
                  "回顧 5 分 → 骨架觀察 10 分 → 拼裝與功能題 20 分 → 動作討論 10 分 → 統整 5 分",
                  "能辨識主要骨骼，說明骨骼、關節與肌肉的合作。",
                  "bone",
                ],
                [
                  "03",
                  "器官系統一起工作",
                  "生活提問 5 分 → 系統接力 25 分 → 小組說明 15 分 → 統整 5 分",
                  "能排序消化、呼吸路徑，並區分氣體交換、運輸與利用。",
                  "relay",
                ],
                [
                  "04",
                  "應用、合作與評量",
                  "情境解謎 15 分 → 聯盟賽精選四回合 15 分 → 後測 10 分 → 證據分享與統整 10 分",
                  "能用科學理由解釋生活事件，比較自己的前後測與修復歷程。",
                  "scenario",
                ],
              ].map(([n, title, timing, target, page]) => (
                <article key={n}>
                  <span className="lesson-number">{n}</span>
                  <h3>{title}</h3>
                  <p>{timing}</p>
                  <p>
                    <strong>學習目標：</strong>
                    {target}
                  </p>
                  <Button variant="ghost" onClick={() => go(page)}>
                    開啟課堂任務
                    <Icon name="arrow" size={17} />
                  </Button>
                </article>
              ))}
            </div>
            <p className="small muted">
              第四節建議聯盟賽每隊每回合 1 題、2
              隊。大型班級可分站操作或延伸至下一節，依實際討論時間調整。
            </p>
          </section>
          <section className="card">
            <h2>教師審核重點</h2>
            <ul className="readable-list">
              <li>
                教學示意並非精確醫學解剖圖。請再次確認器官投影與教材圖例的對應，尤其心臟、肝臟、胃及後腹部腎臟的前後關係。
              </li>
              <li>
                骨骼圖以九組構造簡化，兩側肢體成對放置，未呈現所有骨骼、骨性標記與完整關節細節；請依課本補充。
              </li>
              <li>
                消化道排序另列直腸以利學習；直腸在解剖上屬於大腸的一部分。
              </li>
              <li>
                呼吸循環流程是教學用摘要；「細胞利用氧氣參與能量代謝」不是肺直接產生能量。
              </li>
              <li>
                確認七年級授課進度與學生先備知識，必要時調整功能題難度與四節課的時間安排。
              </li>
              <li>
                前後測題目可用於形成性評量，正式研究仍需教師審查題目品質與評量效度。
              </li>
            </ul>
          </section>
          <section className="card">
            <h2>科學內容參考來源</h2>
            <p className="muted">
              內容依官方教育與健康機構資料核對，再改寫成國中生可理解的繁體中文。圖像由本專案原創繪製，非擷取上述來源圖片。
            </p>
            <div className="source-links">
              {sources.map(([title, url]) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {title}
                  <Icon name="arrow" size={16} />
                </a>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="data-settings">
          <section className="card">
            <h2>課堂自由探索</h2>
            <p>
              開啟後，玩家可自由進入所有關卡，方便分站教學或課堂展示。這不會把尚未完成的任務標成完成，也不會直接發證書。
            </p>
            <Button
              variant={model.settings.explore ? "" : "secondary"}
              onClick={() =>
                update((m) => ({
                  ...m,
                  settings: { ...m.settings, explore: !m.settings.explore },
                }))
              }
            >
              <Icon name={model.settings.explore ? "check" : "lock"} />
              {model.settings.explore ? "自由探索已開啟" : "開啟自由探索"}
            </Button>
          </section>
          <section className="card">
            <h2>備份與匯入真實紀錄</h2>
            <p>
              匯出 JSON 可完整備份，再由教師手動合併不同裝置的紀錄。CSV 適合使用
              Excel 檢視。這不是自動跨裝置同步；請只匯入可信來源的課堂檔案。
            </p>
            <div className="button-row">
              <Button onClick={() => exportJSON(model)}>
                <Icon name="download" />
                匯出完整 JSON
              </Button>
              <Button
                variant="secondary"
                onClick={() => fileRef.current?.click()}
              >
                <Icon name="upload" />
                匯入並合併 JSON
              </Button>
              <Button
                variant="ghost"
                onClick={() =>
                  downloadFile(
                    "HUMAN_LAB_前後測.csv",
                    assessmentCSV(model),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                匯出前後測 CSV
              </Button>
            </div>
            <p className="muted small">知識閱讀與小測驗採獨立紀錄。完整備份請同時匯出以下知識JSON。</p><KnowledgeExport all/>
            <input
              type="file"
              accept=".json,application/json"
              ref={fileRef}
              hidden
              onChange={(e) => {
                if (e.target.files?.[0]) void readFile(e.target.files[0]);
              }}
            />
            {message && (
              <div className="feedback neutral" role="status">
                <Icon name="file" />
                <p>{message}</p>
              </div>
            )}
          </section>
          <section className="card">
            <h2>隱私與本機資料</h2>
            <p>
              只記錄暱稱、角色圖示、作答、完成時間與成績，不要求姓名、信箱或聯絡資料。關閉或重新整理後，已完成的紀錄仍會留在相同瀏覽器；無痕視窗或清除瀏覽資料可能移除紀錄。進行中的任務與未結束的比賽不支援中途恢復。
            </p>
            <p>
              這個網站目前沒有雲端學生資料庫、真正多人連線或教師帳號權限。若要學生各自使用，請另外安排連結存取與紀錄檔回收。
            </p>
            <Button variant="danger" onClick={() => setReset(true)}>
              <Icon name="trash" />
              重設原遊戲與知識紀錄
            </Button>
          </section>
        </div>
      )}
      {reset && (
        <Modal title="清除原遊戲與知識紀錄？" onClose={() => setReset(false)}>
          <p>
            此動作會移除原玩家、遊戲、前後測、比賽與原知識紀錄，無法直接復原
新歷程與構造卡紀錄需在各自面板另外重設
建議先匯出完整
            JSON。
          </p>
          <div className="button-row">
            <KnowledgeExport all/>
            <Button variant="secondary" onClick={() => exportJSON(model)}>
              先匯出備份
            </Button>
            <Button variant="ghost" onClick={() => setReset(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                update(() => emptyModel());
                knowledge.clear();
                setReset(false);
                go("home");
              }}
            >
              確認清除原紀錄
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Certificate({ go }: { go: (p: string) => void }) {
  const player = usePlayer();
  if (!certified(player) || !player)
    return (
      <div className="card certificate-locked">
        <Icon name="lock" size={48} />
        <h1>認證正等著你。</h1>
        <p>
          完成前四個主線關卡，才可以取得人體修復師認證。聯盟賽是第五關的延伸合作任務。
        </p>
        <Button onClick={() => go("hub")}>回到任務中心</Button>
      </div>
    );
  const done = completedStages(player);
  const certifiedAt = [1, 2, 3, 4]
    .map(
      (i) =>
        player.results
          .filter((r) => r.stage === i)
          .sort((a, b) => a.at.localeCompare(b.at))[0].at,
    )
    .sort()
    .at(-1)!;
  const png = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 960;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#FFF8EF";
    c.fillRect(0, 0, 1400, 960);
    c.strokeStyle = "#352725";
    c.lineWidth = 3;
    c.strokeRect(36, 36, 1328, 888);
    c.strokeStyle = "#116F79";
    c.strokeRect(52, 52, 1296, 856);
    c.textAlign = "center";
    c.fillStyle = "#116F79";
    c.font = "bold 30px sans-serif";
    c.fillText("HUMAN LAB ｜ 人體修復實驗室", 700, 155);
    c.fillStyle = "#352725";
    c.font = "bold 70px sans-serif";
    c.fillText("人體修復師認證", 700, 285);
    c.font = "24px sans-serif";
    c.fillText("CERTIFICATE OF HUMAN BODY RESTORATION", 700, 342);
    c.fillStyle = "#CF9E49";
    c.font = "56px sans-serif";
    c.fillText("✦  ✦  ✦", 700, 434);
    c.fillStyle = "#352725";
    c.font = "bold 62px sans-serif";
    c.fillText(player.nickname, 700, 550);
    c.font = "27px sans-serif";
    c.fillText("恭喜你！成功完成 HUMAN LAB 人體修復任務！", 700, 630);
    c.font = "24px sans-serif";
    c.fillText("已完成器官歸位、骨骼拼裝、系統合作與生活情境推理", 700, 688);
    c.fillStyle = "#52726F";
    c.font = "22px sans-serif";
    c.fillText(
      `完成日期：${dateLabel(certifiedAt)}     完成關卡：${done.size} / 5`,
      700,
      790,
    );
    c.fillText(
      "學習成就：能觀察、操作，並以科學理由理解人體的合作",
      700,
      835,
    );
    canvas.toBlob((blob) => {
      if (blob) downloadFile("HUMAN_LAB_人體修復師認證.png", blob, "image/png");
    });
  };
  return (
    <>
      <div className="page-heading no-print">
        <div>
          <div className="eyebrow">MISSION ACCOMPLISHED</div>
          <h1>恭喜你，人體修復師！</h1>
          <p>你成功讓研究中心的主線模組恢復運作。</p>
        </div>
      </div>
      <div className="certificate" id="certificate">
        <div className="certificate-inner">
          <div className="certificate-brand">
            <Icon name="flask" size={28} />
            HUMAN LAB<span>人體修復實驗室</span>
          </div>
          <div className="certificate-stars">✦　✦　✦</div>
          <span className="eyebrow">CERTIFICATE OF HUMAN BODY RESTORATION</span>
          <h1>人體修復師認證</h1>
          <div className="certificate-name">{player.nickname}</div>
          <p>恭喜你！成功完成 HUMAN LAB 人體修復任務！</p>
          <p className="muted">器官歸位・骨骼拼裝・系統合作・生活情境推理</p>
          <div className="certificate-seal">
            <Icon name="award" size={34} />
            <span>
              REPAIR
              <br />
              SPECIALIST
            </span>
          </div>
          <div className="certificate-bottom">
            <span>完成日期：{dateLabel(certifiedAt)}</span>
            <span>已完成關卡：{done.size} / 5（主線 4 / 4）</span>
          </div>
          <small>學習成就：能觀察、操作，並以科學理由理解人體的合作</small>
        </div>
      </div>
      <div className="button-row certificate-actions no-print">
        <Button onClick={png}>
          <Icon name="download" />
          下載 PNG 證書
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Icon name="file" />
          列印證書
        </Button>
        <Button variant="ghost" onClick={() => go("hub")}>
          返回任務中心
        </Button>
      </div>
    </>
  );
}
