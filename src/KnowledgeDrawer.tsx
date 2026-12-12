import {StructureArticle} from './StructureArticle';
import {getStructure,learningTopicName} from './structureNodes';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useKnowledge } from './knowledgeContext';
import { getEntity, getSystem } from './knowledgeData';
import { EntityArticle, SystemArticle } from './knowledgeUI';
import { Button, Icon } from './ui';

export function KnowledgeDrawer({go}:{go:(page:string)=>void}){
  const k=useKnowledge(),ref=useRef<HTMLElement>(null),opened=!!k.topic;
  const closeRef=useRef(k.close);closeRef.current=k.close;
  useEffect(()=>{
    if(!opened)return;
    const old=document.activeElement as HTMLElement,root=document.getElementById('root')!,wasInert=root.inert,overflow=document.body.style.overflow;
    root.inert=true;document.body.style.overflow='hidden';ref.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current();}
      if(e.key==='Tab'){
        const els=Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]')??[]).filter(el=>!el.closest('[hidden]')&&el.getClientRects().length>0);
        if(!els?.length)return;const first=els[0],last=els[els.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    };
    document.addEventListener('keydown',key,true);
    return()=>{document.removeEventListener('keydown',key,true);root.inert=wasInert;document.body.style.overflow=overflow;old?.focus({preventScroll:true});};
  },[opened]);
  useEffect(()=>{if(k.topic){ref.current?.querySelector('.knowledge-drawer-body')?.scrollTo(0,0);ref.current?.querySelector<HTMLButtonElement>('button')?.focus();}},[k.topic?.id,k.topic?.kind]);
  if(!k.topic)return null;
  const t=k.topic,entity=t.kind==='entity'?getEntity(t.id):undefined,system=t.kind==='system'?getSystem(t.id):undefined,structure=t.kind==='structure'?getStructure(t.id):undefined;
  return createPortal(<div className="knowledge-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)k.close();}}><aside ref={ref} className="knowledge-drawer" role="dialog" aria-modal="true" aria-label={learningTopicName(t)+'知識卡'}>
    <header className="knowledge-drawer-head"><div><span className="eyebrow">HUMAN LAB / FIELD NOTES</span><strong>{learningTopicName(t)}知識卡</strong></div><button className="icon-btn" aria-label="關閉知識卡" onClick={k.close}><Icon name="close"/></button></header>
    <div className="knowledge-drawer-body" key={t.kind+':'+t.id}>{k.challenge&&<div className="knowledge-pause-notice"><Icon name="pause" size={17}/>任務計時與背景操作已暫停；關閉後接續原進度。</div>}{k.warning&&<p role="alert" className="notice">{k.warning}</p>}{structure?<StructureArticle detail={structure} go={go}/>:entity?<EntityArticle entity={entity} go={go}/>:system?<SystemArticle system={system} go={go} insideDrawer/>:<p>查無教材。</p>}</div>
    <footer className="knowledge-drawer-footer"><span>{k.actorLabel} · 紀錄只存本機</span><Button onClick={k.close}>{k.challenge?'我了解了，返回挑戰':'關閉並繼續探索'}<Icon name="arrow" size={17}/></Button></footer>
  </aside></div>,document.body);
}
