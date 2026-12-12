import {BookArrow} from './arrows';
import {useExperience} from './experienceContext';
import {usePlayer} from './store';
import {lessons} from './experienceData';
import {lessonProgress} from './experienceLogic';
export function CourseReturn({go}:{go:(p:string)=>void}){const x=useExperience();return x.session?<button className="course-return" onClick={()=>go('classroom')}><BookArrow direction="left" size={18}/>課堂路線</button>:null;}
export function ClassroomRibbon({go}:{go:(p:string)=>void}){const x=useExperience(),p=usePlayer();if(!x.session)return null;const l=lessons.find(l=>l.id===x.session!.lessonId)!,s=lessonProgress(x.session,x.state,p);return <aside className="classroom-ribbon" aria-label="目前課堂路線"><div><strong>第 {l.id.slice(-1)} 節｜{l.name}{x.session.paused?'｜路線暫停中':''}</strong><small>已完成 {s.done}/{s.rows.length}｜略過 {s.skipped}｜下一步：{s.next?.title??'檢視本節成果'}</small></div><button onClick={()=>go('classroom')}>返回課堂路線<BookArrow direction="up-right" size={18}/></button></aside>;}
