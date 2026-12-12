import {useEffect,useId,useRef,useState} from 'react';
import {useStore} from './store';
import {useKnowledge} from './knowledgeContext';
import {Button,Icon} from './ui';
import {mechanisms,mechanismIds,type MechanismId} from './experienceData';
import {mechanismFrame,polylinePoint} from './mechanismLogic';
import {LearningQuiz} from './experienceUI';
import {SystemSketch} from './storybook';
const ink='#352725',red='#B84340',blue='#126B86';
function Label({x,y,children,fill=ink}:{x:number;y:number;children:string;fill?:string}){return <text x={x} y={y} fill={fill} fontSize="17" fontWeight="650">{children}</text>;}
function Dot({x,y,color='#FFCB66',label}:{x:number;y:number;color?:string;label?:string}){return <g><circle cx={x} cy={y} r="10" fill={color} stroke={ink} strokeWidth="1.5"/>{label&&<text x={x+15} y={y+5} fontSize="14" fill={ink}>{label}</text>}</g>;}
function Arrow({id}:{id:string}){return <defs><marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3 0 6" fill="none" stroke={ink} strokeWidth="1.3"/></marker></defs>;}
function Digestive({step,p,support,arrow}:{step:number;p:number;support:boolean;arrow:string}){
 const paths:[number,number][][]=[[[360,36],[360,50]],[[360,50],[360,83]],[[360,83],[360,145]],[[360,145],[408,155],[438,174],[432,194],[406,205],[390,219]],[[390,219],[330,219],[309,221],[301,237],[330,255],[390,255],[414,258],[419,273],[394,291],[330,291]],[[330,291],[285,321],[285,227],[309,204],[415,204],[439,227],[439,314],[412,338],[360,338]],[[360,338],[360,359],[360,390]],[[360,390],[360,415]]],pos=polylinePoint(paths[step],p);
 return <svg viewBox="0 0 720 440" role="img" aria-label="消化道與消化液支線，食物不會經過肝臟或胰臟"><Arrow id={arrow}/>
 <path d="M360 35V148Q430 130 450 165Q474 205 418 211L390 219" fill="none" stroke="#EF796B" strokeWidth="26" strokeLinejoin="round"/>
 <path d="M390 219H330q-29 0-29 18t29 18h60q29 0 29 18t-29 18h-60" fill="none" stroke="#FFCB66" strokeWidth="21"/>
 <path d="M285 321V227q0-23 24-23h106q24 0 24 23v87q0 24-27 24h-52v52" fill="none" stroke="#C78482" strokeWidth="24" strokeLinejoin="round"/><path d="M360 390v25" stroke="#765741" strokeWidth="17"/>
 <path d="M360 40V140M415 162l21 22M355 235h30M353 273h-23M285 255v35M360 352v36" stroke={ink} fill="none" strokeWidth="2" markerEnd={'url(#'+arrow+')'}/>
 <Label x={382} y={37}>口腔</Label><Label x={382} y={79}>咽</Label><Label x={382} y={119}>食道</Label><Label x={478} y={176}>胃</Label><Label x={327} y={264}>小腸</Label><Label x={455} y={316}>大腸</Label><Label x={385} y={374}>直腸</Label><Label x={385} y={415}>肛門</Label>
 {step===0&&[0,1,2].map(i=><circle key={i} cx={345+i*13} cy={44+i%2*8} r={7-p*3} fill="#FFCB66" stroke={ink}/>)}
 {step===2&&<ellipse cx="360" cy={90+p*55} rx="23" ry="10" fill="none" stroke={blue} strokeWidth="4"/>}
 {step===3&&<g transform={'rotate('+p*300+' 427 176)'}><circle cx="416" cy="174" r="5" fill="#FFCB66"/><circle cx="437" cy="185" r="4" fill="#FFCB66"/><path d="M408 177q6-24 25-17" fill="none" stroke={ink} strokeDasharray="3 3"/></g>}
 <Dot x={pos[0]} y={pos[1]} color={step>=6?'#9B7455':'#FFCB66'} label={step>=6?'糞便':step===3?'食糜':'食物路徑'}/>
 {support&&<g><Label x={120} y={35}>唾液腺 → 唾液</Label><path d="M240 49H344" stroke={blue} strokeDasharray="4 4" markerEnd={'url(#'+arrow+')'}/><path d="M120 136q60-28 140 6l-16 40q-72 3-124-21Z" fill="#BC8065" stroke={ink}/><Label x={113} y={126}>肝臟：製造膽汁</Label><ellipse cx="235" cy="194" rx="12" ry="21" fill="#A8B77F" stroke={ink}/><Label x={24} y={210}>膽囊：儲存濃縮</Label><path d="M220 249q-50-18-80-3l-15 17q43 13 95-2Z" fill="#E8B775" stroke={ink}/><Label x={25} y={283}>胰臟 → 胰液</Label><path d="M238 174v21q0 23 55 32M214 254q49 1 79-27" fill="none" stroke={blue} strokeWidth="3" strokeDasharray="5 4" markerEnd={'url(#'+arrow+')'}/></g>}
 {step===4&&<g><path d={'M395 '+(277-p*17)+'H565'} stroke={red} strokeWidth="3" markerEnd={'url(#'+arrow+')'}/><Label x={495} y={247}>養分吸收</Label><Label x={495} y={273}>→ 血液或淋巴</Label></g>}
 {step===5&&<g><path d={'M439 '+(305-p*20)+'h115'} stroke={blue} strokeWidth="3" markerEnd={'url(#'+arrow+')'}/><Label x={493} y={338}>回收部分水分</Label></g>}
 <text x="20" y="434" fontSize="13" fill={ink}>流程與比例簡化｜正面方向：畫面左方為人體右側｜支線不是食物通道</text></svg>;
}
function Respiratory({step,p}:{step:number;p:number}){
 const f=mechanismFrame('respiratory',step,p);return <svg viewBox="0 0 720 400" role="img" aria-label="呼吸肌改變胸腔容積，肺泡與血液交換氣體">
 <path d={'M235 78q-49 70-'+(40+f.inspiration*18)+' 191h310q-5-116-41-191'} fill="#E6EFE7" stroke={ink} strokeWidth="2"/>
 <path d="M350 25v81m0-43 18 10m-18 25-39 32m39-32 40 32" fill="none" stroke="#C18582" strokeWidth="17" strokeLinecap="round"/>
 <g transform={'translate(350 230) scale('+f.lungScale+') translate(-350 -230)'}><path d="M329 108q-63 6-88 93l-8 42q49 31 96 4Z" fill="#94C9D6" stroke={ink} strokeWidth="2"/><path d="M370 108q64 6 89 93l8 42q-50 31-97 4Z" fill="#94C9D6" stroke={ink} strokeWidth="2"/><path d="M311 132v77m0-41-30 20m109-56v77m0-41 30 20" stroke="#FFF8EF" strokeWidth="6" fill="none"/></g>
 <path data-structure="diaphragm" d={'M208 '+f.diaphragmY+'Q350 '+(f.diaphragmY-f.diaphragmDome*2)+' 506 '+f.diaphragmY} stroke="#B4534A" strokeWidth="13" fill="none"/>
 <Label x={45} y={45}>鼻腔 → 咽 → 喉</Label><Label x={378} y={63}>氣管</Label><Label x={381} y={105}>支氣管與較細氣道</Label><Label x={235} y={327}>橫膈膜</Label><Label x={205} y={353}>{step===1?'收縮向下，胸腔容積增加':step===3?'放鬆回拱形，胸腔容積減少':'胸廓與呼吸肌協助通氣'}</Label>
 {step===1&&<g stroke={blue} strokeWidth="4"><path d="M342 3v47m-8-10 8 10 8-10" fill="none"/><path d="M230 140l-27 4m9-9-9 9 11 6M468 140l28 4m-9-9 9 9-11 6" fill="none"/></g>}
 {step===3&&<path d="M342 52V5m-9 11 9-11 9 11" fill="none" stroke={blue} strokeWidth="4"/>}
 {(step===1||step===3)&&<Dot x={350} y={step===1?22+p*65:87-p*65} color="#B8E2ED"/>}
 <path d="M455 218l63-40" stroke={ink} strokeDasharray="4 4"/><circle cx="590" cy="160" r="55" fill="#FFF1D0" stroke={ink} strokeWidth="2"/><path d="M540 204q51 38 105-8" fill="none" stroke="#B4534A" strokeWidth="15"/>
 <Label x={548} y={86}>肺泡放大</Label><Label x={540} y={248}>微血管血液</Label><path d="M572 171v38m-6-8 6 8 6-8M610 205v-38m-6 8 6-8 6 8" stroke={ink} strokeWidth="2" fill="none"/><Label x={543} y={157} fill={red}>O₂ ↓</Label><Label x={599} y={157} fill={blue}>CO₂ ↑</Label>
 {step===2&&<><Dot x={572} y={163+p*45} color="#EF796B"/><Dot x={610} y={209-p*45} color="#B8E2ED"/></>}
 <text x="22" y="389" fontSize="13" fill={ink}>教學示意｜肺不自行主動收縮吸氣｜安靜呼氣以回彈為主｜交換可持續進行</text></svg>;
}
const bloodRoutes:[number,number][][]=[[[320,355],[150,355],[150,190],[294,190]],[[300,202],[300,252]],[[300,257],[183,257],[183,58],[304,58]],[[309,57],[399,57]],[[405,58],[557,58],[557,190],[426,190]],[[431,202],[431,252]],[[431,258],[557,258],[557,355],[406,355]],[[402,355],[321,355]]];
function Circulatory({step,p,arrow}:{step:number;p:number;arrow:string}){
 const f=mechanismFrame('circulatory',step,p),pos=polylinePoint(bloodRoutes[step],p);return <svg viewBox="0 0 720 430" role="img" aria-label="肺循環與體循環方向，含氧程度與動靜脈命名分開"><Arrow id={arrow}/>
 <rect x="286" y="25" width="145" height="66" rx="25" fill="#B8E2ED" stroke={ink}/><Label x={310} y={53}>肺泡／肺部</Label><Label x={303} y={77}>微血管交換</Label>
 <rect x="253" y="149" width="220" height="140" rx="22" fill="#F5D0C6" stroke={ink} strokeWidth="2"/><path d="M360 150v138m-105-70h216" stroke={ink} fill="none"/><Label x={266} y={181}>右心房</Label><Label x={375} y={181}>左心房</Label><Label x={266} y={260}>右心室</Label><Label x={375} y={260}>左心室</Label>
 <rect x="285" y="325" width="155" height="64" rx="20" fill="#D9E7C8" stroke={ink}/><Label x={301} y={350}>身體組織</Label><Label x={302} y={376}>微血管交換</Label>
 {bloodRoutes.map((r,i)=><polyline key={i} points={r.map(p=>p.join(',')).join(' ')} fill="none" stroke={i>=3&&i<=6?red:blue} strokeWidth={step===i?10:5} strokeLinejoin="round" opacity={step===i?1:.55} markerEnd={'url(#'+arrow+')'}/>)}
 <Label x={25} y={112} fill={blue}>肺動脈：離開心臟</Label><Label x={25} y={137} fill={blue}>含氧相對較少</Label><Label x={530} y={112} fill={red}>肺靜脈：回到心臟</Label><Label x={530} y={137} fill={red}>含氧相對較多</Label><Label x={25} y={319} fill={blue}>體靜脈：回心</Label><Label x={525} y={319} fill={red}>體動脈：離心</Label><Label x={285} y={136}>人體右側｜人體左側</Label>
 <Dot x={pos[0]} y={pos[1]} color={f.oxygenRich?'#EF796B':'#B8E2ED'} label={f.oxygenRich?'O₂ 較多':'CO₂ 運回肺'}/>
 {step===3&&<><Label x={450} y={30} fill={red}>O₂ 進入血液</Label><Label x={450} y={52} fill={blue}>CO₂ 進入肺泡</Label></>}{step===7&&<Label x={220} y={308}>O₂ → 細胞｜CO₂ → 血液</Label>}
 <text x="22" y="413" fontSize="13" fill={ink}>功能路線教學示意｜血液實際為紅色，藍紅只區分相對含氧量｜構造與比例簡化</text></svg>;
}
function Musculoskeletal({step,p}:{step:number;p:number}){
 const f=mechanismFrame('musculoskeletal',step,p),rad=f.elbowAngle*Math.PI/180,ix=300-45*Math.sin(rad)-9*Math.cos(rad),iy=240+45*Math.cos(rad)-9*Math.sin(rad),tx=300+19*Math.cos(rad)-20*Math.sin(rad),ty=240+19*Math.sin(rad)+20*Math.cos(rad);
 return <svg viewBox="0 0 720 430" role="img" aria-label="肘關節彎伸，肱二頭肌與肱三頭肌相反作用的簡化示意">
 <path d="M283 59q-14-25 17-29q30 4 17 29l-5 162q15 17-12 23q-26-5-12-23Z" fill="#FFF1D0" stroke={ink} strokeWidth="2.5"/><circle cx="300" cy="240" r="13" fill="#B8E2ED" stroke={ink} strokeWidth="2"/>
 <g data-structure="forearm" transform={'rotate('+f.elbowAngle+' 300 240)'}><path d="M292 252l-5 128q-13 20 5 19q17-3 9-20l1-126Z" fill="#FFF1D0" stroke={ink} strokeWidth="2.5"/><path d="M309 250l6 131q-8 24 9 19q15-5 4-22l-8-124Z" fill="#FFF1D0" stroke={ink} strokeWidth="2.5"/><path d="M291 399h36" fill="none" stroke={ink} strokeWidth="5"/></g>
 <path d={'M279 65Q'+(f.bicepsActive?218:250)+' 150 '+ix+' '+iy+'Q'+(f.bicepsActive?279:286)+' 162 279 65Z'} fill={f.bicepsActive?'#D96256':'#F1B5A8'} stroke={ink} strokeWidth="2"/>
 <path d={'M323 66Q'+(f.tricepsActive?382:354)+' 160 '+tx+' '+ty+'Q315 154 323 66Z'} fill={f.tricepsActive?'#D96256':'#F1B5A8'} stroke={ink} strokeWidth="2"/>
 <path d="M338 104h92M300 50h130M318 240h110" stroke={ink} strokeWidth="1.5" fill="none"/><Label x={440} y={55}>肱骨：上臂骨</Label><Label x={440} y={110}>肱三頭肌</Label><Label x={440} y={135} fill={red}>{f.tricepsActive?'收縮，協助伸肘':'相對放鬆'}</Label><Label x={440} y={245}>肘關節：活動連接處</Label><Label x={35} y={142}>肱二頭肌</Label><Label x={35} y={169} fill={red}>{f.bicepsActive?'收縮變短，協助彎肘':'相對放鬆'}</Label><Label x={35} y={332}>前臂：橈骨與尺骨</Label>
 <text x="22" y="425" fontSize="13" fill={ink}>側面教學示意｜骨骼是槓桿、關節允許活動、肌肉提供拉力｜實際另有肌肉協助</text></svg>;
}
export function ScienceAnimation({id,insideDrawer=false}:{id:MechanismId;insideDrawer?:boolean}){
 const data=mechanisms[id],{model}=useStore(),k=useKnowledge(),uid=useId().replace(/\W/g,''),[motion,setMotion]=useState({step:0,p:1}),ref=useRef(motion),[playing,setPlaying]=useState(false),[staticOnly,setStatic]=useState(false),[support,setSupport]=useState(true),[zoom,setZoom]=useState(false),[osReduced,setOsReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 ref.current=motion;const reduced=model.settings.reduced||osReduced,staticMode=staticOnly||reduced;
 const move=(step:number,p=1)=>{const next={step,p};ref.current=next;setMotion(next);};
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setOsReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[]);
 useEffect(()=>{if(staticMode||(!insideDrawer&&k.topic))setPlaying(false);},[staticMode,!!k.topic,insideDrawer]);
 useEffect(()=>{if(!playing||staticMode)return;const timer=setInterval(()=>{if(document.hidden)return;const m=ref.current;if(m.p>=1){if(m.step===data.steps.length-1)setPlaying(false);else move(m.step+1,0);}else move(m.step,Math.min(1,m.p+.04));},100);return()=>clearInterval(timer);},[playing,staticMode,id]);
 const choose=(n:number)=>{setPlaying(false);move(n);},arrow='mechanism-arrow-'+uid;
 return <section className="science-animation" aria-label={data.title+'互動運作'} data-step={motion.step} data-playing={playing}><div className="knowledge-section-heading"><div><span className="book-kicker">OBSERVE THE MECHANISM</span><h3>{data.title}｜互動運作室</h3></div><Icon name="activity" size={30}/></div><p>先選階段，再追蹤構造與物質的變化｜步驟是教學拆解，並非生理作用只在該站發生</p>
 <div className="animation-toolbar"><Button variant="secondary" disabled={staticMode} onClick={()=>{if(!playing&&motion.step===data.steps.length-1&&motion.p>=1)move(0,0);else if(!playing&&motion.p>=1)move(motion.step,0);setPlaying(!playing);}}>{playing?'暫停動畫':'播放動畫'}</Button><Button variant="ghost" onClick={()=>{move(0,staticMode?1:0);setPlaying(!staticMode);}}>重播至起點</Button><button aria-pressed={staticOnly} disabled={reduced} onClick={()=>{setStatic(v=>!v);setPlaying(false);move(motion.step);}}>{staticMode?'靜態逐步圖解':'切換靜態圖解'}</button><button aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?'還原圖解大小':'放大圖解'}</button>{id==='digestive'&&<button aria-pressed={support} onClick={()=>setSupport(v=>!v)}>{support?'隱藏消化液支援':'顯示消化液支援'}</button>}</div>
 {reduced&&<p className="notice">已依動畫減量設定使用靜態圖解｜所有階段與科學說明仍可閱讀</p>}
 <div className="mechanism-steps" aria-label="運作階段">{data.steps.map((s,i)=><button key={s.label} aria-pressed={motion.step===i} onClick={()=>choose(i)}><span>{String(i+1).padStart(2,'0')}</span>{s.label}</button>)}</div>
 <div className="mechanism-scroll" tabIndex={zoom?0:undefined} aria-label={zoom?'放大圖解，可左右捲動':'互動科學圖解'}><div className={'mechanism-canvas '+(zoom?'zoomed':'')}>{id==='digestive'?<Digestive step={motion.step} p={motion.p} support={support} arrow={arrow}/>:id==='respiratory'?<Respiratory step={motion.step} p={motion.p}/>:id==='circulatory'?<Circulatory step={motion.step} p={motion.p} arrow={arrow}/>:<Musculoskeletal step={motion.step} p={motion.p}/>}</div></div>
 <div className="mechanism-detail" aria-live={playing?'off':'polite'}><span className="step-stamp">{String(motion.step+1).padStart(2,'0')}</span><div><h4>{data.steps[motion.step].label}</h4><p>{data.steps[motion.step].detail}</p></div></div><div className="button-row"><Button variant="secondary" disabled={motion.step===0} onClick={()=>choose(motion.step-1)}>上一階段</Button><Button disabled={motion.step===data.steps.length-1} onClick={()=>choose(motion.step+1)}>逐步觀察下一階段</Button></div>
 <details className="knowledge-sources"><summary>科學來源與簡化界線</summary><p>原創教學示意，比例與構造簡化，不用於醫療判斷</p>{data.sources.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></p>)}</details><LearningQuiz questions={data.questions}/></section>;
}
export function MechanismsPage({id,go}:{id?:string;go:(p:string)=>void}){
 if(id&&mechanismIds.includes(id as MechanismId))return <><Button variant="ghost" onClick={()=>go('mechanisms')}>返回運作室目錄</Button><h1>人體運作觀察室</h1><ScienceAnimation key={id} id={id as MechanismId}/></>;
 return <div><span className="book-kicker">HUMAN LAB / MOTION STUDIES</span><h1>人體運作觀察室</h1><p>選一個系統，觀察構造、物質與合作的變化</p><div className="mechanism-catalog">{mechanismIds.map(id=><button key={id} onClick={()=>go('mechanism-'+id)}><SystemSketch id={id}/><strong>{mechanisms[id].title}</strong><span>{mechanisms[id].steps.length} 個觀察階段｜2 題獨立練習</span></button>)}</div></div>;
}
