import { BookHeading, FieldSteps } from './storybook';
import { useId, useState } from 'react';
import { organs, bones } from './data';
import { BoneShape, OrganShape, silhouette } from './art';
import { useKnowledge } from './knowledgeContext';
import { bodySystems, entityKnowledge, getEntity, getSystem, searchKnowledge, type SystemId } from './knowledgeData';
import { CurriculumInfo, EntityArt } from './knowledgeUI';
import { Button, Icon } from './ui';

const boneMarkers:Record<string,[number,number]>={skull:[180,55],spine:[180,249],ribs:[144,178],sternum:[180,166],pelvis:[156,310],humerus:[245,194],forearm:[99,306],femur:[200,406],lowerleg:[160,521]};
export function AtlasModel({bone,selected,posterior=false,system,onSelect}:{bone:boolean;selected:string;posterior?:boolean;system?:SystemId;onSelect:(id:string)=>void}){
  const gradient=useId(),parts=bone?bones:organs;
  const ordered=bone?[...parts].sort((a,b)=>a.id==='spine'?-1:b.id==='spine'?1:0):[...parts].sort((a,b)=>a.id==='kidneys'?-1:b.id==='kidneys'?1:0);
  return <div className={'atlas-model '+(bone?'atlas-bones':'')+(posterior?' atlas-depth':'')}>
    <div className="atlas-directions"><span>人體右側 R</span><span>人體左側 L</span></div>
    <svg viewBox={bone?'38 0 284 620':'90 0 180 375'} role="group" aria-label={bone?'可點擊的主要骨骼教學示意':'可點擊的主要器官正面投影教學示意'}>
      <defs><linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F4FCF8"/><stop offset="1" stopColor="#C7DED8"/></linearGradient></defs>
      <path d={silhouette} fill={'url(#'+gradient+')'} stroke="#76A79E" strokeWidth="1.6"/>
      <path d="M180 99V595" stroke="#7FA69B" strokeDasharray="3 5" opacity=".4"/>
      {!bone&&<path d="M133 214Q180 198 227 214" stroke="#B39872" strokeDasharray="4 3" fill="none"/>}
      {ordered.map(p=>{const related=!system||getEntity(p.id)?.systems.includes(system),dim=(system&&!related)||(posterior&&p.id!=='kidneys');return <g key={p.id} data-part={p.id} className={'atlas-shape '+(selected===p.id?'selected':'')+(dim?' dimmed':'')} role="button" tabIndex={0} aria-label={'探索'+p.name+'知識卡'} aria-pressed={selected===p.id} onClick={()=>onSelect(p.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(p.id);}}}>
        <title>{p.name}{p.id==='kidneys'?'（後腹部，正面方向投影）':''}</title>
        {bone?<BoneShape id={p.id}/>:<g transform={'translate('+(p.x-p.w/2)+' '+(p.y-p.h/2)+') scale('+p.w/100+' '+p.h/100+')'} style={p.id==='kidneys'?{opacity:posterior?1:.55,strokeDasharray:posterior?undefined:'5 3'}:undefined}><OrganShape id={p.id} color={p.color}/></g>}
      </g>;})}
      {posterior&&!bone&&<g className={'atlas-shape kidney-top '+(selected==='kidneys'?'selected':'')} role="button" tabIndex={0} aria-label="探索後腹部腎臟知識卡" onClick={()=>onSelect('kidneys')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect('kidneys');}}} transform="translate(139.5 243) scale(.81 .4)"><OrganShape id="kidneys" color="#BC7F91"/></g>}
      {bone&&parts.map(p=>{const [x,y]=boneMarkers[p.id];return <g key={p.id} data-part={p.id} className={'atlas-marker '+(selected===p.id?'selected':'')} onClick={()=>onSelect(p.id)} aria-hidden="true"><circle cx={x} cy={y} r="7"/><text x={x} y={y+2.5}>{parts.indexOf(p)+1}</text></g>;})}
    </svg>
    <p className="diagram-caption">{posterior?'正面方向的後側投影；前方器官淡化，並非背面觀。':bone?'正面觀・九組主要骨骼，比例與細節簡化。':'正面觀・器官有前後重疊，腎臟以後側投影呈現。'}<br/>教學示意・點擊構造或使用旁邊名稱按鈕</p>
  </div>;
}
export function Atlas({go}:{go:(page:string)=>void}){
  const k=useKnowledge(),[mode,setMode]=useState<'organs'|'bones'|'systems'|'depth'>('organs'),[selected,setSelected]=useState('heart'),[system,setSystem]=useState<SystemId>('digestive'),[query,setQuery]=useState('');
  const bone=mode==='bones'||(mode==='systems'&&system==='musculoskeletal');
  const filter=entityKnowledge.filter(e=>mode==='bones'?e.kind==='bone':mode==='systems'?e.systems.includes(system):e.kind==='organ');
  const matched=searchKnowledge(query);
  const results=filter.filter(e=>matched.some(t=>t.kind==='entity'&&t.id===e.id));
  const entity=getEntity(selected);
  const select=(id:string)=>{setSelected(id);k.open({kind:'entity',id});};
  return <div className="atlas-page">
    <BookHeading chapter="01 / ATLAS" title="人體探索圖鑑" description="先觀察，再問為什麼｜點一個構造，翻開它的故事"><span className="book-page-stamp">12 器官<br/>9 組骨骼</span></BookHeading>
    <FieldSteps/>
    <div className="atlas-tabs" role="group" aria-label="人體探索模式">{([['organs','heart','人體內臟'],['bones','bone','人體骨骼'],['systems','layers','器官系統'],['depth','target','前後位置觀察']] as const).map(([id,icon,label])=><button key={id} className={mode===id?'active':''} aria-pressed={mode===id} onClick={()=>{setMode(id);setQuery('');setSelected(id==='bones'?'skull':id==='depth'?'kidneys':id==='systems'?(entityKnowledge.find(e=>e.systems.includes(system))?.id??''):'heart');}}><Icon name={icon} size={19}/>{label}</button>)}</div>
    {mode==='systems'&&<div className="atlas-system-picker"><label>選擇系統<select aria-label="探索的器官系統" value={system} onChange={e=>{const next=e.target.value as SystemId;setSystem(next);setSelected(entityKnowledge.find(e=>e.systems.includes(next))?.id??'');}}>{bodySystems.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><Button variant="ghost" onClick={()=>go('system-'+system)}>閱讀這個系統<Icon name="arrow" size={16}/></Button><p>模型高亮已繪製的相關構造，其餘器官以知識卡及獨立流程展示。</p></div>}
    {mode==='depth'&&<div className="knowledge-pause-notice"><Icon name="layers"/>觀察腎臟：仍保留正面左右方向，淡化前方內臟以看見後腹部位置；不代表腎臟貼在腹部表面。</div>}
    <div className="atlas-layout">
      <section className="card atlas-chamber"><div className="card-heading"><span className="eyebrow">PLATE 01 / 人體觀察頁</span><span className="live-dot"/></div><AtlasModel bone={bone} selected={selected} posterior={mode==='depth'} system={mode==='systems'?system:undefined} onSelect={select}/></section>
      <div className="atlas-information">
        {entity?<section className="card atlas-selected"><div className="atlas-selected-title"><div className="entity-art"><EntityArt entity={entity}/></div><div><span className="eyebrow">YOUR NEXT DISCOVERY</span><h2>{entity.name}<small>{entity.en}</small></h2></div></div><p>{entity.position}</p><p>{entity.functions[0]}</p><Button onClick={()=>select(entity.id)}>閱讀完整知識卡<Icon name="arrow" size={17}/></Button></section>:<section className="card atlas-selected"><h2>{getSystem(system)?.name}</h2><p>此系統以獨立知識與流程呈現，未在模型上繪製新的定位構造。</p><Button onClick={()=>go('system-'+system)}>閱讀完整系統知識<Icon name="arrow" size={16}/></Button></section>}
        <section className="card atlas-index"><div className="card-heading"><h2>選一個構造開始</h2><span className="pill">{results.length} 個構造</span></div><label className="knowledge-search"><Icon name="search" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋名稱、英文或功能" aria-label="搜尋器官與骨骼"/></label><div className="atlas-entity-grid">{results.map(e=><button key={e.id} className={selected===e.id?'selected':''} onClick={()=>select(e.id)}><EntityArt entity={e}/><span><strong>{e.name}</strong><small>{e.gamePartId?'模型與知識卡':'獨立圖示與知識卡'}</small></span><Icon name="arrow" size={14}/></button>)}</div>{!results.length&&<p className="empty-state">{mode==='systems'&&!query?'此系統目前以獨立流程學習；點「閱讀這個系統」繼續。':'沒有符合的構造；可換個關鍵字或切換探索模式。'}</p>}{!bone&&<p className="muted small">食道、胰臟、膽囊與膀胱使用獨立圖示，沒有加入原本八器官定位遊戲。</p>}</section>
      </div>
    </div>
    <section className="card atlas-next"><Icon name="route" size={30}/><div><h2>位置是開始，系統合作才是下一步。</h2><p>探索九大系統，逐站看懂食物、空氣、血液與訊息的旅程。</p></div><Button onClick={()=>go('systems')}>進入器官系統知識館<Icon name="arrow" size={17}/></Button></section>
    <CurriculumInfo grade="建議七年級" scope="構造與系統探索" codes={['Da-Ⅳ-3']}/>
  </div>;
}
