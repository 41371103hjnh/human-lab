import type { SystemId } from './knowledgeData';
export const systemEditions: Record<SystemId, {title:string;subtitle:string;paper:string;ink:string;scene:[string,string,string];question:string;answer:string}> = {
  digestive: {title:'食物旅行日記',subtitle:'一口飯糰的消化與吸收路線',paper:'#FFE0A0',ink:'#973F34',scene:['午餐時間，咬一口飯糰','食物變小了，還會繼續去哪裡','消化與吸收，是不同的工作'],question:'食物需要穿過肝臟，才能到小腸嗎',answer:'不需要｜食物沿消化道前進，肝臟製造的膽汁由管道送往小腸，食物本身不進入肝臟'},
  respiratory: {title:'空氣冒險之旅',subtitle:'從一口空氣，看見通氣與交換',paper:'#B8E2ED',ink:'#12616B',scene:['爬完樓梯，呼吸變快了','胸腔容積改變，空氣進出肺部','氧氣在肺泡與血液之間交換'],question:'吸氣是因為肺自己主動收縮嗎',answer:'不是｜橫膈膜與肋間肌活動使胸腔容積增大，肺隨之擴張，空氣進入肺部'},
  circulatory: {title:'氧氣快遞公司',subtitle:'心臟、血管與肺，一起完成運送',paper:'#F7B8AE',ink:'#813C3B',scene:['操場上，大家準備起跑','肌肉活動需要更多物質供應','心臟推動血液，肺協助氣體交換'],question:'吸入的氧氣，會直接從肺飛到腳嗎',answer:'不會｜氧氣從肺泡進入血液，再隨血液循環到身體組織，呼吸與循環共同完成任務'},
  musculoskeletal: {title:'超級身體支架',subtitle:'支持、保護、運動，各有合作夥伴',paper:'#DCE8C4',ink:'#40543C',scene:['準備投籃，手臂彎起來','骨頭穩穩支持身體','肌肉、關節與骨骼一起參與動作'],question:'只靠骨骼，就能把球投出去嗎',answer:'不能｜骨骼提供支持與槓桿，關節連接骨骼，肌肉收縮施力，三者需要共同配合'},
  urinary: {title:'身體的水分管家',subtitle:'分清形成、運送、暫存與排出',paper:'#D9D5EB',ink:'#544666',scene:['水壺又補滿了','體液中的水分與鹽分需要調節','腎臟形成尿液，膀胱暫存尿液'],question:'膀胱是製造尿液的地方嗎',answer:'不是｜腎臟參與尿液形成與體液調節，尿液經輸尿管送到膀胱暫存，最後經尿道排出'},
  nervous: {title:'訊息特快列車',subtitle:'察覺變化，傳遞訊息，作出反應',paper:'#F5CBD4',ink:'#7B4052',scene:['手碰到燙的杯子','身體快速產生縮手反應','神經訊息讓身體協調回應'],question:'縮手一定要先等大腦思考完嗎',answer:'不一定｜縮手反射可由脊髓整合而先發生，同時訊息也會傳向腦部，讓我們察覺疼痛'},
  endocrine: {title:'激素傳訊郵局',subtitle:'隨血液傳遞的調節訊息',paper:'#F8DCA5',ink:'#75502E',scene:['午餐後，養分陸續被吸收','血糖需要維持在合適範圍','激素參與調節，系統互相合作'],question:'胰臟只有分泌消化液的工作嗎',answer:'不是｜胰臟也能分泌胰島素等激素，透過血液傳遞訊息，參與血糖調節'},
  defense: {title:'人體守護小隊',subtitle:'從皮膚屏障，到細胞的合作',paper:'#CBE4D6',ink:'#3D5D49',scene:['皮膚是身體的一道屏障','病原體進入時，防禦機制參與應對','白血球、淋巴與其他構造共同合作'],question:'白血球和心臟一樣，都是器官嗎',answer:'不是｜白血球是細胞，參與免疫防禦，淋巴管與淋巴結則是相關的構造，組成層次要分清楚'},
  reproductive: {title:'生命開始的故事',subtitle:'以科學與尊重，認識配子與發育',paper:'#F0CED8',ink:'#714956',scene:['翻開成長相簿，想起生命的開始','精子與卵是不同的生殖細胞','受精與後續發育，是不同的階段'],question:'受精與胚胎著床，是同一件事嗎',answer:'不是｜受精是精子與卵結合的過程，通常發生在輸卵管，胚胎之後移向子宮並可能著床'},
};
