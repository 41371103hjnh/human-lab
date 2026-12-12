import {StructureProgress} from './StructureProgress';
import {MyNextRepair} from './RemedialLearning';
import {ExperienceExport} from './experienceUI';
import { KnowledgePassport } from './KnowledgePassport';
import { useRef, useState } from 'react';
import { bodySystems, entityKnowledge, getSystem, allKnowledgeQuestions, topicName, type Topic } from './knowledgeData';
import { useKnowledge } from './knowledgeContext';
import { knowledgeCSV, systemRows, topicStatus } from './knowledgeLogic';
import { Button, Empty, Icon, dateLabel, downloadFile } from './ui';
import { useStore } from './store';

export function KnowledgeExport({all=false}:{all?:boolean}){
  const k=useKnowledge(),[message,setMessage]=useState(''),input=useRef<HTMLInputElement>(null);
  const state=all?k.state:{...k.state,actors:k.state.actors.filter(a=>a.id===k.actorId),reads:k.state.reads.filter(r=>r.actorId===k.actorId),attempts:k.state.attempts.filter(a=>a.actorId===k.actorId)};
  return <><div className="button-row"><Button variant="secondary" onClick={()=>downloadFile('HUMAN_LAB_v2_知識紀錄.json',JSON.stringify(state,null,2),'application/json')}><Icon name="download" size={17}/>匯出知識 JSON</Button><Button variant="ghost" onClick={()=>downloadFile('HUMAN_LAB_v2_知識紀錄.csv',knowledgeCSV(state),'text/csv;charset=utf-8')}>匯出知識 CSV</Button>{all&&<Button variant="ghost" onClick={()=>input.current?.click()}><Icon name="upload" size={16}/>合併知識 JSON</Button>}</div>{all&&<input ref={input} hidden type="file" accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>30*1024*1024){setMessage('檔案過大，請使用30MB以下的知識紀錄。');return;}void file.text().then(text=>{try{setMessage(k.importData(JSON.parse(text))?'知識紀錄已合併，相同作答ID不重複加入。':'格式不符或目前資料受保護，沒有合併。請使用知識紀錄JSON，遊戲紀錄請在資料分頁匯入。');}catch{setMessage('無法讀取JSON，沒有變更原有紀錄。');}e.target.value='';});}}/>}{message&&<p className="notice" role="status">{message}</p>}</>;
}
export function KnowledgeRecords({go}:{go:(p:string)=>void}){
  const k=useKnowledge();
  const topics:Topic[]=[...entityKnowledge.map(e=>({kind:'entity' as const,id:e.id})),...bodySystems.map(s=>({kind:'system' as const,id:s.id}))];
  const seen=topics.filter(t=>{const status=topicStatus(k.state,k.actorId,t);return status.read||status.attempts>0;});
  const rows=k.state.attempts.filter(a=>a.actorId===k.actorId);
  const errors=new Map<string,{topic:Topic;wrong:number}>();
  rows.filter(a=>!a.correct).forEach(a=>{const q=allKnowledgeQuestions.find(q=>q.id===a.questionId)!;const e=errors.get(q.concept)??{topic:a.topic,wrong:0};e.wrong++;errors.set(q.concept,e);});
  return <section className="knowledge-records card"><div className="card-heading"><div><span className="eyebrow">KNOWLEDGE LEARNING LOG</span><h2>知識學習足跡</h2></div><Icon name="book" size={27}/></div><p>{k.actorLabel}。點開頁面不自動算學會；閱讀、測驗完成與答對分開記錄。</p>{k.warning&&<p role="alert" className="notice">{k.warning}</p>}
    <KnowledgePassport/><StructureProgress/>
    <div className="knowledge-log-stats"><div><strong>{seen.filter(t=>topicStatus(k.state,k.actorId,t).read).length}</strong><span>主動標記已閱讀</span></div><div><strong>{seen.filter(t=>topicStatus(k.state,k.actorId,t).complete).length}</strong><span>教材測驗已完成</span></div><div><strong>{rows.length?Math.round(rows.filter(a=>a.correct).length/rows.length*100)+'%':'尚無資料'}</strong><span>判定正確率（含重試）</span></div></div>
    {seen.length?<div className="table-scroll"><table><thead><tr><th>教材</th><th>閱讀</th><th>測驗完成</th><th>最近各題正確</th><th>最近日期</th></tr></thead><tbody>{seen.map(t=>{const s=topicStatus(k.state,k.actorId,t),at=[...k.state.reads.filter(r=>r.actorId===k.actorId&&r.topic.id===t.id).map(r=>r.at),...rows.filter(a=>a.topic.id===t.id).map(a=>a.at)].sort().at(-1);return <tr key={t.kind+t.id}><td><button className="text-link" onClick={()=>k.open(t)}>{topicName(t)}</button></td><td>{s.read?'已標記':'尚未標記'}</td><td>{s.complete?'已完成':'尚未完成'} {s.answered}/{s.total}</td><td>{s.correct}/{s.total}{s.allCorrect?' · 皆答對':''}</td><td>{at?dateLabel(at):'—'}</td></tr>;})}</tbody></table></div>:<Empty text="尚無知識學習紀錄。閱讀後主動標記，或完成小測驗，即會留下紀錄。"/>}
    {errors.size>0&&<div className="knowledge-review"><h3>根據實際錯誤，回頭找線索</h3><p className="muted small">保留歷次錯誤作為複習線索；答對後不表示從未出錯，也不代表目前仍不理解。</p><div className="chip-row">{[...errors.entries()].sort((a,b)=>b[1].wrong-a[1].wrong).map(([concept,row])=><button key={concept} onClick={()=>k.open(row.topic)}>{concept} · 曾錯 {row.wrong} 次<Icon name="arrow" size={14}/></button>)}</div></div>}
    <MyNextRepair go={go}/><ExperienceExport/><KnowledgeExport/><div className="button-row"><Button variant="ghost" onClick={()=>go('atlas')}>繼續探索圖鑑<Icon name="arrow" size={17}/></Button></div>
  </section>;
}
export function KnowledgeTeacher({go}:{go:(p:string)=>void}){
  const k=useKnowledge(),{model}=useStore(),stats=systemRows(k.state),quizRows=k.state.attempts;
  const misconceptions=new Map<string,{wrong:number;total:number;topic:Topic}>();
  quizRows.forEach(a=>{const q=allKnowledgeQuestions.find(q=>q.id===a.questionId)!;const row=misconceptions.get(q.concept)??{wrong:0,total:0,topic:a.topic};row.total++;if(!a.correct)row.wrong++;misconceptions.set(q.concept,row);});
  const wrong=[...misconceptions.entries()].filter(([,r])=>r.wrong).sort((a,b)=>b[1].wrong-a[1].wrong);
  return <div className="knowledge-teacher"><StructureProgress all/><section className="card"><div className="card-heading"><div><span className="eyebrow">REAL RECORDS / KNOWLEDGE</span><h2>知識館學習分析</h2></div><Icon name="chart" size={28}/></div><p>本機實際保存或手動合併的知識紀錄。未建立玩家的訪客獨立計算，不當作學生人數；閱讀標記不作為理解證據。</p>{k.warning&&<p className="notice" role="alert">{k.warning}</p>}
    <div className="knowledge-log-stats"><div><strong>{k.state.actors.filter(a=>model.players.some(p=>p.id===a.id)).length}</strong><span>有知識紀錄的本機玩家</span></div><div><strong>{k.state.actors.filter(a=>a.id.startsWith('guest:')).length}</strong><span>有紀錄的訪客裝置ID</span></div><div><strong>{quizRows.length?Math.round(quizRows.filter(a=>a.correct).length/quizRows.length*100)+'%':'尚無資料'}</strong><span>知識判定正確率（含重試與迷思題）</span></div></div>
    <div className="table-scroll"><table><thead><tr><th>系統主題</th><th>測驗參與ID</th><th>完成本組測驗ID</th><th>正確判定／次數</th><th>正確率</th></tr></thead><tbody>{stats.map(r=><tr key={r.system.id}><td><button className="text-link" onClick={()=>go('system-'+r.system.id)}>{r.system.name}</button></td><td>{r.participants}</td><td>{r.completed}</td><td>{r.total?r.correct+' / '+r.total:'尚無資料'}</td><td>{r.total?Math.round(r.correct/r.total*100)+'%':'尚無資料'}</td></tr>)}</tbody></table></div><p className="small muted">系統表只含該系統的知識小測驗，不含器官卡題及迷思題；同一人不同裝置仍可能有不同ID，不能視為去重班級人數。</p><KnowledgeExport all/></section>
    <section className="card"><h2>常見迷思與錯誤概念</h2>{wrong.length?<div className="review-list">{wrong.map(([concept,row])=><div key={concept}><button className="text-link" onClick={()=>k.open(row.topic)}>{concept}</button><strong>錯 {row.wrong} / {row.total} 次</strong></div>)}</div>:<Empty text="尚無錯誤作答資料，不預設學生有特定迷思。"/>}</section>
    <section className="card"><h2>教材瀏覽與教案對照</h2><Button onClick={()=>go('classroom')}>開始今天的課程</Button><p>核心四節使用消化、循環、呼吸與骨骼活動；其他系統供後續課程與自主學習。</p><div className="teacher-materials">{bodySystems.map(s=><button key={s.id} onClick={()=>go('system-'+s.id)}><Icon name={s.icon}/><span>{s.name}<small>{s.codes.join(' · ')}</small></span><Icon name="arrow" size={16}/></button>)}</div><div className="lesson-knowledge-grid">{[
      ['第一節：人體器官失蹤事件','前測10分、故事5分、圖鑑與知識卡10分、器官遊戲15分、解釋與統整10分。','八器官位置、左右與功能；依錯題閱讀個別知識卡。','atlas'],
      ['第二節：骨骼重建工程','回顧5分、骨骼圖鑑與知識10分、拼圖與功能題20分、合作動作討論10分、統整5分。','九組骨骼、顱骨／胸廓／脊柱保護，以及肌肉關節合作。','system-musculoskeletal'],
      ['第三節：人體系統大合作','生活提問5分、三系統流程閱讀10分、系統接力20分、小組說明10分、統整5分。','消化道、肺泡交換、血液運輸；用錯誤回饋連回知識。','system-digestive'],
      ['第四節：人體修復聯盟賽','情境解謎15分、同機聯盟15分、後測10分、學習紀錄與統整10分。','六組生活推理、合作說明與真實前後測對照。','scenario']
    ].map(([title,timing,focus,page])=><article key={title}><h3>{title}</h3><p>{timing}</p><p><strong>教材焦點：</strong>{focus}</p><Button variant="ghost" onClick={()=>go(page)}>開啟教材或活動<Icon name="arrow" size={15}/></Button></article>)}</div><p className="muted small">每節50分鐘，需依討論速度調整；聯盟賽建議2隊、每回合每隊1題。四節課外的五主題不列為這四節必須完成。</p></section>
  </div>;
}
