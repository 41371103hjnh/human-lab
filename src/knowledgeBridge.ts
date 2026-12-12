import { createContext, useContext } from 'react';
import type { Topic } from './knowledgeData';
import type {KnowledgeTopic} from './structureNodes';
import type {StructureState} from './structureLogic';
import type { KnowledgeState } from './knowledgeLogic';
export type KnowledgeContextValue = {
  topic:KnowledgeTopic|null; challenge:boolean; open:(t:KnowledgeTopic,challenge?:boolean)=>void; close:()=>void;
  state:KnowledgeState; actorId:string; actorLabel:string; warning:string;
  markRead:(t:Topic)=>void; answer:(t:Topic,id:string,selected:number)=>void;
  importData:(value:unknown)=>boolean; clear:()=>void;
  structures:StructureState; structureWarning:string; readStructure:(id:string)=>void; answerStructure:(id:string,selected:number)=>void; importStructures:(value:unknown)=>boolean; clearStructures:()=>void;
};
// Keep the context identity independent of editable textbook data during Vite updates.
export const KnowledgeContext=createContext<KnowledgeContextValue|null>(null);
export function useKnowledge(){const c=useContext(KnowledgeContext);if(!c)throw Error('Knowledge provider missing');return c;}
