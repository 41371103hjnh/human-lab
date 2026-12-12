import {createElement} from 'react';
export type ArrowDirection='right'|'left'|'up-right'|'down'|'up';
export function BookArrow({direction='right',size=20,className=''}:{direction?:ArrowDirection;size?:number;className?:string}){
 const paths:Record<ArrowDirection,string>={right:'M4 12h16m-6-6 6 6-6 6',left:'M20 12H4m6-6-6 6 6 6','up-right':'M5 19 19 5M7 5h12v12',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6'};
 return createElement('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,focusable:false,className:'book-arrow '+className,'data-arrow':direction},createElement('path',{d:paths[direction]}));
}
export function arrowText(text:string){
 const matches=[...text.matchAll(/[↗↩↪←→↑↓➡➜➔➤]\uFE0F?/gu)];if(!matches.length)return text;
 const parts:unknown[]=[];let start=0;for(const m of matches){parts.push(text.slice(start,m.index));const symbol=m[0][0],direction:ArrowDirection=symbol==='↗'?'up-right':['←','↩'].includes(symbol)?'left':symbol==='↑'?'up':symbol==='↓'?'down':'right';parts.push(createElement(BookArrow,{direction,size:18,key:'arrow-'+m.index,className:'inline-arrow'}));start=m.index!+m[0].length;}parts.push(text.slice(start));return parts;
}
