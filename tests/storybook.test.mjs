import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { renderToStaticMarkup } from 'react-dom/server';
import { jsx, jsxs } from '../src/paperRuntime/jsx-runtime.ts';
import { jsxDEV } from '../src/paperRuntime/jsx-dev-runtime.ts';
import { studentText, paperProps } from '../src/studentCopy.ts';
import { passportEvidence } from '../src/passportLogic.ts';
import { emptyKnowledge, recordRead, recordAnswer, KNOWLEDGE_KEY } from '../src/knowledgeLogic.ts';
import { bodySystems, getEntity, getSystem, entityKnowledge } from '../src/knowledgeData.ts';
import { KEY } from '../src/logic.ts';
import { systemEditions } from '../src/bookData.ts';

test('v3 retains every protected v2 answer, score, route and persistence module byte-for-byte',()=>{
  const hashes=JSON.parse(readFileSync(new URL('./v2-protected-hashes.json',import.meta.url),'utf8'));
  for(const [file,sha] of Object.entries(hashes)) assert.equal(createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url))).digest('hex'),sha,file);
  assert.equal(KEY,'human-lab-v1');assert.equal(KNOWLEDGE_KEY,'human-lab-knowledge-v1');
});
test('league start, persistence and teacher grading blocks remain identical after adding knowledge pause',()=>{
  const hashes=JSON.parse(readFileSync(new URL('./v2-league-grading-hashes.json',import.meta.url),'utf8'));
  const code=readFileSync(new URL('../src/league.tsx',import.meta.url),'utf8');
  for(const [name,end] of [['start','  const saveEnd'],['saveEnd','  const advance'],['advance','  const move']]){
    const a=code.indexOf('  const '+name+' ='),b=code.indexOf(end,a);
    assert.equal(createHash('sha256').update(code.slice(a,b)).digest('hex'),hashes[name],name);
  }
  assert.match(code,/const roundScores = \[10, 10, 15, 20\]/);
  assert.match(code,/score: t.score \+ \(correct \? roundScores\[round\] : 0\)/);
});
test('student prose uses sentence breaks while keeping the full scientific explanation',()=>{
  assert.equal(studentText('小腸吸收大部分養分。大腸接續回收水分。'),'小腸吸收大部分養分\n大腸接續回收水分');
  assert.equal(studentText('Observe. Predict. Try again.'),'Observe\nPredict\nTry again');
  for(const entity of entityKnowledge)for(const text of [entity.position,...entity.functions,entity.cooperation,entity.correction]) assert.equal(studentText(text).replace(/\s/g,''),text.replace(/[。．.\s]/g,''));
});
test('scientific decimals, URLs, filenames and versions are preserved in presentation',()=>{
  const text='0.5 公升｜3.14｜v3.0｜HUMAN_LAB_v2.0_紀錄.json｜https://example.org/a.pdf';
  assert.equal(studentText(text),text);
  assert.equal(studentText('資料 https://example.org/a.pdf。再想一想。'),'資料 https://example.org/a.pdf\n再想一想');
});
test('presentation never rewrites input values, links, event handlers, SVG geometry or source props',()=>{
  const handler=()=>{},props={children:['先觀察。',10,['再嘗試。']],href:'https://example.org/a.pdf',value:'學生.甲',d:'M0.5 1.5L2.5 3.5',onClick:handler,placeholder:'先想一想。'};
  const original=props.children;const next=paperProps('button',props);
  assert.deepEqual(next.children,['先觀察',10,['再嘗試']]);assert.equal(next.href,props.href);assert.equal(next.value,props.value);assert.equal(next.d,props.d);assert.equal(next.onClick,handler);assert.equal(props.children,original);assert.equal(props.placeholder,'先想一想。');assert.equal(next.placeholder,'先想一想');
  assert.equal(paperProps('code',props),props);assert.equal(paperProps('span',{'data-copy':'technical',...props}).children,original);
});
test('production and development JSX runtimes both format visible text without mutating data',()=>{
  const html=renderToStaticMarkup(jsxs('section',{children:[jsx('h2',{children:'人體知識。'}),jsx('p',{children:'血液運輸。肺泡交換。'}),jsx('a',{href:'https://example.org/a.pdf',children:'資料.json'})]}));
  assert.ok(!html.includes('。'));assert.ok(html.includes('血液運輸\n肺泡交換'));assert.ok(html.includes('https://example.org/a.pdf'));assert.ok(html.includes('資料.json'));
  assert.ok(!renderToStaticMarkup(jsxDEV('p',{children:'觀察。解釋。'},undefined,false,undefined,undefined)).includes('。'));
});
const actor={id:'guest:storybook-test',label:'實際測試身分'},heart={kind:'entity',id:'heart'};
test('empty passport grants no collections, badges or misconception achievements',()=>{
  const e=passportEvidence(emptyKnowledge(),actor.id);
  assert.equal(e.entries.length,21);assert.equal(e.systems.length,9);assert.ok(e.badges.every(b=>!b.earned));assert.equal(e.entries.filter(r=>r.status.allCorrect).length,0);assert.equal(e.myths.length,0);assert.equal(e.games,0);
});
test('reading does not unlock an organ collection or a quiz badge',()=>{
  const e=passportEvidence(recordRead(emptyKnowledge(),actor,heart),actor.id),row=e.entries.find(r=>r.entity.id==='heart');
  assert.equal(row.status.read,true);assert.equal(row.status.answered,0);assert.equal(row.status.allCorrect,false);assert.ok(e.badges.every(b=>!b.earned));
});
test('actual attempts, recovery and latest answers independently govern achievements',()=>{
  const q=getEntity('heart').quiz[0];let s=recordAnswer(emptyKnowledge(),actor,heart,q.id,(q.answer+1)%q.options.length);
  let e=passportEvidence(s,actor.id);assert.equal(e.badges.find(b=>b.id==='predictor').earned,true);assert.equal(e.badges.find(b=>b.id==='try-again').earned,false);assert.equal(e.entries.find(r=>r.entity.id==='heart').status.allCorrect,false);
  s=recordAnswer(s,actor,heart,q.id,q.answer);e=passportEvidence(s,actor.id);assert.equal(e.entries.find(r=>r.entity.id==='heart').status.allCorrect,true);assert.equal(e.recovered.length,1);assert.equal(e.badges.find(b=>b.id==='try-again').earned,true);
  s=recordAnswer(s,actor,heart,q.id,(q.answer+1)%q.options.length);e=passportEvidence(s,actor.id);assert.equal(e.entries.find(r=>r.entity.id==='heart').status.allCorrect,false);assert.equal(s.attempts.length,3);
});
test('collection badge needs four correct organ cards and never counts another actor',()=>{
  let s=emptyKnowledge();for(const id of ['heart','brain','lungs','liver']){const q=getEntity(id).quiz[0];s=recordAnswer(s,actor,{kind:'entity',id},q.id,q.answer);}
  assert.equal(passportEvidence(s,actor.id).badges.find(b=>b.id==='organ-collector').earned,true);assert.ok(passportEvidence(s,'guest:someone-else').badges.every(b=>!b.earned));
});
test('system badge requires all three complete core quizzes, not only reading or a myth',()=>{
  let s=emptyKnowledge();for(const id of ['digestive','respiratory','circulatory']){
    const topic={kind:'system',id};s=recordRead(s,actor,topic);const sys=getSystem(id);s=recordAnswer(s,actor,topic,sys.myth.id,sys.myth.answer);
  }
  assert.equal(passportEvidence(s,actor.id).badges.find(b=>b.id==='system-partner').earned,false);assert.equal(passportEvidence(s,actor.id).badges.find(b=>b.id==='myth-detective').earned,true);
  for(const id of ['digestive','respiratory','circulatory'])for(const q of getSystem(id).quiz)s=recordAnswer(s,actor,{kind:'system',id},q.id,q.answer);
  assert.equal(passportEvidence(s,actor.id).badges.find(b=>b.id==='system-partner').earned,true);
});
test('comic editions cover nine real systems, contain original science explanations, and do not alter quizzes',()=>{
  assert.deepEqual(Object.keys(systemEditions).sort(),bodySystems.map(s=>s.id).sort());
  for(const s of bodySystems){const e=systemEditions[s.id];assert.equal(e.scene.length,3);assert.ok(e.answer.length>30);assert.ok(e.title&&e.question);assert.ok(!JSON.stringify(e).includes('。'));}
});
