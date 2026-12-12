import {BookArrow} from './arrows';
import type { ReactNode } from 'react';
import { usePlayer } from './store';
import { completedStages } from './logic';
import { Button, Icon, Progress, SettingsControls } from './ui';
import { BookCoverArt, FieldSteps, OrganPortrait, Researcher } from './storybook';

export function HomeBook({go,brand}:{go:(page:string)=>void;brand:ReactNode}) {
  const player=usePlayer(),done=player?completedStages(player).size:0;
  const entries=[
    {id:'atlas',tag:'EXPLORE',title:'人體探索圖鑑',copy:'點一個器官，從位置開始認識它',art:'brain',color:'pink'},
    {id:'systems',tag:'CONNECT',title:'器官系統知識館',copy:'追一條路線，看懂器官如何合作',art:'lungs',color:'blue'},
    {id:player?'hub':'setup',tag:'CHALLENGE',title:'人體修復任務',copy:'動手定位、拼裝、排序與解謎',art:'heart',color:'yellow'},
    {id:player?'league':'setup',tag:'TOGETHER',title:'人體修復聯盟賽',copy:'同機分隊，用科學理由完成挑戰',art:'people',color:'mint'},
    {id:player?'records':'knowledge-records',tag:'MY FIELD NOTES',title:'我的探險手冊',copy:'收集器官，留下真實的學習足跡',art:'book',color:'cream'},
  ];
  return <div className="home-page book-home" data-page="home">
    <header className="home-header">{brand}<nav><button onClick={()=>go('atlas')}>人體圖鑑</button><button onClick={()=>go('systems')}>系統知識館</button><button onClick={()=>go('guide')}>操作指南</button><button onClick={()=>go('teacher')}>教師專區 <Icon name="arrow" size={16}/></button></nav><SettingsControls compact/></header>
    <main>
      <section className="book-home-hero"><div className="book-cover-copy"><div className="book-kicker"><span className="edition-label">INTERACTIVE SCIENCE BOOK</span><b>VOL 03 / 3.1</b></div><p className="cover-chinese-label">一本可以玩的互動人體科普圖鑑</p><h1>你的身體<br/>是一場<span className="hand-underline">合作冒險</span></h1><p className="cover-deck">探索人體｜理解系統｜完成任務</p><div className="cover-story"><b>2050 年，人體研究中心傳來求救訊號</b><p>器官與骨骼被打亂，模擬系統暫停運作<br/>翻開這本任務書，從觀察一個器官開始<br/>把人體拼回來，也找到每個為什麼</p></div><div className="hero-actions"><Button onClick={()=>go('atlas')}><Icon name="search" size={20}/>探索人體知識<Icon name="arrow" size={19}/></Button><Button variant="outline" onClick={()=>go(player?'hub':'setup')}><Icon name="play" size={18}/>{player?'繼續修復任務':'開始修復任務'}</Button></div><div className="home-class-entry"><Button variant="outline" onClick={()=>go("classroom")}>開始今天的課程</Button><button onClick={()=>go("mechanisms")}>探索人體運作動畫<BookArrow direction="up-right" size={18}/></button></div><div className="cover-progress"><div><Icon name="book" size={18}/><strong>{player?player.nickname+' 的任務書':'你的任務書，從這裡翻開'}</strong><span>{done} / 5 關</span></div><Progress value={done/5*100}/><small>{player?'只依實際完成的不同關卡計算':'閱讀圖鑑不需登入或建立玩家'}</small></div></div><BookCoverArt/></section>
      <FieldSteps/>
      <section className="book-entry-section"><div className="book-section-title"><span className="book-kicker">CHOOSE A CHAPTER</span><h2>今天，想從哪一頁開始</h2><p>可以先讀再玩，也可以帶著問題回來找答案</p></div><div className="book-entry-grid">{entries.map((e,i)=><button key={e.id} className={'book-entry entry-'+e.color} onClick={()=>go(e.id)}><span className="entry-number">0{i+1}</span><div className="entry-art">{e.art==='people'?<Researcher pose="celebrate"/>:e.art==='book'?<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 12h64v76H14q-10-8 0-16V12Z" fill="#168B97" stroke="#352725" strokeWidth="2.5"/><path d="M21 13v61h56M14 78h61M30 28h35M30 36h24" fill="none" stroke="#FFF8EF" strokeWidth="3"/><circle cx="48" cy="56" r="12" fill="#FFCB66"/><path d="M44 55l4 5 6-9" fill="none" stroke="#352725" strokeWidth="2"/></svg>:<OrganPortrait id={e.art}/>}</div><span className="entry-tag">{e.tag}</span><h3>{e.title}</h3><p>{e.copy}</p><span className="entry-link">翻開這一章 <Icon name="arrow" size={17}/></span></button>)}</div></section>
      <section className="book-teaching-note"><div className="book-note-art"><OrganPortrait id="heart" face/></div><div><span className="book-kicker">NOT JUST THE RIGHT ANSWER</span><h2>答對之後，還能解釋為什麼</h2><p>看錯位置就回頭觀察，搞混功能就追一次流程<br/>知識卡、小測驗與修復任務，陪你把零散知識接成合作地圖</p></div><Button variant="outline" onClick={()=>go('guide')}>看看怎麼玩<Icon name="arrow" size={17}/></Button></section>
      <section className="book-classroom"><div><span className="book-kicker">MADE FOR THE CLASSROOM</span><h2>學生有探險手冊<br/>老師有教學線索</h2></div><div><p>四節課 × 每節 50 分鐘<br/>從器官位置，到系統合作與生活推理<br/>只呈現實際紀錄，閱讀與理解分開觀察</p><Button onClick={()=>go('teacher')}>進入教師專區<Icon name="arrow" size={17}/></Button></div><div className="classroom-stamp"><strong>觀察</strong><span>×</span><strong>解釋</strong><small>SCIENCE IN ACTION</small></div></section>
    </main><footer className="home-footer">{brand}<span>原創教學示意｜本機保存｜不需要真實姓名</span><span>HUMAN LAB / FIELD BOOK 03</span></footer>
  </div>;
}
