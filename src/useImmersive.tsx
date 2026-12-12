import {useEffect,useState} from 'react';
export function useImmersive(active:boolean){
 const [preferred,setPreferred]=useState(true);
 useEffect(()=>{if(active)setPreferred(true);},[active]);
 const immersive=active&&preferred;
 useEffect(()=>{if(immersive)document.body.dataset.immersive='true';else delete document.body.dataset.immersive;return()=>{delete document.body.dataset.immersive;};},[immersive]);
 return{immersive,toggle:()=>setPreferred(v=>!v)};
}
