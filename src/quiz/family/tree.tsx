import type { ReactNode } from 'react'
import type { Name, Scene, Spot } from '../types.ts'

export type Age = 'elder' | 'old' | 'mid' | 'young' | 'kid'

export interface Person {
  /** the spot this person belongs to; two people can share one (both 连襟) */
  spot?: string
  x: number
  y: number
  g: 'm' | 'f'
  age: Age
  /** shown under them: for 我 and the people a picture doesn't ask about */
  label?: string
  me?: boolean
  /** pick another face from the ones for their age */
  look?: number
}

export interface Tree {
  id: string
  name: string
  blurb: string
  w: number
  h: number
  people: Record<string, Person>
  couples: [string, string][]
  kids: { of: [string, string]; kids: string[] }[]
  /** what each spot is called, and how it's related to 我 */
  spots: Record<string, { names: Name[]; hint: string }>
}

/** Every face is a circle this big; a picture is about as wide as a phone, so 1 unit ≈ 1 px. */
export const R = 22

// ---------- faces: drawn in a circle of radius 50, then scaled down ----------

const OUT = '#4b3427'
const SKIN = '#f8dcc2'
const SHADE = '#ecbf9c'
const NOSE = '#e8877b'
const CHEEK = '#f4a49a'
const SHIRT_WHITE = '#fffaf0'

const HAIR = { dark: '#3d2a21', brown: '#7a4a2e', blond: '#deb04f', auburn: '#9a4b2c', grey: '#b3aca3', white: '#f3efe8' }
const CLOTH = { mustard: '#d9a441', cocoa: '#6f4b3a', cream: '#f3ecdf', rust: '#c66a3d', olive: '#8e8a4d', plum: '#8a5a6e', slate: '#5b6b73', rose: '#d9938b' }

type HairStyle = 'side' | 'crew' | 'quiff' | 'curly' | 'bald' | 'spiky' | 'bob' | 'long' | 'pony' | 'bun' | 'curls' | 'pigtails'
type Collar = 'shirt' | 'bow' | 'round' | 'vneck' | 'pearls' | 'stripe'

interface Look {
  hair: HairStyle
  color: string
  shirt: string
  collar: Collar
  glasses?: boolean
  mustache?: boolean
  beard?: boolean
  earrings?: boolean
  cap?: string
  freckles?: boolean
  wrinkles?: boolean
}

/** A few faces for each age, so a family doesn't look like clones. */
const LOOKS: Record<`${'m' | 'f'}-${Age}`, Look[]> = {
  'm-elder': [
    { hair: 'bald', color: HAIR.white, shirt: CLOTH.cocoa, collar: 'bow', glasses: true, mustache: true, wrinkles: true },
    { hair: 'bald', color: HAIR.white, shirt: CLOTH.slate, collar: 'shirt', beard: true, wrinkles: true },
  ],
  'f-elder': [
    { hair: 'curls', color: HAIR.white, shirt: CLOTH.plum, collar: 'pearls', wrinkles: true },
    { hair: 'bun', color: HAIR.white, shirt: CLOTH.cream, collar: 'round', glasses: true, wrinkles: true },
  ],
  'm-old': [
    { hair: 'bald', color: HAIR.grey, shirt: CLOTH.cocoa, collar: 'shirt', cap: CLOTH.mustard, wrinkles: true },
    { hair: 'side', color: HAIR.grey, shirt: CLOTH.olive, collar: 'vneck', glasses: true, wrinkles: true },
    { hair: 'crew', color: HAIR.grey, shirt: CLOTH.slate, collar: 'shirt', mustache: true, wrinkles: true },
  ],
  'f-old': [
    { hair: 'bun', color: HAIR.grey, shirt: CLOTH.mustard, collar: 'pearls', glasses: true, wrinkles: true },
    { hair: 'curls', color: HAIR.grey, shirt: CLOTH.rose, collar: 'round', earrings: true, wrinkles: true },
    { hair: 'bob', color: HAIR.grey, shirt: CLOTH.plum, collar: 'round', glasses: true, wrinkles: true },
  ],
  'm-mid': [
    { hair: 'side', color: HAIR.dark, shirt: CLOTH.mustard, collar: 'shirt' },
    { hair: 'crew', color: HAIR.brown, shirt: CLOTH.cocoa, collar: 'shirt', beard: true },
    { hair: 'quiff', color: HAIR.dark, shirt: CLOTH.slate, collar: 'vneck', glasses: true },
    { hair: 'curly', color: HAIR.dark, shirt: CLOTH.olive, collar: 'round' },
  ],
  'f-mid': [
    { hair: 'bob', color: HAIR.dark, shirt: CLOTH.cream, collar: 'round', earrings: true },
    { hair: 'long', color: HAIR.brown, shirt: CLOTH.rust, collar: 'vneck', earrings: true },
    { hair: 'bob', color: HAIR.auburn, shirt: CLOTH.mustard, collar: 'pearls' },
    { hair: 'long', color: HAIR.dark, shirt: CLOTH.plum, collar: 'round', glasses: true, earrings: true },
  ],
  'm-young': [
    { hair: 'quiff', color: HAIR.blond, shirt: CLOTH.cocoa, collar: 'round' },
    { hair: 'curly', color: HAIR.brown, shirt: CLOTH.mustard, collar: 'shirt' },
    { hair: 'side', color: HAIR.dark, shirt: CLOTH.cocoa, collar: 'stripe' },
    { hair: 'crew', color: HAIR.auburn, shirt: CLOTH.slate, collar: 'round' },
  ],
  'f-young': [
    { hair: 'pony', color: HAIR.brown, shirt: CLOTH.mustard, collar: 'shirt' },
    { hair: 'long', color: HAIR.blond, shirt: CLOTH.cream, collar: 'round' },
    { hair: 'bob', color: HAIR.dark, shirt: CLOTH.rose, collar: 'round' },
    { hair: 'pony', color: HAIR.auburn, shirt: CLOTH.olive, collar: 'vneck' },
  ],
  'm-kid': [
    { hair: 'spiky', color: HAIR.brown, shirt: CLOTH.cocoa, collar: 'stripe', freckles: true },
    { hair: 'crew', color: HAIR.blond, shirt: CLOTH.slate, collar: 'shirt', freckles: true },
  ],
  'f-kid': [
    { hair: 'pigtails', color: HAIR.dark, shirt: CLOTH.mustard, collar: 'round', freckles: true },
    { hair: 'pigtails', color: HAIR.blond, shirt: CLOTH.rose, collar: 'shirt' },
  ],
}

const FRONT: Partial<Record<HairStyle, string>> = {
  side: 'M-24 -6C-27 -26 -14 -38 2 -37C18 -37 28 -27 24 -6C22 -16 18 -22 12 -24C4 -20 -8 -21 -16 -19C-20 -16 -22 -12 -24 -6Z',
  crew: 'M-23.5 -10C-25 -30 -12 -37 0 -37C12 -37 25 -30 23.5 -10C21 -19 14 -24 0 -24C-14 -24 -21 -19 -23.5 -10Z',
  quiff: 'M-24 -6C-27 -24 -18 -35 -6 -36C0 -45 18 -46 24 -34C28 -26 27 -14 24 -6C22 -16 18 -22 10 -24C2 -22 -10 -22 -17 -18C-21 -15 -23 -11 -24 -6Z',
  curly: 'M-23.5 -10C-25 -30 -12 -37 0 -37C12 -37 25 -30 23.5 -10C21 -19 14 -24 0 -24C-14 -24 -21 -19 -23.5 -10Z',
  spiky: 'M-23 -8L-26 -22L-18 -24L-17 -36L-8 -30L-2 -42L4 -31L13 -39L15 -28L25 -27L23 -8C20 -18 12 -23 0 -23C-12 -23 -20 -18 -23 -8Z',
  bob: 'M-24 -2C-27 -26 -12 -38 4 -37C20 -36 28 -24 24 -2C21 -14 16 -22 8 -25C2 -16 -10 -12 -24 -2Z',
  long: 'M-24 0C-27 -26 -12 -38 0 -38C12 -38 27 -26 24 0C21 -14 11 -24 0 -27C-11 -24 -21 -14 -24 0Z',
  pony: 'M-24 -2C-27 -26 -12 -38 4 -37C20 -36 28 -24 24 -2C21 -14 16 -22 8 -25C2 -16 -10 -12 -24 -2Z',
  bun: 'M-24 -4C-26 -26 -12 -36 0 -36C12 -36 26 -26 24 -4C21 -18 12 -25 0 -26C-12 -25 -21 -18 -24 -4Z',
  pigtails: 'M-24 -2C-27 -26 -12 -38 4 -37C20 -36 28 -24 24 -2C21 -14 16 -22 8 -25C2 -16 -10 -12 -24 -2Z',
}
const CURLY_BUMPS: [number, number, number][] = [
  [-20, -20, 7],
  [-14, -29, 7],
  [-5, -34, 7],
  [5, -34, 7],
  [14, -30, 7],
  [20, -22, 7],
]
const TUFTS = 'M-25 -2C-28 -10 -26 -18 -21 -21C-19 -14 -19 -8 -20 -1ZM25 -2C28 -10 26 -18 21 -21C19 -14 19 -8 20 -1Z'
const CURLS_BACK: [number, number][] = [
  [-25, -4],
  [-27, -15],
  [-22, -27],
  [-12, -35],
  [0, -38],
  [12, -35],
  [22, -27],
  [27, -15],
  [25, -4],
]
const CURLS_FRONT: [number, number, number][] = [
  [-15, -27, 7],
  [-5, -31, 7.5],
  [6, -31, 7.5],
  [16, -26, 6.5],
]

/** Hair behind the head: long hair, a bob, a bun, a ponytail, pigtails, granny curls. */
function BackHair({ k }: { k: Look }) {
  const f = { fill: k.color, stroke: OUT, strokeWidth: 1.6 }
  switch (k.hair) {
    case 'bob':
      return <path d="M-30 12C-34 -12 -26 -40 0 -40C26 -40 34 -12 30 12C27 17 20 17 17 11L-17 11C-20 17 -27 17 -30 12Z" {...f} />
    case 'long':
      return <path d="M-30 34C-36 4 -32 -40 0 -40C32 -40 36 4 30 34C24 38 16 36 14 30L-14 30C-16 36 -24 38 -30 34Z" {...f} />
    case 'pony':
      return (
        <g>
          <path d="M16 -28C36 -34 44 -8 34 14C31 0 27 -12 18 -16Z" {...f} />
          <ellipse cx={0} cy={-14} rx={25} ry={24} {...f} />
          <circle cx={19} cy={-26} r={4} fill={CLOTH.rust} stroke={OUT} strokeWidth={1.2} />
        </g>
      )
    case 'pigtails':
      return (
        <g>
          <ellipse cx={-30} cy={-2} rx={8} ry={10} {...f} />
          <ellipse cx={30} cy={-2} rx={8} ry={10} {...f} />
          <ellipse cx={0} cy={-14} rx={25} ry={24} {...f} />
          <circle cx={-24} cy={-9} r={3} fill={CLOTH.rust} stroke={OUT} strokeWidth={1} />
          <circle cx={24} cy={-9} r={3} fill={CLOTH.rust} stroke={OUT} strokeWidth={1} />
        </g>
      )
    case 'bun':
      return <circle cx={0} cy={-38} r={10} {...f} />
    case 'curls':
      return (
        <g>
          {CURLS_BACK.map(([x, y]) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r={8.5} {...f} />
          ))}
        </g>
      )
    default:
      return null
  }
}

function FrontHair({ k }: { k: Look }) {
  const f = { fill: k.color, stroke: OUT, strokeWidth: 1.6, strokeLinejoin: 'round' as const }
  if (k.hair === 'bald') {
    return (
      <g>
        <path d={TUFTS} {...f} />
        {!k.cap && <path d="M-11 -28Q-4 -31 3 -30" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={2.5} strokeLinecap="round" />}
      </g>
    )
  }
  if (k.hair === 'curls') {
    return (
      <g>
        {CURLS_FRONT.map(([x, y, r]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r={r} {...f} />
        ))}
      </g>
    )
  }
  return (
    <g>
      {k.hair === 'curly' && CURLY_BUMPS.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} {...f} />)}
      <path d={FRONT[k.hair]} {...f} stroke={k.hair === 'curly' ? 'none' : OUT} />
    </g>
  )
}

function Clothes({ k }: { k: Look }) {
  const white = { fill: SHIRT_WHITE, stroke: OUT, strokeWidth: 1.2, strokeLinejoin: 'round' as const }
  return (
    <g>
      <path d="M-46 74C-46 42 -28 27 0 27C28 27 46 42 46 74Z" fill={k.shirt} stroke={OUT} strokeWidth={1.8} />
      {k.collar === 'stripe' && <path d="M-46 41H46M-46 50H46" stroke={CLOTH.cream} strokeWidth={4} />}
      {(k.collar === 'shirt' || k.collar === 'bow') && (
        <g>
          <path d="M-10 27L0 44L10 27Z" fill={SHIRT_WHITE} />
          <path d="M-11 26L-1 38L-14 36Z" {...white} />
          <path d="M11 26L1 38L14 36Z" {...white} />
        </g>
      )}
      {k.collar === 'bow' && (
        <g fill={CLOTH.rust} stroke={OUT} strokeWidth={1}>
          <path d="M0 35L-8 30L-8 40ZM0 35L8 30L8 40Z" />
          <circle cx={0} cy={35} r={2.2} />
        </g>
      )}
      {(k.collar === 'round' || k.collar === 'pearls' || k.collar === 'stripe') && <path d="M-11 27Q0 38 11 27Z" fill={SHADE} />}
      {k.collar === 'vneck' && <path d="M-10 27L0 41L10 27Z" fill={SHADE} />}
      {k.collar === 'pearls' &&
        (
          [
            [-9, 30.5],
            [-4.6, 32.6],
            [0, 33.3],
            [4.6, 32.6],
            [9, 30.5],
          ] as const
        ).map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.2} fill={SHIRT_WHITE} stroke={OUT} strokeWidth={0.8} />)}
    </g>
  )
}

function Face({ k, g, age }: { k: Look; g: 'm' | 'f'; age: Age }) {
  const line = { fill: 'none', stroke: OUT, strokeLinecap: 'round' as const }
  const brow = k.hair === 'bald' || k.color === HAIR.white || k.color === HAIR.grey ? '#8d7f73' : k.color
  return (
    <g>
      {/* eyes: big and round, looking a little to the side */}
      {[-9, 9].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-8} rx={6} ry={7.5} fill="#fff" stroke={OUT} strokeWidth={1.3} />
          <ellipse cx={x + 0.6} cy={-6.6} rx={3.6} ry={4.6} fill="#3a2418" />
          <circle cx={x + 2} cy={-8.6} r={1.4} fill="#fff" />
        </g>
      ))}
      <path d="M-14 -18Q-9 -21.5 -4 -18.5M4 -18.5Q9 -21.5 14 -18" {...line} stroke={brow} strokeWidth={2.4} />
      {k.wrinkles && <path d="M-17.5 -9L-21 -11M-17.5 -6L-21 -5M17.5 -9L21 -11M17.5 -6L21 -5" {...line} stroke="#c58e72" strokeWidth={1.1} />}
      {/* cheeks, nose, freckles */}
      <circle cx={-14} cy={3} r={4.2} fill={CHEEK} opacity={0.6} />
      <circle cx={14} cy={3} r={4.2} fill={CHEEK} opacity={0.6} />
      {k.freckles &&
        [-1, 1].map((s) => (
          <g key={s} fill="#c97a5a">
            <circle cx={s * 12} cy={1} r={0.9} />
            <circle cx={s * 15.5} cy={0.5} r={0.9} />
            <circle cx={s * 14} cy={-1.8} r={0.9} />
          </g>
        ))}
      {k.beard && <path d="M-22 -4C-22 10 -14 22 0 23C14 22 22 10 22 -4C18 6 12 10 6 11C3 8 -3 8 -6 11C-12 10 -18 6 -22 -4Z" fill={k.color} stroke={OUT} strokeWidth={1.4} />}
      {/* a smile: a grin for kids, lipstick red for women */}
      <path d={age === 'kid' ? 'M-7 8Q0 17 7 8Z' : 'M-6 9Q0 15 6 9Z'} fill={g === 'f' ? '#c9554d' : '#a8463c'} stroke={OUT} strokeWidth={1.1} strokeLinejoin="round" />
      <ellipse cx={0} cy={2} rx={4.2} ry={3.4} fill={NOSE} />
      {k.mustache && <path d="M0 5.5C-4 4 -11 5 -13 9C-9 8 -4 9 0 7.5C4 9 9 8 13 9C11 5 4 4 0 5.5Z" fill={k.color === HAIR.white ? '#e9e3da' : k.color} stroke={OUT} strokeWidth={1} />}
      {k.glasses && (
        <g {...line} strokeWidth={1.8}>
          <circle cx={-9} cy={-8} r={7.8} fill="#fff" fillOpacity={0.12} />
          <circle cx={9} cy={-8} r={7.8} fill="#fff" fillOpacity={0.12} />
          <path d="M-1.4 -9Q0 -11 1.4 -9M-16.8 -9L-23 -10M16.8 -9L23 -10" />
        </g>
      )}
    </g>
  )
}

/** A portrait in a teal circle, like a family-tree poster. */
function Avatar({ p, look, clip }: { p: Person; look: Look; clip: string }) {
  const k = look
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${R / 50})`} data-nospot={p.spot ? undefined : ''}>
      <circle r={50} fill="var(--fam-disc)" />
      <g clipPath={`url(#${clip})`}>
        <Clothes k={k} />
        <BackHair k={k} />
        <path d="M-7 10L-7 29L7 29L7 10Z" fill={SHADE} />
        <ellipse cx={-23} cy={-4} rx={4.6} ry={6.2} fill={SKIN} stroke={OUT} strokeWidth={1.3} />
        <ellipse cx={23} cy={-4} rx={4.6} ry={6.2} fill={SKIN} stroke={OUT} strokeWidth={1.3} />
        {k.earrings && (
          <g fill="#f2c14e" stroke={OUT} strokeWidth={0.8}>
            <circle cx={-23} cy={4} r={2.6} />
            <circle cx={23} cy={4} r={2.6} />
          </g>
        )}
        <ellipse cx={0} cy={-8} rx={23} ry={25} fill={SKIN} stroke={OUT} strokeWidth={1.4} />
        <Face k={k} g={p.g} age={p.age} />
        <FrontHair k={k} />
        {k.cap && (
          <g stroke={OUT} strokeWidth={1.4} strokeLinejoin="round">
            <path d="M-26 -12C-28 -32 -10 -42 6 -40C22 -39 30 -30 27 -16C34 -15 37 -11 33 -9C22 -10 4 -14 -26 -12Z" fill={k.cap} />
            <path d="M-24 -16C-10 -19 10 -19 26 -16" fill="none" strokeWidth={1.1} />
          </g>
        )}
      </g>
      <circle r={50} fill="none" stroke="var(--fam-line)" strokeWidth={4} />
    </g>
  )
}

/** Brown elbow lines: across between a couple, then down and along to each child. */
function Links({ t }: { t: Tree }) {
  const P = t.people
  const lines: string[] = []
  for (const [a, b] of t.couples) {
    const [l, r] = [P[a], P[b]].sort((p, q) => p.x - q.x)
    lines.push(`M${l.x + R} ${l.y}H${r.x - R}`)
  }
  for (const { of, kids } of t.kids) {
    const [a, b] = of.map((id) => P[id])
    const mx = (a.x + b.x) / 2
    const bar = Math.min(...kids.map((k) => P[k].y)) - R - 12
    const xs = kids.map((k) => P[k].x)
    lines.push(`M${mx} ${a.y}V${bar}`)
    if (Math.min(mx, ...xs) < Math.max(mx, ...xs)) lines.push(`M${Math.min(mx, ...xs)} ${bar}H${Math.max(mx, ...xs)}`)
    for (const k of kids) lines.push(`M${P[k].x} ${bar}V${P[k].y - R}`)
  }
  return <path d={lines.join('')} fill="none" stroke="var(--fam-line)" strokeWidth={2.2} strokeLinecap="square" />
}

/** A leafy sprig in an empty corner, as on a printed family tree. */
function Sprig({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  const leaf = 'M0 0C4 -7 12 -8 16 -6C12 -1 5 1 0 0Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill="none" stroke="var(--fam-line)" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" opacity={0.8}>
      <path d="M0 44C6 30 8 18 20 6C26 0 34 -2 42 0" />
      <path d={leaf} transform="translate(8 24) rotate(-70)" />
      <path d={leaf} transform="translate(12 18) rotate(10)" />
      <path d={leaf} transform="translate(22 6) rotate(-50)" />
      <path d={leaf} transform="translate(30 0) rotate(20)" />
      <circle cx={4} cy={36} r={3.5} />
    </g>
  )
}

/** Which face each person gets: the next one for their age, so neighbours differ. */
function looksFor(t: Tree): Record<string, Look> {
  const used: Record<string, number> = {}
  const out: Record<string, Look> = {}
  for (const [id, p] of Object.entries(t.people)) {
    const kind = `${p.g}-${p.age}` as const
    const options = LOOKS[kind]
    const n = p.look ?? used[kind] ?? 0
    used[kind] = n + 1
    out[id] = options[n % options.length]
  }
  return out
}

export function toScene(t: Tree): Scene {
  const clip = `fam-face-${t.id}`
  const looks = looksFor(t)
  const free = (x0: number, x1: number) => !Object.values(t.people).some((p) => p.y < 90 && p.x + R > x0 && p.x - R < x1)
  const art: ReactNode = (
    <g>
      <defs>
        <clipPath id={clip}>
          <circle r={50} />
        </clipPath>
      </defs>
      <rect x={-t.w} y={-t.h} width={t.w * 3} height={t.h * 3} fill="var(--fam-bg)" />
      {free(0, 60) && <Sprig x={8} y={18} />}
      {free(t.w - 60, t.w) && <Sprig x={t.w - 8} y={18} flip />}
      <Links t={t} />
      {Object.entries(t.people).map(([id, p]) => (
        <g key={id}>
          <Avatar p={p} look={looks[id]} clip={clip} />
          {p.label && (
            <text x={p.x} y={p.y + R + 15} textAnchor="middle" fontSize={13} fontWeight={900} fill={p.me ? '#c23d16' : 'var(--fam-line)'}>
              {p.label}
            </text>
          )}
        </g>
      ))}
      <text x={t.w / 2} y={t.h - 8} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--fam-line)" opacity={0.75}>
        ← 年纪大　同一辈里　年纪小 →
      </text>
    </g>
  )
  const spots: Spot[] = Object.entries(t.spots).map(([id, s]) => ({
    id,
    names: s.names,
    hint: s.hint,
    shape: Object.values(t.people)
      .filter((p) => p.spot === id)
      .map((p) => ({ c: [p.x, p.y, R + 2] as [number, number, number] })),
  }))
  return { id: t.id, name: t.name, blurb: t.blurb, box: [0, 0, t.w, t.h], art, spots, ring: true }
}

/**
 * Names, compactly: "敬:令尊|lìng zūn#说别人的父亲" is 令尊, a 敬称, its pinyin, a note.
 * Untagged is 常用.
 */
export function names(...ws: string[]): Name[] {
  const TAG: Record<string, string> = { 常: '常用', 书: '书面', 敬: '敬称', 谦: '谦称', 口: '口语', 俚: '俚语', 方: '方言', 古: '古称' }
  return ws.map((w) => {
    let tag = '常用'
    let rest = w
    const m = /^(.):(.*)$/.exec(w)
    if (m && TAG[m[1]]) {
      tag = TAG[m[1]]
      rest = m[2]
    }
    const [main, note] = rest.split('#')
    const [word, py] = main.split('|')
    return { w: word, tag, py, note }
  })
}
