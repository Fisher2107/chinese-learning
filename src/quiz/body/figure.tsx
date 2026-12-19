import type { Scene, Shape } from '../types.ts'
import { Draw, Lines, Silhouette } from './Art.tsx'
import { c, cc, d, e, ee, limb, limbPair, mirror, n } from './geo.ts'

/** The whole body, front and back: 240 × 520, the middle at x = 120. */
const M = 120

const torsoLeft = 'M108 100C100 104 84 106 76 112C68 117 65 128 67 140C69 150 78 156 84 160C86 185 90 205 93 226C95 240 86 255 85 272C84 284 86 292 88 300L118 310'
const TORSO = `${torsoLeft}L122 310L152 300C154 292 156 284 155 272C154 255 145 240 147 226C150 205 154 185 156 160C162 156 171 150 173 140C175 128 172 117 164 112C156 106 140 104 132 100Z`

const UPPER_ARMS = limbPair(M, 78, 130, 12.5, 64, 212, 9.2)
const FOREARMS = limbPair(M, 64, 212, 9.2, 56, 290, 6.3)
const THUMBS = limbPair(M, 61, 300, 3.6, 64, 317, 3)
const THIGHS = limbPair(M, 104, 292, 19, 106, 392, 10.5)
const CALVES = limbPair(M, 106, 392, 10.8, 109, 474, 5.8)
const ANKLES = limbPair(M, 109, 474, 6, 104, 490, 8.5)
const NECK = limb(M, 70, 11.5, M, 104, 13)

const body = (feet: Shape[]): Shape[] => [
  d(NECK),
  d(TORSO),
  ...[...UPPER_ARMS, ...FOREARMS, ...THUMBS].map(d),
  ...ee(M, 54, 307, 9.5, 13, 6),
  ...ee(M, 52, 326, 7.5, 10, 6),
  ...[...THIGHS, ...CALVES].map(d),
  ...ee(M, 104.5, 420, 9, 21, -3),
  ...ANKLES.map(d),
  ...feet,
  ...ee(M, 95, 50, 4.5, 8.5),
  e(M, 47, 25, 31),
]

const SHORTS = 'M83 256C84 270 82 288 81 318L118 322L120 312L122 322L159 318C158 288 156 270 157 256Z'

function Shorts() {
  return <path d={SHORTS} fill="#5b7fa6" stroke="#3d5a7a" strokeWidth={2} strokeLinejoin="round" />
}

const FRONT_FEET = ee(M, 103, 494, 11, 10)
const BACK_FEET = ee(M, 106, 493, 8.5, 10)

const front = (
  <g>
    <Silhouette shapes={body(FRONT_FEET)} />
    {/* hair */}
    <path d="M95 48C92 24 106 15 120 15C134 15 148 24 145 48C142 36 134 29 126 30C118 31 110 27 104 32C99 36 96 42 95 48Z" fill="var(--hair)" />
    {/* face */}
    <g fill="var(--body-ink)">
      <circle cx={111} cy={48} r={2} />
      <circle cx={129} cy={48} r={2} />
    </g>
    <Lines>
      <path d="M106 42Q111 39 115 41M125 41Q129 39 134 42" />
      <path d="M120 51L117.5 59L121 59.5" />
      <path d="M113 65Q120 70 127 65" />
      {/* collarbones, chest, knees, elbows, fingers, toes */}
      <path d={`M108 110C100 113 92 112 84 116${mirror('M108 110C100 113 92 112 84 116', M)}`} />
      <path d="M95 156C103 166 113 167 118 160M145 156C137 166 127 167 122 160" />
      <path d="M100 397Q106 402 112 397M140 397Q134 402 128 397" />
      <path d="M60 214Q64 218 68 213M180 214Q176 218 172 213" />
      <path d="M48 328L48 334M52 329L52 335M56 328L56 334M192 328L192 334M188 329L188 335M184 328L184 334" />
      <path d="M96 498Q98 502 100 498M101 499Q103 503 105 499M144 498Q142 502 140 498M139 499Q137 503 135 499" />
      <path d="M100 244Q120 252 140 244" strokeOpacity={0.35} />
    </Lines>
    <ellipse cx={M} cy={226} rx={1.7} ry={2.8} fill="var(--skin-line)" />
    <Shorts />
  </g>
)

const back = (
  <g>
    <Silhouette shapes={body(BACK_FEET)} />
    {/* the back of the head is all hair */}
    <path d="M95 52C93 24 106 15 120 15C134 15 148 24 145 52C145 66 138 75 120 76C102 75 95 66 95 52Z" fill="var(--hair)" />
    <Lines>
      {/* spine, shoulder blades, dimples, elbows, back of the knees */}
      <path d="M120 108L120 248" strokeDasharray="3 4" />
      <path d="M92 134C100 131 108 135 110 141C108 154 104 164 98 168C94 158 92 146 92 134Z" />
      <path d={mirror('M92 134C100 131 108 135 110 141C108 154 104 164 98 168C94 158 92 146 92 134Z', M)} />
      <path d="M61 210Q64 206 67 210M179 210Q176 206 173 210" />
      <path d="M99 393Q106 389 113 393M141 393Q134 389 127 393" />
      <path d="M100 486Q106 482 112 486M140 486Q134 482 128 486" />
    </Lines>
    <g fill="var(--skin-line)">
      <circle cx={111} cy={250} r={1.8} />
      <circle cx={129} cy={250} r={1.8} />
    </g>
    <Shorts />
    <Lines color="#3d5a7a" width={1.6}>
      <path d="M120 264L120 312" />
      <path d="M87 310Q104 318 118 312M153 310Q136 318 122 312" />
    </Lines>
  </g>
)

const ARMS = [...UPPER_ARMS, ...FOREARMS].map(d)
const LEGS = [...THIGHS, ...CALVES].map(d)

export const FRONT: Scene = {
  id: 'front',
  name: '全身 · 正面',
  blurb: '头、脖子、肩膀、胸、肚子、胳膊、腿、脚',
  box: [20, 8, 200, 508],
  art: front,
  spots: [
    { id: 'head', names: n('头', '口:脑袋', '口:脑瓜子|nǎo guā zi'), shape: e(M, 47, 25, 31) },
    { id: 'hair', names: n('头发'), shape: d('M95 48C92 24 106 15 120 15C134 15 148 24 145 48C142 36 134 29 126 30C118 31 110 27 104 32C99 36 96 42 95 48Z') },
    { id: 'face', names: n('脸', '书:面部', '书:面孔'), shape: e(M, 56, 19, 20) },
    { id: 'ears', names: n('耳朵'), shape: ee(M, 95, 50, 5, 9) },
    { id: 'neck', names: n('脖子', '书:颈部|jǐng bù', '书:颈|jǐng'), shape: d(NECK) },
    { id: 'shoulders', names: n('肩膀', '肩', '书:肩部'), shape: cc(M, 76, 121, 10) },
    { id: 'collarbones', names: n('锁骨'), shape: ee(M, 97, 112, 12, 4.5, 8) },
    { id: 'chest', names: n('胸', '书:胸部', '口:胸脯', '口:胸口'), shape: e(M, 150, 31, 19) },
    { id: 'armpits', names: n('腋窝', '口:胳肢窝', '腋下'), shape: cc(M, 83, 154, 6) },
    { id: 'belly', names: n('肚子', '书:腹部', '肚皮'), shape: e(M, 206, 24, 20) },
    { id: 'navel', names: n('肚脐', '口:肚脐眼儿'), shape: c(M, 226, 4) },
    { id: 'waist', names: n('腰', '书:腰部'), shape: e(M, 236, 28, 7) },
    { id: 'lowerbelly', names: n('小腹', '口:小肚子', '书:下腹'), shape: e(M, 250, 22, 7) },
    { id: 'hips', names: n('胯', '书:髋部', '口:胯骨'), shape: ee(M, 87, 274, 7, 15) },
    { id: 'arms', names: n('胳膊', '书:手臂', '臂|bì'), shape: ARMS },
    { id: 'upperarms', names: n('上臂', '口:大胳膊', '口:大臂'), shape: UPPER_ARMS.map(d) },
    { id: 'forearms', names: n('前臂', '口:小胳膊', '口:小臂'), shape: FOREARMS.map(d) },
    { id: 'wrists', names: n('手腕', '口:手腕子', '方:手脖子'), shape: cc(M, 56, 290, 6.5) },
    { id: 'hands', names: n('手'), shape: ee(M, 54, 315, 11, 20, 6) },
    { id: 'legs', names: n('腿'), shape: LEGS },
    { id: 'thighs', names: n('大腿'), shape: THIGHS.map(d) },
    { id: 'knees', names: n('膝盖', '书:膝|xī', '方:波棱盖'), shape: cc(M, 106, 394, 10) },
    { id: 'shins', names: n('小腿'), shape: CALVES.map(d) },
    { id: 'ankles', names: n('脚踝', '口:脚脖子', '书:踝|huái'), shape: cc(M, 108, 478, 6) },
    { id: 'feet', names: n('脚', '书:足', '口:脚丫子'), shape: FRONT_FEET },
    { id: 'toes', names: n('脚趾', '口:脚指头'), shape: ee(M, 101, 500, 8, 4) },
  ],
}

export const BACK: Scene = {
  id: 'back',
  name: '全身 · 背面',
  blurb: '后脑勺、后背、腰、屁股、腿弯、脚后跟',
  box: [20, 8, 200, 508],
  art: back,
  spots: [
    { id: 'occiput', names: n('后脑勺', '口:后脑勺儿', '后脑'), shape: e(M, 44, 24, 26) },
    { id: 'nape', names: n('后脖颈', '口:脖颈子', '书:后颈', '书:颈后'), shape: e(M, 92, 11, 11) },
    { id: 'back', names: n('背', '口:后背', '书:背部', '脊背'), shape: e(M, 172, 30, 26) },
    { id: 'shoulderblades', names: n('肩胛骨', '口:琵琶骨'), shape: [d('M92 134C100 131 108 135 110 141C108 154 104 164 98 168C94 158 92 146 92 134Z'), d(mirror('M92 134C100 131 108 135 110 141C108 154 104 164 98 168C94 158 92 146 92 134Z', M))] },
    { id: 'spine', names: n('脊柱', '口:脊梁骨', '脊椎', '口:脊梁'), shape: d('M116 108L124 108L124 248L116 248Z') },
    { id: 'lowerback', names: n('腰', '口:后腰', '书:腰部'), shape: e(M, 232, 27, 10) },
    { id: 'dimples', names: n('腰窝'), shape: cc(M, 111, 250, 4.5) },
    { id: 'buttocks', names: n('屁股', '书:臀部', '书:臀|tún'), shape: e(M, 288, 35, 24) },
    { id: 'elbows', names: n('胳膊肘', '手肘', '书:肘|zhǒu', '口:胳膊肘儿'), shape: cc(M, 64, 212, 8) },
    { id: 'kneepits', names: n('腘窝', '口:腿弯', '口:膝盖窝'), shape: ee(M, 106, 392, 9, 7) },
    { id: 'calves', names: n('小腿肚', '口:腿肚子', '口:小腿肚子'), shape: ee(M, 104.5, 420, 9.5, 22, -3) },
    { id: 'heels', names: n('脚后跟', '脚跟', '书:足跟'), shape: BACK_FEET },
    { id: 'shoulders', names: n('肩膀', '肩', '书:肩部'), shape: cc(M, 76, 121, 10) },
    { id: 'thighs', names: n('大腿'), shape: THIGHS.map(d) },
  ],
}
