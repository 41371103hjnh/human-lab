import {useEffect,useRef,useState,type ReactNode} from 'react';
import {usePlayer} from './store';
import {ExperienceContext} from './experienceBridge';
import {EXPERIENCE_KEY,loadLearning,validateLearning,mergeLearning,emptyLearning,type LearningState} from './experienceLogic';
export {useExperience} from './experienceBridge';
export function ExperienceProvider({children}:{children:ReactNode}){
 const p=usePlayer(),[initial]=useState(loadLearning),[state,setState]=useState(initial.state),[warning,setWarning]=useState(initial.warning),[blocked,setBlocked]=useState(!!initial.warning),ref=useRef(state);ref.current=state;
 const actor={id:p?.id??state.guestId,label:p?.nickname??'訪客（本機學習歷程）'};
 const update=(fn:(s:LearningState)=>LearningState)=>{if(blocked)return false;const next=fn(ref.current);if(next===ref.current)return false;if(!validateLearning(next)){setWarning('新紀錄未通過驗證，已保存資料保持原樣');return false;}ref.current=next;setState(next);try{localStorage.setItem(EXPERIENCE_KEY,JSON.stringify(next));}catch{setWarning('本機寫入失敗｜請立即匯出備份，目前變更只留在畫面');}return true;};
 useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key===EXPERIENCE_KEY&&e.newValue){try{const v:unknown=JSON.parse(e.newValue);if(validateLearning(v)){ref.current=v;setState(v);}}catch{}}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 return <ExperienceContext.Provider value={{state,actor,warning,session:state.sessions.find(t=>t.id===state.activeSessionId&&t.actorId===actor.id&&!t.endedAt),update,importData:v=>validateLearning(v)&&update(s=>mergeLearning(s,v)),clear:()=>{try{localStorage.removeItem(EXPERIENCE_KEY);const next=emptyLearning();ref.current=next;setState(next);setWarning('');setBlocked(false);}catch{setWarning('無法清除新歷程');}}}}>{children}</ExperienceContext.Provider>;
}
