import type { Scene } from '../types.ts'
import { Lines } from './Art.tsx'
import { c, cc, d, e, ee, mirror, n } from './geo.ts'

const M = 120

// ---------- the face: 240 × 300 ----------

const HEAD = 'M120 36C168 36 194 72 194 120C194 170 168 214 120 222C72 214 46 170 46 120C46 72 72 36 120 36Z'
const NECK = 'M88 200L152 200L154 252C176 260 214 270 232 296L232 300L8 300L8 296C26 270 64 260 86 252Z'
const HAIR = 'M46 124C40 70 70 26 120 26C170 26 200 70 194 124L186 124C186 100 182 84 176 76C160 82 140 72 120 70C100 72 80 82 64 76C58 84 54 100 54 124Z'
const EAR = 'M48 112C38 104 28 110 30 126C31 140 34 150 38 158C42 166 50 166 52 156Z'
const BROW = 'M70 101C80 92 96 91 107 97C96 95 82 97 70 101Z'
const EYE = 'M72 121C80 111 100 111 108 121C100 129 80 129 72 121Z'
const UPPER_LIP = 'M98 184C106 177 114 177 120 180C126 177 134 177 142 184C132 186 108 186 98 184Z'
const LOWER_LIP = 'M98 184C108 186.5 132 186.5 142 184C136 197 104 197 98 184Z'

const face = (
  <g>
    <path d={NECK} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2} />
    <path d="M8 296C26 270 64 260 86 252L88 262C60 268 30 280 8 300ZM232 296C214 270 176 260 154 252L152 262C180 268 210 280 232 300Z" fill="var(--skin-dark)" opacity={0.35} />
    <path d={EAR} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2} />
    <path d={mirror(EAR, M)} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2} />
    <path d={HEAD} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2.2} />
    <path d={HAIR} fill="var(--hair)" />
    <Lines>
      <path d="M44 122C38 118 36 128 40 136M196 122C202 118 204 128 200 136" />
      {/* nose */}
      <path d="M114 110C113 128 109 144 106 154C102 162 108 167 114 163M126 110C127 128 131 144 134 154C138 162 132 167 126 163M114 163Q120 167 126 163" />
      {/* 人中, chin, 法令纹, dimples */}
      <path d="M116.5 168L115.5 177M123.5 168L124.5 177" strokeOpacity={0.5} />
      <path d="M108 210Q120 214 132 210" strokeOpacity={0.6} />
      <path d="M104 158C97 167 94 176 96 186M136 158C143 167 146 176 144 186" strokeOpacity={0.45} />
      <path d="M90 191Q92 195 95 192M150 191Q148 195 145 192" />
      {/* 喉结 */}
      <path d="M114 240Q120 230 126 240" strokeOpacity={0.6} />
      {/* eyelid folds */}
      <path d="M71 116C80 104 100 104 109 115M131 115C140 104 160 104 169 116" strokeOpacity={0.6} />
    </Lines>
    <ellipse cx={72} cy={160} rx={13} ry={7} fill="#f08f86" opacity={0.35} />
    <ellipse cx={168} cy={160} rx={13} ry={7} fill="#f08f86" opacity={0.35} />
    <path d={BROW} fill="var(--hair)" stroke="var(--hair)" strokeWidth={3.5} strokeLinejoin="round" />
    <path d={mirror(BROW, M)} fill="var(--hair)" stroke="var(--hair)" strokeWidth={3.5} strokeLinejoin="round" />
    {[EYE, mirror(EYE, M)].map((p, i) => (
      <g key={i}>
        <path d={p} fill="white" stroke="var(--body-ink)" strokeWidth={1.6} />
        <circle cx={i ? 150 : 90} cy={120} r={6} fill="#6b4a2f" />
        <circle cx={i ? 150 : 90} cy={120} r={2.8} fill="#111" />
        <circle cx={i ? 152 : 92} cy={118} r={1.2} fill="white" />
        <path d={p.split('C').slice(0, 2).join('C')} fill="none" stroke="var(--body-ink)" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    ))}
    <g fill="#8a5a46">
      <ellipse cx={112} cy={161} rx={3.5} ry={2} />
      <ellipse cx={128} cy={161} rx={3.5} ry={2} />
    </g>
    <path d={UPPER_LIP} fill="#cf6f63" />
    <path d={LOWER_LIP} fill="#de8578" />
    <path d="M98 184Q120 187 142 184" fill="none" stroke="#9c4a40" strokeWidth={1.4} strokeLinecap="round" />
  </g>
)

export const FACE: Scene = {
  id: 'face',
  name: '脸',
  blurb: '额头、眉毛、眼睛、鼻子、嘴、下巴、耳朵',
  box: [8, 22, 224, 278],
  art: face,
  spots: [
    { id: 'hair', names: n('头发'), shape: d(HAIR) },
    { id: 'forehead', names: n('额头', '口:脑门儿', '书:前额'), shape: e(M, 84, 34, 10) },
    { id: 'temples', names: n('太阳穴'), shape: cc(M, 61, 104, 7) },
    { id: 'sideburns', names: n('鬓角', '书:鬓|bìn'), shape: ee(M, 50, 112, 4, 12) },
    { id: 'brows', names: n('眉毛', '书:眉|méi'), shape: [d(BROW), d(mirror(BROW, M))] },
    { id: 'browcentre', names: n('眉心', '中:印堂'), shape: c(M, 102, 6) },
    { id: 'eyes', names: n('眼睛', '书:眼|yǎn', '书:目|mù'), shape: [d(EYE), d(mirror(EYE, M))] },
    { id: 'lids', names: n('眼皮', '书:眼睑'), shape: ee(M, 90, 112, 17, 4) },
    { id: 'bridge', names: n('鼻梁'), shape: d('M115 110L125 110L124.5 146L115.5 146Z') },
    { id: 'nose', names: n('鼻子', '书:鼻|bí'), shape: e(M, 142, 17, 26) },
    { id: 'nosetip', names: n('鼻尖', '口:鼻头'), shape: c(M, 160, 5.5) },
    { id: 'nostrils', names: n('鼻孔', '口:鼻子眼儿|bí zi yǎnr'), shape: ee(M, 112, 161, 4, 3) },
    { id: 'cheekbones', names: n('颧骨'), shape: ee(M, 68, 139, 11, 7, -10) },
    { id: 'cheeks', names: n('脸颊', '口:脸蛋儿', '口:腮帮子', '书:面颊'), shape: ee(M, 72, 162, 14, 11) },
    { id: 'ears', names: n('耳朵', '书:耳|ěr'), shape: [d(EAR), d(mirror(EAR, M))] },
    { id: 'earlobes', names: n('耳垂', '口:耳朵垂儿'), shape: ee(M, 42, 156, 7, 7) },
    { id: 'philtrum', names: n('人中'), shape: e(M, 172, 5, 6) },
    { id: 'nasolabial', names: n('法令纹'), shape: ee(M, 99, 171, 4, 15, 15) },
    { id: 'mouth', names: n('嘴', '口:嘴巴', '书:口|kǒu'), shape: e(M, 186, 24, 11) },
    { id: 'corners', names: n('嘴角'), shape: cc(M, 98, 184, 3.6) },
    { id: 'dimples', names: n('酒窝', '书:酒涡|jiǔ wō'), shape: cc(M, 92, 193, 4.5) },
    { id: 'chin', names: n('下巴', '书:下颌|xià hé', '口:下巴颏儿'), shape: e(M, 208, 20, 10) },
    { id: 'adamsapple', names: n('喉结'), shape: c(M, 238, 7) },
    { id: 'neck', names: n('脖子', '书:颈部|jǐng bù'), shape: d('M88 214L152 214L153 262L87 262Z') },
  ],
}

// ---------- an eye and an open mouth, up close: 300 × 360 ----------

const OPEN = 'M50 100C90 50 210 50 252 98C210 138 90 140 50 100Z'
const CREASE = 'M46 92C88 30 214 30 258 90'
const LID_UP = 'M46 92C88 30 214 30 258 90C214 46 88 46 50 100Z'
const LASH_BAND = 'M50 100C90 50 210 50 252 98C212 42 88 42 50 100Z'
const LID_DOWN = 'M50 100C90 140 210 138 252 98C214 152 88 154 50 100Z'
const EYEBROW = 'M54 46C90 18 184 14 246 34C232 38 184 30 150 32C110 34 80 40 54 46Z'

const lashes = Array.from({ length: 15 }, (_, i) => {
  const t = 0.1 + (i / 14) * 0.8
  // a point on the upper edge of the opening (the cubic from 50,100 through 90,50 210,50 to 252,98)
  const u = 1 - t
  const x = u ** 3 * 50 + 3 * u * u * t * 90 + 3 * u * t * t * 210 + t ** 3 * 252
  const y = u ** 3 * 100 + 3 * u * u * t * 50 + 3 * u * t * t * 50 + t ** 3 * 98
  const lean = (t - 0.5) * 14
  return `M${x.toFixed(1)} ${y.toFixed(1)}q${(lean * 0.4).toFixed(1)} -8 ${lean.toFixed(1)} -14`
}).join('')

const LIP_TOP = 'M48 262C76 228 118 214 150 226C182 214 224 228 252 262C224 250 186 242 150 244C114 242 76 250 48 262Z'
const LIP_BOTTOM = 'M48 262C74 312 112 338 150 338C188 338 226 312 252 262C234 336 192 366 150 366C108 366 66 336 48 262Z'
const HOLE = 'M48 262C76 250 114 242 150 244C186 242 224 250 252 262C226 312 188 338 150 338C112 338 74 312 48 262Z'
const GUMS = 'M70 252C100 246 126 242 150 244C174 242 200 246 230 252L226 260C200 254 174 251 150 252C126 251 100 254 74 260Z'
const UVULA = 'M144 270C144 284 146 296 150 298C154 296 156 284 156 270Z'
const TONGUE = 'M84 324C96 308 124 302 150 304C176 302 204 308 216 324C204 338 176 344 150 344C124 344 96 338 84 324Z'

/** upper teeth, middle out: two 门牙, two more incisors, 虎牙, then 大牙 */
const upper = [
  { x: 138, w: 12, h: 20, kind: 'incisor' },
  { x: 123, w: 13, h: 17, kind: 'incisor2' },
  { x: 109, w: 12, h: 19, kind: 'canine' },
  { x: 95, w: 12, h: 13, kind: 'molar' },
  { x: 82, w: 11, h: 10, kind: 'molar' },
]
const tooth = (x: number, w: number, h: number, pointy: boolean, top = 250) =>
  pointy
    ? `M${x} ${top}L${x + w} ${top}L${x + w} ${top + h - 6}L${x + w / 2} ${top + h}L${x} ${top + h - 6}Z`
    : `M${x} ${top}L${x + w} ${top}L${x + w} ${top + h - 3}Q${x + w} ${top + h} ${x + w - 3} ${top + h}L${x + 3} ${top + h}Q${x} ${top + h} ${x} ${top + h - 3}Z`
const TEETH = upper.flatMap((t) => [tooth(t.x, t.w, t.h, t.kind === 'canine'), mirror(tooth(t.x, t.w, t.h, t.kind === 'canine'), 150)])
const of = (kind: string) => upper.filter((t) => t.kind === kind).flatMap((t) => [d(tooth(t.x, t.w, t.h, kind === 'canine')), d(mirror(tooth(t.x, t.w, t.h, kind === 'canine'), 150))])
const LOWER_TEETH = [104, 116, 128, 140, 150, 162, 174, 186].map((x) => `M${x} 340L${x + 10} 340L${x + 10} 328Q${x + 5} 325 ${x} 328Z`)

const closeup = (
  <g>
    <defs>
      <clipPath id="body-eye-open">
        <path d={OPEN} />
      </clipPath>
      <clipPath id="body-mouth-hole">
        <path d={HOLE} />
      </clipPath>
    </defs>
    {/* the eye */}
    <rect x={10} y={8} width={280} height={164} rx={18} fill="var(--skin)" />
    <path d={EYEBROW} fill="var(--hair)" stroke="var(--hair)" strokeWidth={4} strokeLinejoin="round" />
    <path d={LID_UP} fill="var(--skin-dark)" opacity={0.45} />
    <path d={OPEN} fill="#fbfbf8" />
    <g clipPath="url(#body-eye-open)">
      <circle cx={150} cy={95} r={36} fill="#7a5233" />
      <circle cx={150} cy={95} r={36} fill="none" stroke="#4a301c" strokeWidth={2} />
      <circle cx={150} cy={95} r={26} fill="none" stroke="#9b6c45" strokeWidth={3} strokeDasharray="2 3" />
      <circle cx={150} cy={95} r={15} fill="#111" />
      <circle cx={160} cy={84} r={6} fill="white" opacity={0.9} />
      <path d="M50 100C90 60 210 60 252 98" fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={10} />
    </g>
    <ellipse cx={58} cy={100} rx={7} ry={5} fill="#e7a3a0" />
    <path d={OPEN} fill="none" stroke="var(--body-ink)" strokeWidth={2.4} />
    <path d={CREASE} fill="none" stroke="var(--skin-line)" strokeWidth={2} strokeLinecap="round" />
    <path d={lashes} fill="none" stroke="#1c1512" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M80 126l-3 7M110 133l-1 7M150 135l0 7M190 133l1 7M222 124l3 6" stroke="#1c1512" strokeWidth={1.6} strokeLinecap="round" />
    <path d="M56 106C94 146 210 146 248 104" fill="none" stroke="var(--skin-line)" strokeWidth={1.4} strokeOpacity={0.6} />

    {/* the mouth */}
    <rect x={10} y={186} width={280} height={192} rx={18} fill="var(--skin)" />
    <path d={HOLE} fill="#4a1519" />
    <g clipPath="url(#body-mouth-hole)">
      {/* roof of the mouth, throat, tonsils */}
      <ellipse cx={150} cy={270} rx={66} ry={22} fill="#a8434b" />
      <ellipse cx={150} cy={306} rx={24} ry={18} fill="#2a0a0d" />
      <ellipse cx={122} cy={302} rx={7} ry={11} fill="#c4535b" />
      <ellipse cx={178} cy={302} rx={7} ry={11} fill="#c4535b" />
      <path d={UVULA} fill="#d8636b" stroke="#8e2d35" strokeWidth={1.2} />
      <path d={GUMS} fill="#e98a92" />
      {TEETH.map((t, i) => (
        <path key={i} d={t} fill="#fffdf6" stroke="#b9b1a0" strokeWidth={1.2} strokeLinejoin="round" />
      ))}
      <path d={TONGUE} fill="#e2707b" stroke="#a9424d" strokeWidth={1.5} />
      <path d="M150 310L150 330" stroke="#b5505b" strokeWidth={2} strokeLinecap="round" />
      {LOWER_TEETH.map((t, i) => (
        <path key={i} d={t} fill="#fffdf6" stroke="#b9b1a0" strokeWidth={1.2} />
      ))}
    </g>
    <path d={LIP_TOP} fill="#cf6f63" stroke="#9c4a40" strokeWidth={1.6} strokeLinejoin="round" />
    <path d={LIP_BOTTOM} fill="#de8578" stroke="#9c4a40" strokeWidth={1.6} strokeLinejoin="round" />
  </g>
)

export const CLOSEUP: Scene = {
  id: 'closeup',
  name: '眼睛和嘴里',
  blurb: '睫毛、眼白、瞳孔、牙齿、舌头、小舌头',
  box: [10, 8, 280, 370],
  art: closeup,
  spots: [
    { id: 'brow', names: n('眉毛'), shape: d(EYEBROW) },
    { id: 'upperlid', names: n('上眼皮', '眼皮', '书:上眼睑|shàng yǎn jiǎn'), shape: d(LID_UP) },
    { id: 'lashes', names: n('睫毛', '口:眼睫毛|yǎn jié máo'), shape: d(LASH_BAND) },
    { id: 'lowerlid', names: n('下眼皮', '书:下眼睑|xià yǎn jiǎn'), shape: d(LID_DOWN) },
    { id: 'white', names: n('眼白', '书:巩膜|gǒng mó'), shape: [e(92, 100, 20, 13), e(208, 98, 20, 13)] },
    { id: 'iris', names: n('黑眼珠', '书:虹膜', '口:眼珠子'), shape: c(150, 95, 36) },
    { id: 'pupil', names: n('瞳孔', '瞳仁'), shape: c(150, 95, 15) },
    { id: 'corners', names: n('眼角'), shape: [c(57, 100, 8), c(250, 98, 7)] },
    { id: 'toplip', names: n('上嘴唇', '书:上唇|shàng chún'), shape: d(LIP_TOP) },
    { id: 'bottomlip', names: n('下嘴唇', '书:下唇|xià chún'), shape: d(LIP_BOTTOM) },
    { id: 'mouthcorners', names: n('嘴角'), shape: [c(50, 262, 7), c(250, 262, 7)] },
    { id: 'teeth', names: n('牙齿', '口:牙|yá'), shape: [e(150, 260, 70, 12), e(150, 334, 44, 7)] },
    { id: 'incisors', names: n('门牙', '书:门齿|mén chǐ'), shape: of('incisor') },
    { id: 'canines', names: n('虎牙', '书:犬齿'), shape: of('canine') },
    { id: 'molars', names: n('大牙', '书:臼齿', '口:槽牙'), shape: of('molar') },
    { id: 'gums', names: n('牙龈', '口:牙床'), shape: d(GUMS) },
    { id: 'palate', names: n('上颚', '书:上腭'), shape: e(150, 284, 50, 5) },
    { id: 'uvula', names: n('小舌头', '书:悬雍垂', '小舌|xiǎo shé'), shape: d(UVULA) },
    { id: 'tonsils', names: n('扁桃体', '旧:扁桃腺|biǎn táo xiàn'), shape: [e(122, 302, 7, 11), e(178, 302, 7, 11)] },
    { id: 'throat', names: n('喉咙', '口:嗓子', '书:咽喉|yān hóu'), shape: e(150, 312, 14, 8) },
    { id: 'tongue', names: n('舌头', '书:舌|shé'), shape: d(TONGUE) },
    { id: 'tonguetip', names: n('舌尖'), shape: c(150, 322, 6) },
  ],
}
