import {SystemLibraryCard} from './systemCards';
import { BookHeading } from './storybook';
import { systemEditions } from './bookData';
import { useState } from 'react';
import { bodySystems, curriculumNote, getSystem, searchKnowledge } from './knowledgeData';
import { SystemArticle } from './knowledgeUI';
import { useKnowledge } from './knowledgeContext';
import { topicStatus } from './knowledgeLogic';
import { Button, Icon } from './ui';
export function BodySystems({id,go}:{id?:string;go:(p:string)=>void}){
  const [query,setQuery]=useState(''),[coreOnly,setCoreOnly]=useState(false),k=useKnowledge();
  const system=id?getSystem(id):undefined;
  if(id&&!system)return <section className="card"><h1>找不到這個系統教材</h1><Button onClick={()=>go('systems')}>返回知識館</Button></section>;
  if(system)return <div className="system-detail"><h1 className="sr-only">{system.name}｜{systemEditions[system.id].title}</h1><div className="system-detail-nav"><Button variant="ghost" onClick={()=>go('systems')}><Icon name="back" size={17}/>返回九大系統</Button><Button variant="ghost" onClick={()=>go('atlas')}>探索人體模型<Icon name="arrow" size={17}/></Button></div><SystemArticle key={system.id} system={system} go={go}/></div>;
  const matched=searchKnowledge(query);
  const term=query.trim().toLocaleLowerCase();
  const rows=bodySystems.filter(s=>(!coreOnly||s.core)&&(matched.some(t=>t.kind==='system'&&t.id===s.id)||[systemEditions[s.id].title,systemEditions[s.id].subtitle].some(text=>text.toLocaleLowerCase().includes(term))));
  return <div className="systems-page"><BookHeading chapter="02 / BODY SYSTEMS" title="器官系統知識館" description="不是一個器官單打獨鬥，而是一群夥伴接力合作"><span className="book-page-stamp">9 條路線<br/>自由探索</span></BookHeading>
    <div className="systems-intro"><div><Icon name="layers" size={30}/><h2>細胞 → 組織 → 器官 → 器官系統 → 個體</h2><p>同一個器官可能參與多種工作，例如胰臟兼具消化與內分泌功能。白血球是細胞，不是器官。</p></div><span>EXPLORE<br/><strong>09</strong><br/>BODY SYSTEMS</span></div>
    <div className="systems-filters"><label className="knowledge-search"><Icon name="search" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋系統、構造、功能或課綱代碼" aria-label="搜尋系統知識內容"/></label><button className={'filter-pill '+(coreOnly?'active':'')} aria-pressed={coreOnly} onClick={()=>setCoreOnly(v=>!v)}><Icon name="target" size={17}/>{coreOnly?'顯示全部九大系統':'只看四節課焦點'}</button></div>
    <div className="systems-card-grid">{rows.map(s=><SystemLibraryCard key={s.id} system={s} read={topicStatus(k.state,k.actorId,{kind:'system',id:s.id}).read} onOpen={()=>go('system-'+s.id)}/>)}</div>
    {!rows.length&&<p className="empty-state">找不到相符主題，請調整關鍵字或取消焦點篩選。</p>}
    <details className="curriculum-info"><summary>課綱、年級與延伸內容如何區分？</summary><p>{curriculumNote}</p><ul><li><strong>Da-Ⅳ-3</strong>：由細胞到器官系統的組成層次（摘要）</li></ul></details>
  </div>;
}
