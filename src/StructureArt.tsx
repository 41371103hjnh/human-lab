import { useId, type ReactNode } from 'react';

// Original diagrams. The shapes show relationships rather than anatomical scale.
const INK = '#352725';
const PAPER = '#FFF8EF';
const TEAL = '#168B97';
const CORAL = '#EF796B';
const YELLOW = '#FFCB66';
const MINT = '#B9DCCB';
const BLUE = '#84BFCB';
const PALE = '#F4D9CB';

function Arrow({ x, y, angle = 0, color = TEAL, length = 18 }: { x: number; y: number; angle?: number; color?: string; length?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" stroke={color} strokeWidth="2.6"><path d={`M0 0H${length}m-5-4 5 4-5 4`} /></g>;
}

function KidneyPair({ muted = false }: { muted?: boolean }) {
  return <g fill={muted ? PALE : CORAL}>
    <path d="M65 32C44 27 34 47 39 71C42 93 59 107 75 96C86 88 78 80 70 76C60 71 61 62 71 56C83 48 79 36 65 32Z" />
    <path d="M155 32C176 27 186 47 181 71C178 93 161 107 145 96C134 88 142 80 150 76C160 71 159 62 149 56C137 48 141 36 155 32Z" />
    <path d="M55 45C43 53 45 77 60 86M165 45C177 53 175 77 160 86" stroke={PAPER} fill="none" opacity=".75" strokeWidth="3" />
  </g>;
}

function BrainProfile() {
  return <g>
    <path d="M41 98C24 89 24 69 33 60C24 40 43 22 62 25C72 11 96 15 104 24C125 13 146 27 148 41C172 42 182 60 174 78C181 91 166 106 149 105L130 116L93 111C77 120 56 111 56 101Z" fill={PALE} />
    <path d="M47 51C42 38 61 31 69 40M59 65C47 58 39 71 47 81M76 30C69 50 87 48 88 60M102 32C89 40 100 54 111 49M130 33C143 39 130 52 139 60M159 54C145 57 145 70 158 73M69 88C82 72 91 88 100 81M113 66C100 72 112 88 125 82" fill="none" stroke={CORAL} opacity=".65" />
  </g>;
}

function FemaleContext({ focus }: { focus: 'ovaries' | 'tubes' }) {
  return <g>
    <path d="M84 68C94 55 126 55 136 68C143 88 130 110 119 120V136H101V120C90 110 77 88 84 68Z" fill={PALE} />
    <path d="M96 78Q110 68 124 78L110 113Z" fill={PAPER} />
    <path d="M101 137V160H119V137M110 122V157" fill={PAPER} />
    <path d="M84 71C73 69 73 51 55 49C39 46 27 58 32 77M136 71C147 69 147 51 165 49C181 46 193 58 188 77" fill="none" stroke={focus === 'tubes' ? CORAL : MINT} strokeWidth={focus === 'tubes' ? 9 : 6} />
    <path d="M84 71C73 69 73 51 55 49C39 46 27 58 32 77M136 71C147 69 147 51 165 49C181 46 193 58 188 77" fill="none" stroke={INK} strokeWidth="1.5" />
    <g stroke={focus === 'tubes' ? CORAL : TEAL} fill="none" strokeWidth="2.5">
      <path d="M32 74L24 82M32 74L31 86M32 74L38 83M188 74L196 82M188 74L189 86M188 74L182 83" />
    </g>
    <path d="M83 97L61 100M137 97L159 100" fill="none" stroke={MINT} strokeWidth="3" />
    <g fill={focus === 'ovaries' ? YELLOW : '#E6EBD9'}>
      <ellipse cx="44" cy="104" rx="20" ry="14" transform="rotate(-16 44 104)" />
      <ellipse cx="176" cy="104" rx="20" ry="14" transform="rotate(16 176 104)" />
    </g>
    {focus === 'ovaries' && <g fill={PAPER} strokeWidth="1.3"><circle cx="34" cy="103" r="3" /><circle cx="44" cy="99" r="5" /><circle cx="52" cy="108" r="6" /><circle cx="166" cy="102" r="4" /><circle cx="178" cy="107" r="6" /><circle cx="184" cy="99" r="3" /></g>}
  </g>;
}

/** Simplified, accessible textbook art for the additional knowledge structures. */
export function StructureArt({ id, name }: { id: string; name: string }) {
  const uniqueId = useId().replace(/:/g, '');
  const capillaryGradient = `capillary-${uniqueId}`;
  let art: ReactNode;
  let description = '構造與比例簡化，顏色用於辨識構造，不代表實際外觀。';

  switch (id) {
    case 'mouth-pharynx':
      description += '頭頸矢狀面。口腔位於舌頭上方，向後連通咽；咽下方再分向呼吸道與食道。';
      art = <>
        <path d="M146 161V135C164 117 171 94 169 66C167 32 143 16 112 18C83 20 68 37 64 58L46 75L60 83L56 93L64 98L60 108C63 122 77 126 89 126L86 161" fill={PALE} />
        <path d="M63 85C83 80 102 81 126 85L137 98L123 111L73 108L63 99" fill={PAPER} />
        <path d="M71 105C83 88 111 91 126 105L122 112H76Z" fill={YELLOW} />
        <path d="M67 79L120 77Q131 74 137 81M66 87H84" fill="none" />
        <path d="M140 58C149 78 145 96 145 110L135 135L135 160" fill="none" stroke={CORAL} strokeWidth="12" />
        <path d="M140 58C149 78 145 96 145 110L135 135L135 160" fill="none" stroke={INK} strokeWidth="1.5" />
        <path d="M137 111Q119 125 115 140V160" fill="none" stroke={BLUE} strokeWidth="9" />
        <path d="M130 107L124 119" stroke={INK} strokeWidth="3" />
        <Arrow x={91} y={86} color={CORAL} length={29} /><Arrow x={144} y={113} angle={90} color={CORAL} length={17} />
      </>;
      break;
    case 'arteries':
      description += '動脈的縱切與橫切對照。相對較厚的肌肉與彈性管壁包圍管腔；箭頭僅示意血流方向，紅色不表示所有動脈都含高氧血。';
      art = <>
        <path d="M36 20Q72 12 108 20V159Q72 167 36 159Z" fill={CORAL} />
        <path d="M52 23Q72 18 92 23V157Q72 161 52 157Z" fill="#F7B4A4" />
        <path d="M59 25V154M85 25V154" stroke={PAPER} opacity=".65" fill="none" />
        <ellipse cx="72" cy="20" rx="36" ry="8" fill={CORAL} /><ellipse cx="72" cy="20" rx="20" ry="4.5" fill="#F7B4A4" />
        <ellipse cx="68" cy="62" rx="10" ry="5" fill={CORAL} transform="rotate(-20 68 62)" /><ellipse cx="76" cy="120" rx="10" ry="5" fill={CORAL} transform="rotate(18 76 120)" />
        <Arrow x={72} y={81} angle={90} color={INK} length={23} />
        <circle cx="163" cy="86" r="35" fill={CORAL} /><circle cx="163" cy="86" r="20" fill="#F7B4A4" /><circle cx="163" cy="86" r="29" fill="none" stroke={PAPER} strokeWidth="2" opacity=".6" />
        <path d="M126 130H198M132 125L126 130L132 135M192 125L198 130L192 135" fill="none" stroke={CORAL} />
      </>;
      break;
    case 'veins':
      description += '以典型四肢靜脈為例，較薄管壁與較大管腔內有成對瓣膜，協助血液朝心臟流動；並非所有靜脈都有瓣膜。藍色不表示血液真的為藍色。';
      art = <>
        <path d="M36 20Q72 12 108 20V159Q72 167 36 159Z" fill={TEAL} />
        <path d="M42 22Q72 16 102 22V158Q72 163 42 158Z" fill="#D8ECEC" />
        <ellipse cx="72" cy="20" rx="36" ry="8" fill={TEAL} /><ellipse cx="72" cy="20" rx="30" ry="5" fill="#D8ECEC" />
        <path d="M43 99Q60 97 68 79Q59 87 43 84ZM101 99Q84 97 76 79Q85 87 101 84Z" fill={BLUE} />
        <Arrow x={72} y={59} angle={-90} color={TEAL} length={23} /><Arrow x={72} y={140} angle={-90} color={TEAL} length={25} />
        <circle cx="163" cy="86" r="35" fill={TEAL} /><circle cx="163" cy="86" r="29" fill="#D8ECEC" />
        <ellipse cx="153" cy="80" rx="9" ry="5" fill={CORAL} /><ellipse cx="173" cy="96" rx="8" ry="5" fill={CORAL} />
      </>;
      break;
    case 'capillaries':
      description += '微血管網由小動脈端連向小靜脈端；紅到藍的漸層示意體循環中血液含氧量的變化，雙向箭頭示意血液與組織間物質交換。';
      art = <>
        <defs><linearGradient id={capillaryGradient} gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="200" y2="0"><stop stopColor={CORAL} /><stop offset=".5" stopColor="#BE8F97" /><stop offset="1" stopColor={TEAL} /></linearGradient></defs>
        <g fill={MINT} stroke="none" opacity=".55"><ellipse cx="84" cy="28" rx="17" ry="12" /><ellipse cx="136" cy="25" rx="16" ry="12" /><ellipse cx="86" cy="151" rx="17" ry="12" /><ellipse cx="142" cy="148" rx="17" ry="12" /></g>
        <path d="M15 89H39M181 89H205" stroke={INK} strokeWidth="15" fill="none" /><path d="M15 89H39M181 89H205" stroke={`url(#${capillaryGradient})`} strokeWidth="11" fill="none" />
        <g stroke={`url(#${capillaryGradient})`} strokeWidth="5" fill="none">
          <path d="M38 89C55 89 52 48 78 48H141C165 48 164 89 182 89M38 89C57 89 55 130 78 130H141C165 130 164 89 182 89M38 89H182M77 49C92 61 62 78 78 89S63 116 78 130M111 48C126 66 96 72 111 89S96 114 111 130M144 49C159 63 129 76 144 89S129 115 144 130" />
        </g>
        <Arrow x={83} y={70} angle={-90} length={32} color={CORAL} /><Arrow x={130} y={30} angle={90} length={34} color={TEAL} /><Arrow x={85} y={153} angle={-90} length={33} color={TEAL} /><Arrow x={137} y={111} angle={90} length={33} color={CORAL} />
      </>;
      break;
    case 'blood':
      description += '血液放大示意：淡黃色為血漿，紅色雙凹圓盤為紅血球，有細胞核的較大細胞為白血球，細小碎片為血小板；數量比例經過簡化。';
      art = <>
        <path d="M31 31C67 18 158 21 190 39C208 57 210 116 190 141C158 158 65 161 29 144C11 123 10 55 31 31Z" fill="#FFE6AC" />
        {[[49, 61, -20], [100, 45, 15], [166, 58, -15], [46, 116, 20], [113, 132, -14], [173, 126, 20]].map(([x, y, a]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx="17" ry="11" fill={CORAL} /><ellipse rx="8" ry="4.5" fill="#F8BBAC" stroke="none" /></g>)}
        <circle cx="112" cy="89" r="25" fill={PAPER} /><path d="M99 79C99 68 113 68 116 77C130 73 136 88 126 94C129 106 113 112 108 102C94 106 89 88 99 85Z" fill={TEAL} />
        <g fill={CORAL} stroke="none" opacity=".65"><circle cx="94" cy="94" r="1.5" /><circle cx="119" cy="108" r="1.5" /><circle cx="130" cy="83" r="1.5" /></g>
        <g fill={TEAL} strokeWidth="1.2"><path d="M69 89L75 85L78 90L73 95Z" /><path d="M152 94L158 92L160 98L155 101Z" /><path d="M77 131L82 127L85 132L81 136Z" /></g>
      </>;
      break;
    case 'upper-airway':
      description += '頭頸矢狀面，鼻腔經咽連向喉與氣管。口腔也是空氣通道之一；圖中主要追蹤鼻呼吸路線。';
      art = <>
        <path d="M147 161V134C165 117 171 92 168 63C165 31 140 16 109 20C83 23 69 40 64 59L46 76L59 83L56 94L63 98L61 110C66 124 78 128 91 126L87 161" fill={PALE} />
        <path d="M62 76C77 52 104 48 128 56L143 67L145 105L128 130L127 161H111V134L128 104L128 72C108 61 80 66 65 83Z" fill={BLUE} />
        <path d="M72 71C84 67 95 70 108 65M79 60C91 56 105 59 115 57" fill="none" stroke={TEAL} />
        <path d="M64 90H115Q125 91 129 102H75" fill={PAPER} /><path d="M76 100Q99 87 120 105H79" fill={YELLOW} />
        <path d="M112 143H127M112 151H127M112 159H127" fill="none" />
        <Arrow x={79} y={75} length={24} color={TEAL} /><Arrow x={138} y={80} angle={90} length={22} color={TEAL} /><Arrow x={119} y={131} angle={90} length={22} color={TEAL} />
      </>;
      break;
    case 'trachea-bronchi':
      description += '正面觀。氣管分為左右主支氣管，再分成較細分支；氣管的軟骨以簡化環紋呈現，並非完全封閉的硬管。';
      art = <>
        <path d="M83 60C57 46 28 79 25 117C20 150 43 164 83 151ZM137 60C163 46 192 79 195 117C200 150 177 164 137 151Z" fill={MINT} opacity=".6" />
        <path d="M110 18V72L75 103M110 72L146 103M76 101L49 125M76 101L78 139M145 102L174 126M145 102L143 140" fill="none" stroke={INK} strokeWidth="16" />
        <path d="M110 18V72L75 103M110 72L146 103M76 101L49 125M76 101L78 139M145 102L174 126M145 102L143 140" fill="none" stroke={BLUE} strokeWidth="11" />
        <g stroke={TEAL} strokeWidth="2.4"><path d="M103 27H117M103 37H117M103 47H117M103 57H117M98 79L107 88M88 88L98 98M113 86L122 77M125 98L135 89" /></g>
        <Arrow x={110} y={31} angle={90} length={20} color={PAPER} />
      </>;
      break;
    case 'lungs-alveoli':
      description += '左為肺與支氣管，虛線連到右側放大的肺泡群。薄壁肺泡與周圍微血管相鄰，箭頭表示氧氣與二氧化碳的相反交換方向。';
      art = <>
        <g transform="translate(4 28) scale(.53)">
          <path d="M83 34C57 20 27 54 24 92C20 125 43 140 83 127ZM137 34C163 20 193 54 196 92C200 125 177 140 137 127Z" fill={BLUE} />
          <path d="M110 0V51L71 82M110 51L150 82M72 82L48 108M149 82L174 108" stroke={PAPER} strokeWidth="10" fill="none" />
        </g>
        <path d="M88 81L130 38M89 103L133 143" stroke={INK} strokeDasharray="3 5" fill="none" strokeWidth="1.3" />
        <path d="M152 26V56L166 72" fill="none" stroke={INK} strokeWidth="12" /><path d="M152 26V56L166 72" fill="none" stroke={BLUE} strokeWidth="8" />
        <g fill="#FFE7B7"><circle cx="147" cy="81" r="20" /><circle cx="178" cy="82" r="20" /><circle cx="135" cy="110" r="20" /><circle cx="163" cy="109" r="21" /><circle cx="190" cy="111" r="18" /><circle cx="157" cy="137" r="18" /><circle cx="183" cy="137" r="16" /></g>
        <path d="M128 63C105 88 112 143 142 155C165 167 206 146 209 119" stroke={CORAL} strokeWidth="5" fill="none" /><path d="M209 119C216 86 202 58 179 59" stroke={TEAL} strokeWidth="5" fill="none" />
        <Arrow x={125} y={98} angle={180} length={14} color={CORAL} /><Arrow x={204} y={95} angle={180} length={15} color={TEAL} />
      </>;
      break;
    case 'breathing-muscles':
      description += '正面胸廓示意。肋間肌位於肋骨之間，橫膈位於胸腔底部。箭頭表示吸氣時胸廓向外擴張、橫膈收縮下降；虛線示意下降後的位置。';
      art = <>
        <path d="M69 25Q110 9 151 25L181 60V128H39V60Z" fill={MINT} opacity=".35" />
        <path d="M98 35C75 32 54 59 53 107Q71 118 98 109ZM122 35C145 32 166 59 167 107Q149 118 122 109Z" fill={BLUE} stroke="none" opacity=".65" />
        <g fill="none" stroke={CORAL} strokeWidth="8"><path d="M103 45Q73 38 49 60M103 68Q74 59 43 84M103 91Q75 81 41 106M117 45Q147 38 171 60M117 68Q146 59 177 84M117 91Q145 81 179 106" /></g>
        <g fill="none" stroke="#D2B894" strokeWidth="5"><path d="M104 36Q74 28 51 51M104 59Q74 49 45 74M104 82Q74 71 41 97M104 105Q74 94 41 120M116 36Q146 28 169 51M116 59Q146 49 175 74M116 82Q146 71 179 97M116 105Q146 94 179 120" /></g>
        <path d="M104 28H116V106H104Z" fill="#E9D9BB" />
        <path d="M39 133Q110 91 181 133L181 143Q110 110 39 143Z" fill={CORAL} /><path d="M39 158Q110 125 181 158" fill="none" stroke={CORAL} strokeDasharray="4 5" />
        <Arrow x={39} y={80} angle={180} length={20} /><Arrow x={181} y={80} length={20} /><Arrow x={110} y={139} angle={90} length={22} />
      </>;
      break;
    case 'ureters':
      description += '正面方向示意。左右輸尿管各從一側腎臟的腎盂向下，分別進入膀胱；膀胱下方的短線是另一構造尿道。';
      art = <>
        <KidneyPair muted />
        <path d="M70 65Q85 72 83 94L87 133M150 65Q135 72 137 94L133 133" stroke={INK} strokeWidth="8" fill="none" />
        <path d="M70 65Q85 72 83 94L87 133M150 65Q135 72 137 94L133 133" stroke={CORAL} strokeWidth="4.5" fill="none" />
        <path d="M84 126Q110 119 136 126C145 143 129 160 110 160C91 160 75 143 84 126Z" fill={MINT} /><path d="M110 160V173" stroke={TEAL} strokeWidth="5" fill="none" />
        <Arrow x={84} y={98} angle={86} color={CORAL} length={19} /><Arrow x={136} y={98} angle={94} color={CORAL} length={19} />
      </>;
      break;
    case 'urethra':
      description += '膀胱與尿道的關係示意。兩側淡線為輸尿管，正中央由膀胱向外延伸的單一通道為尿道；此圖不比較不同身體的長度與走向。';
      art = <>
        <path d="M56 18L76 47M164 18L144 47" stroke={MINT} strokeWidth="8" fill="none" />
        <path d="M68 42C87 26 133 26 152 42C173 61 150 101 123 105H97C70 101 47 61 68 42Z" fill={BLUE} />
        <path d="M75 48C93 38 127 38 145 48" stroke={PAPER} fill="none" strokeWidth="4" />
        <path d="M98 103Q110 109 122 103L120 117H100Z" fill={YELLOW} />
        <path d="M110 112V160" stroke={INK} strokeWidth="15" fill="none" /><path d="M110 112V160" stroke={CORAL} strokeWidth="10" fill="none" />
        <Arrow x={110} y={125} angle={90} color={PAPER} length={22} />
        <path d="M90 167Q110 174 130 167" fill="none" stroke={CORAL} />
      </>;
      break;
    case 'cerebellum':
      description += '腦的側面示意。小腦位於大腦後下方、腦幹後側；以珊瑚色與密集葉紋標示。';
      art = <>
        <BrainProfile />
        <path d="M118 92Q139 91 140 109L133 131L135 160H122L118 130L109 116Z" fill={MINT} />
        <path d="M148 97C170 91 187 107 181 126C180 144 158 151 140 139C128 131 131 109 148 97Z" fill={CORAL} />
        <g fill="none" stroke={PAPER} strokeWidth="2"><path d="M143 109Q160 99 174 112M139 117Q160 106 178 120M138 126Q160 117 176 128M144 135Q161 127 170 136" /></g>
      </>;
      break;
    case 'brainstem':
      description += '腦的側面示意。珊瑚色腦幹位於大腦下方、小腦前方，包含簡化的中腦、橋腦與延腦，向下銜接脊髓。';
      art = <>
        <BrainProfile />
        <path d="M148 97C170 91 187 107 181 126C180 144 158 151 140 139C128 131 131 109 148 97Z" fill={MINT} />
        <path d="M117 85L135 88L135 101C152 107 148 123 135 125L130 145H118L117 125C103 120 104 107 115 103Z" fill={CORAL} />
        <path d="M118 145H130V164H118Z" fill={YELLOW} /><path d="M116 105Q131 100 140 111M117 128H134" stroke={PAPER} fill="none" />
      </>;
      break;
    case 'spinal-cord':
      description += '左為脊髓、兩側神經根與下端馬尾。右為椎骨與椎管的橫切關係放大圖，黃色脊髓位於椎管內，與米白色椎骨是不同構造；兩圖比例不同。';
      art = <>
        <path d="M63 16C57 28 61 42 61 56V120L66 139L71 120V56C71 42 75 28 69 16Z" fill={YELLOW} />
        <path d="M66 20V124" stroke={CORAL} strokeWidth="1.4" fill="none" />
        {[36, 57, 78, 99, 119].map((y) => <g key={y} stroke={TEAL} fill="none" strokeWidth="2.5"><path d={`M61 ${y}L45 ${y + 5}L32 ${y + 16}M71 ${y}L87 ${y + 5}L99 ${y + 16}`} /><path d={`M45 ${y + 5}L32 ${y + 3}M87 ${y + 5}L99 ${y + 3}`} strokeWidth="1.5" /></g>)}
        <path d="M64 135L54 161M66 136V166M68 135L78 161M62 135L60 164M70 135L72 164" fill="none" stroke={YELLOW} strokeWidth="2.5" />
        <path d="M83 70L126 58M83 92L126 124" strokeDasharray="3 5" strokeWidth="1.2" fill="none" />
        <path d="M161 43L167 43L172 63L188 72L199 69L204 76L190 88L181 87L184 104H144L147 87L138 88L124 76L129 69L140 72L156 63ZM164 66C153 66 146 73 148 84C149 93 179 93 180 84C182 73 175 66 164 66Z" fill="#E9D9BB" fillRule="evenodd" />
        <ellipse cx="164" cy="113" rx="25" ry="19" fill="#E9D9BB" /><circle cx="164" cy="80" r="9" fill={YELLOW} /><path d="M162 73V87M167 74V86" stroke={CORAL} strokeWidth="1" />
      </>;
      break;
    case 'nerves':
      description += '周邊神經分布示意。以脊髓連向軀幹、四肢與末端的神經分支表現傳遞路徑，未畫出全部神經及個別神經的精確位置。';
      art = <>
        <path d="M110 12C96 12 91 22 94 34Q97 45 103 47V54L83 60L69 92L48 116L55 124L81 100L90 80L91 110L84 161H97L110 120L123 161H136L129 110L130 80L139 100L165 124L172 116L151 92L137 60L117 54V47Q123 45 126 34C129 22 124 12 110 12Z" fill={MINT} opacity=".45" />
        <path d="M110 25V112" stroke={YELLOW} strokeWidth="6" fill="none" />
        <g stroke={TEAL} strokeWidth="2.3" fill="none"><path d="M110 54L89 66L77 96L54 118M110 54L131 66L143 96L166 118M110 75L94 86M110 75L126 86M110 95L95 105M110 95L125 105M110 108L98 125L92 158M110 108L122 125L128 158" /><path d="M62 109L51 112M60 115L48 121M58 119L54 128M158 109L169 112M160 115L172 121M162 119L166 128M97 136L87 145M123 136L133 145M110 41L100 34M110 41L120 34" strokeWidth="1.5" /></g>
      </>;
      break;
    case 'pituitary':
      description += '腦底側面放大示意。黃色下視丘以垂體柄向下連接腦下垂體；珊瑚色較大區域為前葉，青綠色較小區域為後葉。';
      art = <>
        <g transform="translate(0 -5)"><BrainProfile /></g>
        <path d="M92 78Q106 66 123 77L121 91L110 96L97 89Z" fill={YELLOW} />
        <path d="M109 92L112 123L122 132" stroke={INK} strokeWidth="11" fill="none" /><path d="M109 92L112 123L122 132" stroke={MINT} strokeWidth="7" fill="none" />
        <path d="M112 119C93 112 80 125 86 141C91 155 115 159 129 148L130 131Z" fill={CORAL} />
        <path d="M120 123C137 120 145 133 137 145C132 151 124 151 119 146C114 138 114 131 120 123Z" fill={TEAL} />
        <path d="M100 127C93 132 96 143 105 145" stroke={PAPER} fill="none" strokeWidth="3" />
      </>;
      break;
    case 'thyroid':
      description += '頸部正面示意。甲狀腺左右兩葉由峽部連接，位於喉下方並包在氣管前方與兩側，形狀近似蝴蝶。';
      art = <>
        <path d="M73 14L77 75Q65 124 31 151Q110 176 189 151Q155 124 143 75L147 14" fill={MINT} opacity=".35" />
        <path d="M96 34H124L128 54L120 66H100L92 54Z" fill="#E9D9BB" />
        <path d="M101 63H119V153H101Z" fill={BLUE} />
        {[73, 86, 99, 112, 125, 138, 151].map((y) => <path key={y} d={`M101 ${y}H119`} stroke={TEAL} />)}
        <path d="M100 88C93 78 89 65 78 70C61 78 65 114 77 128C89 139 101 124 103 109H117C119 124 131 139 143 128C155 114 159 78 142 70C131 65 127 78 120 88Z" fill={CORAL} />
        <path d="M78 83Q72 100 82 115M142 83Q148 100 138 115" stroke={PAPER} strokeWidth="3" fill="none" />
      </>;
      break;
    case 'pancreatic-islets':
      description += '左下為胰臟的所在構造，圈出的微小區域連到右上放大的胰島。胰島是胰臟內成群的內分泌細胞，並不等同整個胰臟；細胞周圍有微血管。';
      art = <>
        <path d="M19 114C24 94 42 91 60 98C75 92 91 94 101 91C114 86 128 89 134 99C130 111 112 118 97 119C83 125 65 118 54 128C40 143 20 138 19 114Z" fill={PALE} />
        <path d="M32 116C57 106 79 109 112 101" fill="none" stroke={CORAL} strokeWidth="2" />
        <g fill="none" stroke={CORAL} strokeWidth="1.1" opacity=".7"><path d="M42 110L40 100M59 108L59 120M77 106L76 97M94 104L97 115" /></g>
        <circle cx="85" cy="108" r="9" fill={YELLOW} fillOpacity=".6" /><path d="M84 98L132 43M94 112L154 110" strokeDasharray="3 4" fill="none" strokeWidth="1.3" />
        <circle cx="164" cy="68" r="42" fill={PAPER} />
        <g strokeWidth="1.4">{[[148, 46, YELLOW], [169, 42, CORAL], [184, 57, MINT], [143, 65, MINT], [163, 62, YELLOW], [179, 77, YELLOW], [148, 86, CORAL], [164, 90, MINT]].map(([x, y, color]) => <g key={`${x}-${y}`}><circle cx={x as number} cy={y as number} r="8" fill={color as string} /><circle cx={x as number} cy={y as number} r="2.1" fill={INK} stroke="none" opacity=".6" /></g>)}</g>
        <path d="M130 81C139 75 149 77 154 73C167 63 171 76 185 68L199 68" fill="none" stroke={CORAL} strokeWidth="3" /><path d="M138 39C144 35 154 33 164 32M190 88L197 96" stroke={TEAL} strokeWidth="3" fill="none" />
      </>;
      break;
    case 'adrenal-glands':
      description += '正面方向的後腹部示意。黃色的左右腎上腺分別位於各自腎臟的上端；腎上腺與腎臟是不同器官。';
      art = <>
        <g transform="translate(0 33)"><KidneyPair muted /></g>
        <path d="M37 62L53 35Q66 28 81 49L82 63Q59 51 37 62Z" fill={YELLOW} />
        <path d="M138 63C139 40 160 28 180 42C168 41 161 49 163 57L181 63Q159 53 138 63Z" fill={YELLOW} />
        <path d="M47 54L57 43L69 51M148 55Q151 44 163 43" stroke={CORAL} fill="none" strokeWidth="2.5" />
        <path d="M71 100L84 106M149 100L136 106" stroke={CORAL} strokeWidth="5" /><path d="M71 110Q85 120 85 153M149 110Q135 120 135 153" fill="none" stroke={TEAL} strokeWidth="3" opacity=".6" />
      </>;
      break;
    case 'skin':
      description += '皮膚剖面示意。由上而下為表皮、真皮與皮下組織，並畫出毛囊、汗腺、微血管與感覺神經；表皮本身沒有血管。';
      art = <>
        <path d="M21 45Q37 38 53 45T85 45T117 45T149 45T181 45L199 45V62H21Z" fill="#F2BDA7" />
        <path d="M21 62H199V131H21Z" fill="#F4D2BC" /><path d="M21 131H199V160H21Z" fill="#FFE7AB" />
        <g fill={YELLOW} stroke="#D9AC62" strokeWidth="1.2">{[34, 60, 86, 112, 138, 164, 190].map((x) => <ellipse key={x} cx={x} cy="146" rx="13" ry="11" />)}</g>
        <path d="M78 31L92 105C96 120 77 126 72 111L62 48" fill={PALE} /><path d="M82 107L68 16" fill="none" stroke={INK} strokeWidth="5" />
        <path d="M91 73Q110 64 108 80Q102 89 93 85" fill={YELLOW} />
        <path d="M147 113C132 113 134 95 146 96C158 97 156 115 145 115C131 115 130 102 137 96C146 88 159 97 158 109C157 121 141 126 134 116" fill="none" stroke={TEAL} strokeWidth="3.2" />
        <path d="M148 96V76L157 64V46" fill="none" stroke={TEAL} strokeWidth="3" />
        <path d="M31 124H117Q128 124 128 110V83M187 124H169" fill="none" stroke={CORAL} strokeWidth="4" /><path d="M31 131H117Q137 131 137 112V84M187 131H169" fill="none" stroke={TEAL} strokeWidth="3" />
        <path d="M48 131V91L39 77M48 91L56 78M48 104L63 98" stroke={YELLOW} fill="none" strokeWidth="3" /><ellipse cx="39" cy="75" rx="4" ry="6" fill={YELLOW} />
      </>;
      break;
    case 'leukocytes':
      description += '以嗜中性白血球為例，畫出較大的細胞、分葉細胞核與接近異物的細胞邊緣；白血球有多種類型，並非全部都有此種分葉核。';
      art = <>
        <path d="M44 44C63 24 102 29 122 48C131 58 132 72 144 75L160 70C166 77 160 89 148 92C138 96 143 110 136 124C124 149 90 156 62 141C28 128 18 72 44 44Z" fill={PAPER} />
        <path d="M65 69C57 52 79 45 88 59C97 54 108 59 107 70C122 74 125 91 113 98C114 113 92 118 85 104C72 110 59 97 65 87C56 84 58 73 65 69Z" fill={TEAL} />
        <path d="M86 64L91 81L86 97M98 80L108 88" stroke={BLUE} strokeWidth="2" fill="none" />
        <g fill={CORAL} stroke="none" opacity=".7">{[[48, 85], [57, 115], [75, 129], [115, 123], [124, 73], [82, 43], [41, 72], [102, 138]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" />)}</g>
        <g transform="translate(174 77) rotate(-25)"><rect x="-10" y="-5" width="24" height="10" rx="5" fill={YELLOW} /><path d="M-4-6L-7-11M5-6L7-11M-4 6L-6 11M7 6L9 11M-11 0H-16M15 0H20" fill="none" strokeWidth="1.5" /></g>
        <Arrow x={186} y={109} angle={145} length={23} color={CORAL} />
      </>;
      break;
    case 'lymph-vessels':
      description += '左側盲端淋巴微管收集組織液，匯入右側較大的淋巴管。瓣膜與箭頭表示淋巴單向回流；網路與瓣膜大小均有放大。';
      art = <>
        <g fill={PALE} stroke="none" opacity=".7"><ellipse cx="31" cy="31" rx="17" ry="11" /><ellipse cx="73" cy="26" rx="16" ry="11" /><ellipse cx="34" cy="153" rx="18" ry="12" /><ellipse cx="75" cy="148" rx="15" ry="11" /></g>
        <path d="M32 58C50 54 72 58 88 79L113 91M30 97C51 85 66 96 87 93L113 91M41 129C64 136 83 112 90 107L113 91" fill="none" stroke={INK} strokeWidth="12" /><path d="M32 58C50 54 72 58 88 79L113 91M30 97C51 85 66 96 87 93L113 91M41 129C64 136 83 112 90 107L113 91" fill="none" stroke={MINT} strokeWidth="8" />
        <path d="M113 91H161V151M161 91V29" fill="none" stroke={INK} strokeWidth="21" /><path d="M113 91H161V151M161 91V29" fill="none" stroke={MINT} strokeWidth="16" />
        <path d="M153 77L160 65L153 69M169 77L162 65L169 69M153 132L160 120L153 124M169 132L162 120L169 124" fill={TEAL} stroke={TEAL} strokeWidth="1.5" />
        <Arrow x={110} y={91} length={24} /><Arrow x={161} y={59} angle={-90} length={23} />
        <g fill={TEAL} stroke="none"><circle cx="53" cy="56" r="2" /><circle cx="66" cy="97" r="2" /><circle cx="68" cy="121" r="2" /></g>
        <Arrow x={50} y={34} angle={67} length={15} color={CORAL} /><Arrow x={38} y={151} angle={-75} length={13} color={CORAL} />
      </>;
      break;
    case 'lymph-nodes':
      description += '淋巴結剖面。多條輸入淋巴管進入外側凸面，淋巴經結內區域流向右側凹陷的門部，再由輸出淋巴管離開；圓形區域示意皮質淋巴濾泡。';
      art = <>
        <g stroke={TEAL} strokeWidth="7" fill="none"><path d="M37 39L66 59M28 85L55 89M43 143L68 127M110 19V39M153 91H195" /></g>
        <path d="M111 31C72 24 46 52 48 91C48 133 79 157 119 147C144 141 157 129 154 114C152 103 132 106 131 91C130 77 151 76 154 64C159 47 135 34 111 31Z" fill={MINT} />
        <path d="M111 44C82 37 61 60 62 91C61 123 84 144 113 134C130 131 140 120 139 115C126 110 117 104 116 91C116 76 127 68 139 62C133 52 124 48 111 44Z" fill="#DDE9D2" stroke={TEAL} strokeWidth="1.3" />
        <g fill={PAPER} stroke={TEAL} strokeWidth="1.5"><circle cx="91" cy="57" r="10" /><circle cx="73" cy="79" r="10" /><circle cx="75" cy="110" r="10" /><circle cx="98" cy="130" r="9" /><circle cx="123" cy="54" r="8" /></g>
        <path d="M92 77L105 89L91 108M105 89L111 117M105 89L128 90L154 91" stroke={YELLOW} strokeWidth="4" fill="none" />
        <Arrow x={24} y={86} length={17} /><Arrow x={169} y={91} length={20} />
      </>;
      break;
    case 'testes':
      description += '單側睪丸剖面放大。睪丸內的曲細精管經輸出小管連到貼在後側的副睪，副睪尾端再接輸精管；外層輪廓示意陰囊，並非睪丸本體。';
      art = <>
        <path d="M75 28C51 37 41 62 41 104C41 151 71 169 107 162C140 155 155 128 149 87L143 35" fill={PAPER} stroke={MINT} strokeWidth="3" />
        <ellipse cx="91" cy="100" rx="39" ry="52" fill={PALE} />
        <path d="M122 68C99 61 84 58 65 71M124 89L54 91M124 107L58 119M120 127L78 148" stroke={CORAL} fill="none" strokeWidth="1.4" />
        <g fill="none" stroke={CORAL} strokeWidth="2"><path d="M68 74C58 85 89 83 83 72S103 68 100 81M61 100C72 88 91 108 75 109S69 123 87 116M86 132C76 120 99 119 102 132S113 134 112 123M99 93C83 87 86 105 101 102S115 112 108 118" /></g>
        <path d="M123 58C139 51 143 65 136 75C145 84 137 94 138 104C144 118 136 136 126 145" fill="none" stroke={INK} strokeWidth="11" /><path d="M123 58C139 51 143 65 136 75C145 84 137 94 138 104C144 118 136 136 126 145" fill="none" stroke={YELLOW} strokeWidth="7" />
        <path d="M126 145C145 159 160 142 157 126L153 24" fill="none" stroke={INK} strokeWidth="8" /><path d="M126 145C145 159 160 142 157 126L153 24" fill="none" stroke={CORAL} strokeWidth="4.5" />
        <path d="M116 67L128 63M121 76L132 71" stroke={CORAL} fill="none" />
        <Arrow x={155} y={75} angle={-92} color={CORAL} length={24} />
      </>;
      break;
    case 'male-ducts':
      description += '男性生殖管道的側面關係簡圖。睪丸經副睪、輸精管，繞至膀胱後方，與精囊管會合形成射精管，進入前列腺內的尿道。青綠色尿道從膀胱經前列腺連向外部，與輸精管是不同管道；兩者僅在下游會合。';
      art = <>
        <path d="M92 28C103 18 131 18 140 31C149 47 139 67 123 72H108C91 65 82 43 92 28Z" fill={MINT} />
        <path d="M109 72H124L128 84L123 97H108L103 84Z" fill={YELLOW} />
        <path d="M112 109C89 111 69 120 43 124C29 127 27 143 43 148L104 137Q122 133 122 119Z" fill={PALE} />
        <path d="M119 130C138 116 184 118 190 143C193 161 177 169 160 165C143 166 130 154 127 142Z" fill={PAPER} stroke={MINT} />
        <ellipse cx="159" cy="143" rx="17" ry="23" fill={CORAL} /><path d="M174 123Q188 130 181 141Q187 152 174 159" fill="none" stroke={YELLOW} strokeWidth="6" />
        <path d="M174 159C191 167 200 149 197 130L192 55C190 25 161 19 148 32C137 43 152 58 147 72L121 85" fill="none" stroke={INK} strokeWidth="6.5" /><path d="M174 159C191 167 200 149 197 130L192 55C190 25 161 19 148 32C137 43 152 58 147 72L121 85" fill="none" stroke={CORAL} strokeWidth="3.5" />
        <path d="M159 54C172 45 177 56 170 61C181 64 172 76 161 74L154 69Z" fill={YELLOW} /><path d="M161 73L121 85" stroke={CORAL} strokeWidth="3.5" fill="none" />
        <path d="M115 70V103C115 116 107 124 93 129L38 138" stroke={INK} strokeWidth="8" fill="none" /><path d="M115 70V103C115 116 107 124 93 129L38 138" stroke={TEAL} strokeWidth="4.5" fill="none" />
        <Arrow x={195} y={113} angle={-94} color={CORAL} length={22} /><Arrow x={84} y={130} angle={171} length={20} />
      </>;
      break;
    case 'ovaries':
      description += '女性生殖構造正面簡圖。左右卵巢位於子宮兩側，卵巢內圓形區示意不同發育階段的卵泡；輸卵管末端鄰近卵巢，並未與卵巢形成封閉連續管道。';
      art = <FemaleContext focus="ovaries" />;
      break;
    case 'uterine-tubes':
      description += '女性生殖構造正面簡圖。珊瑚色輸卵管由子宮上部兩側向外延伸，末端繖部靠近卵巢但沒有直接封閉連接。箭頭表示卵子由末端朝子宮的運送方向。';
      art = <><FemaleContext focus="tubes" /><Arrow x={47} y={49} length={17} color={CORAL} /><Arrow x={173} y={49} angle={180} length={17} color={CORAL} /></>;
      break;
    case 'uterus-cervix-vagina':
      description += '女性生殖構造的正面剖面簡圖。子宮上部兩側連接輸卵管；子宮腔向下經狹窄的子宮頸管連到陰道，陰道是子宮頸下方的通道。輸卵管末端鄰近兩側卵巢。';
      art = <>
        <path d="M80 58C67 57 67 39 49 38C32 38 24 52 30 65M140 58C153 57 153 39 171 38C188 38 196 52 190 65" fill="none" stroke={MINT} strokeWidth="6" />
        <path d="M30 64L24 73M30 64L32 75M190 64L196 73M190 64L188 75" fill="none" stroke={TEAL} strokeWidth="2" />
        <ellipse cx="39" cy="87" rx="16" ry="11" fill="#E6EBD9" /><ellipse cx="181" cy="87" rx="16" ry="11" fill="#E6EBD9" />
        <path d="M80 49C94 36 126 36 140 49C156 74 136 103 124 117L122 137H98L96 117C84 103 64 74 80 49Z" fill={CORAL} />
        <path d="M89 62Q110 50 131 62L116 107L115 132H105L104 107Z" fill={PAPER} />
        <path d="M97 136H123L131 167H89Z" fill={PALE} /><path d="M105 131V140L100 167H120L115 140V131" fill={PAPER} />
        <path d="M93 146L102 148M91 155L101 157M127 146L118 148M129 155L119 157" stroke={CORAL} fill="none" strokeWidth="1.6" />
        <path d="M88 62L81 57M132 62L139 57" stroke={PAPER} strokeWidth="4" />
      </>;
      break;
    default:
      return null;
  }

  return <svg className="structure-art" viewBox="0 0 220 180" role="img" aria-label={name + '教學示意'} preserveAspectRatio="xMidYMid meet">
    <title>{name + '教學示意'}</title>
    <desc>{description}</desc>
    <g stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{art}</g>
  </svg>;
}
