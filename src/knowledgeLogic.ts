import { allKnowledgeQuestions, bodySystems, getEntity, getSystem, topicKey, type KnowledgeQuestion, type Topic } from './knowledgeData.ts';
import { csvCell, uid } from './logic.ts';

export const KNOWLEDGE_KEY = 'human-lab-knowledge-v1';
export type KnowledgeAttempt = { id:string; at:string; actorId:string; topic:Topic; questionId:string; selected:number; correct:boolean };
export type KnowledgeState = { version:1; guestId:string; actors:{id:string; label:string}[]; reads:{actorId:string; topic:Topic; at:string}[]; attempts:KnowledgeAttempt[] };
export const emptyKnowledge = ():KnowledgeState => ({version:1,guestId:'guest:'+uid(),actors:[],reads:[],attempts:[]});
export function validTopic(v:unknown):v is Topic {
  if(!v || typeof v!=='object') return false;
  const t=v as Topic;
  return (t.kind==='entity' && !!getEntity(t.id)) || (t.kind==='system' && !!getSystem(t.id));
}
export function topicQuestions(t:Topic):KnowledgeQuestion[] { return t.kind==='entity'?getEntity(t.id)?.quiz??[]:getSystem(t.id)?.quiz??[]; }
export function questionBelongs(t:Topic,id:string) { return [...topicQuestions(t),...(t.kind==='system'&&getSystem(t.id)?[getSystem(t.id)!.myth]:[])].some(q=>q.id===id); }
export function validateKnowledge(value:unknown):value is KnowledgeState {
  if(!value || typeof value!=='object')return false;
  const s=value as KnowledgeState;
  const str=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<=200;
  const date=(v:unknown)=>typeof v==='string'&&Number.isFinite(Date.parse(v));
  if(s.version!==1||!str(s.guestId)||!s.guestId.startsWith('guest:')||!Array.isArray(s.actors)||!Array.isArray(s.reads)||!Array.isArray(s.attempts)||s.actors.length>1000||s.reads.length>30000||s.attempts.length>100000)return false;
  if(!s.actors.every(a=>a&&str(a.id)&&str(a.label)) || new Set(s.actors.map(a=>a.id)).size!==s.actors.length)return false;
  const actor=(id:unknown)=>s.actors.some(a=>a.id===id);
  if(!s.reads.every(r=>r&&actor(r.actorId)&&validTopic(r.topic)&&date(r.at)))return false;
  if(new Set(s.reads.map(r=>r.actorId+'|'+topicKey(r.topic))).size!==s.reads.length)return false;
  if(!s.attempts.every(a=>{
    if(!a||!str(a.id)||!actor(a.actorId)||!date(a.at)||!validTopic(a.topic)||!questionBelongs(a.topic,a.questionId))return false;
    const q=allKnowledgeQuestions.find(q=>q.id===a.questionId);
    return !!q&&Number.isInteger(a.selected)&&a.selected>=0&&a.selected<q.options.length&&typeof a.correct==='boolean'&&a.correct===(a.selected===q.answer);
  }))return false;
  return new Set(s.attempts.map(a=>a.id)).size===s.attempts.length;
}
export function loadKnowledge():{state:KnowledgeState;warning:string} {
  try{const raw=localStorage.getItem(KNOWLEDGE_KEY);if(!raw)return {state:emptyKnowledge(),warning:''};const data:unknown=JSON.parse(raw);if(!validateKnowledge(data))throw Error();return {state:data,warning:''};}
  catch{return {state:emptyKnowledge(),warning:'知識紀錄無法讀取，原始資料仍保留。為避免覆蓋，本次暫不寫入；請先備份原始資料並由教師處理。'};}
}
export function recordRead(s:KnowledgeState,actor:{id:string;label:string},topic:Topic,at=new Date().toISOString()):KnowledgeState {
  const actors=[...s.actors.filter(a=>a.id!==actor.id),actor];
  return {...s,actors,reads:[...s.reads.filter(r=>!(r.actorId===actor.id&&topicKey(r.topic)===topicKey(topic))),{actorId:actor.id,topic,at}]};
}
export function recordAnswer(s:KnowledgeState,actor:{id:string;label:string},topic:Topic,questionId:string,selected:number):KnowledgeState {
  const q=allKnowledgeQuestions.find(q=>q.id===questionId);
  if(!q || !questionBelongs(topic,questionId)||!Number.isInteger(selected)||selected<0||selected>=q.options.length)return s;
  return {...s,actors:[...s.actors.filter(a=>a.id!==actor.id),actor],attempts:[...s.attempts,{id:uid(),at:new Date().toISOString(),actorId:actor.id,topic,questionId,selected,correct:selected===q.answer}]};
}
export function topicStatus(s:KnowledgeState,actorId:string,t:Topic) {
  const qs=topicQuestions(t),rows=s.attempts.filter(a=>a.actorId===actorId&&topicKey(a.topic)===topicKey(t));
  const latest=qs.map(q=>[...rows].reverse().find(a=>a.questionId===q.id));
  return {read:s.reads.some(r=>r.actorId===actorId&&topicKey(r.topic)===topicKey(t)),answered:latest.filter(Boolean).length,total:qs.length,correct:latest.filter(a=>a?.correct).length,complete:qs.length>0&&latest.every(Boolean),allCorrect:qs.length>0&&latest.every(a=>a?.correct),attempts:rows.length};
}
export function mergeKnowledge(base:KnowledgeState,incoming:KnowledgeState):KnowledgeState {
  const actors=[...base.actors,...incoming.actors.filter(a=>!base.actors.some(b=>b.id===a.id))];
  const reads=new Map(base.reads.map(r=>[r.actorId+'|'+topicKey(r.topic),r]));
  incoming.reads.forEach(r=>{const k=r.actorId+'|'+topicKey(r.topic);if(!reads.has(k)||reads.get(k)!.at<r.at)reads.set(k,r);});
  return {...base,actors,reads:[...reads.values()],attempts:[...base.attempts,...incoming.attempts.filter(a=>!base.attempts.some(b=>b.id===a.id))].sort((a,b)=>a.at.localeCompare(b.at))};
}
export function knowledgeCSV(s:KnowledgeState):string {
  const rows:unknown[][]=[['時間','紀錄使用者','教材類型','教材代碼','題目代碼','概念','選擇選項','正確與否','紀錄類型']];
  for(const r of s.reads)rows.push([r.at,s.actors.find(a=>a.id===r.actorId)?.label,r.topic.kind,r.topic.id,'','','','','已自行標記閱讀']);
  for(const a of s.attempts){const q=allKnowledgeQuestions.find(q=>q.id===a.questionId);rows.push([a.at,s.actors.find(r=>r.id===a.actorId)?.label,a.topic.kind,a.topic.id,a.questionId,q?.concept,q?.options[a.selected],a.correct?'正確':'錯誤',a.questionId.startsWith('myth-')?'迷思挑戰':'知識測驗']);}
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}
export function systemRows(s:KnowledgeState) {
  return bodySystems.map(system=>{
    const rows=s.attempts.filter(a=>a.topic.kind==='system'&&a.topic.id===system.id&&!a.questionId.startsWith('myth-'));
    const participants=new Set(rows.map(a=>a.actorId));
    return {system,total:rows.length,correct:rows.filter(a=>a.correct).length,participants:participants.size,completed:[...participants].filter(id=>topicStatus(s,id,{kind:'system',id:system.id}).complete).length};
  });
}
