import type { Scene, Shape } from '../types.ts'
import { Lines } from './Art.tsx'
import { c, d, e, ee, limb, limbPair, mirror, n } from './geo.ts'

const M = 120

// ---------- what's inside: 240 × 400 ----------

const TORSO =
  'M106 104C98 108 76 112 64 122C54 132 54 150 58 170C62 200 66 240 70 270C72 300 66 340 70 384L170 384C174 340 168 300 170 270C174 240 178 200 182 170C186 150 186 132 176 122C164 112 142 108 134 104Z'
const BRAIN = 'M98 44C94 28 106 16 120 17C134 16 146 28 142 44C143 54 134 60 120 59C106 60 97 54 98 44Z'
const TRACHEA = 'M116 86L124 86L124 150L116 150Z'
const GULLET = 'M124 88L130 88C130 140 138 190 150 206L144 212C132 192 124 140 124 88Z'
const LUNG_R = 'M113 140C96 133 76 146 72 172C68 200 70 222 78 232C92 236 106 230 112 222C114 196 117 160 113 140Z'
const LUNG_L = 'M127 140C144 133 164 146 168 172C172 200 170 222 162 232C150 236 140 232 134 226C140 214 138 200 130 196C130 176 131 156 127 140Z'
const HEART = 'M117 186C125 177 140 179 143 191C145 205 135 218 124 227C115 219 107 207 109 196C110 190 113 188 117 186Z'
const LIVER = 'M70 241C90 232 142 232 154 243C146 257 126 263 106 265C90 267 76 263 70 251Z'
const STOMACH = 'M140 245C150 236 170 238 174 253C178 269 168 283 152 285C140 287 128 283 121 277C130 273 140 271 146 263C148 255 145 251 140 245Z'
const PANCREAS = 'M104 286C118 279 150 283 168 276C171 283 158 291 140 293C124 295 110 293 104 286Z'
const SMALL = 'M96 334C94 312 108 302 122 304C138 302 152 312 150 334C150 352 136 360 122 360C108 360 96 352 96 334Z'
const LARGE = 'M88 366L88 306Q88 300 94 300L152 300Q158 300 158 306L158 352Q158 364 146 368L128 370'
const BLADDER = 'M108 374C108 366 114 364 122 364C130 364 136 366 136 374C136 382 130 386 122 386C114 386 108 382 108 374Z'
const DIAPHRAGM = 'M66 238C92 222 150 222 176 238'

const organs = (
  <g>
    <path d={TORSO} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2.2} opacity={0.55} />
    <path d={limb(M, 80, 12, M, 108, 15)} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2.2} opacity={0.55} />
    <ellipse cx={M} cy={44} rx={30} ry={36} fill="var(--skin)" stroke="var(--skin-line)" strokeWidth={2.2} opacity={0.55} />
    <g stroke="var(--organ-line)" strokeWidth={1.4} strokeLinejoin="round">
      <path d={BRAIN} fill="#f1b3b8" />
      <path d="M120 18L120 58M104 30q6 4 2 10t4 10M136 30q-6 4 -2 10t-4 10M110 22q4 5 0 9M130 22q-4 5 0 9" fill="none" strokeOpacity={0.6} />
      <path d={GULLET} fill="#e7a08c" />
      <path d={TRACHEA} fill="#d9e1e4" />
      <path d="M116 94h8M116 102h8M116 110h8M116 118h8M116 126h8M116 134h8M116 142h8" fill="none" strokeOpacity={0.5} />
      <path d="M116 150L108 160M124 150L132 160" fill="none" stroke="#b8c4c8" strokeWidth={5} strokeLinecap="round" />
      <path d={LUNG_R} fill="#f3a9a9" />
      <path d={LUNG_L} fill="#f3a9a9" />
      <path d={HEART} fill="#d64f4a" />
      <path d={DIAPHRAGM} fill="none" stroke="#c4806f" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={176} cy={252} rx={7} ry={14} transform="rotate(15 176 252)" fill="#8f3c5c" />
      <ellipse cx={88} cy={284} rx={9} ry={14} transform="rotate(-10 88 284)" fill="#a5463f" />
      <ellipse cx={156} cy={288} rx={9} ry={14} transform="rotate(10 156 288)" fill="#a5463f" />
      <path d={PANCREAS} fill="#f2c986" />
      <path d={LIVER} fill="#9c3f35" />
      <ellipse cx={104} cy={266} rx={6} ry={9} transform="rotate(-20 104 266)" fill="#73ad5b" />
      <path d={STOMACH} fill="#eea48e" />
      <path d={LARGE} fill="none" stroke="var(--organ-line)" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <path d={LARGE} fill="none" stroke="#cf9670" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      <path d={limb(90, 368, 3, 99, 380, 2)} fill="#cf9670" />
      <path d={SMALL} fill="#f3b8a0" />
      <path d="M104 320q8 -8 16 0t16 0M102 334q10 -8 20 0t20 0M104 348q8 -8 16 0t16 0" fill="none" strokeOpacity={0.55} />
      <path d={BLADDER} fill="#f0d27a" />
    </g>
  </g>
)

export const ORGANS: Scene = {
  id: 'organs',
  name: '内脏',
  blurb: '心、肝、脾、肺、肾、胃、肠子',
  box: [50, 6, 140, 386],
  art: organs,
  spots: [
    { id: 'brain', names: n('大脑', '脑', '口:脑子'), shape: d(BRAIN) },
    { id: 'trachea', names: n('气管'), shape: d(TRACHEA) },
    { id: 'gullet', names: n('食道', '书:食管'), shape: e(129, 115, 4.5, 24) },
    { id: 'lungs', names: n('肺', '书:肺部|fèi bù'), shape: [d(LUNG_R), d(LUNG_L)] },
    { id: 'heart', names: n('心脏', '心'), shape: d(HEART) },
    { id: 'diaphragm', names: n('横膈膜', '书:膈肌'), shape: e(M, 232, 54, 5) },
    { id: 'liver', names: n('肝', '书:肝脏'), shape: d(LIVER) },
    { id: 'gallbladder', names: n('胆', '书:胆囊'), shape: e(104, 266, 6, 9, -20) },
    { id: 'stomach', names: n('胃', '口:胃口|wèi kǒu'), shape: d(STOMACH) },
    { id: 'spleen', names: n('脾', '书:脾脏'), shape: e(178, 250, 6, 13, 15) },
    { id: 'pancreas', names: n('胰腺', '胰|yí'), shape: d(PANCREAS) },
    { id: 'kidneys', names: n('肾', '书:肾脏', '口:腰子'), shape: [e(84, 284, 7, 12, -10), e(160, 288, 7, 12, 10)] },
    { id: 'small', names: n('小肠'), shape: d(SMALL) },
    { id: 'large', names: n('大肠', '书:结肠'), shape: [e(88, 334, 9, 34), e(123, 300, 36, 8), e(158, 330, 9, 32)] },
    { id: 'appendix', names: n('阑尾', '口:盲肠'), shape: e(95, 375, 6, 8, -40) },
    { id: 'bladder', names: n('膀胱'), shape: d(BLADDER) },
  ],
}

// ---------- the skeleton: 240 × 520 ----------

const SKULL = 'M96 40C96 18 108 10 120 10C132 10 144 18 144 40C144 52 140 60 136 64L104 64C100 60 96 52 96 40Z'
const JAW = 'M102 60C102 74 110 82 120 82C130 82 138 74 138 60L132 62C131 70 126 75 120 75C114 75 109 70 108 62Z'
const STERNUM = 'M115 116L125 116L124 182L120 190L116 182Z'
const PELVIS = 'M120 272C104 264 84 264 78 280C74 296 86 310 100 316L108 328L120 322L132 328L140 316C154 310 166 296 162 280C156 264 136 264 120 272Z'
const COCCYX = 'M115 304L125 304L120 322Z'

const RIBS = Array.from({ length: 7 }, (_, i) => {
  const y = 122 + i * 10
  const w = 22 + Math.min(i, 4) * 3.5 - Math.max(0, i - 4) * 1.5
  return `M118 ${y}C${118 - w * 0.6} ${y - 6} ${118 - w * 1.3} ${y + 2} ${118 - w * 1.35} ${y + 14}C${118 - w * 1.3} ${y + 22} ${118 - w * 1.05} ${y + 26} ${118 - w * 0.7} ${y + 26}`
})
const RIB_PATH = RIBS.join('') + RIBS.map((r) => mirror(r, M)).join('')

const HUMERI = limbPair(M, 80, 124, 5.5, 66, 208, 4.2)
const RADII = limbPair(M, 61, 214, 3.2, 52, 286, 3)
const ULNAE = limbPair(M, 69, 214, 3.4, 61, 288, 2.6)
const FEMURS = limbPair(M, 98, 312, 6.4, 104, 390, 5)
const TIBIAE = limbPair(M, 104, 402, 5.4, 107, 476, 3.8)
const FIBULAE = limbPair(M, 94, 404, 2.5, 98, 474, 2.3)
const CLAVICLES = limbPair(M, 117, 112, 3.4, 80, 117, 3)

function Bones({ shapes }: { shapes: Shape[] }) {
  return (
    <g fill="var(--bone)" stroke="var(--bone-line)" strokeWidth={1.4} strokeLinejoin="round">
      {shapes.map((s, i) => {
        if ('c' in s) return <circle key={i} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} />
        if ('e' in s) return <ellipse key={i} cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} transform={s.e[4] ? `rotate(${s.e[4]} ${s.e[0]} ${s.e[1]})` : undefined} />
        return <path key={i} d={s.d} />
      })}
    </g>
  )
}

const VERTEBRAE = Array.from({ length: 19 }, (_, i) => {
  const y = 84 + i * 10.4
  const w = i < 5 ? 4.5 : i < 14 ? 5.5 : 7.5
  return d(`M${M - w} ${y}L${M + w} ${y}L${M + w} ${y + 7.6}L${M - w} ${y + 7.6}Z`)
})

const skeleton = (
  <g>
    <Bones shapes={VERTEBRAE} />
    <g fill="none" strokeLinecap="round">
      <path d={RIB_PATH} stroke="var(--bone-line)" strokeWidth={6.4} />
      <path d={RIB_PATH} stroke="var(--bone)" strokeWidth={4} />
    </g>
    <Bones
      shapes={[
        d(SKULL),
        d(JAW),
        d(STERNUM),
        ...CLAVICLES.map(d),
        ...HUMERI.map(d),
        ...[...ULNAE, ...RADII].map(d),
        d(PELVIS),
        ...FEMURS.map(d),
        ...ee(M, 95, 300, 6.5, 6.5),
        ...[...FIBULAE, ...TIBIAE].map(d),
        ...ee(M, 104, 393, 7.5, 6),
        ...ee(M, 105, 393, 5, 6),
        ...ee(M, 80, 124, 7, 7),
        ...ee(M, 66, 210, 6.5, 5),
        ...ee(M, 57, 296, 7, 6),
        ...ee(M, 103, 494, 11, 7),
        ...ee(M, 106, 480, 5.5, 4.5),
      ]}
    />
    {/* skull holes, the pelvis's openings, fingers and toes */}
    <g fill="#5c5446">
      <ellipse cx={110} cy={42} rx={6} ry={7} />
      <ellipse cx={130} cy={42} rx={6} ry={7} />
      <path d="M120 50L116 58L124 58Z" />
      <ellipse cx={104} cy={308} rx={5} ry={7} opacity={0.6} />
      <ellipse cx={136} cy={308} rx={5} ry={7} opacity={0.6} />
    </g>
    <Bones shapes={[d(COCCYX)]} />
    <Lines color="var(--bone-line)" width={0.9}>
      <path d="M108 64L132 64M110 64L110 70M115 64L115 71M120 64L120 71M125 64L125 71M130 64L130 70" />
    </Lines>
    <g stroke="var(--bone-line)" strokeWidth={4.2} strokeLinecap="round" fill="none">
      <path d="M52 302L48 324M56 304L54 328M60 304L60 327M64 302L66 322" />
      <path d={mirror('M52 302L48 324M56 304L54 328M60 304L60 327M64 302L66 322', M)} />
      <path d="M96 499L95 506M101 501L100 508M106 501L106 508M111 500L112 506" />
      <path d={mirror('M96 499L95 506M101 501L100 508M106 501L106 508M111 500L112 506', M)} />
    </g>
    <g stroke="var(--bone)" strokeWidth={2.4} strokeLinecap="round" fill="none">
      <path d="M52 302L48 324M56 304L54 328M60 304L60 327M64 302L66 322" />
      <path d={mirror('M52 302L48 324M56 304L54 328M60 304L60 327M64 302L66 322', M)} />
      <path d="M96 499L95 506M101 501L100 508M106 501L106 508M111 500L112 506" />
      <path d={mirror('M96 499L95 506M101 501L100 508M106 501L106 508M111 500L112 506', M)} />
    </g>
  </g>
)

export const SKELETON: Scene = {
  id: 'skeleton',
  name: '骨头',
  blurb: '头骨、锁骨、肋骨、脊椎、骨盆、膝盖骨',
  box: [26, 4, 188, 512],
  art: skeleton,
  spots: [
    { id: 'skull', names: n('头骨', '书:颅骨', '头盖骨|tóu gài gǔ'), shape: d(SKULL) },
    { id: 'jaw', names: n('下颌骨', '口:下巴骨'), shape: d(JAW) },
    { id: 'neck', names: n('颈椎'), shape: d('M114 82L126 82L126 108L114 108Z') },
    { id: 'clavicles', names: n('锁骨'), shape: CLAVICLES.map(d) },
    { id: 'sternum', names: n('胸骨'), shape: d(STERNUM) },
    { id: 'ribs', names: n('肋骨', '口:肋巴骨'), shape: ee(M, 94, 152, 15, 36) },
    { id: 'spine', names: n('脊椎', '脊柱', '口:脊梁骨'), shape: d('M112 192L128 192L128 270L112 270Z') },
    { id: 'pelvis', names: n('骨盆', '书:髋骨', '口:胯骨'), shape: d(PELVIS) },
    { id: 'coccyx', names: n('尾骨', '口:尾巴骨'), shape: c(M, 314, 6) },
    { id: 'humerus', names: n('肱骨', '口:上臂骨|shàng bì gǔ'), shape: HUMERI.map(d) },
    { id: 'radius', names: n('桡骨'), shape: RADII.map(d) },
    { id: 'ulna', names: n('尺骨'), shape: ULNAE.map(d) },
    { id: 'fingers', names: n('指骨', '口:手指骨|shǒu zhǐ gǔ'), shape: ee(M, 57, 316, 10, 14) },
    { id: 'femur', names: n('股骨', '口:大腿骨'), shape: FEMURS.map(d) },
    { id: 'patella', names: n('髌骨', '口:膝盖骨'), shape: ee(M, 105, 393, 6, 7) },
    { id: 'tibia', names: n('胫骨', '口:迎面骨'), shape: TIBIAE.map(d) },
    { id: 'fibula', names: n('腓骨'), shape: FIBULAE.map(d) },
  ],
}

