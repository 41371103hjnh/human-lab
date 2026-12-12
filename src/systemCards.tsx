import {type BodySystem} from './knowledgeData';
import {systemEditions} from './bookData';
import {SystemSketch} from './storybook';
import {Icon} from './ui';
import {BookArrow} from './arrows';
export function SystemLibraryCard({system:s,read,onOpen}:{system:BodySystem;read:boolean;onOpen:()=>void}){
 const edition=systemEditions[s.id];
 return <button className="system-library-card editorial-system-card" style={{'--system-color':edition.ink,'--system-paper':edition.paper} as React.CSSProperties} onClick={onOpen} aria-label={'探索'+s.name+'｜'+edition.title}>
 <span className="system-card-layout">
 <div className="system-card-top"><span className="system-badge"><Icon name={s.icon} size={27}/></span><span className="system-number">{({digestive:'01',circulatory:'02',respiratory:'03',musculoskeletal:'04',urinary:'05',nervous:'06',endocrine:'07',defense:'08',reproductive:'09'})[s.id]}</span></div>
 <div className="system-cover-sketch"><SystemSketch id={s.id}/></div>
 <div className="system-card-titles"><span className="eyebrow">{s.en}</span><h2>{edition.title}</h2><span className="system-subject">{s.name}</span></div>
 <p className="system-card-summary">{s.summary}</p>
 <div className="system-card-footer"><div className="system-card-tags"><span className="editorial-tag" title={s.scope}>{s.core?'四節課焦點':'自主延伸'}</span><span className="editorial-tag outline-tag">{s.id==='musculoskeletal'||s.id==='urinary'?'構造功能延伸':'課綱概念'}</span></div><div className="system-card-foot"><span><b>{read?'已標記閱讀':'尚未標記閱讀'}</b><small>{s.quiz.length} 題知識練習</small></span><BookArrow direction="right" size={23}/></div></div>
 </span>
 </button>;
}
