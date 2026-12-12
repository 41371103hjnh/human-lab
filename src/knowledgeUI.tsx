import {StructureCards} from './StructureCards';
import {KnowledgeLayers} from './KnowledgeLayers';
import {entityFeatures} from './structureNodes';
import {BookArrow} from './arrows';
import {ScienceAnimation} from './ScienceAnimations';
import {InquiryActivity} from './InquiryActivity';
import {mechanismIds,type MechanismId} from './experienceData';
import { FlowMap, LifeComic, SystemSketch } from './storybook';
import { systemEditions } from './bookData';
import { useEffect, useState } from 'react';
import { organs, bones, missions } from './data';
import { PartIcon } from './art';
import { Button, Icon } from './ui';
import { useKnowledge } from './knowledgeContext';
import { topicStatus } from './knowledgeLogic';
import { references, curriculumCodes, curriculumNote, getEntity, getSystem, topicKey, type BodySystem, type Entity, type KnowledgeQuestion, type Topic } from './knowledgeData';

export function EntityArt({entity}:{entity:Entity}) {
  const part=(entity.kind==='bone'?bones:organs).find(p=>p.id===entity.gamePartId);
  if(part)return <PartIcon part={part} bone={entity.kind==='bone'}/>;
  return <svg className="part-icon" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#36505A" strokeWidth="2.5" fill="#D9A17F" strokeLinejoin="round">
    {entity.id==='esophagus'?<><path d="M42 8h16v58q-2 13 11 14q20 4 18-15q-1-14-18-12l-6 6v-5q18-8 28 3q16 22-3 35q-24 13-38-3q-8-9-8-24Z"/><path d="M48 16v44" fill="none" strokeDasharray="4 4"/></>:entity.id==='pancreas'?<><path d="M10 51q2-21 18-15q15-15 27-4q14-12 33 3q13 7 1 15q-13 1-23 13q-9 9-22 1q-11 8-20 0q-16 6-14-13Z" fill="#E1BA79"/><path d="M20 53q20-10 65-13" fill="none"/></>:entity.id==='gallbladder'?<><path d="M52 10v22q25 19 9 45q-16 21-29 1q-8-15 9-41V10Z" fill="#8FA582"/><path d="M47 15v29" fill="none"/></>:<><path d="M33 11v24M67 11v24" fill="none"/><path d="M24 40q26-17 52 0q14 30-20 43H44Q10 70 24 40Z" fill="#C28DA1"/><path d="M44 83v10h12V83"/><path d="M31 51q19-11 38 0" fill="none"/></>}
  </g></svg>;
}
export function SourceList({ids}:{ids:string[]}) {
  return <details className="knowledge-sources"><summary>參考來源與科學審核</summary><p>繁體中文內容為原創改寫；圖像為原創教學示意。授課前仍請教師對照使用課本審核。</p><ul>{['curriculum',...new Set(ids)].map(id=><li key={id}><a href={references[id].url} target="_blank" rel="noreferrer">{references[id].title}<Icon name="arrow" size={14}/></a></li>)}</ul><small>本次資料查核：2026-11-17。外部參考資料需要網路。</small></details>;
}
export function CurriculumInfo({grade,scope,codes}:{grade:string;scope:string;codes:string[]}){
  return <details className="curriculum-info"><summary><span className="pill mint">{scope}</span><span>{grade}</span><span>{codes.join(' · ')}</span></summary><p>{curriculumNote}</p><ul>{codes.map(c=><li key={c}><strong>{c}</strong>：{curriculumCodes[c]}（摘要）</li>)}</ul></details>;
}
export function ReadAction({topic}:{topic:Topic}){
  const k=useKnowledge(),status=topicStatus(k.state,k.actorId,topic);
  return <div className="read-action"><Button variant={status.read?'secondary':''} onClick={()=>k.markRead(topic)}><Icon name={status.read?'check':'book'} size={18}/>{status.read?'已標記閱讀 · 再次更新日期':'我已讀完這份教材'}</Button><small>由你主動標記；已閱讀不等於已答對測驗或已理解全部內容。</small></div>;
}
export function KnowledgeQuiz({topic,questions,title='知識小測驗'}:{topic:Topic;questions:KnowledgeQuestion[];title?:string}){
  const k=useKnowledge();
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const status=topicStatus(k.state,k.actorId,topic);
  return <section className="knowledge-quiz" aria-label={title}>
    <div className="knowledge-section-heading"><div><span className="eyebrow">CHECK YOUR UNDERSTANDING</span><h3>{title}</h3></div><Icon name="target" size={25}/></div>
    <p className="muted">先思考再選擇。每次提交都保留真實紀錄；看完解釋可以重新作答。</p>
    {questions.map((q,index)=>{const selected=answers[q.id],done=selected!==undefined,correct=selected===q.answer;return <article className="knowledge-question" key={q.id}>
      <h4><span>{String(index+1).padStart(2,'0')}</span>{q.prompt}</h4>
      <div className="knowledge-options">{q.options.map((option,i)=><button key={option} disabled={done} className={done?(i===q.answer?'correct':i===selected?'incorrect':''):''} onClick={()=>{setAnswers(a=>({...a,[q.id]:i}));k.answer(topic,q.id,i);}}><span>{'ABCD'[i]}</span>{option}{done&&i===q.answer&&<Icon name="check" size={18}/>}</button>)}</div>
      {done&&<div className={'knowledge-feedback '+(correct?'success':'error')} role="status"><strong>{correct?'判斷正確':'這次還沒答對'} · 正確答案：{q.options[q.answer]}</strong><p>{q.explanation}</p><button onClick={()=>setAnswers(a=>{const next={...a};delete next[q.id];return next;})}>重新思考這一題 <Icon name="reset" size={14}/></button></div>}
    </article>;})}
    {!questions[0]?.id.startsWith('myth-')&&<div className="knowledge-status"><span>{status.read?'已標記閱讀':'尚未標記閱讀'}</span><span>{status.complete?'本組測驗已完成':'本組測驗尚未完成'}（{status.answered}/{status.total}）</span><span>{status.allCorrect?'最近各題作答皆正確':'最近各題答對 '+status.correct+'/'+status.total}</span><small>這裡統計各題最近一次保存的答案，含其他次練習；題目皆答對也不代表已掌握整個單元。</small></div>}
  </section>;
}
export function FlowExplorer({system}:{system:BodySystem}){
  const [step,setStep]=useState(0),[playing,setPlaying]=useState(false);
  const reduced=document.documentElement.dataset.reduced==='true';
  useEffect(()=>{if(!playing||reduced)return;const timer=setInterval(()=>{if(!document.hidden)setStep(s=>(s+1)%system.flow.length);},2200);return()=>clearInterval(timer);},[playing,reduced,system.id]);
  return <section className="flow-explorer" aria-label={system.flowTitle}>
    <div className="knowledge-section-heading"><div><span className="eyebrow">FOLLOW THE PATH</span><h3>{system.flowTitle}</h3></div><Button variant="ghost" onClick={()=>{setPlaying(false);setStep(0);}}><Icon name="reset" size={16}/>回到起點</Button></div>
    <p>點選每一站，觀察這一站的工作及與下一站的關係。</p>
    <FlowMap system={system} step={step} onStep={i=>{setPlaying(false);setStep(i);}}/><div className="flow-stations">{system.flow.map((station,i)=><button key={station.label} aria-current={i===step?'step':undefined} className={i===step?'active':i<step?'visited':''} onClick={()=>{setPlaying(false);setStep(i);}}><span>{i+1}</span>{station.label}{i<system.flow.length-1&&<Icon name="arrow" size={14}/>}</button>)}</div>
    <div className="flow-focus" aria-live={playing?'off':'polite'}><span className="flow-step-number">{String(step+1).padStart(2,'0')}</span><div><small>目前探索的構造／階段</small><h4>{system.flow[step].label}</h4><p>{system.flow[step].detail}</p></div></div>
    <div className="button-row"><Button variant="secondary" disabled={step===0} onClick={()=>{setPlaying(false);setStep(s=>s-1);}}><Icon name="back" size={16}/>上一站</Button><Button disabled={step===system.flow.length-1} onClick={()=>{setPlaying(false);setStep(s=>s+1);}}>下一站<Icon name="arrow" size={16}/></Button>{!reduced&&<Button variant="ghost" onClick={()=>setPlaying(v=>!v)}><Icon name={playing?'pause':'play'} size={16}/>{playing?'暫停流程播放':'依序播放流程'}</Button>}</div>
    <p className="diagram-caption">{system.flowNote}</p>
  </section>;
}
function GamesLinks({stages,go}:{stages:number[];go:(p:string)=>void}){
  const k=useKnowledge();
  if(k.challenge)return <section className="related-games"><h3>用遊戲驗證你的理解</h3><Button variant="secondary" onClick={k.close}><Icon name="play" size={16}/>返回目前挑戰</Button><p className="muted small">相關關卡：{stages.map(n=>missions[n-1].title).join('、')||'知識延伸'}。返回目前任務後，定位與作答進度會保留。</p></section>;
  return <section className="related-games"><h3>用遊戲驗證你的理解</h3>{stages.length?<>{stages.map(n=><Button key={n} variant="secondary" onClick={()=>{if(k.challenge)k.close();else{k.close();go(missions[n-1].page);}}}><Icon name="play" size={16}/>{k.challenge?'返回目前挑戰':missions[n-1].title}</Button>)}<p className="muted small">{k.challenge?'相關關卡：'+stages.map(n=>missions[n-1].title).join('、')+'。此處返回目前任務，進度會保留。':'遊戲需要玩家暱稱，並沿用原有解鎖規則；閱讀教材不需建立玩家。'}</p></>:<p>這個延伸主題目前提供知識練習；尚未新增對應遊戲。</p>}</section>;
}
export function EntityArticle({entity,go}:{entity:Entity;go:(p:string)=>void}){
 const k=useKnowledge(),topic:Topic={kind:'entity',id:entity.id},[layer,setLayer]=useState(0),[focus,setFocus]=useState(0);
 const facts=[{title:'我在哪裡',text:entity.position},{title:'構造放大鏡',text:entityFeatures[entity.id]},{title:'我的主要工作',text:entity.functions.join('\n')},{title:'合作原理',text:entity.cooperation},{title:'生活中的我',text:entity.example}];
 return <article className="knowledge-article layered-entity">
 <header className="entity-heading"><div className="entity-art"><EntityArt entity={entity}/></div><div><span className="eyebrow">{entity.kind==='bone'?'BONE FIELD NOTES':'ORGAN FIELD NOTES'}</span><h2>{entity.name}<small>{entity.en}</small></h2><div className="chip-row">{entity.systems.map(id=><button key={id} onClick={()=>k.open({kind:'system',id},k.challenge)}>{getSystem(id)?.name}<Icon name="arrow" size={13}/></button>)}</div></div></header>
 <KnowledgeLayers id={entity.id} layer={layer} onChange={setLayer}/>
 <section role="tabpanel" id={'layer-panel-'+entity.id+0} aria-labelledby={'layer-tab-'+entity.id+0} hidden={layer!==0} className="entity-quick"><span className="pill mint">{entity.id==='heart'?'一刻不停的循環動力':entity.id==='brain'?'接球的一瞬間，我也在忙碌':entity.kind==='bone'?'支持身體，也守護重要器官':'每一份工作，都有合作夥伴'}</span><div className="entity-quick-facts"><article><h3>我的位置</h3><p>{entity.position}</p></article><article><h3>我的任務</h3><p>{entity.functions[0]}</p></article></div><p className="quick-partners"><strong>相關構造</strong>｜{entity.related.map(id=>getEntity(id)?.name).join('、')}</p><p className="small muted">正面圖左右以人體本人為準｜教學示意，不是精確切面</p><Button variant="secondary" onClick={()=>setLayer(1)}>深入了解<Icon name="arrow"/></Button></section>
 <section role="tabpanel" id={'layer-panel-'+entity.id+1} aria-labelledby={'layer-tab-'+entity.id+1} hidden={layer!==1} className="entity-deep"><h3>點一個觀察框，看它的工作</h3><div className="entity-detail-map"><div className="detail-art"><EntityArt entity={entity}/><span>原創放大教學示意</span></div><div className="detail-callouts">{facts.map((f,i)=><button key={f.title} aria-pressed={focus===i} onClick={()=>setFocus(i)}><span>0{i+1}</span>{f.title}<BookArrow direction="up-right" size={17}/></button>)}</div></div><div className="entity-focused-fact" aria-live="polite"><h4>{facts[focus].title}</h4><p>{facts[focus].text}</p></div><h4>相關構造與合作系統</h4><div className="chip-row">{entity.related.map(id=><button key={id} onClick={()=>k.open({kind:'entity',id},k.challenge)}>{getEntity(id)?.name}<Icon name="arrow" size={13}/></button>)}</div><Button variant="secondary" onClick={()=>setLayer(2)}>用挑戰檢查理解<Icon name="arrow"/></Button></section>
 <section role="tabpanel" id={'layer-panel-'+entity.id+2} aria-labelledby={'layer-tab-'+entity.id+2} hidden={layer!==2}><section className="misconception"><span className="eyebrow">迷思破解</span><h3>「{entity.misconception}」</h3><p><strong>科學說明：</strong>{entity.correction}</p></section><KnowledgeQuiz key={k.actorId+topicKey(topic)} topic={topic} questions={entity.quiz}/><h3>探索相關系統</h3><div className="chip-row">{entity.systems.map(id=><button key={id} onClick={()=>k.open({kind:'system',id},k.challenge)}>{getSystem(id)?.name}</button>)}</div><GamesLinks stages={entity.kind==='bone'?[2]:entity.gamePartId?[1,4]:entity.systems.includes('digestive')?[3]:[4]} go={go}/></section>
 <p className="small muted">三個層次可自由切換｜切換保留答案，不自動標記理解</p><ReadAction topic={topic}/><CurriculumInfo {...entity}/><SourceList ids={entity.sources}/></article>;
}

export function SystemArticle({system,go,insideDrawer=false}:{system:BodySystem;go:(p:string)=>void;insideDrawer?:boolean}){
  const k=useKnowledge(),topic:Topic={kind:'system',id:system.id};
  return <article className="knowledge-article system-article" style={{'--system-color':systemEditions[system.id].ink,'--system-paper':systemEditions[system.id].paper} as React.CSSProperties}>
    <header className="system-book-hero"><div><span className="book-kicker">{system.en}</span><span className="system-subject">{system.name}</span><h2>{systemEditions[system.id].title}</h2><p>{systemEditions[system.id].subtitle}</p><small>{system.summary}</small></div><div><SystemSketch id={system.id}/><small className="diagram-caption">原創教學示意｜構造與比例簡化，流程請沿下方地圖探索</small></div></header>
    <CurriculumInfo {...system}/>
    <section className="knowledge-goals"><h3><Icon name="target"/>這個單元，試著學會</h3><ol>{system.goals.map(g=><li key={g}>{g}</li>)}</ol></section>
    <StructureCards system={system}/>
    <div className="system-reading-grid">{system.sections.map((section,i)=><section key={section.title}><span className="section-number">0{i+1}</span><h3>{section.title}</h3><p>{section.text}</p></section>)}</div>
    {mechanismIds.includes(system.id as MechanismId)&&<ScienceAnimation id={system.id as MechanismId} insideDrawer={insideDrawer}/>}
    <FlowExplorer key={'flow-'+system.id} system={system}/>
    <section className="knowledge-cooperation"><h3><Icon name="route"/>系統之間如何合作？</h3><p>{system.cooperation}</p></section>
    <InquiryActivity key={'inquiry-'+system.id} system={system} insideDrawer={insideDrawer}/>
    <KnowledgeQuiz key={'myth'+k.actorId+system.id} topic={topic} questions={[system.myth]} title="迷思概念挑戰"/>
    <KnowledgeQuiz key={k.actorId+system.id} topic={topic} questions={system.quiz}/>
    <ReadAction topic={topic}/><GamesLinks stages={system.games} go={go}/><SourceList ids={system.sources}/>
  </article>;
}
