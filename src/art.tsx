import type { Part } from "./data";
import { useId } from "react";
import { boneRegions, organRegions } from "./interaction";
import { organs, bones } from "./data";
export function OrganShape({
  id,
  color = "#E67F72",
}: {
  id: string;
  color?: string;
}) {
  const printColors: Record<string,string> = { brain: "#F0A0B7", heart: "#EF796B", lungs: "#83C5D1", liver: "#BA795C", stomach: "#F1A497", kidneys: "#C185A2", small: "#F7C16A", large: "#DE8B87" };
  const inkColor = printColors[id] ?? color;
  const common = {
    fill: inkColor,
    stroke: "#614A35",
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  if (id === "brain")
    return (
      <g {...common}>
        <path d="M49 16C36 3 17 10 16 25C2 30 4 47 12 53C1 65 12 83 25 81C31 96 47 93 50 82C54 96 76 91 78 80C94 80 103 62 91 51C99 38 91 24 81 24C80 7 58 4 49 16Z" />
        <path
          d="M50 17v64M29 20c-13 7-1 20 7 17M16 45c13-6 20 0 17 13M20 66c15-8 20 4 18 11M68 20c13 7 1 20-7 17M85 45c-13-6-20 0-17 13M80 66c-15-8-20 4-18 11"
          fill="none"
          opacity=".55"
        />
      </g>
    );
  if (id === "lungs")
    return (
      <g {...common}>
        <path d="M43 13C30 11 12 33 6 59C0 82 12 96 39 91C45 84 46 28 43 13ZM57 13C71 12 90 33 95 61C101 82 91 96 68 91L60 70L69 55L56 44Z" />
        <path
          d="M49 0v33M49 29L28 52M49 29l25 22M30 49L16 67M70 48l13 18"
          fill="none"
          stroke="#FFF9F1"
          strokeWidth="5"
        />
        <path d="M10 67l29-8M7 75l32 5M69 73l23 4" fill="none" opacity=".45" />
      </g>
    );
  if (id === "heart")
    return (
      <g {...common}>
        <path d="M39 26L34 9L47 5L54 24L63 5L75 12L66 31C91 29 98 51 86 69L57 96C49 99 26 80 17 64C2 39 14 18 39 26Z" />
        <path
          d="M44 32C53 46 47 63 63 78M49 48l21-7M50 58L33 68"
          fill="none"
          stroke="#FFF2E9"
          opacity=".7"
          strokeWidth="4"
        />
      </g>
    );
  if (id === "liver")
    return (
      <g {...common}>
        <path d="M5 18C23 3 68 10 96 27C92 47 75 50 62 52C47 53 38 82 15 89C2 71-1 37 5 18Z" />
        <path d="M64 18C62 33 54 48 43 64" fill="none" opacity=".55" />
        <path d="M60 56c9-1 12 10 6 16c-7 2-13-6-6-16" fill="#89A48C" />
      </g>
    );
  if (id === "stomach")
    return (
      <g {...common}>
        <path d="M61 1L60 25C82 20 99 38 91 64C85 88 61 95 38 80L21 66L7 78L1 65C14 43 29 46 40 56C51 58 50 49 45 40L46 0Z" />
        <path
          d="M70 37c17 14 3 39-14 36"
          fill="none"
          stroke="#FFF1E7"
          strokeWidth="5"
          opacity=".6"
        />
      </g>
    );
  if (id === "kidneys")
    return (
      <g {...common}>
        <path d="M27 12C8 3 1 27 3 51C5 80 24 90 32 76C41 63 20 58 23 48C26 36 42 27 27 12ZM73 5C92-4 99 20 97 44C95 73 76 83 68 69C59 56 80 51 77 41C74 29 58 20 73 5Z" />
        <path
          d="M25 49L39 57L45 99M75 43L62 51L56 99"
          fill="none"
          strokeWidth="3"
        />
        <path
          d="M31 35L47 42M69 29L53 36"
          fill="none"
          stroke="#E67F72"
          strokeWidth="5"
        />
      </g>
    );
  if (id === "small")
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M20 10H72Q92 10 91 27Q90 42 72 42H22Q7 42 8 57Q8 70 25 70H76Q94 70 91 87Q90 96 74 96H20M22 10Q2 12 9 27Q13 35 30 30H73M25 53H73M25 83H73"
          stroke="#614A35"
          strokeWidth="15"
        />
        <path
          d="M20 10H72Q92 10 91 27Q90 42 72 42H22Q7 42 8 57Q8 70 25 70H76Q94 70 91 87Q90 96 74 96H20M22 10Q2 12 9 27Q13 35 30 30H73M25 53H73M25 83H73"
          stroke={inkColor}
          strokeWidth="11"
        />
      </g>
    );
  if (id === "large")
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M10 82V25Q10 10 26 10H77Q91 10 91 26V72Q91 87 72 87H55V100"
          stroke="#614A35"
          strokeWidth="18"
        />
        <path
          d="M10 82V25Q10 10 26 10H77Q91 10 91 26V72Q91 87 72 87H55V100"
          stroke={inkColor}
          strokeWidth="14"
        />
        {[26, 42, 58, 74].map((v) => (
          <g key={v} stroke="#614A35" opacity=".35" strokeWidth="2">
            <path d={`M4 ${v}h12M85 ${v}h12M${v} 4v12`} />
          </g>
        ))}
      </g>
    );
  return null;
}
export function BoneShape({ id }: { id: string }) {
  const c = {
    fill: "#FFF1D0",
    stroke: "#755F48",
    strokeWidth: 2,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  if (id === "skull")
    return (
      <g {...c}>
        <path d="M156 47Q156 24 180 24Q204 24 204 47V68L198 75V88Q180 97 162 88V75L156 68Z" />
        <path
          d="M166 61q7-7 13 0l-2 9h-10ZM184 61q7-7 13 0l-2 9h-10Z"
          fill="#755F48"
        />
        <path d="M180 68l-4 8h8ZM168 82h24M173 80v7m7-7v7m7-7v7" fill="none" />
      </g>
    );
  if (id === "spine")
    return (
      <g {...c}>
        {Array.from({ length: 25 }, (_, i) => (
          <rect
            key={i}
            x={173 + (i > 20 ? (i - 20) * 0.7 : 0)}
            y={98 + i * 8.8}
            width={14 - (i > 20 ? (i - 20) * 1.4 : 0)}
            height="7"
            rx="2"
          />
        ))}
        <path d="M171 318h18l-9 19Z" />
      </g>
    );
  if (id === "ribs")
    return (
      <g {...c} fill="none" strokeWidth="3.1">
        {Array.from({ length: 12 }, (_, i) => {
          const y = 132 + i * 6.9;
          const outer = 143 - Math.sin((i / 11) * Math.PI) * 13;
          const end = i < 7 ? 173 : i < 10 ? 163 + (i - 7) * 3 : 149;
          return <g key={i}>
            {[false, true].map(f => <g key={String(f)} transform={f ? "translate(360 0) scale(-1 1)" : undefined}>
              <path d={`M174 ${y} Q${outer} ${y - 9} ${outer - 2} ${y + 3} Q${outer - 4} ${y + 14} ${end} ${y + 15}`} />
              {i < 10 && <path d={`M${end} ${y + 15} L174 ${i < 7 ? y + 12 : 195}`} stroke="#81A9A1" strokeWidth="2"/>}
            </g>)}
          </g>;
        })}
      </g>
    );
  if (id === "sternum")
    return (
      <g {...c}>
        <path d="M173 135h14l-2 11v43l-5 12-5-12v-43Z" />
      </g>
    );
  if (id === "pelvis")
    return (
      <g {...c}>
        <path d="M174 304Q155 288 136 294L139 324L157 344L176 333L180 339L184 333L203 344L221 324L224 294Q205 288 186 304L180 320Z" />
        <path
          d="M158 318q-17 3-5 17q12 2 12-8ZM202 318q17 3 5 17q-12 2-12-8Z"
          fill="#DBE9E1"
        />
      </g>
    );
  if (id === "humerus")
    return (
      <g {...c}>
        {[false, true].map((f) => (
          <g
            key={String(f)}
            transform={f ? "translate(360 0) scale(-1 1)" : undefined}
          >
            <path d="M126 145q-11-5-14 5l-10 99q-5 13 6 15q12-1 8-14l13-94q7-8-3-11Z" />
          </g>
        ))}
      </g>
    );
  if (id === "forearm")
    return (
      <g {...c}>
        {[false, true].map((f) => (
          <g
            key={String(f)}
            transform={f ? "translate(360 0) scale(-1 1)" : undefined}
          >
            <path d="M100 265l-11 75-4 13h8l6-13 9-72ZM111 267l-7 74-3 16h8l4-16 5-71Z" />
            <path d="M84 358l18 3-7 22-13-4Z" />
            <path d="M86 380l-2 13m5-13-1 17m5-16-1 15" fill="none" />
          </g>
        ))}
      </g>
    );
  if (id === "femur")
    return (
      <g {...c}>
        {[false, true].map((f) => (
          <g
            key={String(f)}
            transform={f ? "translate(360 0) scale(-1 1)" : undefined}
          >
            <path d="M158 342q-12-6-13 7q1 8 9 8l3 96q-8 14 2 18q8 4 13-3q7-6-2-16l-4-95 7-6Z" />
          </g>
        ))}
      </g>
    );
  if (id === "lowerleg")
    return (
      <g {...c}>
        {[false, true].map((f) => (
          <g
            key={String(f)}
            transform={f ? "translate(360 0) scale(-1 1)" : undefined}
          >
            <circle cx="163" cy="478" r="7" />
            <path d="M159 488l2 80-3 8 12 1-2-12 2-77ZM149 489l1 77 4 7 1-8-2-76Z" />
            <path d="M158 579l12 1 4 16-31 3q-7-3-1-8l15-3Z" />
          </g>
        ))}
      </g>
    );
  return null;
}
export function PartIcon({
  part,
  bone = false,
}: {
  part: Part;
  bone?: boolean;
}) {
  return (
    <svg
      viewBox={
        bone
          ? `${part.x - part.w / 2 - 6} ${part.y - part.h / 2 - 6} ${part.w + 12} ${part.h + 12}`
          : "-6 -6 112 112"
      }
      aria-hidden="true"
      className="part-icon"
    >
      {bone ? (
        <BoneShape id={part.id} />
      ) : (
        <OrganShape id={part.id} color={part.color} />
      )}
    </svg>
  );
}
export const silhouette =
  "M180 19C154 19 149 39 152 61C152 78 160 90 168 96L168 111C155 118 136 118 124 130C109 141 103 164 99 190L81 278L73 348L63 375Q60 390 68 394L81 379L83 397Q91 405 95 392L103 355L114 293L130 229L133 317Q127 342 133 364L144 465L144 563L134 587Q130 605 146 605L169 595L176 482L180 380L184 482L191 595L214 605Q230 605 226 587L216 563L216 465L227 364Q233 342 227 317L230 229L246 293L257 355L265 392Q269 405 277 397L279 379L292 394Q300 390 297 375L287 348L279 278L261 190C257 164 251 141 236 130C224 118 205 118 192 111V96C200 90 208 78 208 61C211 39 206 19 180 19Z";
export function Anatomy({
  bone = false,
  placed = [],
  all = false,
  targets = false,
  difficulty = "easy",
  selected,
  onTarget,
  torso = false,
  posterior = false,
}: {
  bone?: boolean;
  placed?: string[];
  all?: boolean;
  targets?: boolean;
  difficulty?: string;
  selected?: string | null;
  onTarget?: (id: string) => void;
  torso?: boolean;
  posterior?: boolean;
}) {
  const gradientId = useId();
  const parts = bone ? bones : organs;
  const anchorX = (p: Part) => bone && ["humerus", "forearm", "femur", "lowerleg"].includes(p.id) ? (p.id === "humerus" ? 246 : p.id === "forearm" ? 101 : p.id === "femur" ? 200 : 160) : p.id === "large" ? 142 : p.x;
  const ordered = bone
    ? [...parts].sort((a, b) =>
        a.id === "spine" ? -1 : b.id === "spine" ? 1 : 0,
      )
    : [...parts].sort((a, b) =>
        a.id === "kidneys" ? -1 : b.id === "kidneys" ? 1 : 0,
      );
  return (
    <div
      className={`anatomy ${bone ? "skeleton" : ""} ${torso ? "anatomy-torso" : ""} ${posterior ? "posterior-view" : ""}`}
      aria-label={bone ? "正面骨骼教學示意" : "正面人體器官教學示意"}
    >
      <svg viewBox={torso ? "0 -8 360 390" : "0 0 360 620"} className="anatomy-svg" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#F8FFFB" />
            <stop offset="1" stopColor="#CBE4DF" />
          </linearGradient>
        </defs>
        <ellipse
          cx="180"
          cy="609"
          rx="84"
          ry="8"
          fill="#112F2C"
          opacity=".09"
        />
        <path
          d={silhouette}
          fill={`url(#${gradientId})`}
          stroke="#60988F"
          strokeWidth="2"
        />
        <path
          d="M180 102V595M118 232h124M134 355h92"
          stroke="#70A59F"
          strokeWidth="1"
          opacity=".3"
          strokeDasharray="3 5"
        />
        {bone && (
          <path
            d="M130 129l39-8h22l39 8M139 136l21 11m61-11-21 11"
            stroke="#8EAAA1"
            strokeWidth="5"
            fill="none"
          />
        )}
        {!bone && (
          <path
            d="M133 214Q180 198 227 214"
            stroke="#D0AE7F"
            strokeWidth="2"
            fill="none"
            strokeDasharray="4 3"
          />
        )}
        {ordered.map((p) => {
          const done = all || placed.includes(p.id);
          return (
            <g
              key={p.id}
              opacity={(done ? 1 : difficulty === "easy" ? 0.28 : 0) * (posterior && p.id !== "kidneys" ? 0.15 : 1)}
              className={done ? "part-placed" : ""}
            >
              {bone ? (
                <BoneShape id={p.id} />
              ) : (
                <g
                  transform={`translate(${p.x - p.w / 2} ${p.y - p.h / 2}) scale(${p.w / 100} ${p.h / 100})`}
                  opacity={p.id === "kidneys" ? 0.65 : 1}
                  style={
                    p.id === "kidneys" ? { strokeDasharray: "5 3" } : undefined
                  }
                >
                  <OrganShape id={p.id} color={p.color} />
                </g>
              )}
            </g>
          );
        })}
        {posterior && !bone && <g transform="translate(139.5 243) scale(.81 .4)" className="kidney-overlay"><OrganShape id="kidneys" color="#BD718B"/></g>}
        {bone && <g fill="none" stroke="#93BDB1" strokeWidth="1.5" opacity=".7"><path d="M125 137Q150 119 174 131M186 131Q210 119 235 137"/>{[[108,263],[252,263],[163,477],[197,477]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10"/>)}</g>}
        {targets &&
          parts.map((p, i) => (
            <g key={p.id}>
              <path
                d={`M${p.side === "left" ? 95 : 265} ${p.ly}L${anchorX(p)} ${p.y}`}
                fill="none"
                stroke={placed.includes(p.id) ? "#229A86" : "#83ABA4"}
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle cx={anchorX(p)} cy={p.y} r="3" fill="#0C897D" />
            </g>
          ))}
        {targets && [...(bone ? boneRegions : organRegions)].reverse().map((r, i) => <rect key={i} className="anatomical-hit" data-target={r.id} x={r.x} y={r.y} width={r.w} height={r.h} rx="5" fill="transparent" onClick={() => onTarget?.(r.id)}><title>{(placed.includes(r.id) || (bone && difficulty === "easy")) ? parts.find(p => p.id === r.id)?.name : "構造定位區"}</title></rect>)}
      </svg>
      <span className="anatomy-direction right">人體右側</span>
      <span className="anatomy-direction left">人體左側</span>
      {targets &&
        parts.map((p, i) => (
          <button
            key={p.id}
            type="button"
            data-target={p.id}
            className={`target ${p.side} ${placed.includes(p.id) ? "placed" : ""} ${selected ? "ready" : ""}`}
            style={{ top: `${((p.ly + (torso ? 8 : 0)) / (torso ? 390 : 620)) * 100}%` }}
            onClick={() => onTarget?.(p.id)}
            aria-label={`定位區 ${i + 1}${(placed.includes(p.id) || (bone && difficulty === "easy")) ? `：${p.name}` : ""}${placed.includes(p.id) ? "，已完成" : ""}`}
            disabled={placed.includes(p.id)}
          >
            {placed.includes(p.id) ? `✓ ${p.name}` : "?"}
          </button>
        ))}
      <span className="model-caption">
        正面觀・教學示意 {bone ? "" : "｜腎臟為後側投影"}
      </span>
    </div>
  );
}
export function LabHero() {
  return (
    <div className="lab-hero">
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="lab-topline">
        <span>
          <i className="live-dot" /> 人體模擬艙 01
        </span>
        <span>HUMAN / 2050</span>
      </div>
      <div className="scan-body">
        <Anatomy all />
        <div className="scan-line" />
      </div>
      <div className="hero-label label-brain">
        <span className="status-node" />
        大腦<span>感覺與思考</span>
      </div>
      <div className="hero-label label-heart">
        <span className="status-node coral" />
        心臟<span>循環動力核心</span>
      </div>
      <div className="hero-label label-system">
        <span className="status-node" />8 個器官<span>等待你的修復</span>
      </div>
      <div className="lab-bottomline">
        <span>● 模擬系統待修復</span>
        <span>生物教學示意</span>
      </div>
    </div>
  );
}
