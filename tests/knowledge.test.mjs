import test from 'node:test';
import assert from 'node:assert/strict';
import { organs, bones, relays } from '../src/data.ts';
import { KEY, emptyModel, validateModel, loadModel, saveModel, makeResult } from '../src/logic.ts';
import { bodySystems, entityKnowledge, allKnowledgeQuestions, references, curriculumCodes, gameKnowledge, recommendations, getEntity, getSystem, topicKey, searchKnowledge } from '../src/knowledgeData.ts';
import { KNOWLEDGE_KEY, emptyKnowledge, validateKnowledge, recordRead, recordAnswer, topicStatus, mergeKnowledge, knowledgeCSV, systemRows, loadKnowledge } from '../src/knowledgeLogic.ts';

test('knowledge expansion keeps the original eight and nine game targets',()=>{
  assert.equal(organs.length,8);assert.equal(bones.length,9);
  assert.equal(entityKnowledge.filter(e=>e.kind==='organ').length,12);
  assert.equal(entityKnowledge.filter(e=>e.kind==='bone').length,9);
  assert.deepEqual(entityKnowledge.filter(e=>e.kind==='organ'&&e.gamePartId).map(e=>e.id).sort(),organs.map(e=>e.id).sort());
  for(const id of ['esophagus','pancreas','gallbladder','bladder'])assert.equal(getEntity(id).gamePartId,undefined);
});
test('all knowledge cards carry complete content, valid links and provenance',()=>{
  assert.equal(new Set(entityKnowledge.map(e=>e.id)).size,21);
  for(const e of entityKnowledge){
    for(const key of ['name','en','position','cooperation','example','misconception','correction','grade','scope'])assert.ok(e[key].length>0,e.id+':'+key);
    assert.ok(e.functions.length&&e.quiz.length);assert.ok(e.systems.every(id=>getSystem(id)));assert.ok(e.related.every(id=>getEntity(id)));
    assert.ok(e.sources.every(id=>references[id]?.url.startsWith('https://')));assert.ok(e.codes.every(id=>curriculumCodes[id]));
  }
});
test('nine systems have actual content, three or more questions, flows, and valid games',()=>{
  assert.equal(bodySystems.length,9);assert.equal(new Set(bodySystems.map(s=>s.id)).size,9);
  for(const s of bodySystems){assert.ok(s.quiz.length>=3);assert.ok(s.sections.length>=2);assert.ok(s.components.length>=3);assert.ok(s.flow.length>=4);assert.ok(s.goals.length>=3);assert.ok(s.sources.every(id=>references[id]));assert.ok(s.games.every(n=>n>=1&&n<=4));assert.ok(s.codes.every(c=>curriculumCodes[c]));assert.ok(s.components.every(c=>!c.entityId||getEntity(c.entityId)));}
});
test('all knowledge and misconception question IDs and answer indexes are valid',()=>{
  assert.equal(new Set(allKnowledgeQuestions.map(q=>q.id)).size,allKnowledgeQuestions.length);
  for(const q of allKnowledgeQuestions){assert.ok(q.options.length>=2&&q.options.length<=4);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);assert.ok(q.explanation.length>15);assert.ok(q.concept.length>2);}
});
test('important science answers distinguish transport, flow, absorption and reproduction',()=>{
  const answer=id=>{const q=allKnowledgeQuestions.find(q=>q.id===id);return q.options[q.answer];};
  assert.equal(answer('system-circulatory-1'),'動脈');assert.equal(answer('system-circulatory-2'),'肺靜脈');
  assert.equal(answer('system-reproductive-2'),'輸卵管');assert.equal(answer('system-defense-2'),'細胞');
  assert.equal(answer('system-urinary-2'),'腎臟形成尿液、膀胱暫存');assert.equal(answer('entity-small-1'),'小腸');
  assert.match(answer('system-respiratory-2'),/橫膈膜收縮向下/);assert.match(getEntity('pancreas').position,/胃的後方/);
  assert.match(getSystem('digestive').sections.map(s=>s.text).join(''),/食物本身不會穿過肝臟/);
  assert.match(getSystem('circulatory').sections.map(s=>s.text).join(''),/肺動脈.*含氧較少/);
});
test('knowledge system routes preserve game routes and make urinary flow explicit',()=>{
  assert.deepEqual(getSystem('digestive').flow.map(s=>s.label),relays[0].items.map(i=>i.label));
  assert.deepEqual(getSystem('respiratory').flow.map(s=>s.label),relays[1].items.map(i=>i.label));
  assert.deepEqual(getSystem('urinary').flow.map(s=>s.label),['腎臟','輸尿管','膀胱','尿道']);
});
test('every game knowledge reference resolves and recommendations require actual errors',()=>{
  for(const ts of Object.values(gameKnowledge))for(const t of ts)assert.ok(t.kind==='entity'?getEntity(t.id):getSystem(t.id));
  assert.deepEqual(recommendations([],1),[]);
  const rec=recommendations(['小腸的位置','大腸的功能'],1);
  assert.ok(rec.some(t=>topicKey(t)==='entity:small'));assert.ok(rec.some(t=>topicKey(t)==='system:digestive'));
  assert.equal(new Set(rec.map(topicKey)).size,rec.length);
});
const actor={id:'guest:test',label:'訪客（測試）'},topic={kind:'system',id:'urinary'};
test('empty knowledge has no invented readers, attempts or mastery',()=>{
  const s=emptyKnowledge();assert.ok(validateKnowledge(s));assert.equal(s.actors.length,0);assert.equal(s.reads.length,0);assert.equal(s.attempts.length,0);
  assert.deepEqual(topicStatus(s,actor.id,topic),{read:false,answered:0,total:3,correct:0,complete:false,allCorrect:false,attempts:0});
  assert.ok(systemRows(s).every(r=>r.total===0&&r.participants===0));
});
test('explicit reading does not imply test completion and repeated marking stays one row',()=>{
  let s=recordRead(emptyKnowledge(),actor,topic,'2026-11-17T00:00:00Z');s=recordRead(s,actor,topic,'2026-11-17T01:00:00Z');
  assert.equal(s.reads.length,1);assert.equal(s.reads[0].at,'2026-11-17T01:00:00Z');assert.equal(topicStatus(s,actor.id,topic).read,true);assert.equal(topicStatus(s,actor.id,topic).complete,false);
});
test('quiz completion, correctness and retry history are distinct',()=>{
  let s=emptyKnowledge();for(const q of getSystem('urinary').quiz)s=recordAnswer(s,actor,topic,q.id,(q.answer+1)%q.options.length);
  assert.ok(validateKnowledge(s));assert.equal(topicStatus(s,actor.id,topic).complete,true);assert.equal(topicStatus(s,actor.id,topic).allCorrect,false);assert.equal(topicStatus(s,actor.id,topic).read,false);
  for(const q of getSystem('urinary').quiz)s=recordAnswer(s,actor,topic,q.id,q.answer);
  assert.equal(s.attempts.length,6);assert.equal(topicStatus(s,actor.id,topic).allCorrect,true);assert.equal(topicStatus(s,actor.id,topic).correct,3);assert.equal(systemRows(s).find(r=>r.system.id==='urinary').correct,3);
});
test('misconception challenge alone cannot complete a system quiz',()=>{
  const s=recordAnswer(emptyKnowledge(),actor,topic,'myth-urinary',1);assert.ok(validateKnowledge(s));assert.equal(topicStatus(s,actor.id,topic).complete,false);assert.equal(topicStatus(s,actor.id,topic).answered,0);
});
test('invalid choices and mismatched question topics cannot create attempts',()=>{
  const s=emptyKnowledge();assert.equal(recordAnswer(s,actor,topic,'system-urinary-1',-1),s);assert.equal(recordAnswer(s,actor,topic,'system-urinary-1',100),s);assert.equal(recordAnswer(s,actor,topic,'system-circulatory-1',0),s);
});
test('knowledge backups reject fake correctness, unknown content and duplicate attempts',()=>{
  const good=recordAnswer(emptyKnowledge(),actor,topic,'system-urinary-1',0);assert.ok(validateKnowledge(good));
  const bad=structuredClone(good);bad.attempts[0].correct=false;assert.equal(validateKnowledge(bad),false);
  const bad2=structuredClone(good);bad2.attempts[0].topic.id='missing';assert.equal(validateKnowledge(bad2),false);
  const bad3=structuredClone(good);bad3.attempts.push(bad3.attempts[0]);assert.equal(validateKnowledge(bad3),false);
  assert.equal(validateKnowledge(null),false);assert.equal(validateKnowledge({version:1}),false);
});
test('knowledge merge is idempotent, preserves local visitor ID and isolates players',()=>{
  const base=recordRead(emptyKnowledge(),actor,topic),incoming=recordAnswer(emptyKnowledge(),{id:'player:test',label:'玩家測試'},topic,'system-urinary-1',0);
  const once=mergeKnowledge(base,incoming),twice=mergeKnowledge(once,incoming);assert.equal(twice.guestId,base.guestId);assert.equal(twice.attempts.length,1);assert.equal(twice.reads.length,1);assert.equal(topicStatus(twice,actor.id,topic).answered,0);assert.ok(validateKnowledge(twice));
});
test('knowledge CSV exports real reading and answers and guards formulas',()=>{
  const s=recordAnswer(recordRead(emptyKnowledge(),{id:'x',label:'=1+2'},topic),{id:'x',label:'=1+2'},topic,'system-urinary-1',0);
  const csv=knowledgeCSV(s);assert.ok(csv.startsWith('\uFEFF'));assert.match(csv,/已自行標記閱讀/);assert.match(csv,/輸尿管/);assert.ok(csv.includes("'=1+2"));
});
test('reading and saving v2 knowledge leaves the v1 learning data byte-for-byte intact',()=>{
  const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const m=emptyModel();delete m.settings.projection;m.players=[{id:'old-player',nickname:'舊版測試',avatar:0,createdAt:'2026-11-16T00:00:00Z',results:[makeResult(1,9,10,32,['心臟的位置'],'easy')],assessments:[]}];m.currentId='old-player';
  assert.ok(validateModel(m));assert.ok(saveModel(m));const original=map.get(KEY);assert.equal(loadModel().model.players[0].results[0].score,90);
  const s=recordRead(emptyKnowledge(),actor,topic);localStorage.setItem(KNOWLEDGE_KEY,JSON.stringify(s));assert.ok(loadKnowledge().state.reads.length===1);assert.equal(map.get(KEY),original);assert.ok(validateModel(loadModel().model));
  delete globalThis.localStorage;
});
test('corrupt knowledge storage is not silently overwritten on load',()=>{
  const raw='{"broken":true}';let saved=false;globalThis.localStorage={getItem:()=>raw,setItem:()=>{saved=true;}};
  const r=loadKnowledge();assert.ok(r.warning.length>0);assert.equal(saved,false);delete globalThis.localStorage;
});

test('knowledge search includes English, cooperation, quiz explanations, and curriculum codes',()=>{
  assert.ok(searchKnowledge('PANCREAS').some(t=>t.id==='pancreas'));
  assert.ok(searchKnowledge('受精通常').some(t=>t.id==='reproductive'));
  assert.ok(searchKnowledge('Db-Ⅳ-2').some(t=>t.id==='circulatory'));
  assert.ok(searchKnowledge('小腸也會吸水').some(t=>t.id==='small'));
  assert.deepEqual(searchKnowledge('不存在的器官999'),[]);
  assert.equal(searchKnowledge('').length,30);
});
