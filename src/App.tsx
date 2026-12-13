import {ClassroomPage} from './ClassroomPage';
import {ClassroomRibbon} from './classroomBridgeUI';
import {InquiryPage} from './InquiryActivity';
import { useCallback, useEffect, useRef, useState } from "react";
import { LeaveGuard } from "./navigation";
import { missions } from "./data";
import { usePlayer, useStore } from "./store";
import { bestResult, canPlay, certified, completedStages, uid } from "./logic";
import { Anatomy } from "./art";
import { HomeBook } from "./HomeBook";
import { Button, Icon, Modal, Progress, SettingsControls, Stars } from "./ui";
import { PartGame, RelayGame, ScenarioGame } from "./games";
import { League } from "./league";
import { AssessmentPage, Certificate, Records, Teacher } from "./learning";
import { Atlas } from './atlas';
import { BodySystems } from './bodySystems';
import { KnowledgeDrawer } from './KnowledgeDrawer';
import { KnowledgeRecords } from './knowledgeProgress';
import { getSystem } from './knowledgeData';
const avatars = ["flask", "brain", "heart", "bone", "wind", "zap"];
function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick} aria-label="HUMAN LAB 回首頁">
      <span className="brand-mark">
        <span>H</span>
        <i />
      </span>
      <span>
        HUMAN LAB<small>人體修復實驗室</small>
      </span>
    </button>
  );
}
const titles: Record<string, string> = {
  classroom:"課堂任務模式",
  atlas: '人體探索圖鑑',
  systems: '器官系統知識館',
  'knowledge-records': '我的知識學習成果',
  hub: "任務中心",
  organ: "器官歸位",
  bone: "骨骼拼裝",
  relay: "系統接力",
  scenario: "生活解謎",
  league: "聯盟競賽",
  records: "學習紀錄",
  teacher: "教師專區",
  pretest: "任務前測",
  posttest: "修復後測",
  certificate: "修復師認證",
  guide: "操作指南",
  setup: "玩家設定",
};
export default function App() {
  const { model, warning, setWarning } = useStore();
  const player = usePlayer();
  // 背景音樂
const bgmRef = useRef<HTMLAudioElement | null>(null);

useEffect(() => {
  if (!bgmRef.current) {
    bgmRef.current = new Audio(
  "https://41371103hjnh.github.io/human-lab/bgm.m4a"
);
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.25;
  }

  const bgm = bgmRef.current;

  const playMusic = () => {
    if (model.settings.sound && bgm.paused) {
      bgm.play().catch(() => {});
    }
  };

  if (model.settings.sound) {
    playMusic();
    window.addEventListener("click", playMusic);
    window.addEventListener("keydown", playMusic);
  } else {
    bgm.pause();
  }

  return () => {
    window.removeEventListener("click", playMusic);
    window.removeEventListener("keydown", playMusic);
    bgm.pause();
  };
}, [model.settings.sound]);
  const guard = useRef(false), currentPage = useRef(location.hash.slice(1) || "home");
  const registerGuard = useCallback((active: boolean) => { guard.current = active; }, []);
  const [pendingPage, setPendingPage] = useState<string | null>(null);
  const [page, setPage] = useState(() => location.hash.slice(1) || "home"),
    [menu, setMenu] = useState(false),
    [locked, setLocked] = useState(false),
    [mobile, setMobile] = useState(
      () => matchMedia("(max-width:720px)").matches,
    );
  const navigate = (target: string) => {
    if (location.hash !== "#" + target)
      history.pushState(null, "", "#" + target);
    setPage(target);
    currentPage.current = target;
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const go = (target: string) => {
    if (guard.current && target !== currentPage.current) setPendingPage(target);
    else navigate(target);
  };
  useEffect(() => {
    const handle = () => {
      const next = location.hash.slice(1) || "home";
      if (guard.current && next !== currentPage.current) {
        history.pushState(null, "", "#" + currentPage.current);
        setPendingPage(next);
        return;
      }
      currentPage.current = next;
      setPage(next);
      setMenu(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handle);
    window.addEventListener("popstate", handle);
    return () => {
      window.removeEventListener("hashchange", handle);
      window.removeEventListener("popstate", handle);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.reduced = String(model.settings.reduced);
    document.documentElement.dataset.projection = String(Boolean(model.settings.projection));
  }, [model.settings.reduced, model.settings.projection]);
  useEffect(() => {
    const publicPages = ["home", "setup", "teacher", "guide", "atlas", "systems", "knowledge-records","classroom","mechanisms"];
    if (!player && !publicPages.includes(page) && !page.startsWith('system-') && !page.startsWith('mechanism-') && !page.startsWith('inquiry-')) go("setup");
  }, [page, player?.id]);
  useEffect(() => {
    const mq = matchMedia("(max-width:720px)");
    const change = () => setMobile(mq.matches);
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  const openMission = (id: number) => {
    if (canPlay(id, player, model.settings.explore)) go(missions[id - 1].page);
    else setLocked(true);
  };
  let content;
  if (page === "home")
    return (
      <>
        <ClassroomRibbon go={go}/><HomePage go={go} />
        <KnowledgeDrawer go={go}/>
        {warning && <Warning text={warning} close={() => setWarning("")} />}
      </>
    );
  if(page==='classroom') content=<ClassroomPage go={go}/>;
  else if(page==='mechanisms'||page.startsWith('mechanism-')) content=<BodySystems id={page.startsWith('mechanism-')?page.slice(10):undefined} go={go}/>;
  else if(page.startsWith('inquiry-')) content=<InquiryPage id={page.slice(8)} go={go}/>;
  else if (page === 'atlas') content = <Atlas go={go}/>;
  else if (page === 'systems' || page.startsWith('system-')) content = <BodySystems id={page.startsWith('system-')?page.slice(7):undefined} go={go}/>;
  else if (page === 'knowledge-records') content = <KnowledgeRecords go={go}/>;
  else if (page === "setup") content = <Setup go={go} />;
  else if (page === "hub") content = <Hub go={go} openMission={openMission} />;
  else if (page === "organ" || page === "bone")
    content = <PartGame key={page} bone={page === "bone"} go={go} />;
  else if (page === "relay") content = <RelayGame go={go} />;
  else if (page === "scenario") content = <ScenarioGame go={go} />;
  else if (page === "league") content = <League go={go} />;
  else if (page === "records") content = <Records go={go} />;
  else if (page === "teacher") content = <TeacherGate go={go} />;
  else if (page === "pretest" || page === "posttest")
    content = (
      <AssessmentPage
        key={page}
        kind={page === "pretest" ? "pre" : "post"}
        go={go}
      />
    );
  else if (page === "certificate") content = <Certificate go={go} />;
  else content = <Guide go={go} />;
  // Direct URL access still follows normal single-player unlock rules.
  const currentMission = missions.find((m) => m.page === page);
  if (
    player &&
    currentMission &&
    currentMission.id !== 5 &&
    !canPlay(currentMission.id, player, model.settings.explore)
  )
    content = (
      <div className="card locked-card">
        <Icon name="lock" size={42} />
        <h1>修復任務尚未解鎖</h1>
        <p>請先完成前一關。教師也可以在「資料與設定」開啟課堂自由探索。</p>
        <Button onClick={() => go("hub")}>返回任務中心</Button>
      </div>
    );
  return (
    <LeaveGuard.Provider value={registerGuard}>
    <div className={`app-shell ${menu ? "menu-open" : ""}`} data-page={page}>
      <aside
        id="workspace-navigation"
        className="sidebar no-print"
        inert={mobile && !menu}
        aria-hidden={mobile && !menu}
      >
        <Brand onClick={() => go("home")} />
        <div className="sidebar-label">HUMAN FIELD BOOK / VOL 03</div>
        <nav>
          <button onClick={()=>go("classroom")}><Icon name="book"/>課堂任務模式</button>
          <button className={page==='atlas'?'active':''} onClick={()=>go('atlas')}><Icon name="search"/>人體探索圖鑑</button>
          <button className={page==='systems'||page.startsWith('system-')?'active':''} onClick={()=>go('systems')}><Icon name="book"/>器官系統知識館</button>
          <div className="nav-divider"/>
          <button
            className={page === "hub" ? "active" : ""}
            onClick={() => go(player ? "hub" : "setup")}
          >
            <Icon name="layers" />
            任務中心
            <Icon name="chevron" size={16} />
          </button>
          <div className="mission-nav">
            {missions.map((m) => (
              <button
                key={m.id}
                className={page === m.page ? "active" : ""}
                onClick={() => (player ? openMission(m.id) : go("setup"))}
              >
                <span>0{m.id}</span>
                {m.title
                  .replace("大挑戰", "")
                  .replace("工程師", "")
                  .replace("人體系統", "系統")
                  .replace("人體事件", "生活事件")
                  .replace("人體修復", "修復")}
              </button>
            ))}
          </div>
          <div className="nav-divider" />
          <button
            className={page === "records" || page==='knowledge-records' ? "active" : ""}
            onClick={() => go(player?'records':'knowledge-records')}
          >
            <Icon name="chart" />
            我的探險手冊
          </button>
          <button
            className={
              page === "pretest" || page === "posttest" ? "active" : ""
            }
            onClick={() => go("pretest")}
          >
            <Icon name="book" />
            前測與後測
          </button>
          <button
            className={page === "certificate" ? "active" : ""}
            onClick={() => go("certificate")}
          >
            <Icon name="award" />
            修復師認證
          </button>
          <div className="nav-divider" />
          <button
            className={page === "teacher" ? "active" : ""}
            onClick={() => go("teacher")}
          >
            <Icon name="users" />
            教師專區
          </button>
          <button
            className={page === "guide" ? "active" : ""}
            onClick={() => go("guide")}
          >
            <Icon name="help" />
            操作指南
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="system-status">
            <i className="live-dot" />
            本機學習模式<span>進度儲存於此瀏覽器</span>
          </div>
          {player && (
            <button className="profile-switch" onClick={() => go("setup")}>
              <span className="avatar small-avatar">
                <Icon name={avatars[player.avatar]} />
              </span>
              <span>
                {player.nickname}
                <small>切換玩家</small>
              </span>
              <Icon name="chevron" size={16} />
            </button>
          )}
        </div>
      </aside>
      {menu && (
        <button
          className="drawer-shade"
          aria-label="關閉選單"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="app-main">
        <header className="workspace-header no-print">
          <div className="header-breadcrumb">
            <button
              className="mobile-menu icon-btn"
              aria-label="開啟導覽選單"
              aria-expanded={menu}
              aria-controls="workspace-navigation"
              onClick={() => setMenu(!menu)}
            >
              <Icon name="menu" />
            </button>
            <span>人體研究中心</span>
            <Icon name="chevron" size={15} />
            <strong>{page.startsWith('system-')?getSystem(page.slice(7))?.name??'系統知識':page.startsWith('mechanism-')?'人體運作觀察':page.startsWith('inquiry-')?'生活預測與修正':titles[page] ?? "操作指南"}</strong>
          </div>
          <SettingsControls compact />
          <span className="header-status">
            <i className="live-dot" />
            實驗室待命中
          </span>
        </header>
        {page!=="classroom"&&<ClassroomRibbon go={go}/>}<main className="workspace-content" id="main-content" key={page} inert={pendingPage !== null}>
          {content}
        </main>
        <footer className="workspace-footer no-print">
          <span>HUMAN LAB © 2050 · 探索人體｜理解系統｜完成任務</span>
          <span>教學示意・無需真實姓名</span>
        </footer>
      </div>
      {warning && <Warning text={warning} close={() => setWarning("")} />}{" "}
      <KnowledgeDrawer go={go}/>
      {pendingPage && <Modal title="離開目前的挑戰？" onClose={() => setPendingPage(null)}>
        <p>已完成的成績與已保存的作答會保留。目前未完成的關卡、測驗或賽事進度不會恢復。要繼續目前的挑戰，請選擇留在這裡。</p>
        <div className="button-row"><Button variant="secondary" onClick={() => setPendingPage(null)}>留在這裡</Button><Button onClick={() => { const next = pendingPage; guard.current = false; setPendingPage(null); navigate(next); }}>離開挑戰</Button></div>
      </Modal>}
      {locked && (
        <Modal title="修復任務尚未解鎖" onClose={() => setLocked(false)}>
          <p>
            完成前一關即可解鎖下一個任務。教師若要分站教學，可在教師專區開啟「課堂自由探索」。
          </p>
          <Button onClick={() => setLocked(false)}>繼續目前的修復</Button>
        </Modal>
      )}
    </div>
    </LeaveGuard.Provider>
  );
}
function Warning({ text, close }: { text: string; close: () => void }) {
  return (
    <div className="storage-warning" role="alert">
      <Icon name="shield" />
      <p>{text}</p>
      <button className="icon-btn" aria-label="關閉提醒" onClick={close}>
        <Icon name="close" />
      </button>
    </div>
  );
}
function HomePage({ go }: { go: (p: string) => void }) {
  return <HomeBook go={go} brand={<Brand onClick={() => go('home')} />}/>;
}
function Setup({ go }: { go: (p: string) => void }) {
  const { model, update } = useStore();
  const player = usePlayer();
  const [nickname, setNickname] = useState(player?.nickname ?? ""),
    [avatar, setAvatar] = useState(player?.avatar ?? 0),
    [error, setError] = useState("");
  const start = (group: boolean) => {
    const name = nickname.trim();
    if (!name) {
      setError("替自己取個暱稱，研究中心就能記住你的進度。");
      return;
    }
    const existing = model.players.find((p) => p.nickname === name);
    const id = existing?.id ?? uid();
    update((m) => ({
      ...m,
      currentId: id,
      players: existing
        ? m.players
        : [
            ...m.players,
            {
              id,
              nickname: name,
              avatar,
              createdAt: new Date().toISOString(),
              results: [],
              assessments: [],
            },
          ],
    }));
    go(group ? "league" : "hub");
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WELCOME, REPAIR SPECIALIST</div>
          <h1>建立你的修復師檔案。</h1>
          <p>挑戰只需暱稱；閱讀知識也可以直接以訪客開始。</p>
        </div>
        <span className="pill mint">
          <Icon name="shield" size={16} />
          不需要真實姓名
        </span>
      </div>
      <div className="setup-grid">
        <section className="card setup-card">
          <div className="setup-avatar">
            <Icon name={avatars[avatar]} size={48} />
            <i className="live-dot" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              start(false);
            }}
          >
            <label className="field-label" htmlFor="nickname">
              你的修復師暱稱<span>最多 16 個字，請勿輸入個人聯絡資料</span>
            </label>
            <input
              id="nickname"
              className="nickname-input"
              maxLength={16}
              placeholder="例如：細胞探險家"
              value={nickname}
              autoComplete="off"
              onChange={(e) => {
                setNickname(e.target.value);
                setError("");
              }}
            />
            <fieldset className="avatar-options">
              <legend>選一個你的研究員圖示</legend>
              {avatars.map((a, i) => (
                <button
                  type="button"
                  key={a}
                  aria-label={`角色圖示 ${i + 1}`}
                  aria-pressed={avatar === i}
                  onClick={() => setAvatar(i)}
                  className={avatar === i ? "selected" : ""}
                >
                  <Icon name={a} size={26} />
                </button>
              ))}
            </fieldset>
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" className="full">
              開始個人挑戰
              <Icon name="arrow" />
            </Button>
            <Button
              variant="secondary"
              className="full"
              onClick={() => start(true)}
            >
              <Icon name="users" />
              進入同機小組競賽
            </Button>
          </form>
          <Button variant="ghost" className="full" onClick={()=>{update(m=>({...m,currentId:null}));go('atlas');}}><Icon name="book" size={17}/>以訪客閱讀，不建立玩家</Button>
          <small className="muted block">
            同名暱稱會讀取本機原有玩家。請為不同使用者選擇不同暱稱。
          </small>
        </section>
        <aside className="setup-side">
          <div className="card">
            <span className="eyebrow">RESUME YOUR JOURNEY</span>
            <h2>讀取本機學習進度</h2>
            {model.players.length ? (
              <div className="saved-players">
                {model.players.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      update((m) => ({ ...m, currentId: p.id }));
                      go("hub");
                    }}
                  >
                    <span className="avatar">
                      <Icon name={avatars[p.avatar]} />
                    </span>
                    <span>
                      <strong>{p.nickname}</strong>
                      <small>已修復 {completedStages(p).size} / 5 個任務</small>
                    </span>
                    <Icon name="arrow" size={18} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Icon name="flask" size={36} />
                <p>
                  尚無玩家紀錄。
                  <br />
                  第一位修復師，就是你。
                </p>
              </div>
            )}
          </div>
          <div className="setup-story">
            <span className="eyebrow">LAB LOG / 2050.01</span>
            <h3>研究中心需要你。</h3>
            <p>
              器官與骨骼被打亂，模擬系統失去合作。你將從觀察開始，一步一步恢復它們的運作。
            </p>
            <p>完成前四關主線，即可領取人體修復師認證。</p>
          </div>
        </aside>
      </div>
    </>
  );
}
function Hub({
  go,
  openMission,
}: {
  go: (p: string) => void;
  openMission: (id: number) => void;
}) {
  const { model } = useStore();
  const player = usePlayer();
  if (!player) return null;
  const done = completedStages(player),
    stars = missions.reduce(
      (n, m) => n + (bestResult(player, m.id)?.stars ?? 0),
      0,
    );
  return (
    <>
      <div className="page-heading hub-heading">
        <div>
          <span className="eyebrow">REPAIR MISSION CONTROL</span>
          <h1>{player.nickname}，研究中心交給你了。</h1>
          <p>從一個器官開始，讓整個人體重新合作。</p>
        </div>
        <span className="player-tag">
          <span className="avatar">
            <Icon name={avatars[player.avatar]} />
          </span>
          <span>
            人體修復師
            <span className="muted block small">
              {done.size >= 4 ? "進階研究員" : "實習研究員"}
            </span>
          </span>
        </span>
      </div>
      <div className="hub-stats">
        <div>
          <Icon name="activity" />
          <span>整體修復進度</span>
          <strong>{done.size * 20}%</strong>
        </div>
        <div>
          <Icon name="star" />
          <span>累積星星</span>
          <strong>
            {stars}
            <small> / 15</small>
          </strong>
        </div>
        <div>
          <Icon name="done" />
          <span>已完成任務</span>
          <strong>
            {done.size}
            <small> / 5</small>
          </strong>
        </div>
      </div>
      <div className="hub-grid">
        <aside className="hub-model card">
          <div className="card-heading">
            <span className="eyebrow">HUMAN SIMULATION / 01</span>
            <i className="live-dot" />
          </div>
          <h2>人體修復模擬艙</h2>
          <p className="muted small">
            {done.size === 0
              ? "器官失序，等待研究員啟動修復。"
              : done.size < 4
                ? "系統正逐步恢復。下一個任務正在等你。"
                : "主線模組已修復，繼續挑戰合作任務！"}
          </p>
          <Anatomy all />
          <div className="hub-model-progress">
            <Progress value={done.size * 20} label="研究中心復原率" />
            {certified(player) ? (
              <Button className="full" onClick={() => go("certificate")}>
                <Icon name="award" />
                領取修復師認證
              </Button>
            ) : (
              <p>完成 4 個主線任務，即可領取認證。</p>
            )}
          </div>
        </aside>
        <section className="mission-list">
          <div className="mission-list-title">
            <h2>你的五大修復任務</h2>
            <span>
              {model.settings.explore ? "課堂自由探索已開啟" : "依序解鎖主線"}
            </span>
          </div>
          {missions.map((m) => {
            const best = bestResult(player, m.id),
              unlocked = canPlay(m.id, player, model.settings.explore);
            return (
              <article
                className={`mission-card card ${unlocked ? "" : "locked"}`}
                key={m.id}
              >
                <div className="mission-index">0{m.id}</div>
                <span
                  className="mission-icon"
                  style={{ color: m.color, background: m.color + "18" }}
                >
                  <Icon name={m.icon} size={28} />
                </span>
                <div className="mission-info">
                  <div className="mission-title-line">
                    <h3>{m.title}</h3>
                    {best && (
                      <span className="completed-tag">
                        <Icon name="done" size={13} />
                        已完成
                      </span>
                    )}
                  </div>
                  <p>{m.description}</p>
                  <div className="mission-meta">
                    <span>{m.tag}</span>
                    <span>
                      <Icon name="clock" size={12} />
                      {m.time}
                    </span>
                    <span>
                      {m.id <= 2
                        ? "三種難度"
                        : m.id === 5
                          ? "教師設定難度"
                          : "循序理解"}
                    </span>
                  </div>
                  {best && (
                    <div className="best-score">
                      <Stars count={best.stars} />
                      <span>最佳 {best.score}%</span>
                    </div>
                  )}
                </div>
                <button
                  className={`mission-launch ${unlocked ? "" : "disabled"}`}
                  onClick={() => openMission(m.id)}
                  aria-label={`${unlocked ? "開始" : "尚未解鎖"}${m.title}`}
                >
                  <Icon name={unlocked ? "arrow" : "lock"} size={22} />
                  <span>
                    {best ? "再挑戰" : unlocked ? "開始挑戰" : "待解鎖"}
                  </span>
                </button>
              </article>
            );
          })}
        </section>
      </div>
      <section className="hub-learning-banner">
        <div>
          <Icon name="book" size={30} />
          <div>
            <h3>留下學習的起點，看見理解的變化。</h3>
            <p>先做前測，再闖關，最後用後測檢驗自己。</p>
          </div>
        </div>
        <div className="button-row">
          <Button variant="secondary" onClick={() => go("pretest")}>
            開始前測
          </Button>
          <Button variant="ghost" onClick={() => go("posttest")}>
            進行後測
            <Icon name="arrow" size={17} />
          </Button>
        </div>
      </section>
    </>
  );
}
function Guide({ go }: { go: (p: string) => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">QUICK START GUIDE</div>
          <h1>準備好，修復師。</h1>
          <p>不需要先知道所有答案。從觀察開始，讓線索帶你理解。</p>
        </div>
      </div>
      <div className="guide-grid">
        <article className="card guide-step"><span className="eyebrow">EXPLORE / VOL 03</span><Icon name="search" size={34}/><h2>自由探索，不用先建立玩家</h2><p>進入人體探索圖鑑，切換內臟、骨骼、系統或前後位置模式。點構造或名稱開啟知識卡；Tab與Enter也能操作。器官有前後重疊，模型是教學示意。</p><Button variant="ghost" onClick={()=>go('atlas')}>開啟人體探索圖鑑<Icon name="arrow" size={16}/></Button></article>
        <article className="card guide-step"><span className="eyebrow">UNDERSTAND / VOL 03</span><Icon name="book" size={34}/><h2>追流程、辨迷思、留下證據</h2><p>知識館可逐站探索、翻牌和作答。讀完後自行標記；「已閱讀」、「測驗已完成」與「最近各題皆答對」分開記錄，不會因點開頁面就判定學會。</p><Button variant="ghost" onClick={()=>go('systems')}>開啟九大系統知識館<Icon name="arrow" size={16}/></Button></article>
        {[
          [
            "01",
            "挑戰前建立暱稱",
            "閱讀知識不需暱稱；開始修復遊戲才建立玩家。選一個角色圖示即可開始，同一瀏覽器可保存多位玩家，不必使用真名。",
            "users",
          ],
          [
            "02",
            "先選圖卡，再點位置",
            "器官與骨骼可拖到構造區或定位標籤；也可先選圖卡，再點定位區。手機選卡後會回到模型，下方「選圖卡」可快速選下一張。鍵盤可用 Tab 與 Enter。",
            "move",
          ],
          [
            "03",
            "錯誤線索連到知識卡",
            "保留逐步提示與第三次錯誤補練。也可開啟相關知識卡；閱讀時暫停計時與背景操作，按「我了解了，返回挑戰」接續原本定位與作答進度。",
            "bulb",
          ],
          [
            "04",
            "不只定位，還要解釋",
            "拼完後還有功能題。系統接力可用上下按鈕排序；情境解謎需要答案和科學理由。",
            "brain",
          ],
          [
            "05",
            "一起討論與競賽",
            "聯盟賽是同機輪流模式。教師設定隊伍、題數與時間，並依實際科學理由給分。",
            "users",
          ],
          [
            "06",
            "看見學習的改變",
            "前後測各 10 題。學習紀錄保存實際作答，完成四關主線即可下載或列印認證。",
            "award",
          ],
        ].map(([n, title, text, icon]) => (
          <article className="card guide-step" key={n}>
            <span className="eyebrow">STEP {n}</span>
            <Icon name={icon} size={34} />
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="card guide-important">
        <h2>幾個值得記住的小提醒</h2>
        <ul className="readable-list">
          <li>教室展示可開啟上方的「投影模式」：放大題目與回饋、收起側欄；用選單按鈕切換任務，或再按投影按鈕回到一般模式。</li>
          <li>
            正面觀看模型時，畫面左側是人體右側；所有圖像都是簡化的教學示意。
          </li>
          <li>
            分數依正確判定次數除以總嘗試次數，重試會計入。星等不看速度，完成任務即有
            1 星。
          </li>
          <li>
            音效預設關閉，可隨時開啟；動畫減量可降低移動效果，並尊重系統偏好。
          </li>
          <li>
            已完成的成績會保留。重新整理會清除進行中任務，建議先完成或中止再離開。
          </li>
          <li>
            離線模式需先在線上完整載入一次；若瀏覽器允許快取，之後可使用已載入的單人功能。
          </li>
          <li>
            這個版本以本機儲存為主，不提供跨裝置即時房間；教師可用 JSON
            手動合併學生紀錄。
          </li>
        </ul>
        <div className="button-row">
          <Button onClick={() => go("setup")}>
            我準備好了
            <Icon name="arrow" />
          </Button>
          <Button variant="secondary" onClick={() => go("teacher")}>
            查看四節課教學安排
          </Button>
        </div>
      </div>
    </>
  );
}

function TeacherGate({go}: {go: (page: string) => void}) {
  const [allowed, setAllowed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  if (allowed) return <Teacher go={go}/>;
  return <div className="card locked-card"><Icon name="lock" size={42}/><h1>教師專區</h1><form onSubmit={e=>{e.preventDefault(); if(password === "1313") {setAllowed(true);setPassword("");} else setError(true);}}><p>請輸入教師專區密碼</p><input type="password" aria-label="教師專區密碼" value={password} onChange={e=>{setPassword(e.target.value);setError(false);}} autoFocus required/>{error&&<p role="alert">密碼錯誤，請重新輸入。</p>}<div className="button-row"><button type="submit" className="btn primary">確認</button><Button variant="ghost" onClick={()=>go("home")}>取消</Button></div></form></div>;
}
