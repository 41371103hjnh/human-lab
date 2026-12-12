import {useImmersive} from './useImmersive';
import {CourseReturn} from './classroomBridgeUI';
import { OrganPortrait, FieldSteps } from './storybook';
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FlaskConical,
  Heart,
  HelpCircle,
  Home,
  Layers,
  Lightbulb,
  Lock,
  Menu,
  Pause,
  Play,
  RotateCcw,
  Route,
  Search,
  Settings,
  Shield,
  Star,
  Target,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
  Bone,
  Droplets,
  Utensils,
  CheckCircle2,
  FileText,
  Trash2,
  Upload,
  Move,
  Monitor,
  ChevronRight,
} from "lucide-react";
import { useStore } from "./store";
import { useLeaveGuard } from "./navigation";
import { missionLearning } from "./interaction";
import { useKnowledge } from './knowledgeContext';
import { gameKnowledge, recommendations, topicName, type Topic } from './knowledgeData';
import { accuracy, formatTime, makeResult, type Result } from "./logic";
import {
  missions,
  type Category,
  type Difficulty,
  type Question,
} from "./data";
const icons = {
  activity: Activity,
  arrow: ArrowRight,
  external: ArrowUpRight,
  back: ArrowLeft,
  award: Award,
  chart: BarChart3,
  book: BookOpen,
  brain: Brain,
  check: Check,
  down: ChevronDown,
  up: ChevronUp,
  clock: Clock,
  download: Download,
  flask: FlaskConical,
  heart: Heart,
  help: HelpCircle,
  home: Home,
  layers: Layers,
  bulb: Lightbulb,
  lock: Lock,
  menu: Menu,
  pause: Pause,
  play: Play,
  reset: RotateCcw,
  route: Route,
  search: Search,
  settings: Settings,
  shield: Shield,
  star: Star,
  target: Target,
  users: Users,
  sound: Volume2,
  mute: VolumeX,
  wind: Wind,
  close: X,
  zap: Zap,
  bone: Bone,
  drop: Droplets,
  meal: Utensils,
  done: CheckCircle2,
  file: FileText,
  trash: Trash2,
  upload: Upload,
  move: Move,
  monitor: Monitor,
  chevron: ChevronRight,
  run: Activity,
};
export function Icon({
  name,
  size = 20,
  ...rest
}: {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const I = icons[name as keyof typeof icons] ?? FlaskConical;
  return <I size={size} strokeWidth={1.8} aria-hidden="true" {...rest} />;
}
export function Button({
  children,
  onClick,
  variant = "",
  className = "",
  disabled = false,
  type = "button",
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: string;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  "aria-label"?: string;
}) {
  return (
    <button
      type={type}
      className={`btn ${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div className="progress-wrap">
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          <strong>{Math.round(value)}%</strong>
        </div>
      )}
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "任務進度"}
      >
        <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}
export function Stars({ count = 0 }: { count?: number }) {
  return (
    <span className="stars" aria-label={`${count} 顆星`}>
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          size={20}
          className={count >= i ? "earned" : ""}
          fill={count >= i ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    const focusables = () =>
      ref.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled),input,select,textarea,a[href],[tabindex="0"]',
      );
    focusables()?.[0]?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const els = focusables();
        if (!els?.length) return;
        const first = els[0],
          last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      old?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="關閉視窗" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function SettingsControls({ compact = false }: { compact?: boolean }) {
  const { model, update } = useStore();
  return (
    <div className={`settings-controls ${compact ? "compact" : ""}`}>
      <button className="setting-button projection-toggle" onClick={() => update(m => ({...m, settings: {...m.settings, projection: !m.settings.projection}}))} aria-pressed={Boolean(model.settings.projection)} aria-label={model.settings.projection ? "關閉投影模式" : "開啟投影模式"}><Icon name="monitor" size={18}/><span>{model.settings.projection ? "投影模式中" : "投影模式"}</span></button>
      <button
        className="setting-button"
        onClick={() =>
          update((m) => ({
            ...m,
            settings: { ...m.settings, sound: !m.settings.sound },
          }))
        }
        aria-pressed={model.settings.sound}
        aria-label={model.settings.sound ? "關閉音效" : "開啟音效"}
      >
        <Icon name={model.settings.sound ? "sound" : "mute"} size={18} />
        {!compact && <span>音效{model.settings.sound ? "開啟" : "關閉"}</span>}
      </button>
      <button
        className="setting-button reduce-control"
        onClick={() =>
          update((m) => ({
            ...m,
            settings: { ...m.settings, reduced: !m.settings.reduced },
          }))
        }
        aria-pressed={model.settings.reduced}
        aria-label={model.settings.reduced ? "關閉動畫減量" : "開啟動畫減量"}
      >
        <Icon name="activity" size={18} />
        <span>{model.settings.reduced ? "動畫已減量" : "動畫減量"}</span>
      </button>
    </div>
  );
}
let audioContext: AudioContext | null = null;
export function playTone(correct: boolean, enabled: boolean) {
  if (!enabled) return;
  try {
    audioContext ??= new AudioContext();
    void audioContext.resume();
    const osc = audioContext.createOscillator(),
      gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    const t = audioContext.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(correct ? 520 : 220, t);
    osc.frequency.exponentialRampToValueAtTime(correct ? 780 : 150, t + 0.13);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
    osc.start(t);
    osc.stop(t + 0.24);
  } catch {}
}
export function useSession(stage: number) {
  const { attempt, complete, model } = useStore();
  const knowledgeOpen=Boolean(useKnowledge().topic);
  const [active, setActive] = useState(false),
    [paused, setPaused] = useState(false),
    [seconds, setSeconds] = useState(0),
    [difficulty, setDifficulty] = useState<Difficulty>("easy"),
    [result, setResult] = useState<Result | null>(null),
    [stats, setStats] = useState({ correct: 0, total: 0 });
  const counts = useRef({ correct: 0, total: 0, review: [] as string[] }),
    elapsed = useRef(0);
  useEffect(() => {
    if (!active || paused || result || knowledgeOpen) return;
    const id = setInterval(() => {
      elapsed.current++;
      setSeconds(elapsed.current);
    }, 1000);
    return () => clearInterval(id);
  }, [active, paused, result, knowledgeOpen]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && active && !result) setPaused(true);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [active, result]);
  const answer = (
    category: Category,
    concept: string,
    id: string,
    correct: boolean,
  ) => {
    if(paused || knowledgeOpen || !active || result) return;
    counts.current.total++;
    if (correct) counts.current.correct++;
    else counts.current.review.push(concept);
    setStats({ correct: counts.current.correct, total: counts.current.total });
    attempt(stage, category, concept, id, correct);
    playTone(correct, model.settings.sound);
  };
  const finish = () => {
    const c = counts.current;
    const r = makeResult(
      stage,
      c.correct,
      c.total,
      elapsed.current,
      c.review,
      difficulty,
    );
    complete(r);
    setResult(r);
    setActive(false);
  };
  const reset = () => {
    setActive(false);
    setPaused(false);
    setSeconds(0);
    elapsed.current = 0;
    counts.current = { correct: 0, total: 0, review: [] };
    setStats({ correct: 0, total: 0 });
    setResult(null);
  };
  return {
    active,
    setActive,
    paused,
    setPaused,
    seconds,
    difficulty,
    setDifficulty,
    result,
    stats,
    answer,
    finish,
    reset,
    stage,
  };
}
export type Session = ReturnType<typeof useSession>;
export function KnowledgeButton({topic,label,preserve=true}:{topic:Topic;label?:string;preserve?:boolean}){
  const k=useKnowledge();
  return <Button variant="ghost" className="knowledge-help-button" onClick={()=>k.open(topic,preserve)}><Icon name="book" size={17}/>{label??'查看'+topicName(topic)+'知識卡'}</Button>;
}
export function GameFrame({
  session,
  children,
  progress,
  onRestart,
  go,
  onHint,
}: {
  session: Session;
  children: ReactNode;
  progress: number;
  onRestart: () => void;
  go: (page: string) => void;
  onHint?: () => void;
}) {
  const view=useImmersive(session.active&&!session.result);
  const [confirm, setConfirm] = useState<"restart" | "leave" | null>(null);
  const releaseGuard = useLeaveGuard(session.active && !session.result);
  useEffect(() => { window.scrollTo({top: 0, behavior: "instant"}); }, [session.active]);
  const mission = missions[session.stage - 1];
  if (session.result)
    return (
      <ResultPanel result={session.result} onRestart={onRestart} go={go} />
    );
  return (
    <section className={view.immersive?"game-frame immersive-game":"game-frame reading-game"}>
      <div className="page-heading game-heading">
        <div>
          <div className="eyebrow">
            修復任務 {String(session.stage).padStart(2, "0")}{" "}
            <span>／ {mission.en}</span>
          </div>
          <h1>{mission.title}</h1>
          <p>{mission.description}</p>
        </div>
        <div className="game-toolbar">{session.active&&<><CourseReturn go={go}/><button className="mode-switch" aria-pressed={view.immersive} onClick={view.toggle}>{view.immersive?"切回教學閱讀":"切換沉浸操作"}</button></>}
          <span className="timer">
            <Icon name="clock" size={17} />
            {formatTime(session.seconds)}
          </span>
          {session.active && (
            <button
              className="icon-btn"
              onClick={() => session.setPaused(true)}
              aria-label="暫停任務"
            >
              <Icon name="pause" />
            </button>
          )}
          <button
            className="icon-btn"
            aria-label="返回任務中心"
            onClick={() => {
              if (session.active) {
                session.setPaused(true);
                setConfirm("leave");
              } else go("hub");
            }}
          >
            <Icon name="back" />
          </button>
        </div>
      </div>
      {session.active && (
        <div className="game-progress">
          <Progress value={progress} label="系統修復進度" />
          <span className="attempt-counter">
            {session.stats.total
              ? `本次 ${session.stats.correct} / ${session.stats.total} 次判定正確`
              : "準備就緒，開始觀察吧"}
          </span>
        </div>
      )}
      {session.active && <FieldSteps/>}
      {session.active && <details className="mission-brief"><summary><Icon name="target" size={18}/>任務目標與操作說明<span>展開查看</span></summary><p><strong>學習目標：</strong>{missionLearning[session.stage]?.goal}</p><p><strong>怎麼操作：</strong>{missionLearning[session.stage]?.controls}</p><p><strong>過關條件：</strong>{missionLearning[session.stage]?.complete}</p></details>}
      {session.active&&<div className="in-game-knowledge"><span><Icon name="book" size={18}/>卡住了？把知識帶回挑戰。</span><div>{gameKnowledge[session.stage]?.map(t=><KnowledgeButton key={t.kind+t.id} topic={t} label={topicName(t)}/>)}</div><small>閱讀期間暫停計時，關閉後保留定位與作答進度。</small></div>}
      <div className={session.paused ? "paused-content" : ""}>{children}</div>
      {session.active && (
        <div className="game-bottom">
          <span>
            <Icon name="bulb" size={17} />
            先觀察，再操作；每次錯誤都是修復的線索。
          </span>
          <div>
            {onHint && (
              <Button variant="ghost" onClick={onHint}>
                <Icon name="bulb" size={16} />
                取得提示
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                session.setPaused(true);
                setConfirm("restart");
              }}
            >
              <Icon name="reset" size={16} />
              重新開始
            </Button>
          </div>
        </div>
      )}
      {session.paused && !confirm && (
        <Modal title="任務已暫停" onClose={() => session.setPaused(false)}>
          <div className="empty-state">
            <Icon name="pause" size={42} />
            <p>研究艙進入待機。計時已暫停，你可以休息一下。</p>
            <Button onClick={() => session.setPaused(false)}>
              <Icon name="play" />
              繼續修復
            </Button>
            <Button variant="ghost" onClick={() => setConfirm("leave")}>
              中止並返回
            </Button>
          </div>
        </Modal>
      )}
      {confirm && (
        <Modal
          title={confirm === "leave" ? "中止這次任務？" : "重新開始這次任務？"}
          onClose={() => {
            setConfirm(null);
            session.setPaused(false);
          }}
        >
          <p>
            已保存的學習紀錄與歷次成績會保留。這次未完成的進度會清除，已發生的作答仍會保留為練習紀錄。
          </p>
          <div className="button-row">
            <Button
              variant="secondary"
              onClick={() => {
                setConfirm(null);
                session.setPaused(false);
              }}
            >
              繼續這次任務
            </Button>
            <Button
              onClick={() => {
                const action = confirm;
                setConfirm(null);
                if (action === "leave") { releaseGuard(); go("hub"); }
                else onRestart();
              }}
            >
              {confirm === "leave" ? "中止任務" : "重新開始"}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
export function MissionIntro({
  session,
  title,
  description,
  icon,
  children,
}: {
  session: Session;
  title: string;
  description: string;
  icon: string;
  children?: ReactNode;
}) {
  return (
    <div className="mission-intro card">
      <div className="intro-symbol">
        <Icon name={icon} size={52} />
      </div>
      <span className="pill">2050・研究中心緊急任務</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {session.stage <= 2 && (
        <fieldset className="difficulty-options">
          <legend>選擇你的任務難度</legend>
          {(
            [
              ["easy", "初級", "人體探索員"],
              ["medium", "中級", "人體研究員"],
              ["hard", "高級", "人體修復師"],
            ] as const
          ).map(([v, label, sub]) => (
            <button
              key={v}
              className={session.difficulty === v ? "selected" : ""}
              onClick={() => session.setDifficulty(v)}
              aria-pressed={session.difficulty === v}
            >
              <strong>{label}</strong>
              <span>{sub}</span>
            </button>
          ))}
        </fieldset>
      )}
      {children}
      <div className="intro-learning"><strong><Icon name="target" size={18}/> 本關學習目標</strong><p>{missionLearning[session.stage]?.goal}</p><p><b>過關條件：</b>{missionLearning[session.stage]?.complete}</p></div>
      <div className="intro-learning-actions">{gameKnowledge[session.stage]?.[0]&&<KnowledgeButton topic={gameKnowledge[session.stage][0]} label="先學習相關知識"/>}
      <Button onClick={() => session.setActive(true)}>
        直接開始挑戰
        <Icon name="arrow" />
      </Button>
      </div>
      <small>不限重試次數・速度不影響星等・只儲存本機學習資料</small>
    </div>
  );
}
export function ResultPanel({
  result,
  onRestart,
  go,
}: {
  result: Result;
  onRestart: () => void;
  go: (p: string) => void;
}) {
  return (
    <div className="result-panel card">
      <div className="result-burst">
        <OrganPortrait id="heart" face/>
      </div>
      <span className="pill">
        修復成功・任務 {String(result.stage).padStart(2, "0")}
      </span>
      <h1>任務完成，理解再前進一頁</h1>
      <p>你不只把人體拼回來，也更了解它如何運作。</p>
      <Stars count={result.stars} />
      <div className="result-stats">
        <div>
          <strong>{result.score}%</strong>
          <span>本次作答正確率</span>
        </div>
        <div>
          <strong>{result.errors}</strong>
          <span>錯誤次數</span>
        </div>
        <div>
          <strong>{formatTime(result.seconds)}</strong>
          <span>完成時間</span>
        </div>
      </div>
      <p className="muted">
        正確判定 {result.correct} 次／總嘗試 {result.total} 次。90% 以上 3
        星、70% 以上 2 星，其餘 1 星；完成任務即獲得認可。
      </p>
      <div className="review-box">
        <Icon name="book" />
        <div>
          <strong>
            {result.review.length
              ? "再複習一下，會更有把握"
              : "太好了！這次沒有需要補強的項目"}
          </strong>
          <p>
            {result.review.length
              ? result.review.join("、")
              : "下次可以挑戰更少提示，或試著向同學解釋你學到的概念。"}
          </p>
        </div>
      </div>
      <div className="result-learning"><strong><Icon name="brain" size={20}/>把修復變成理解</strong><p>{missionLearning[result.stage]?.reflection}</p><small>請用自己的話向同學說明一次，再前往下一個任務。</small></div>
      {result.review.length>0&&<section className="result-knowledge"><h3>依照這次錯誤，推薦你回頭探索</h3><p>來自本次實際紀錄：{result.review.join('、')}。</p><div className="chip-row">{recommendations(result.review,result.stage).map(t=><KnowledgeButton key={t.kind+t.id} topic={t} preserve={false}/>)}</div></section>}
      <div className="button-row">
        <Button onClick={() => go("hub")}>
          返回任務中心
          <Icon name="arrow" />
        </Button>
        <Button variant="secondary" onClick={onRestart}>
          <Icon name="reset" />
          再次挑戰
        </Button>
        <Button variant="ghost" onClick={() => go("records")}>
          查看學習紀錄
        </Button>
      </div>
    </div>
  );
}
export function PracticeQuestion({
  question,
  onAnswer,
  onNext,
  nextLabel = "下一題",
}: {
  question: Question;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const [chosen, setChosen] = useState<number | null>(null),
    [right, setRight] = useState(false),
    [errors, setErrors] = useState(0),
    [showHint, setShowHint] = useState(false);
  const choose = (i: number) => {
    if (right) return;
    const correct = i === question.answer;
    setChosen(i);
    setRight(correct);
    if (!correct) setErrors((e) => e + 1);
    onAnswer(correct);
  };
  return (
    <div className="question-content">
      <span className="pill">功能檢核・理解為什麼</span>
      <h2>{question.prompt}</h2>
      {!right && (
        <Button variant="ghost" onClick={() => setShowHint((v) => !v)}>
          <Icon name="bulb" size={16} />
          {showHint ? "收起線索" : "查看線索"}
        </Button>
      )}
      {showHint && chosen === null && (
        <div className="feedback neutral" role="status">
          <Icon name="bulb" size={18} />
          <p>{question.hint}</p>
        </div>
      )}
      <div className="answer-options">
        {question.options.map((o, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            disabled={right}
            className={`${chosen === i ? (right ? "correct" : "incorrect") : ""}`}
          >
            <span className="option-letter">{"ABCD"[i]}</span>
            <span>{o}</span>
            {chosen === i && <Icon name={right ? "check" : "close"} />}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div
          className={`feedback ${right ? "success" : "error"}`}
          role="status"
        >
          <Icon name={right ? "done" : "bulb"} />
          <div>
            <strong>
              {right ? "判斷正確！一起看看原因。" : "還差一點，再找一個線索。"}
            </strong>
            <p>{right ? question.explanation : question.hint}</p>
            {!right && errors >= 3 && (
              <p>對照引導：{question.explanation} 讀完後，請重新選擇。</p>
            )}
          </div>
        </div>
      )}
      {right && (
        <Button onClick={onNext}>
          {nextLabel}
          <Icon name="arrow" />
        </Button>
      )}
      {chosen!==null&&!right&&recommendations([question.concept],question.unit)[0]&&<KnowledgeButton topic={recommendations([question.concept],question.unit)[0]}/>}
    </div>
  );
}
export function downloadFile(
  name: string,
  content: BlobPart,
  type = "text/plain;charset=utf-8",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat("zh-TW", {
    dateStyle: "medium",
    timeZone: "Asia/Taipei",
  }).format(new Date(iso));
export function Empty({
  text = "尚無資料",
  icon = "chart",
}: {
  text?: string;
  icon?: string;
}) {
  return (
    <div className="empty-state">
      <Icon name={icon} size={34} />
      <p>{text}</p>
    </div>
  );
}
