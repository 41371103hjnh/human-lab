// Coordinates use the shared 360 × 620 anatomy canvas. Paired limbs have
// separate regions: the empty space between the two limbs is never a target.
export type Region = { id: string; x: number; y: number; w: number; h: number };
export const boneRegions: Region[] = [
  { id: "skull", x: 151, y: 22, w: 58, h: 72 },
  { id: "sternum", x: 172, y: 134, w: 16, h: 69 },
  { id: "ribs", x: 128, y: 129, w: 44, h: 97 },
  { id: "ribs", x: 188, y: 129, w: 44, h: 97 },
  { id: "pelvis", x: 134, y: 291, w: 92, h: 55 },
  { id: "spine", x: 171, y: 96, w: 18, h: 226 },
  { id: "humerus", x: 99, y: 143, w: 32, h: 120 },
  { id: "humerus", x: 229, y: 143, w: 32, h: 120 },
  { id: "forearm", x: 81, y: 264, w: 39, h: 94 },
  { id: "forearm", x: 240, y: 264, w: 39, h: 94 },
  { id: "femur", x: 143, y: 346, w: 32, h: 126 },
  { id: "femur", x: 185, y: 346, w: 32, h: 126 },
  { id: "lowerleg", x: 146, y: 476, w: 27, h: 103 },
  { id: "lowerleg", x: 187, y: 476, w: 27, h: 103 },
];
export const organRegions: Region[] = [
  { id: "brain", x: 151, y: 31, w: 58, h: 50 },
  { id: "heart", x: 174, y: 164, w: 32, h: 44 },
  { id: "stomach", x: 195, y: 223, w: 40, h: 46 },
  { id: "liver", x: 119, y: 209, w: 76, h: 39 },
  { id: "kidneys", x: 139, y: 249, w: 27, h: 34 },
  { id: "kidneys", x: 195, y: 249, w: 28, h: 34 },
  { id: "lungs", x: 133, y: 126, w: 41, h: 84 },
  { id: "lungs", x: 206, y: 126, w: 24, h: 86 },
  { id: "lungs", x: 174, y: 126, w: 32, h: 38 },
  { id: "small", x: 151, y: 283, w: 58, h: 55 },
  { id: "large", x: 136, y: 269, w: 15, h: 80 },
  { id: "large", x: 209, y: 269, w: 15, h: 80 },
  { id: "large", x: 151, y: 269, w: 58, h: 14 },
  { id: "large", x: 170, y: 339, w: 42, h: 17 },
];
export function targetAtPoint(x: number, y: number, bone: boolean): string | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return (bone ? boneRegions : organRegions).find(
    (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h,
  )?.id ?? null;
}
export const missionLearning: Record<number, { goal: string; controls: string; complete: string; reflection: string }> = {
  1: { goal: "辨認八個器官的位置，連結構造與功能。", controls: "拖到構造區或標籤；也可先選圖卡，再點定位區。人體右側在畫面左側。", complete: "八個器官歸位、完成需要的補練，再答對功能題。", reflection: "比較小腸與大腸：哪裡吸收大部分養分？哪裡吸收剩餘水分？" },
  2: { goal: "辨認九組骨骼，說明支持、保護與運動的關係。", controls: "兩側肢體是一組，拖到任一側實際骨骼區或標籤即可；也可用點選。", complete: "九組骨骼歸位，再答對三道功能題。", reflection: "骨骼提供支持；身體運動仍需要關節和肌肉共同配合。" },
  3: { goal: "追蹤消化、呼吸與循環合作，解釋每一站如何接力。", controls: "用把手拖曳或 ↑ ↓ 排序，再檢查路線；最後完成補空與功能連線。", complete: "三條路線正確，兩個流程空格與四組功能連線完成。", reflection: "氧氣由肺泡進入血液，運到組織細胞；二氧化碳再隨血液回到肺部排出。" },
  4: { goal: "用人體知識解釋六個日常情境，提出有依據的科學理由。", controls: "先做情境判斷，再選科學理由。讀完回饋後進入下一個事件。", complete: "完成六個情境的判斷與理由，共十二次正確判定。", reflection: "運動時肌肉需要更多能量，呼吸與循環系統共同協助氣體交換與物質運輸。" },
};
