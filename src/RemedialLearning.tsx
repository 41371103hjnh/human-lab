import {useState} from 'react';
import {useExperience} from './experienceContext';
import {useStore} from './store';
import {useKnowledge} from './knowledgeContext';
import {topicName} from './knowledgeData';
import {recommendationsFor,startRepair,markRepairRead} from './experienceLogic';
import type {ConceptId} from './experienceData';
import {LearningQuiz} from './experienceUI';
import {Button} from './ui';
export function MyNextRepair({go}:{go:(p:string)=>void}){
 const x=useExperience(),k=useKnowledge(),{model}=useStore(),[selected,setSelected]=useState<ConceptId|null>(null),rows=recommendationsFor(x.actor.id,model,k.state,x.state,k.actorId);
 return <section className="next-repair card"><span className="book-kicker">YOUR NEXT REPAIR / REAL ANSWERS</span><h2>我的下一個修復任務</h2><p>依真實錯誤與固定對應表，提供五類概念補救｜不是完整能力診斷，不與原測驗混算</p>{!rows.length?<p className="empty-state">尚無符合這五類規則的錯誤紀錄｜不預設你有弱點，也不代表已理解全部知識</p>:rows.map(({plan,wrong,repair,status})=><article className="repair-plan" key={plan.id}><div className="repair-plan-head"><div><h3>{plan.name}</h3><span>實際錯誤 {wrong.length} 次｜{status?.verified?'補救新題最近答對':status?.complete?'已驗證，仍待釐清':repair?'補救進行中':'尚未開始補救'}</span></div><Button variant="secondary" onClick={()=>setSelected(selected===plan.id?null:plan.id)}>{selected===plan.id?'收起路線':'查看修復路線'}</Button></div>
 {selected===plan.id&&<><details><summary>為什麼推薦這項任務</summary><p>來自真正作答錯誤，不由閱讀次數推估</p><ul>{[...new Set(wrong.map(a=>a.questionId+'｜'+a.source))].map(v=><li key={v}>{v}</li>)}</ul></details>
 {!repair?<Button onClick={()=>x.update(s=>startRepair(s,x.actor,plan.id,wrong.map(a=>a.id)))}>開始這個補救任務</Button>:<><section className="repair-step"><h4>01｜比較、閱讀與觀察</h4><p className="comparison-note">{plan.comparison}</p><div className="button-row">{plan.topics.map(t=><Button key={t.kind+t.id} variant="ghost" onClick={()=>k.open(t,false)}>閱讀{topicName(t)}知識卡</Button>)}{plan.mechanism&&<Button variant="secondary" onClick={()=>go('system-'+plan.mechanism)}>觀察運作動畫</Button>}</div><Button variant="secondary" onClick={()=>x.update(s=>markRepairRead(s,x.actor,repair.id))}>{status?.read?'已自行確認觀察比較':'我已完成比較與觀察'}</Button><small>閱讀不代表已學會，還需用另一題驗證</small></section>
 {status?.read&&<section className="repair-step"><h4>02｜先完成概念配對練習</h4><LearningQuiz questions={[plan.practice]} title="概念配對練習" link={{repairId:repair.id}}/></section>}
 {status?.practice?.correct?<section className="repair-step"><h4>03｜新的生活應用題</h4><LearningQuiz questions={[plan.transfer]} title="補救後新題驗證" link={{repairId:repair.id}}/></section>:<p className="notice">先完成比較並答對概念配對，再開放另一道應用題</p>}
 {status?.complete&&<div className={'knowledge-feedback '+(status.verified?'success':'error')} role="status"><strong>{status.verified?'新應用題最近答對':'新應用題仍待釐清'}</strong><p>{status.verified?'這是這道補救題的練習證據，不代表精通整個概念；過去錯誤持續保留':'可再看其他相關教材或與老師討論，再重新思考這道題'}</p><Button variant="ghost" onClick={()=>k.open(plan.topics.at(-1)!,false)}>換一份相關教材找線索</Button></div>}
 <details><summary>歷次補救任務與驗證</summary>{x.state.repairs.filter(r=>r.actorId===x.actor.id&&r.conceptId===plan.id).map(r=><p key={r.id}>開始日期：{new Date(r.startedAt).toLocaleDateString('zh-TW')}｜作答 {x.state.answers.filter(a=>a.repairId===r.id).length} 次｜來源錯誤 {r.sourceIds.length} 筆</p>)}</details></>}</>}
 </article>)}{x.warning&&<p className="notice">{x.warning}</p>}</section>;
}
