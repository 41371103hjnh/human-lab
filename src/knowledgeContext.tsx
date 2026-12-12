import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePlayer } from './store';
import { KNOWLEDGE_KEY, emptyKnowledge, loadKnowledge, mergeKnowledge, recordAnswer, recordRead, validateKnowledge, type KnowledgeState } from './knowledgeLogic';
import { validTopic } from './knowledgeLogic';
import type {KnowledgeTopic} from './structureNodes';
import {getStructure} from './structureNodes';
import {STRUCTURE_KEY,emptyStructures,loadStructures,validateStructures,readStructure,answerStructure,mergeStructures,type StructureState} from './structureLogic';

import { KnowledgeContext as Context } from './knowledgeBridge';
export { useKnowledge } from './knowledgeBridge';
export function KnowledgeProvider({children}:{children:ReactNode}){
  const player=usePlayer(),[initial]=useState(loadKnowledge),[state,setState]=useState(initial.state),[warning,setWarning]=useState(initial.warning);
  const [blocked,setBlocked]=useState(Boolean(initial.warning));
  const [topic,setTopic]=useState<KnowledgeTopic|null>(null),[challenge,setChallenge]=useState(false);
  const actorId=player?.id??state.guestId,actorLabel=player?.nickname??'訪客（本機，未建立玩家）';
  const [structureInitial]=useState(loadStructures),[structures,setStructures]=useState(structureInitial.state),[structureWarning,setStructureWarning]=useState(structureInitial.warning),[structureBlocked,setStructureBlocked]=useState(!!structureInitial.warning),structureRef=useRef(structures);structureRef.current=structures;
  const updateStructures=(fn:(s:StructureState)=>StructureState)=>{if(structureBlocked)return false;const next=fn(structureRef.current);if(next===structureRef.current||!validateStructures(next))return false;structureRef.current=next;setStructures(next);try{localStorage.setItem(STRUCTURE_KEY,JSON.stringify(next));}catch{setStructureWarning('構造卡紀錄寫入失敗，請立即匯出備份');}return true;};
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key===STRUCTURE_KEY&&e.newValue){try{const v:unknown=JSON.parse(e.newValue);if(validateStructures(v)){structureRef.current=v;setStructures(v);}}catch{}}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);

  const update=(f:(s:KnowledgeState)=>KnowledgeState)=>{
    if(blocked)return;
    setState(prev=>{const next=f(prev);try{localStorage.setItem(KNOWLEDGE_KEY,JSON.stringify(next));}catch{queueMicrotask(()=>setWarning('知識紀錄未能寫入本機，請匯出備份；目前變更僅留在畫面。'));}return next;});
  };
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key!==KNOWLEDGE_KEY||!e.newValue)return;try{const data:unknown=JSON.parse(e.newValue);if(validateKnowledge(data))setState(data);}catch{}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
  return <Context.Provider value={{state,actorId,actorLabel,warning,topic,challenge,structures,structureWarning,readStructure:id=>{updateStructures(s=>readStructure(s,{id:actorId,label:actorLabel},id));},answerStructure:(id,selected)=>{updateStructures(s=>answerStructure(s,{id:actorId,label:actorLabel},id,selected));},importStructures:v=>validateStructures(v)&&updateStructures(s=>mergeStructures(s,v)),clearStructures:()=>{try{localStorage.removeItem(STRUCTURE_KEY);const s=emptyStructures();structureRef.current=s;setStructures(s);setStructureBlocked(false);setStructureWarning('');}catch{setStructureWarning('無法清除構造卡紀錄');}},
    open:(t,c=false)=>{if(t.kind==='structure'?!!getStructure(t.id):validTopic(t)){setTopic(t);setChallenge(c);}},close:()=>setTopic(null),
    markRead:t=>update(s=>recordRead(s,{id:actorId,label:actorLabel},t)),
    answer:(t,id,selected)=>update(s=>recordAnswer(s,{id:actorId,label:actorLabel},t,id,selected)),
    importData:value=>{if(blocked||!validateKnowledge(value))return false;update(s=>mergeKnowledge(s,value));return true;},
    clear:()=>{try{localStorage.removeItem(KNOWLEDGE_KEY);setState(emptyKnowledge());setWarning('');setBlocked(false);}catch{setWarning('無法清除知識紀錄。');}}
  }}>{children}</Context.Provider>;
}
