import {useState} from 'react';
import {useExperience} from './experienceContext';
import {recordLearningAnswer,learningCSV} from './experienceLogic';
import type {LearningQuestion} from './experienceData';
import {Button,downloadFile} from './ui';
export function LearningQuiz({questions,title='觀察後，試著解釋',link={}}:{questions:LearningQuestion[];title?:string;link?:{sessionId?:string;repairId?:string}}){
 const x=useExperience(),[retry,setRetry]=useState<string[]>([]);
 return <section className="activity-quiz" aria-label={title}><span className="book-kicker">CHECK THE EVIDENCE</span><h3>{title}</h3><p className="muted small">獨立練習｜不加入原遊戲積分、知識徽章或正式前後測</p>{questions.map(q=>{const a=[...x.state.answers].sort((a,b)=>a.at.localeCompare(b.at)).filter(a=>a.actorId===x.actor.id&&a.questionId===q.id&&a.sessionId===link.sessionId&&a.repairId===link.repairId).at(-1),done=!!a&&!retry.includes(q.id);return <article key={q.id} className="activity-question"><h4>{q.prompt}</h4><div className="knowledge-options">{q.options.map((option,i)=><button key={i} disabled={done} className={done?(i===q.answer?'correct':i===a.selected?'incorrect':''):''} onClick={()=>{if(x.update(s=>recordLearningAnswer(s,x.actor,q.id,i,link)))setRetry(ids=>ids.filter(id=>id!==q.id));}}><span>{'ABCD'[i]}</span>{option}</button>)}</div>{done&&<div className={'knowledge-feedback '+(a.correct?'success':'error')} role="status"><strong>{a.correct?'這次判斷正確':'這次仍待釐清'}｜正確答案：{q.options[q.answer]}</strong><p>{q.explanation}</p><button onClick={()=>setRetry(ids=>[...ids,q.id])}>重新思考這一題</button></div>}</article>;})}{x.warning&&<p role="alert" className="notice">{x.warning}</p>}</section>;
}
export function ExperienceExport({all=false}:{all?:boolean}){
 const x=useExperience(),s=all?x.state:{...x.state,actors:x.state.actors.filter(a=>a.id===x.actor.id),answers:x.state.answers.filter(a=>a.actorId===x.actor.id),observations:x.state.observations.filter(a=>a.actorId===x.actor.id),repairs:x.state.repairs.filter(a=>a.actorId===x.actor.id),sessions:x.state.sessions.filter(a=>a.actorId===x.actor.id),activeSessionId:x.session?.id??null};
 return <div className="button-row"><Button variant="secondary" onClick={()=>downloadFile('HUMAN_LAB_v31_學習歷程.json',JSON.stringify(s,null,2),'application/json')}>匯出新歷程 JSON</Button><Button variant="ghost" onClick={()=>downloadFile('HUMAN_LAB_v31_學習歷程.csv',learningCSV(s),'text/csv;charset=utf-8')}>匯出新歷程 CSV</Button></div>;
}
