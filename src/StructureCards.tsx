import {useState} from 'react';
import {structureNodes,getStructure} from './structureNodes';
import {getEntity,getSystem,type BodySystem} from './knowledgeData';
import {EntityArt} from './knowledgeUI';
import {StructureArt} from './StructureArt';
import {useKnowledge} from './knowledgeContext';
import {BookArrow} from './arrows';
export function StructureCards({system}:{system:BodySystem}){
 const k=useKnowledge();
 return <section className="system-structures"><div className="knowledge-section-heading"><h3>主要構造，各司其職</h3><span className="editorial-tag">每張都有圖解、知識卡與測驗</span></div><p className="muted small">點插畫翻面看分工，再開啟三層知識卡｜圖像比例簡化，構造層次依標籤區分</p><div className="structure-node-grid">{structureNodes.filter(n=>n.systemId===system.id).map(node=><StructureNode key={node.id} node={node} onOpen={()=>k.open(node.topic,k.challenge)}/>)}</div></section>;
}
function StructureNode({node,onOpen}:{node:typeof structureNodes[number];onOpen:()=>void}){
 const [flipped,setFlipped]=useState(false),entity=node.entityId?getEntity(node.entityId):undefined,detail=node.detailId?getStructure(node.detailId):undefined;
 return <article className="structure-node" data-structure-node={node.id}><button className="structure-node-preview" aria-expanded={flipped} aria-label={node.name+'｜'+(flipped?'返回構造插畫':'翻面看功能分工')} onClick={()=>setFlipped(v=>!v)}><div className="structure-node-image">{flipped?<div className="structure-node-flip"><strong>在{getSystem(node.systemId)?.name}中</strong><p>{detail?.cooperation??entity?.cooperation}</p><small>再點一次返回插畫</small></div>:entity?<EntityArt entity={entity}/>:<StructureArt id={node.artId} name={node.name}/>}</div><div className="structure-node-copy"><span className="editorial-tag">{node.type}</span><h4>{node.name}</h4><p>{node.summary}</p></div></button><button className="structure-node-link" onClick={onOpen} aria-label={'開啟'+node.name+'完整知識卡'}><span>完整知識卡<small>{entity?.quiz.length??1} 題概念驗證</small></span><BookArrow direction="right" size={20}/></button></article>;
}
