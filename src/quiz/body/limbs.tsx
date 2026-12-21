import type { Scene, Shape } from '../types.ts'
import { Lines, Silhouette } from './Art.tsx'
import { c, d, e, limb, mirror, n } from './geo.ts'

// ---------- hands: 330 × 310. Left: the palm side. Right: the back of the other hand, mirrored. ----------

const H = 180
const flip = (x: number) => 2 * H - x

type Finger = { id: string; x1: number; y1: number; r1: number; x2: number; y2: number; r2: number }
const FINGERS: Finger[] = [
  { id: 'pinky', x1: 68, y1: 190, r1: 7.5, x2: 60, y2: 132, r2: 6.2 },
  { id: 'ring', x1: 84, y1: 182, r1: 8.5, x2: 80, y2: 110, r2: 7 },
  { id: 'middle', x1: 101, y1: 180, r1: 8.8, x2: 101, y2: 98, r2: 7.2 },
  { id: 'index', x1: 117, y1: 184, r1: 8.5, x2: 122, y2: 114, r2: 7 },
]
const THUMB = [limb(122, 240, 11, 148, 198, 8.4), limb(148, 198, 8.4, 160, 170, 7)]
const PALM = 'M58 262C52 232 54 198 60 180C80 174 104 172 124 178C130 198 130 232 122 260C110 272 70 274 58 262Z'
const WRIST = limb(90, 306, 21, 90, 262, 23)

const fingerPath = (f: Finger, back = false) => (back ? limb(flip(f.x1), f.y1, f.r1, flip(f.x2), f.y2, f.r2) : limb(f.x1, f.y1, f.r1, f.x2, f.y2, f.r2))
const handShapes = (back: boolean): Shape[] => [
  d(back ? limb(flip(90), 306, 21, flip(90), 262, 23) : WRIST),
  d(back ? mirror(PALM, H) : PALM),
  ...FINGERS.map((f) => d(fingerPath(f, back))),
  ...(back ? [limb(flip(122), 240, 11, flip(148), 198, 8.4), limb(flip(148), 198, 8.4, flip(160), 170, 7)] : THUMB).map(d),
]
const fingerOf = (id: string): Shape[] => {
  const f = FINGERS.find((x) => x.id === id)!
  return [d(fingerPath(f)), d(fingerPath(f, true))]
}
const BOTH_THUMBS = [...THUMB, limb(flip(122), 240, 11, flip(148), 198, 8.4), limb(flip(148), 198, 8.4, flip(160), 170, 7)].map(d)

/** a short line across a finger, `t` of the way from its base to its tip */
function crease(f: Finger, t: number, back = false, curve = 0) {
  const x1 = back ? flip(f.x1) : f.x1
  const x2 = back ? flip(f.x2) : f.x2
  const x = x1 + (x2 - x1) * t
  const y = f.y1 + (f.y2 - f.y1) * t
  const r = (f.r1 + (f.r2 - f.r1) * t) * 0.7
  const len = Math.hypot(x2 - x1, f.y2 - f.y1)
  const nx = -(f.y2 - f.y1) / len
  const ny = (x2 - x1) / len
  return `M${(x - nx * r).toFixed(1)} ${(y - ny * r).toFixed(1)}Q${(x + ((x2 - x1) / len) * curve).toFixed(1)} ${(y + ((f.y2 - f.y1) / len) * curve).toFixed(1)} ${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}`
}

const NAILS = FINGERS.map((f) => e(flip(f.x2), f.y2 + 2.5, f.r2 * 0.66, f.r2 * 0.95, -(Math.atan2(flip(f.x2) - flip(f.x1), f.y1 - f.y2) * 180) / Math.PI))
const THUMB_NAIL = e(flip(160), 172, 4.6, 6.4, 22)
const KNUCKLES = FINGERS.map((f) => c(flip(f.x1) + (flip(f.x2) - flip(f.x1)) * 0.08, f.y1 - 6, 6))
const TIPS = [...FINGERS.map((f) => c(f.x2, f.y2, f.r2 + 0.5)), c(160, 170, 7.5)]

const hands = (
  <g>
    <Silhouette shapes={handShapes(false)} />
    <Silhouette shapes={handShapes(true)} />
    <Lines>
      {/* palm side: palm lines, finger creases, a fingerprint */}
      <path d="M62 204C80 197 102 201 122 191M60 218C80 213 100 217 117 213M121 214C105 222 94 238 96 264" strokeWidth={1.5} />
      {FINGERS.map((f) => (
        <path key={f.id} d={`${crease(f, 0.36)}${crease(f, 0.7)}`} strokeOpacity={0.7} />
      ))}
      <path d="M137 214Q140 222 135 228" strokeOpacity={0.7} />
      <path d="M118.5 112a3.5 3.5 0 1 1 7 0M117 115a5 5 0 1 1 10 0M120.5 111.5a1.5 1.5 0 1 1 3 0" strokeWidth={0.9} />
      {/* back: knuckle wrinkles, tendons */}
      {FINGERS.map((f) => (
        <path key={`b-${f.id}`} d={`${crease(f, 0.45, true, -3)}${crease(f, 0.74, true, -2)}`} strokeOpacity={0.6} />
      ))}
      {FINGERS.map((f) => (
        <path key={`k-${f.id}`} d={`M${flip(f.x1) - 5} ${f.y1 - 4}Q${flip(f.x1)} ${f.y1 - 9} ${flip(f.x1) + 5} ${f.y1 - 4}`} />
      ))}
      <path d={`M${flip(68)} 186L${flip(74)} 246M${flip(86)} 184L${flip(86)} 248M${flip(101)} 186L${flip(98)} 248M${flip(118)} 190L${flip(110)} 248`} strokeOpacity={0.25} />
    </Lines>
    <g fill="#f8e1d6" stroke="var(--skin-line)" strokeWidth={1}>
      {[...NAILS, THUMB_NAIL].map((s, i) => {
        const [cx, cy, rx, ry, deg = 0] = (s as { e: number[] }).e
        return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${deg} ${cx} ${cy})`} />
      })}
    </g>
  </g>
)

export const HANDS: Scene = {
  id: 'hands',
  name: '手',
  blurb: '手心、手背、五个手指、指甲、虎口',
  box: [30, 84, 300, 224],
  art: hands,
  spots: [
    { id: 'palm', names: n('手心', '手掌', '书:掌心', '口:巴掌'), shape: e(91, 236, 22, 16) },
    { id: 'lines', names: n('掌纹', '口:手纹|shǒu wén'), shape: e(91, 207, 28, 12) },
    { id: 'back', names: n('手背'), shape: e(flip(91), 226, 26, 28) },
    { id: 'thumb', names: n('大拇指', '拇指'), shape: BOTH_THUMBS },
    { id: 'index', names: n('食指', '口:二拇指'), shape: fingerOf('index') },
    { id: 'middle', names: n('中指'), shape: fingerOf('middle') },
    { id: 'ring', names: n('无名指'), shape: fingerOf('ring') },
    { id: 'pinky', names: n('小拇指', '小指', '方:尾指|wěi zhǐ'), shape: fingerOf('pinky') },
    { id: 'fingers', names: n('手指', '口:手指头'), shape: [...FINGERS.map((f) => d(fingerPath(f))), ...THUMB.map(d)] },
    { id: 'tips', names: n('指尖', '口:手指尖|shǒu zhǐ jiān'), shape: TIPS },
    { id: 'print', names: n('指纹', '口:手印|shǒu yìn'), shape: c(122, 112, 4.5) },
    { id: 'nails', names: n('指甲'), shape: [...NAILS, THUMB_NAIL] },
    { id: 'knuckles', names: n('指关节', '口:骨节|gǔ jié', '关节|guān jié'), shape: KNUCKLES },
    { id: 'web', names: n('虎口'), shape: c(flip(128), 204, 8) },
    { id: 'wrist', names: n('手腕', '书:腕|wàn'), shape: [d(WRIST), d(limb(flip(90), 306, 21, flip(90), 262, 23))] },
  ],
}

// ---------- feet: 330 × 260. Left: a foot from the inside. Right: the sole. ----------

const LEG = limb(74, 0, 22, 74, 118, 16)
const FOOT = 'M56 112C52 148 42 178 44 198C46 214 64 220 84 216C104 212 120 198 140 202C160 206 178 216 198 214C214 212 218 198 208 190C192 176 160 170 140 162C118 152 102 138 92 116Z'
const SOLE = 'M246 100C240 126 244 146 254 164C262 180 252 204 250 226C250 248 292 252 298 232C304 210 310 176 312 140C313 118 308 100 296 90C280 78 254 82 246 100Z'
const TOES = [e(256, 70, 11, 15, -6), e(276, 64, 7.5, 10), e(291, 69, 7, 9, 8), e(303, 79, 6, 8, 16), e(311, 93, 5.5, 7, 26)]

const feet = (
  <g>
    <path d="M24 221L222 221" stroke="var(--line)" strokeWidth={3} strokeLinecap="round" />
    <Silhouette shapes={[d(LEG), d(FOOT)]} />
    <Silhouette shapes={[d(SOLE), ...TOES]} />
    <g fill="var(--skin-dark)" opacity={0.45}>
      <ellipse cx={278} cy={112} rx={22} ry={14} />
      <ellipse cx={274} cy={226} rx={17} ry={14} />
    </g>
    <Lines>
      <path d="M80 117a7 7 0 1 1 -2 13" strokeOpacity={0.7} />
      <path d="M58 58C56 88 54 104 57 118" strokeOpacity={0.6} />
      <path d="M186 188Q191 201 186 213" strokeOpacity={0.7} />
      <path d="M150 166C168 172 182 176 196 184" strokeOpacity={0.3} />
    </Lines>
    <ellipse cx={204} cy={195} rx={6} ry={3.6} transform="rotate(20 204 195)" fill="#f8e1d6" stroke="var(--skin-line)" strokeWidth={1} />
  </g>
)

export const FEET: Scene = {
  id: 'feet',
  name: '脚',
  blurb: '脚背、脚踝、脚后跟、脚心、大脚趾',
  box: [20, 10, 300, 236],
  art: feet,
  spots: [
    { id: 'instep', names: n('脚背', '脚面', '书:足背|zú bèi'), shape: e(148, 160, 44, 9, 33) },
    { id: 'ankle', names: n('脚踝', '口:脚脖子', '书:踝骨|huái gǔ'), shape: c(80, 124, 9) },
    { id: 'heel', names: n('脚后跟', '脚跟', '书:足跟|zú gēn'), shape: [e(58, 202, 15, 14), e(274, 228, 19, 15)] },
    { id: 'arch', names: n('脚弓', '书:足弓'), shape: e(112, 209, 24, 6) },
    { id: 'achilles', names: n('跟腱'), shape: e(57, 92, 5, 24) },
    { id: 'shin', names: n('小腿'), shape: d(LEG) },
    { id: 'bigtoe', names: n('大脚趾', '口:大脚趾头|dà jiǎo zhǐ tou'), shape: [e(198, 202, 14, 11), TOES[0]] },
    { id: 'toenail', names: n('脚指甲', '书:趾甲|zhǐ jiǎ'), shape: e(204, 195, 7, 4.5, 20) },
    { id: 'sole', names: n('脚底', '脚掌', '书:足底|zú dǐ', '口:脚底板|jiǎo dǐ bǎn'), shape: d(SOLE) },
    { id: 'centre', names: n('脚心', '书:足心|zú xīn'), shape: e(268, 170, 11, 20) },
    { id: 'ball', names: n('前脚掌'), shape: e(278, 112, 23, 15) },
    { id: 'toes', names: n('脚趾', '口:脚指头'), shape: TOES },
    { id: 'littletoe', names: n('小脚趾', '口:小脚趾头|xiǎo jiǎo zhǐ tou'), shape: TOES[4] },
  ],
}
