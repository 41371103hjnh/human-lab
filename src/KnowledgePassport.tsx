import { useState } from 'react';
import { useKnowledge } from './knowledgeContext';
import { usePlayer } from './store';
import { passportEvidence } from './passportLogic';
import { EntityArt } from './knowledgeUI';
import { Icon } from './ui';

export function KnowledgePassport(){
  const k=useKnowledge(),player=usePlayer(),e=passportEvidence(k.state,k.actorId,player),[kind,setKind]=useState<'organ'|'bone'>('organ');
  return <section className="knowledge-passport"><div className="passport-banner"><div><span className="book-kicker">MY BODY EXPEDITION / 探險手冊</span><h2>把理解，收進你的圖鑑</h2><p>看過、答過、這組題目皆答對，是三件不同的事</p></div><div className="passport-counter"><strong>{e.entries.filter(r=>r.status.allCorrect).length}<small>/ 21</small></strong><span>已收集構造卡</span></div></div>
    <div className="passport-definition"><span><i className="read-mark"/>已閱讀：主動標記讀完</span><span><i className="answer-mark"/>已作答：實際提交答案</span><span><i className="mastery-mark"/>本組精通：這組題目最近皆答對</span><small>「本組精通」只代表這組小測驗的最近表現，不代表已掌握整個單元｜收藏狀態不影響自由閱讀</small></div>
    <div className="passport-tabs" aria-label="收集冊分類">{(['organ','bone'] as const).map(v=><button key={v} aria-pressed={kind===v} className={kind===v?'active':''} onClick={()=>setKind(v)}>{v==='organ'?'器官收集冊':'骨骼收集冊'} <span>{e.entries.filter(r=>r.entity.kind===v&&r.status.allCorrect).length} / {v==='organ'?12:9}</span></button>)}</div>
    <div className="collection-grid">{e.entries.filter(r=>r.entity.kind===kind).map(({entity,status})=><button className={'collection-card '+(status.allCorrect?'collected':status.answered?'attempted':status.read?'read':'unexplored')} key={entity.id} onClick={()=>k.open({kind:'entity',id:entity.id})}><span className="collection-no">NO {String(e.entries.indexOf(e.entries.find(r=>r.entity.id===entity.id)!)+1).padStart(2,'0')}</span><div className="collection-art"><EntityArt entity={entity}/></div><strong>{entity.name}</strong><small>{status.allCorrect?'已收集｜本組精通':status.answered?'已作答｜繼續找線索':status.read?'已閱讀｜試著回答':'尚未探索｜點我翻開'}</small><span className="collection-proof">{status.read?'閱讀 ✓':'閱讀 —'}<span>{status.correct}/{status.total} 題最近答對</span></span>{status.allCorrect&&<span className="collection-stamp" aria-hidden="true">COLLECTED</span>}</button>)}</div>
    <section className="badge-section"><div className="knowledge-section-heading"><div><span className="book-kicker">EVIDENCE-BASED ACHIEVEMENTS</span><h3>每一枚徽章，都有它的理由</h3></div><span className="pill">{e.badges.filter(b=>b.earned).length} / {e.badges.length} 枚</span></div><div className="badge-grid">{e.badges.map(b=><article className={'knowledge-badge '+(b.earned?'earned':'locked')} key={b.id}><div className="badge-medal"><Icon name={b.icon} size={28}/>{b.earned&&<span>✓</span>}</div><div><strong>{b.name}</strong><p>{b.rule}</p><small>{b.earned?'已達成':'尚未達成'}｜{Math.min(b.current,b.target)} / {b.target}</small></div></article>)}</div><p className="muted small">徽章反映目前這份紀錄的明確條件，不換算成遊戲分數｜最近答案改變時，相關收藏與徽章會重新計算</p></section>
    <div className="passport-myths"><Icon name="bulb" size={26}/><div><h3>迷思破解筆記</h3><p>{e.myths.length?`目前有 ${e.myths.length} 道不同的系統迷思題最近答對`:'尚無迷思題答對紀錄｜到系統知識館先預測，再看科學解釋'}</p>{e.recovered.length>0&&<p>曾經答錯、後來答對的線索：{e.recovered.map(q=>q.concept).join('、')}</p>}</div></div>
  </section>;
}
