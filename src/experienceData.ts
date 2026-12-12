import type {Topic,SystemId} from './knowledgeData.ts';
export type MechanismId='digestive'|'respiratory'|'circulatory'|'musculoskeletal';
export type ConceptId='heart-position'|'intestinal-jobs'|'oxygen-team'|'urinary-jobs'|'movement-team';
export type LearningQuestion={id:string;conceptId:ConceptId;system:SystemId;prompt:string;options:string[];answer:number;explanation:string};
const q=(id:string,conceptId:ConceptId,system:SystemId,prompt:string,options:string[],answer:number,explanation:string):LearningQuestion=>({id,conceptId,system,prompt,options,answer,explanation});
export const mechanismIds:MechanismId[]=['digestive','respiratory','circulatory','musculoskeletal'];
export const mechanisms:Record<MechanismId,{title:string;steps:{label:string;detail:string}[];questions:LearningQuestion[];sources:{title:string;url:string}[]}>={
digestive:{title:'食物旅行日記',steps:[
{label:'口腔',detail:'牙齒咀嚼把食物變小，唾液濕潤食物，唾液中的酵素開始分解部分澱粉'},
{label:'咽',detail:'吞嚥使食團經咽進入食道，並協調關閉通往呼吸道的入口'},
{label:'食道',detail:'管壁肌肉依序收縮的蠕動推送食團，不是只靠重力落下'},
{label:'胃',detail:'胃壁肌肉攪拌，混合胃液形成食糜，再逐漸送入小腸'},
{label:'小腸',detail:'膽汁、胰液與小腸消化液協助消化，多數養分在此吸收進入血液或淋巴，也吸收水分'},
{label:'大腸',detail:'接續吸收剩餘的部分水分與鹽分，未被吸收的殘餘物逐漸形成糞便'},
{label:'直腸',detail:'直腸是大腸末段，暫存糞便；此處為流程學習而單列'},
{label:'肛門',detail:'排便時糞便經肛門離開身體，不是消化或養分吸收'}
],questions:[
q('v31-animation-digestive-1','intestinal-jobs','digestive','小腸外的箭頭代表什麼',['食物進入胰臟','消化後的養分被吸收','糞便流入血液'],1,'分解後的養分穿過小腸壁吸收，血液與淋巴接續運輸，不是整塊食物進入血管'),
q('v31-animation-digestive-2','intestinal-jobs','digestive','圖中的大腸正在做什麼',['接續回收剩餘部分水分','製造所有消化液','吸收最多養分'],0,'小腸也會吸收水分，大腸接續回收剩餘部分水分與鹽分，形成糞便')
],sources:[{title:'NIDDK｜消化系統',url:'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works'}]},
respiratory:{title:'空氣冒險之旅',steps:[
{label:'準備觀察',detail:'鼻腔 → 咽 → 喉 → 氣管 → 支氣管 → 肺內較細氣道 → 肺泡，箭頭為經鼻通氣的主要路徑'},
{label:'吸氣',detail:'橫膈膜收縮向下、胸廓擴張，胸腔容積增加，肺隨之擴張，肺內壓降低，空氣流入'},
{label:'肺泡交換',detail:'氧氣從肺泡進入血液，二氧化碳從血液進入肺泡，交換可持續進行，不只限於這一站'},
{label:'安靜呼氣',detail:'主要吸氣肌放鬆，橫膈膜回到較高的拱形，肺與胸廓回彈，胸腔容積減少，空氣流出'}
],questions:[
q('v31-animation-respiratory-1','oxygen-team','respiratory','吸氣時，圖中橫膈膜與胸腔如何變化',['橫膈膜收縮向下，胸腔容積增加','肺主動收縮，把空氣吸入','橫膈膜上升，胸腔變小'],0,'呼吸肌活動改變胸腔容積與壓力，肺隨胸腔擴張，不是肺自己主動收縮來吸氣'),
q('v31-animation-respiratory-2','oxygen-team','respiratory','肺泡旁兩種箭頭表示什麼',['食物與尿液交換','氧氣進血液、二氧化碳進肺泡','骨骼與肌肉交換'],1,'肺泡與微血管交換氣體，循環系統再運輸氣體；通氣、交換與運輸是不同工作')
],sources:[{title:'NHLBI｜呼吸系統與呼吸運動',url:'https://www.nhlbi.nih.gov/health/lungs'}]},
circulatory:{title:'氧氣快遞任務',steps:[
{label:'身體 → 右心房',detail:'身體組織交換後，含氧較少的血液經體靜脈回到右心房'},
{label:'右心房 → 右心室',detail:'右心房接收回流血液，再送往右心室；瓣膜有助維持方向'},
{label:'右心室 → 肺',detail:'右心室推動血液經肺動脈到肺；肺動脈的血液含氧相對較少'},
{label:'肺部微血管交換',detail:'肺泡的氧氣進入血液，二氧化碳由血液進入肺泡並隨呼氣排出'},
{label:'肺 → 左心房',detail:'含氧較多的血液經肺靜脈回到左心房；靜脈不一定含氧較少'},
{label:'左心房 → 左心室',detail:'左心房接收血液再送往左心室，準備推往全身'},
{label:'左心室 → 組織',detail:'左心室經體動脈把血液送往身體組織的微血管'},
{label:'組織交換 → 回流',detail:'氧氣進入組織供細胞代謝，二氧化碳進入血液，再隨靜脈回到右心；循環持續進行'}
],questions:[
q('v31-animation-circulatory-1','oxygen-team','circulatory','從肺回到心臟的含氧較多血液，流經哪裡',['肺動脈','肺靜脈','氣管'],1,'肺靜脈把肺部交換後的血液送回左心房，血管以離心或回心方向命名'),
q('v31-animation-circulatory-2','oxygen-team','circulatory','氧氣如何到達跑步中的腿部細胞',['由血液運輸並在組織微血管交換','沿氣管直接進入腿部','由骨骼製造'],0,'肺泡負責交換、心臟提供循環動力、血液負責運輸，氧氣在組織微血管附近交給細胞')
],sources:[{title:'NHLBI｜心臟與血流方向',url:'https://www.nhlbi.nih.gov/health/heart/blood-flow'}]},
musculoskeletal:{title:'身體如何動起來',steps:[
{label:'觀察支架',detail:'肱骨位於上臂，橈骨與尺骨位於前臂，肘關節連接兩段骨骼'},
{label:'彎曲手肘',detail:'以兩組肌肉合作作簡化示意：肱二頭肌收縮變短、肱三頭肌相對放鬆，拉動前臂繞肘關節彎曲'},
{label:'伸直手肘',detail:'肱三頭肌收縮，肱二頭肌相對放鬆，拉動骨骼使肘伸直；肌肉靠拉力而非把骨頭推走'}
],questions:[
q('v31-animation-musculoskeletal-1','movement-team','musculoskeletal','彎曲手肘時，圖中哪組肌肉主要收縮',['肱二頭肌','肱三頭肌','兩者都沒有參與'],0,'此簡化活動用肱二頭肌與肱三頭肌呈現相反作用，實際尚有其他肌肉協助'),
q('v31-animation-musculoskeletal-2','movement-team','musculoskeletal','骨骼能自己產生彎曲手肘的拉力嗎',['能，骨骼會自己收縮','不能，需要肌肉施力與關節配合','能，不必有關節'],1,'骨骼是槓桿，關節是連接與活動處，肌肉收縮提供拉力，三者合作才產生動作')
],sources:[{title:'OpenStax｜骨骼肌的相反作用',url:'https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems'}]}
};
export const conceptPlans:{id:ConceptId;name:string;topics:Topic[];mechanism?:MechanismId;oldQuestions:string[];oldConcepts:string[];comparison:string;teaching:string;practice:LearningQuestion;transfer:LearningQuestion}[]=[
{id:'heart-position',name:'找回心臟的位置',topics:[{kind:'entity',id:'heart'}],oldQuestions:['organ-heart','entity-heart-1','pre2','post2'],oldConcepts:['心臟的位置','心臟位置與功能'],comparison:'心臟位於胸腔兩肺之間，心尖偏人體左側，不是整顆在最左側',teaching:'先用本人左右定位，再在正面模型找兩肺之間，最後說出心尖方向',practice:q('v31-repair-heart-practice','heart-position','circulatory','請找出正確的位置與功能配對',['左下腹—吸收養分','兩肺之間—推動血液','顱腔—儲存尿液'],1,'心臟位於胸腔兩肺之間，心肌收縮推動血液在全身循環'),transfer:q('v31-repair-heart-transfer','heart-position','circulatory','同學把心臟貼在正面圖最右側胸壁，你會如何修正',['保留在胸壁，心臟整顆位於左側','移到兩肺之間，心尖偏人體左側','移到肚臍下方'],1,'模型左右以人體本人為準，心臟主要在兩肺之間，心尖偏左')},
{id:'intestinal-jobs',name:'重新認識小腸與大腸',topics:[{kind:'entity',id:'small'},{kind:'entity',id:'large'},{kind:'system',id:'digestive'}],mechanism:'digestive',oldQuestions:['organ-function','entity-small-1','entity-large-1','system-digestive-2','system-digestive-4','myth-digestive','pre3','post3'],oldConcepts:['小腸的功能','小腸與大腸功能','消化與吸收','消化與養分吸收'],comparison:'小腸：大部分養分消化與吸收，也吸水｜大腸：接續回收剩餘部分水分與鹽分並形成糞便',teaching:'先畫兩欄比較，再追蹤養分跨過小腸壁的箭頭，區分食物分解與物質吸收',practice:q('v31-repair-intestine-practice','intestinal-jobs','digestive','哪個功能配對正確',['小腸—大部分養分吸收；大腸—剩餘部分水分回收','大腸—吸收最多養分；小腸—只存糞便','兩者都只推送食物'],0,'小腸是多數養分消化與吸收的場所，大腸接續回收水分與鹽分'),transfer:q('v31-repair-intestine-transfer','intestinal-jobs','digestive','午餐的澱粉分解成小分子後，主要在哪裡被吸收',['食道','小腸','大腸'],1,'消化是分解，吸收是物質穿過消化道壁，多數養分主要在小腸被吸收')},
{id:'oxygen-team',name:'接通呼吸與循環合作',topics:[{kind:'entity',id:'lungs'},{kind:'system',id:'respiratory'},{kind:'system',id:'circulatory'}],mechanism:'circulatory',oldQuestions:['entity-lungs-1','system-respiratory-1','system-respiratory-2','system-respiratory-3','myth-respiratory','system-circulatory-1','myth-circulatory','pre8','pre9','pre10','post8','post9','post10'],oldConcepts:['肺泡氣體交換','吸氣原理','呼吸循環合作','動靜脈命名','氧氣的運輸','運動時的系統合作','氧氣的運輸路徑','吸氣的肌肉活動'],comparison:'呼吸肌協助通氣，肺泡進行氣體交換，心臟推動血液循環，血液把氧氣送到組織',teaching:'畫出空氣到肺泡、氧氣進血液及血液到組織三段，分清交換與運輸',practice:q('v31-repair-oxygen-practice','oxygen-team','respiratory','哪條合作順序正確',['肺泡交換→血液運輸→身體組織','氣管→腳部氣管→肌肉','心臟吸氣→胃交換→肺'],0,'氣體交換在肺泡與微血管間進行，之後由血液運輸到身體組織'),transfer:q('v31-repair-oxygen-transfer','oxygen-team','circulatory','爬樓梯後呼吸與心跳加快，合理解釋是',['只為排汗，與肌肉無關','肌肉代謝需求增加，需要供氧並運走更多二氧化碳','心臟開始製造氧氣'],1,'肌肉細胞代謝需求增加，呼吸與循環共同調整物質供應與廢物運輸')},
{id:'urinary-jobs',name:'分清腎臟與膀胱的工作',topics:[{kind:'entity',id:'kidneys'},{kind:'entity',id:'bladder'},{kind:'system',id:'urinary'}],oldQuestions:['entity-kidneys-1','entity-bladder-1','system-urinary-1','system-urinary-2','myth-urinary'],oldConcepts:['腎臟與膀胱分工','尿液路徑'],comparison:'腎臟形成尿液 → 輸尿管輸送 → 膀胱暫存 → 尿道排出',teaching:'用形成、輸送、暫存、排出四張標籤配對，不把儲存當成製造',practice:q('v31-repair-urinary-practice','urinary-jobs','urinary','哪個配對正確',['腎臟—形成尿液；膀胱—暫存尿液','膀胱—形成尿液；腎臟—只暫存','輸尿管—吸收食物'],0,'腎臟參與尿液形成與體液調節，膀胱主要暫存，尿液最後經尿道排出'),transfer:q('v31-repair-urinary-transfer','urinary-jobs','urinary','喝水後形成的尿液到達膀胱前，主要經過哪裡',['食道','氣管','輸尿管'],2,'尿液由腎臟經輸尿管到膀胱，最後經尿道排出，與消化道路線不同')},
{id:'movement-team',name:'讓骨骼、關節與肌肉一起工作',topics:[{kind:'system',id:'musculoskeletal'},{kind:'entity',id:'humerus'},{kind:'entity',id:'forearm'}],mechanism:'musculoskeletal',oldQuestions:['bone-move','system-musculoskeletal-3','myth-musculoskeletal','pre6','post6'],oldConcepts:['骨骼、關節與肌肉合作','骨骼關節肌肉合作','支持與運動合作'],comparison:'骨骼提供支持與槓桿，關節連接骨骼，肌肉收縮施力，三者一起參與運動',teaching:'做彎肘與伸肘對照兩肌的相反作用，提醒實際還有其他肌肉協助',practice:q('v31-repair-movement-practice','movement-team','musculoskeletal','伸直手肘時，這個簡化圖主要強調哪組肌肉收縮',['肱二頭肌','肱三頭肌','股四頭肌'],1,'肱三頭肌參與伸肘，肱二頭肌相對放鬆，兩組肌肉的作用方向相反'),transfer:q('v31-repair-movement-transfer','movement-team','musculoskeletal','拿起水壺時，前臂如何抬起',['前臂骨自己縮短','肘關節製造能量','肌肉收縮拉動骨骼，前臂繞關節活動'],2,'骨骼不自行收縮，肌肉提供拉力，關節允許骨骼相對活動，才能抬起前臂')}
];
export const observationCases:{id:string;system:SystemId;scene:string[];prompt:string;options:string[];answer:number;explanation:string;focus:string;rubric:string[];topic:Topic;mechanism?:MechanismId}[]=[
{id:'v31-case-digestive',system:'digestive',scene:['午餐吃下飯、蛋與蔬菜','肚子偶爾咕嚕響','食物下一站在哪裡'],prompt:'午餐後，食物要先穿過肝臟才能到小腸嗎',options:['需要，肝臟是消化道的一站','不需要，食物走消化道，膽汁走支援管道','食物完全不需要經過小腸'],answer:1,explanation:'食物沿消化道前進，肝臟製造膽汁、膽囊儲存濃縮膽汁、胰臟分泌胰液，由管道協助小腸內消化',focus:'消化道與附屬器官分工',rubric:['指出消化道路線','區分食物與消化液','說明小腸消化吸收'],topic:{kind:'entity',id:'liver'},mechanism:'digestive'},
{id:'v31-case-circulatory',system:'circulatory',scene:['小明跑完 800 公尺','發現心跳比剛才快','呼吸也變急促，為什麼'],prompt:'跑完 800 公尺後，為什麼呼吸和心跳通常都加快',options:['肌肉需要更多能量，呼吸與循環協助氣體交換及物質運輸','肺直接把氧氣飛送到腳，心臟沒有工作','心臟開始吸入空氣'],answer:0,explanation:'運動時肌肉代謝增加，需要更多氧氣並運走較多二氧化碳，呼吸系統協助通氣與肺泡交換，心臟推動血液，把氣體運輸到組織與肺',focus:'呼吸系統與循環系統如何合作',rubric:['提到肌肉代謝需求','分清肺泡交換與血液運輸','二氧化碳回肺排出'],topic:{kind:'entity',id:'heart'},mechanism:'circulatory'},
{id:'v31-case-respiratory',system:'respiratory',scene:['爬完樓梯，休息一下','吸一口氣，胸口有起伏','空氣為什麼會進來'],prompt:'爬樓梯後吸一口氣，空氣為什麼能流入肺',options:['肺主動收縮把空氣吸入','橫膈膜收縮、胸腔容積增加，使肺內壓降低','食道把空氣推進肺'],answer:1,explanation:'呼吸肌活動改變胸腔容積，肺隨胸腔擴張，肺內壓降低，空氣由外流入',focus:'通氣與氣體交換',rubric:['呼吸肌活動','容積與壓力變化','肺非主動吸氣肌肉'],topic:{kind:'entity',id:'lungs'},mechanism:'respiratory'},
{id:'v31-case-musculoskeletal',system:'musculoskeletal',scene:['拿起水壺，準備喝水','手肘彎曲，前臂抬高','哪些構造一起工作'],prompt:'投籃時彎曲手肘，只靠骨頭自己移動就夠嗎',options:['夠，骨頭會自行收縮','不夠，需要骨骼、關節與肌肉配合','只需要皮膚移動'],answer:1,explanation:'肌肉收縮提供拉力，骨骼作槓桿，關節允許活動，彎伸手肘需要多組肌肉協調',focus:'肌肉如何讓骨骼活動',rubric:['肌肉收縮施力','骨骼與關節角色','主要肌肉的相反作用'],topic:{kind:'entity',id:'humerus'},mechanism:'musculoskeletal'},
{id:'v31-case-urinary',system:'urinary',scene:['喝水後過一段時間','感到尿意，去洗手間','尿液在哪裡形成'],prompt:'膀胱感到脹時，是膀胱剛製造出尿液嗎',options:['是，膀胱負責製造','不是，腎臟形成尿液，膀胱主要暫存','尿液由胃製造'],answer:1,explanation:'腎臟形成尿液，經輸尿管到膀胱暫存，再經尿道排出',focus:'形成與暫存的差別',rubric:['腎臟形成','輸尿管輸送','膀胱暫存與尿道排出'],topic:{kind:'entity',id:'kidneys'}},
{id:'v31-case-nervous',system:'nervous',scene:['碰到燙杯子','手很快縮回來','一定先仔細想過嗎'],prompt:'手碰到燙杯子而縮回，一定要先等大腦仔細思考嗎',options:['一定，只能先思考再動','不一定，有些反射可先由脊髓整合','縮手不涉及神經'],answer:1,explanation:'縮手反射可由脊髓先整合快速反應，同時訊息仍會傳到腦部，讓我們察覺疼痛',focus:'反射與有意識反應',rubric:['神經訊息','脊髓整合反射','腦仍接收訊息'],topic:{kind:'entity',id:'brain'}},
{id:'v31-case-endocrine',system:'endocrine',scene:['午餐吃飯和水果','身體調節飯後血糖','胰臟只有一種工作嗎'],prompt:'胰臟只有分泌消化液的功能嗎',options:['只有消化功能','也有激素分泌，參與血糖調節','胰臟等於膀胱'],answer:1,explanation:'胰臟分泌胰液協助消化，也分泌胰島素等激素，透過血液參與血糖調節',focus:'同一器官不同工作',rubric:['胰液入消化道','激素隨血液傳遞','區分兩種功能'],topic:{kind:'entity',id:'pancreas'}},
{id:'v31-case-defense',system:'defense',scene:['手肘擦破一小塊皮膚','人體有不同防禦幫手','白血球和心臟相同嗎'],prompt:'白血球和心臟一樣都是器官嗎',options:['都是器官','白血球是細胞，心臟是器官','白血球是骨骼'],answer:1,explanation:'白血球是參與防禦的細胞，皮膚提供屏障，淋巴管與淋巴結也參與合作',focus:'防禦與組成層次',rubric:['白血球是細胞','皮膚屏障','不同構造合作'],topic:{kind:'system',id:'defense'}},
{id:'v31-case-reproductive',system:'reproductive',scene:['課本出現受精與著床','兩個事件時間不同','這些名詞指什麼'],prompt:'受精與胚胎著床指的是同一件事嗎',options:['是，名稱不同而已','不是，受精是配子結合，著床是後續階段','受精是骨骼成長'],answer:1,explanation:'受精是精子與卵結合，通常在輸卵管發生；早期胚胎之後移向子宮並可能著床',focus:'尊重科學地區分發育階段',rubric:['精卵結合','受精通常在輸卵管','著床是後續階段'],topic:{kind:'system',id:'reproductive'}}
];
export type LessonStep={id:string;title:string;kind:'reading'|'game'|'assessment'|'reflection'|'exit'|'observation';minutes:number;page?:string;stage?:number;assessment?:'pre'|'post';prompt?:string};
export const exitQuestions=[
q('v31-exit-1','heart-position','circulatory','心臟在哪裡，主要做什麼',['兩肺之間，推動血液','左下腹，吸收養分','顱腔，形成尿液'],0,'心臟在胸腔兩肺之間，心尖偏人體左側，提供循環動力'),
q('v31-exit-2','movement-team','musculoskeletal','彎曲手肘需要什麼合作',['只有骨骼','骨骼、關節與肌肉','只有皮膚'],1,'肌肉收縮施力，骨骼是支架與槓桿，關節提供連接與活動'),
q('v31-exit-3','oxygen-team','respiratory','肺泡交換後，氧氣怎樣到達身體組織',['經食道','由血液運輸','直接由氣管通往手腳'],1,'氧氣進入血液並隨循環運輸到組織，細胞利用氧氣參與能量代謝'),
q('v31-exit-4','intestinal-jobs','digestive','飯後大部分養分在哪裡吸收',['小腸','大腸','食道'],0,'小腸是多數養分消化吸收的場所，大腸接續回收剩餘部分水分與鹽分')];
export const lessons:{id:string;name:string;goal:string;steps:LessonStep[]}[]=[
{id:'lesson-1',name:'人體器官失蹤事件',goal:'辨識主要器官的位置、左右方向與基本功能',steps:[
{id:'l1-story',title:'故事導入',kind:'reading',minutes:5,page:'home'},{id:'l1-pre',title:'個人前測',kind:'assessment',assessment:'pre',minutes:10,page:'pretest'},{id:'l1-atlas',title:'人體探索圖鑑',kind:'reading',minutes:10,page:'atlas'},{id:'l1-game',title:'器官歸位任務',kind:'game',stage:1,minutes:15,page:'organ'},{id:'l1-exit',title:'離堂小測',kind:'exit',minutes:5},{id:'l1-reflect',title:'用自己的話說明',kind:'reflection',minutes:5,prompt:'選一個器官，說出位置、功能與合作夥伴'}]},
{id:'lesson-2',name:'骨骼重建工程',goal:'理解支持、保護及骨骼、關節與肌肉的運動合作',steps:[
{id:'l2-atlas',title:'骨骼知識探索',kind:'reading',minutes:10,page:'atlas'},{id:'l2-motion',title:'手肘動作觀察',kind:'reading',minutes:10,page:'system-musculoskeletal'},{id:'l2-game',title:'骨骼拼裝與原功能問答',kind:'game',stage:2,minutes:20,page:'bone'},{id:'l2-exit',title:'骨骼功能離堂小測',kind:'exit',minutes:5},{id:'l2-reflect',title:'動作解釋筆記',kind:'reflection',minutes:5,prompt:'骨骼、肌肉與關節在彎肘伸肘時各做什麼'}]},
{id:'lesson-3',name:'人體系統大合作',goal:'連結消化、呼吸、循環系統的運作與物質運輸',steps:[
{id:'l3-question',title:'跑完 800 公尺的預測',kind:'observation',minutes:5,page:'inquiry-circulatory'},{id:'l3-maps',title:'三系統運作探索',kind:'reading',minutes:10,page:'mechanisms'},{id:'l3-game',title:'人體系統接力賽',kind:'game',stage:3,minutes:20,page:'relay'},{id:'l3-reflect',title:'小組科學解釋',kind:'reflection',minutes:10,prompt:'用肺泡、血液、心臟、組織串起氧氣與二氧化碳的旅程'},{id:'l3-exit',title:'合作概念離堂小測',kind:'exit',minutes:5}]},
{id:'lesson-4',name:'人體修復聯盟賽',goal:'運用人體知識推理生活情境並檢視學習證據',steps:[
{id:'l4-scenario',title:'人體事件解謎',kind:'game',stage:4,minutes:15,page:'scenario'},{id:'l4-league',title:'同機小組聯盟賽',kind:'game',stage:5,minutes:15,page:'league'},{id:'l4-post',title:'個人後測',kind:'assessment',assessment:'post',minutes:10,page:'posttest'},{id:'l4-records',title:'檢視學習成果',kind:'reading',minutes:5,page:'records'},{id:'l4-reflect',title:'課程反思',kind:'reflection',minutes:5,prompt:'哪個概念曾答錯，後來如何修正，還想問什麼'}]}];
export const additionalQuestions=[...Object.values(mechanisms).flatMap(m=>m.questions),...exitQuestions,...conceptPlans.flatMap(c=>[c.practice,c.transfer])];
export const getLearningQuestion=(id:string)=>additionalQuestions.find(q=>q.id===id);
export const questionBank=(id:string):'animation'|'exit'|'remedy'|undefined=>id.startsWith('v31-animation-')?'animation':id.startsWith('v31-exit-')?'exit':id.startsWith('v31-repair-')?'remedy':undefined;
