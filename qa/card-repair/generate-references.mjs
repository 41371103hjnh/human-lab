// Development-only isolated references, rendered from the saved v3.0 and v3.1 source
import {createServer} from 'vite';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const old='db670b9a786f5b771a4bf463b4e5c940015a6961';
const base='ddc71286d1932513ef32dd9786790b2ebe6a720d';
const git=(rev,file)=>execFileSync('git',['show',`${rev}:${file}`],{encoding:'utf8'});
const source=readFileSync('src/storybook.tsx','utf8');
const sketch=s=>s.slice(s.indexOf('export function SystemSketch'),s.indexOf('export function FlowMap'));
if(sketch(source)!==sketch(git(old,'src/storybook.tsx')))throw Error('SystemSketch geometry differs from v3.0');
const before=git(base,'src/systemCards.tsx').replaceAll("from './","from '../../src/");
writeFileSync('qa/card-repair/BeforeCards.tsx',before);
const vite=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const {bodySystems}=await vite.ssrLoadModule('/src/knowledgeData.ts');
 const {systemEditions}=await vite.ssrLoadModule('/src/bookData.ts');
 const {SystemSketch}=await vite.ssrLoadModule('/src/storybook.tsx');
 const {Icon}=await vite.ssrLoadModule('/src/ui.tsx');
 const {SystemLibraryCard:BeforeCard}=await vite.ssrLoadModule('/qa/card-repair/BeforeCards.tsx');
 const h=React.createElement;
 for(const [rev,label,file] of [[old,'v3.0 原版卡片','v30.html'],[base,'v3.1 修復前卡片','before.html']]){
  const cards=bodySystems.map((s,i)=>rev===base?h(BeforeCard,{key:s.id,system:s,read:false,onOpen:()=>{}}):h('button',{key:s.id,className:'system-library-card',style:{'--system-color':systemEditions[s.id].ink,'--system-paper':systemEditions[s.id].paper}},h('div',{className:'system-card-top'},h('span',{className:'system-badge'},h(Icon,{name:s.icon,size:29})),h('span',{className:'system-number'},String(i+1).padStart(2,'0'))),h('div',{className:'system-cover-sketch'},h(SystemSketch,{id:s.id})),h('span',{className:'eyebrow'},s.en),h('h2',{},systemEditions[s.id].title),h('span',{className:'system-subject'},s.name),h('p',{},s.summary),h('span',{className:'system-scope'},s.scope),h('div',{className:'system-card-foot'},h('span',{},`尚未標記閱讀 · ${s.quiz.length} 題練習`),h(Icon,{name:'arrow',size:20}))));
  const css=['src/styles.css','src/knowledge.css','src/storybook.css',...(rev===base?['src/activities.css']:[])].map(f=>git(rev,f)).join('\n');
  const body=renderToStaticMarkup(h('div',{className:'systems-page'},h('h1',{},label),h('p',{},'原來源與 CSS 的隔離比較｜此頁不記錄作答'),h('div',{className:'systems-card-grid'},cards)));
  writeFileSync('qa/card-repair/'+file,'<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+label+'</title><style>'+css+'\nbody{padding:22px}.systems-page{max-width:1130px;margin:auto}.systems-page>h1{margin-bottom:12px}.systems-page>p{margin-bottom:20px}</style>'+body+'</html>');
 }
 console.log('v3.0 and v3.1 references generated; v3.0 SVG geometry verified unchanged');
}finally{await vite.close();}
