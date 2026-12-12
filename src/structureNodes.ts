import {bodySystems,getEntity,type Topic,type SystemId} from './knowledgeData.ts';
import {structureDetails} from './structureDetails.ts';
export type StructureTopic={kind:'structure';id:string};
export type KnowledgeTopic=Topic|StructureTopic;
const nodes:Record<SystemId,string[]>={
 digestive:['mouth-pharynx','esophagus','stomach','small','large','liver','pancreas','gallbladder'],
 circulatory:['heart','arteries','veins','capillaries','blood'],
 respiratory:['upper-airway','trachea-bronchi','lungs-alveoli','breathing-muscles'],
 musculoskeletal:['skull','spine','ribs','sternum','pelvis','humerus','forearm','femur','lowerleg'],
 urinary:['kidneys','ureters','bladder','urethra'],
 nervous:['brain','cerebellum','brainstem','spinal-cord','nerves'],
 endocrine:['pituitary','thyroid','pancreatic-islets','adrenal-glands'],
 defense:['skin','leukocytes','lymph-vessels','lymph-nodes'],
 reproductive:['testes','male-ducts','ovaries','uterine-tubes','uterus-cervix-vagina']
};
export const structureNodes=bodySystems.flatMap(system=>system.components.map((component,i)=>{
 const id=nodes[system.id][i],entity=getEntity(id),detail=structureDetails.find(d=>d.id===id);
 return{id:system.id+'-'+id,artId:id,name:component.name,systemId:system.id,type:detail?.type??(entity?.kind==='bone'?'骨骼構造':'器官'),summary:component.role,entityId:entity?.id,detailId:detail?.id,topic:(entity?{kind:'entity',id:entity.id}:{kind:'structure',id}) as KnowledgeTopic};
}));
export const getStructure=(id:string)=>structureDetails.find(d=>d.id===id);
export const learningTopicName=(t:KnowledgeTopic)=>t.kind==='structure'?getStructure(t.id)?.name??'未知構造':t.kind==='entity'?getEntity(t.id)?.name??'未知器官':bodySystems.find(s=>s.id===t.id)?.name??'未知系統';
export const entityFeatures:Record<string,string>={
 brain:'大腦表面有許多溝與迴，左右兩側互相聯繫，並與小腦、腦幹分工',heart:'心臟具有左右心房與心室，心肌提供收縮力，瓣膜協助維持血流方向',lungs:'左右兩肺內氣道反覆分支，末端有許多肺泡，周圍分布微血管',liver:'肝臟由多種細胞與血管組成，膽汁經膽管流向膽囊或小腸',stomach:'胃是有肌肉壁的囊狀器官，內壁有分泌胃液的腺體',small:'小腸細長彎曲，內壁具有絨毛等增加吸收表面積的構造',large:'大腸接續小腸並環繞腹部一部分，末段直腸連向肛門',kidneys:'通常左右各一個腎臟，內部具有處理血液與形成尿液的微小單位',esophagus:'食道是有肌肉壁的管道，依序收縮形成蠕動',pancreas:'胰臟包含分泌胰液的部分與散布其中的胰島，兩類分泌物走不同路線',gallbladder:'膽囊是肝臟下方的小囊，以膽道連接消化液運送路線',bladder:'膀胱有可伸展的肌肉壁，尿液由輸尿管進入，再經尿道排出',
 skull:'顱骨由多塊骨組成，包圍顱腔，開口讓神經與血管通過',spine:'多節脊椎骨相連形成脊柱，椎管包圍並保護脊髓',ribs:'肋骨呈弧形，與胸椎、胸骨及肋軟骨等共同構成胸廓',sternum:'胸骨位在胸廓前方中央，透過肋軟骨和多數肋骨連接',pelvis:'骨盆為環狀的骨性支架，上接脊柱，下方與股骨形成髖關節',humerus:'肱骨是上臂的長骨，上端參與肩關節，下端參與肘關節',forearm:'前臂有橈骨與尺骨，解剖學姿勢下橈骨在拇指側，尺骨在小指側',femur:'股骨是大腿長骨，近端參與髖關節，遠端參與膝關節',lowerleg:'小腿由較粗的脛骨與較細的腓骨構成，脛骨主要負重，腓骨協助穩定與肌肉附著'
};
