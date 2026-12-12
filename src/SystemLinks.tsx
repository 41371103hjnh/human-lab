import { useState } from "react";
import { Button, Icon } from "./ui";
const pairs = [
  {
    id: "alveoli",
    label: "肺泡",
    role: "與微血管交換氣體",
    hint: "肺泡壁薄且周圍有微血管，是氣體交換場所。",
  },
  {
    id: "heart",
    label: "心臟",
    role: "推動血液循環",
    hint: "心臟是循環系統的幫浦，並不直接製造氧氣。",
  },
  {
    id: "blood",
    label: "血液",
    role: "運輸氧氣到組織",
    hint: "血液在血管內流動，提供長距離的物質運輸。",
  },
  {
    id: "cells",
    label: "細胞",
    role: "利用氧氣參與能量代謝",
    hint: "身體細胞利用氧氣參與能量代謝，而非由肺製造能量。",
  },
];
export default function SystemLinks({
  answer,
  done,
}: {
  answer: (concept: string, id: string, correct: boolean) => void;
  done: () => void;
}) {
  const [gaps, setGaps] = useState(["", ""]),
    [gapsDone, setGapsDone] = useState(false),
    [active, setActive] = useState<string | null>(null),
    [matched, setMatched] = useState<string[]>([]),
    [message, setMessage] = useState(""),
    [finished, setFinished] = useState(false);
  const checkGaps = () => {
    const ok = gaps[0] === "blood" && gaps[1] === "tissue";
    answer("氧氣流程補空", "oxygen-gaps", ok);
    setGapsDone(ok);
    setMessage(
      ok
        ? "流程補空正確！接著把構造與功能連起來。"
        : "先想：肺泡交換後，誰負責長距離運輸？氧氣再從血液進入哪裡？",
    );
  };
  const connect = (id: string) => {
    if (!active) {
      setMessage("先選左側構造，再選右側的功能。");
      return;
    }
    const p = pairs.find((x) => x.id === active)!;
    const correct = id === active;
    answer(`${p.label}的系統分工`, `connect-${active}`, correct);
    setMessage(
      correct
        ? `${p.label}連線成功。${p.hint}`
        : `這兩個功能還接不上。${p.hint}`,
    );
    if (correct) {
      const next = [...matched, active];
      setMatched(next);
      setActive(null);
      if (next.length === pairs.length) {
        setFinished(true);
        done();
      }
    }
  };
  return (
    <section className="system-links">
      <span className="section-label">
        <Icon name="route" size={17} />
        最後校準：補空與連線
      </span>
      <h3>氧氣如何從肺泡到達細胞？</h3>
      <div className="gap-flow">
        <span>肺泡</span>
        <Icon name="down" size={17} />
        <label>
          第一個空格
          <select
            aria-label="氧氣流程第一個空格"
            disabled={gapsDone}
            value={gaps[0]}
            onChange={(e) => setGaps((v) => [e.target.value, v[1]])}
          >
            <option value="">選擇運輸工具</option>
            <option value="food">食道</option>
            <option value="blood">血液</option>
            <option value="bone">骨骼</option>
          </select>
        </label>
        <Icon name="down" size={17} />
        <label>
          第二個空格
          <select
            aria-label="氧氣流程第二個空格"
            disabled={gapsDone}
            value={gaps[1]}
            onChange={(e) => setGaps((v) => [v[0], e.target.value])}
          >
            <option value="">選擇到達的位置</option>
            <option value="stomach">胃內的食物</option>
            <option value="trachea">氣管內部</option>
            <option value="tissue">身體組織的細胞</option>
          </select>
        </label>
      </div>
      {!gapsDone && (
        <Button
          variant="secondary"
          disabled={gaps.some((x) => !x)}
          onClick={checkGaps}
        >
          檢查流程補空
        </Button>
      )}
      {gapsDone && (
        <>
          <h3>選構造，再連到它的功能。</h3>
          <div className="connection-grid">
            <div>
              {pairs.map((p) => (
                <button
                  key={p.id}
                  disabled={matched.includes(p.id)}
                  className={`${active === p.id ? "selected" : ""} ${matched.includes(p.id) ? "complete" : ""}`}
                  onClick={() => setActive(p.id)}
                >
                  {p.label}
                  {matched.includes(p.id) && <Icon name="check" size={15} />}
                </button>
              ))}
            </div>
            <svg
              className="connection-lines"
              viewBox="0 0 80 220"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {matched.map((id) => {
                const left = pairs.findIndex((p) => p.id === id),
                  right = [2, 0, 3, 1].findIndex((n) => pairs[n].id === id);
                return (
                  <path
                    key={id}
                    d={`M0 ${27 + left * 55}C40 ${27 + left * 55} 40 ${27 + right * 55} 80 ${27 + right * 55}`}
                    fill="none"
                    stroke="#74B59A"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
            <div>
              {[2, 0, 3, 1].map((i) => (
                <button
                  key={pairs[i].id}
                  disabled={matched.includes(pairs[i].id)}
                  className={matched.includes(pairs[i].id) ? "complete" : ""}
                  onClick={() => connect(pairs[i].id)}
                >
                  {pairs[i].role}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      {message && (
        <div
          className={`feedback ${finished ? "success" : "neutral"}`}
          role="status"
        >
          <Icon name={finished ? "done" : "bulb"} size={18} />
          <p>{message}</p>
        </div>
      )}
      {finished && (
        <span className="pill mint">流程補空與四組連線都已完成</span>
      )}
    </section>
  );
}
