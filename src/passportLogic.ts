import { allKnowledgeQuestions, entityKnowledge, bodySystems } from './knowledgeData.ts';
import { topicStatus, type KnowledgeState } from './knowledgeLogic.ts';
import type { Player } from './logic.ts';

/** All collections and badges are derived from existing evidence, never stored as fabricated awards. */
export function passportEvidence(state:KnowledgeState,actorId:string,player?:Player|null) {
  const entries=entityKnowledge.map(entity=>({entity,status:topicStatus(state,actorId,{kind:'entity',id:entity.id})}));
  const systems=bodySystems.map(system=>({system,status:topicStatus(state,actorId,{kind:'system',id:system.id})}));
  const rows=state.attempts.filter(a=>a.actorId===actorId);
  const latest=new Map<string,typeof rows[number]>();rows.forEach(a=>latest.set(a.questionId,a));
  const myths=[...latest.values()].filter(a=>a.questionId.startsWith('myth-')&&a.correct);
  const recovered=new Set<string>(),wrong=new Set<string>();
  for(const a of rows){if(!a.correct)wrong.add(a.questionId);else if(wrong.has(a.questionId))recovered.add(a.questionId);}
  const read=entries.filter(e=>e.status.read).length,organs=entries.filter(e=>e.entity.kind==='organ'&&e.status.allCorrect).length,bones=entries.filter(e=>e.entity.kind==='bone'&&e.status.allCorrect).length;
  const mainSystems=systems.filter(s=>['digestive','respiratory','circulatory'].includes(s.system.id)&&s.status.allCorrect).length;
  const games=new Set(player?.results.map(r=>r.stage)??[]).size;
  const badges=[
    {id:'predictor',name:'勇於預測',rule:'實際提交 1 次知識答案',current:rows.length,target:1,icon:'target'},
    {id:'observer',name:'仔細觀察',rule:'主動標記讀完 4 張構造卡',current:read,target:4,icon:'search'},
    {id:'organ-collector',name:'器官收藏家',rule:'4 張器官卡的題目最近皆答對',current:organs,target:4,icon:'heart'},
    {id:'bone-researcher',name:'骨骼研究員',rule:'3 張骨骼卡的題目最近皆答對',current:bones,target:3,icon:'bone'},
    {id:'system-partner',name:'合作連線員',rule:'消化、呼吸、循環三組測驗最近皆答對',current:mainSystems,target:3,icon:'route'},
    {id:'myth-detective',name:'迷思偵探',rule:'3 道不同系統迷思題最近答對',current:myths.length,target:3,icon:'bulb'},
    {id:'try-again',name:'再想一次',rule:'同一道知識題答錯後再答對',current:recovered.size,target:1,icon:'reset'},
    {id:'repairer',name:'修復行動派',rule:'實際完成 1 個修復關卡',current:games,target:1,icon:'award'},
  ].map(b=>({...b,earned:b.current>=b.target}));
  return {entries,systems,badges,myths,recovered:[...recovered].map(id=>allKnowledgeQuestions.find(q=>q.id===id)!),games};
}
