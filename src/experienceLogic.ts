import {uid,csvCell,type Model,type Player} from './logic.ts';
import type {KnowledgeState} from './knowledgeLogic.ts';
import {conceptPlans,lessons,observationCases,getLearningQuestion,questionBank,type ConceptId,type LessonStep} from './experienceData.ts';
export const EXPERIENCE_KEY='human-lab-activities-v31';
export type Actor={id:string;label:string};
export type LearningAnswer={id:string;actorId:string;questionId:string;bank:'animation'|'exit'|'remedy';selected:number;correct:boolean;at:string;sessionId?:string;repairId?:string};
export type Prediction={choice:number;reason:string;at:string};
export type Revision=Prediction&{id:string;reflection:string};
export type Observation={id:string;actorId:string;caseId:string;first:Prediction;exploredAt?:string;revisions:Revision[]};
export type Repair={id:string;actorId:string;conceptId:ConceptId;startedAt:string;sourceIds:string[];readAt?:string};
export type LessonSession={id:string;actorId:string;lessonId:string;startedAt:string;updatedAt:string;paused:boolean;endedAt?:string;order:string[];skipped:string[];marks:{stepId:string;at:string;text:string}[]};
export type LearningState={version:1;guestId:string;actors:Actor[];answers:LearningAnswer[];observations:Observation[];repairs:Repair[];sessions:LessonSession[];activeSessionId:string|null};
export const emptyLearning=():LearningState=>({version:1,guestId:'guest:v31-'+uid(),actors:[],answers:[],observations:[],repairs:[],sessions:[],activeSessionId:null});
const str=(v:unknown,max=200):v is string=>typeof v==='string'&&v.length>0&&v.length<=max;
const date=(v:unknown):v is string=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const unique=(xs:string[])=>new Set(xs).size===xs.length;
const chronological=<T extends{at:string}>(xs:T[])=>[...xs].sort((a,b)=>a.at.localeCompare(b.at));
export function validateLearning(v:unknown):v is LearningState{
 try{
 if(!v||typeof v!=='object')return false;const s=v as LearningState;
 if(s.version!==1||!str(s.guestId)||!s.guestId.startsWith('guest:')||![s.actors,s.answers,s.observations,s.repairs,s.sessions].every(Array.isArray))return false;
 if(s.actors.length>1000||s.answers.length>100000||s.observations.length>10000||s.repairs.length>20000||s.sessions.length>10000)return false;
 if(!s.actors.every(a=>a&&str(a.id)&&str(a.label))||!unique(s.actors.map(a=>a.id)))return false;
 const actor=(id:string)=>s.actors.some(a=>a.id===id);
 if(!s.sessions.every(t=>{const l=lessons.find(l=>l.id===t?.lessonId);return !!l&&str(t.id)&&actor(t.actorId)&&date(t.startedAt)&&date(t.updatedAt)&&t.updatedAt>=t.startedAt&&typeof t.paused==='boolean'&&(!t.endedAt||(date(t.endedAt)&&t.endedAt>=t.startedAt))&&Array.isArray(t.order)&&t.order.length===l.steps.length&&unique(t.order)&&t.order.every(id=>l.steps.some(x=>x.id===id))&&Array.isArray(t.skipped)&&unique(t.skipped)&&t.skipped.every(id=>t.order.includes(id))&&Array.isArray(t.marks)&&unique(t.marks.map(m=>m?.stepId))&&t.marks.every(m=>{const step=l.steps.find(x=>x.id===m?.stepId);return !!step&&['reading','reflection'].includes(step.kind)&&date(m.at)&&m.at>=t.startedAt&&(!t.endedAt||m.at<=t.endedAt)&&typeof m.text==='string'&&m.text.length<=1500&&(step.kind!=='reflection'||m.text.trim().length>0);});})||!unique(s.sessions.map(t=>t.id)))return false;
 if(s.activeSessionId!==null&&!s.sessions.some(t=>t.id===s.activeSessionId))return false;
 if(!s.repairs.every(r=>r&&str(r.id)&&actor(r.actorId)&&conceptPlans.some(c=>c.id===r.conceptId)&&date(r.startedAt)&&Array.isArray(r.sourceIds)&&r.sourceIds.length>0&&r.sourceIds.length<=1000&&unique(r.sourceIds)&&r.sourceIds.every(id=>str(id))&&(!r.readAt||(date(r.readAt)&&r.readAt>=r.startedAt)))||!unique(s.repairs.map(r=>r.id)))return false;
 if(!s.answers.every(a=>{const q=getLearningQuestion(a?.questionId);if(!q||!str(a.id)||!actor(a.actorId)||a.bank!==questionBank(q.id)||!date(a.at)||!Number.isInteger(a.selected)||a.selected<0||a.selected>=q.options.length||a.correct!==(a.selected===q.answer))return false;
 if(a.sessionId&&!s.sessions.some(t=>t.id===a.sessionId&&t.actorId===a.actorId&&a.at>=t.startedAt&&(!t.endedAt||a.at<=t.endedAt)))return false;
 if(a.bank==='exit'){const t=s.sessions.find(t=>t.id===a.sessionId);if(!t||q.id!=='v31-exit-'+t.lessonId.slice(-1))return false;}
 if(a.bank==='remedy'){const r=s.repairs.find(r=>r.id===a.repairId&&r.actorId===a.actorId);if(!r||!r.readAt||r.conceptId!==q.conceptId||a.at<r.readAt)return false;const p=conceptPlans.find(p=>p.id===r.conceptId)!;if(q.id===p.transfer.id&&!s.answers.some(b=>b.actorId===a.actorId&&b.repairId===r.id&&b.questionId===p.practice.id&&b.correct&&b.at<=a.at))return false;}
 else if(a.repairId)return false;return true;})||!unique(s.answers.map(a=>a.id)))return false;
 if(!s.observations.every(o=>{const c=observationCases.find(c=>c.id===o?.caseId);if(!c||!str(o.id)||!actor(o.actorId)||!Array.isArray(o.revisions)||o.revisions.length>1000)return false;const valid=(p:Prediction)=>p&&Number.isInteger(p.choice)&&p.choice>=0&&p.choice<c.options.length&&str(p.reason,1500)&&p.reason.trim().length>0&&date(p.at);if(!valid(o.first)||!unique(o.revisions.map(r=>r.id)))return false;return(!o.exploredAt||(date(o.exploredAt)&&o.exploredAt>=o.first.at))&&o.revisions.every(r=>!!o.exploredAt&&str(r.id)&&valid(r)&&r.at>=o.exploredAt!&&str(r.reflection,1500)&&r.reflection.trim().length>0);})||!unique(s.observations.map(o=>o.id))||!unique(s.observations.map(o=>o.actorId+'|'+o.caseId)))return false;
 return true;
 }catch{return false;}
}
export function loadLearning(){try{const raw=localStorage.getItem(EXPERIENCE_KEY);if(!raw)return{state:emptyLearning(),warning:''};const value:unknown=JSON.parse(raw);if(!validateLearning(value))throw Error();return{state:value,warning:''};}catch{return{state:emptyLearning(),warning:'新學習歷程無法讀取｜原始資料保留，停止自動寫入，請先匯出原始備份交由教師處理'};}}
function withActor(s:LearningState,a:Actor){return{...s,actors:[...s.actors.filter(x=>x.id!==a.id),a]};}
export function submitPrediction(s:LearningState,a:Actor,caseId:string,choice:number,reason:string,at=new Date().toISOString()):LearningState{
 const c=observationCases.find(c=>c.id===caseId);if(!c||!Number.isInteger(choice)||!c.options[choice]||!reason.trim()||reason.length>1500||s.observations.some(o=>o.actorId===a.id&&o.caseId===caseId))return s;
 return{...withActor(s,a),observations:[...s.observations,{id:uid(),actorId:a.id,caseId,first:{choice,reason:reason.trim(),at},revisions:[]}]};
}
export function exploreObservation(s:LearningState,a:Actor,caseId:string,at=new Date().toISOString()):LearningState{return{...s,observations:s.observations.map(o=>o.actorId===a.id&&o.caseId===caseId?{...o,exploredAt:o.exploredAt??at}:o)};}
export function reviseObservation(s:LearningState,a:Actor,caseId:string,choice:number,reason:string,reflection:string,at=new Date().toISOString()):LearningState{
 const c=observationCases.find(c=>c.id===caseId),o=s.observations.find(o=>o.actorId===a.id&&o.caseId===caseId);if(!c||!o?.exploredAt||!Number.isInteger(choice)||!c.options[choice]||!reason.trim()||!reflection.trim()||reason.length>1500||reflection.length>1500)return s;
 return{...s,observations:s.observations.map(row=>row===o?{...o,revisions:[...o.revisions,{id:uid(),choice,reason:reason.trim(),reflection:reflection.trim(),at}]}:row)};
}
export function startLesson(s:LearningState,a:Actor,lessonId:string,at=new Date().toISOString()):LearningState{
 const l=lessons.find(l=>l.id===lessonId);if(!l)return s;const old=[...s.sessions].reverse().find(t=>t.actorId===a.id&&t.lessonId===lessonId&&!t.endedAt);
 if(old)return{...s,activeSessionId:old.id};const t:LessonSession={id:uid(),actorId:a.id,lessonId,startedAt:at,updatedAt:at,paused:false,order:l.steps.map(x=>x.id),skipped:[],marks:[]};
 return{...withActor(s,a),activeSessionId:t.id,sessions:[...s.sessions,t]};
}
export function adjustLesson(s:LearningState,a:Actor,id:string,patch:Partial<Pick<LessonSession,'order'|'skipped'|'paused'|'endedAt'>>,at=new Date().toISOString()):LearningState{
 const next={...s,sessions:s.sessions.map(t=>t.id===id&&t.actorId===a.id&&!t.endedAt?{...t,...patch,updatedAt:at}:t)};return validateLearning(next)?next:s;
}
export function markLesson(s:LearningState,a:Actor,id:string,stepId:string,text='',at=new Date().toISOString()):LearningState{
 const t=s.sessions.find(t=>t.id===id&&t.actorId===a.id),step=lessons.find(l=>l.id===t?.lessonId)?.steps.find(x=>x.id===stepId);if(!t||t.paused||t.endedAt||!step||!['reading','reflection'].includes(step.kind)||text.length>1500||(step.kind==='reflection'&&!text.trim()))return s;
 return{...s,sessions:s.sessions.map(x=>x===t?{...x,updatedAt:at,marks:[...x.marks.filter(m=>m.stepId!==stepId),{stepId,at,text:text.trim()}]}:x)};
}
export function recordLearningAnswer(s:LearningState,a:Actor,questionId:string,selected:number,link:{sessionId?:string;repairId?:string}={},at=new Date().toISOString()):LearningState{
 if(link.sessionId&&s.sessions.some(t=>t.id===link.sessionId&&(t.paused||!!t.endedAt)))return s;
 const q=getLearningQuestion(questionId),bank=questionBank(questionId);if(!q||!bank||!Number.isInteger(selected)||selected<0||selected>=q.options.length)return s;
 const next={...withActor(s,a),answers:[...s.answers,{id:uid(),actorId:a.id,questionId,bank,selected,correct:selected===q.answer,at,...link}]};return validateLearning(next)?next:s;
}
export function startRepair(s:LearningState,a:Actor,conceptId:ConceptId,sourceIds:string[],at=new Date().toISOString()):LearningState{
 if(!conceptPlans.some(c=>c.id===conceptId)||!sourceIds.length)return s;return{...withActor(s,a),repairs:[...s.repairs,{id:uid(),actorId:a.id,conceptId,startedAt:at,sourceIds:[...new Set(sourceIds)].slice(-1000)}]};
}
export function markRepairRead(s:LearningState,a:Actor,id:string,at=new Date().toISOString()):LearningState{return{...s,repairs:s.repairs.map(r=>r.id===id&&r.actorId===a.id?{...r,readAt:r.readAt??at}:r)};}
export function stepEvidence(step:LessonStep,t:LessonSession,s:LearningState,p?:Player){
 const during=(at:string)=>at>=t.startedAt&&(!t.endedAt||at<=t.endedAt);
 if(t.skipped.includes(step.id))return{state:'skipped',label:'教師略過',evidence:''};
 const mark=t.marks.find(m=>m.stepId===step.id);if(mark)return{state:'done',label:step.kind==='reflection'?'反思已提交':'自行確認已完成觀察',evidence:mark.at};
 if(step.kind==='game'){const r=p?.results.find(r=>r.stage===step.stage&&during(r.at));if(r)return{state:'done',label:'實際遊戲通關',evidence:r.id};}
 if(step.kind==='assessment'){const r=p?.assessments.find(r=>r.kind===step.assessment&&during(r.at));if(r)return{state:'done',label:'正式評量已提交',evidence:r.id};}
 if(step.kind==='exit'){const r=chronological(s.answers.filter(r=>r.actorId===t.actorId&&r.sessionId===t.id&&r.bank==='exit'&&during(r.at))).at(-1);if(r)return{state:'done',label:r.correct?'離堂題答對':'已作答，仍待釐清',evidence:r.id};}
 if(step.kind==='observation'){const o=s.observations.find(o=>o.actorId===t.actorId&&o.caseId==='v31-case-circulatory');if(o&&(during(o.first.at)||o.revisions.some(r=>during(r.at))))return{state:'done',label:'已提交實際預測／修正',evidence:o.id};}
 return{state:'pending',label:'尚未完成',evidence:''};
}
export function lessonProgress(t:LessonSession,s:LearningState,p?:Player){const l=lessons.find(l=>l.id===t.lessonId)!;const rows=t.order.map(id=>{const step=l.steps.find(s=>s.id===id)!;return{step,...stepEvidence(step,t,s,p)};});return{rows,done:rows.filter(r=>r.state==='done').length,skipped:rows.filter(r=>r.state==='skipped').length,pending:rows.filter(r=>r.state==='pending').length,next:rows.find(r=>r.state==='pending')?.step};}
export type Evidence={id:string;at:string;actorId:string;questionId:string;correct:boolean;conceptId:ConceptId;source:'practice'|'assessment'|'knowledge'|'animation'|'exit'|'remedy';system:string};
export function conceptEvidence(m:Model,k:KnowledgeState,s:LearningState):Evidence[]{
 const rows:Evidence[]=[];
 for(const a of m.attempts){if(a.mode==='league')continue;const p=conceptPlans.find(c=>c.oldQuestions.includes(a.questionId)||c.oldConcepts.includes(a.concept));if(p)rows.push({id:a.id,at:a.at,actorId:a.playerId,questionId:a.questionId,correct:a.correct,conceptId:p.id,source:a.mode==='assessment'?'assessment':'practice',system:p.practice.system});}
 for(const a of k.attempts){const p=conceptPlans.find(c=>c.oldQuestions.includes(a.questionId));if(p)rows.push({id:a.id,at:a.at,actorId:a.actorId,questionId:a.questionId,correct:a.correct,conceptId:p.id,source:'knowledge',system:p.practice.system});}
 for(const a of s.answers){const q=getLearningQuestion(a.questionId)!;rows.push({id:a.id,at:a.at,actorId:a.actorId,questionId:a.questionId,correct:a.correct,conceptId:q.conceptId,source:a.bank,system:q.system});}return chronological(rows);
}
export function rateViews(rows:{actorId:string;questionId:string;correct:boolean;at:string;source?:string}[]){
 const first=new Map<string,typeof rows[number]>(),last=new Map<string,typeof rows[number]>();for(const r of chronological(rows)){const key=r.actorId+'|'+(r.source??'')+'|'+r.questionId;if(!first.has(key))first.set(key,r);last.set(key,r);}
 const score=(xs:typeof rows)=>({correct:xs.filter(x=>x.correct).length,total:xs.length,percent:xs.length?Math.round(xs.filter(x=>x.correct).length/xs.length*100):null});return{first:score([...first.values()]),latest:score([...last.values()]),all:score(rows)};
}
export function repairStatus(r:Repair,s:LearningState){const p=conceptPlans.find(p=>p.id===r.conceptId)!,rows=chronological(s.answers.filter(a=>a.repairId===r.id)),practice=rows.filter(a=>a.questionId===p.practice.id).at(-1),transfer=rows.filter(a=>a.questionId===p.transfer.id).at(-1);return{read:!!r.readAt,practice,transfer,verified:transfer?.correct===true,complete:!!transfer};}
export function recommendationsFor(actorId:string,m:Model,k:KnowledgeState,s:LearningState,knowledgeActorId=actorId){
 const evidence=conceptEvidence(m,k,s).filter(a=>a.actorId===(a.source==='knowledge'?knowledgeActorId:actorId));
 return conceptPlans.map(plan=>{const wrong=evidence.filter(e=>e.conceptId===plan.id&&!e.correct),repair=[...s.repairs].sort((a,b)=>b.startedAt.localeCompare(a.startedAt)).find(r=>r.actorId===actorId&&r.conceptId===plan.id);return{plan,wrong,repair,status:repair?repairStatus(repair,s):null};}).filter(r=>r.wrong.length>0).sort((a,b)=>b.wrong.length-a.wrong.length);
}
export function mergeLearning(a:LearningState,b:LearningState):LearningState{
 if(!validateLearning(a)||!validateLearning(b))return a;
 const union=<T extends{id:string}>(old:T[],add:T[])=>{const map=new Map(old.map(x=>[x.id,x]));for(const x of add){if(map.has(x.id)&&JSON.stringify(map.get(x.id))!==JSON.stringify(x))throw Error();map.set(x.id,x);}return[...map.values()];};
 try{
 const sessions=[...a.sessions];for(const t of b.sessions){const i=sessions.findIndex(x=>x.id===t.id);if(i<0)sessions.push(t);else{const old=sessions[i];if(old.actorId!==t.actorId||old.startedAt!==t.startedAt||old.lessonId!==t.lessonId)throw Error();const newer=t.updatedAt>old.updatedAt?t:old,marks=new Map(old.marks.map(m=>[m.stepId,m]));for(const m of t.marks){const prev=marks.get(m.stepId);if(!prev||m.at>prev.at)marks.set(m.stepId,m);}sessions[i]={...newer,endedAt:newer.endedAt??old.endedAt,marks:[...marks.values()]};}}
 const observations=[...a.observations];for(const o of b.observations){const i=observations.findIndex(x=>x.id===o.id);if(i<0)observations.push(o);else{const x=observations[i];if(x.actorId!==o.actorId||x.caseId!==o.caseId||JSON.stringify(x.first)!==JSON.stringify(o.first))throw Error();observations[i]={...x,exploredAt:x.exploredAt??o.exploredAt,revisions:chronological(union(x.revisions,o.revisions))};}}
 const repairs=[...a.repairs];for(const r of b.repairs){const i=repairs.findIndex(x=>x.id===r.id);if(i<0)repairs.push(r);else{const x=repairs[i];if(x.actorId!==r.actorId||x.conceptId!==r.conceptId||x.startedAt!==r.startedAt||JSON.stringify(x.sourceIds)!==JSON.stringify(r.sourceIds))throw Error();repairs[i]={...x,readAt:x.readAt??r.readAt};}}
 const next={...a,actors:[...a.actors,...b.actors.filter(x=>!a.actors.some(y=>y.id===x.id))],answers:chronological(union(a.answers,b.answers)),observations,repairs,sessions};return validateLearning(next)?next:a;
 }catch{return a;}
}
export function learningCSV(s:LearningState){
 const rows:unknown[][]=[['類型','ID','使用者ID','暱稱','時間','題目或活動','提交內容','判定','理由或反思','關聯ID']],label=(id:string)=>s.actors.find(a=>a.id===id)?.label??id;
 for(const a of s.answers){const q=getLearningQuestion(a.questionId)!;rows.push([a.bank,a.id,a.actorId,label(a.actorId),a.at,a.questionId,q.options[a.selected],a.correct?'正確':'錯誤',q.explanation,a.repairId??a.sessionId??'']);}
 for(const o of s.observations){const c=observationCases.find(c=>c.id===o.caseId)!;rows.push(['首次預測',o.id,o.actorId,label(o.actorId),o.first.at,o.caseId,c.options[o.first.choice],'文字未自動評分',o.first.reason,'']);for(const r of o.revisions)rows.push(['修正解釋',r.id,o.actorId,label(o.actorId),r.at,o.caseId,c.options[r.choice],'文字未自動評分',r.reason+'｜'+r.reflection,o.id]);}
 for(const r of s.repairs)rows.push(['補救任務',r.id,r.actorId,label(r.actorId),r.startedAt,r.conceptId,r.readAt?'自行確認觀察':'待觀察','',r.sourceIds.join('｜'),r.id]);
 for(const t of s.sessions)for(const id of t.order){const m=t.marks.find(m=>m.stepId===id);rows.push(['課堂',t.id+':'+id,t.actorId,label(t.actorId),m?.at??t.updatedAt,id,t.skipped.includes(id)?'教師略過':m?'自行確認／反思提交':'需對照原遊戲測驗','',m?.text??'',t.id]);}
 return '\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
}
