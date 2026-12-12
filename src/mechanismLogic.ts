import type {MechanismId} from './experienceData';
export function mechanismFrame(id:MechanismId,step:number,progress=1){
 const p=Math.max(0,Math.min(1,progress)),inspiration=id==='respiratory'?(step===1?p:step===2?1:step===3?1-p:0):0;
 return{inspiration,lungScale:1+inspiration*.14,diaphragmY:270+inspiration*27,diaphragmDome:32*(1-inspiration),elbowAngle:id==='musculoskeletal'?(step===1?105*p:step===2?105*(1-p):0):0,bicepsActive:id==='musculoskeletal'&&step===1,tricepsActive:id==='musculoskeletal'&&step===2,oxygenRich:id==='circulatory'&&step>=3&&step<=6,absorption:id==='digestive'&&step===4,waterRecovery:id==='digestive'&&step===5};
}
export function polylinePoint(points:[number,number][],p:number):[number,number]{
 const lens=points.slice(1).map((x,i)=>Math.hypot(x[0]-points[i][0],x[1]-points[i][1]));let d=lens.reduce((a,b)=>a+b,0)*Math.max(0,Math.min(1,p));
 for(let i=0;i<lens.length;i++){if(d<=lens[i]||i===lens.length-1){const f=lens[i]?d/lens[i]:0;return[points[i][0]+(points[i+1][0]-points[i][0])*f,points[i][1]+(points[i+1][1]-points[i][1])*f];}d-=lens[i];}return points[0];
}
