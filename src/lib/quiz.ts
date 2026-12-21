import { pinyin } from 'pinyin-pro'
import { CITIES, CITY_BY_ID, DETAIL, cityKind, citiesOf } from './cities.ts'
import { MAP, MAP_BY_ID, boxOf } from './places.ts'
import { GEO_LINES } from './geo.ts'
import { provinceBox } from '../components/StaticMap.tsx'

type Box = [number, number, number, number]

/**
 * 考考我: six decks of things on the map. Each can be asked two ways:
 * 写名字 (the map points at it, you type its name) and 点地图 (you're given the name, you tap it).
 */
export type DeckId = 'provinces' | 'capitals' | 'cities' | 'rivers' | 'peaks' | 'ranges'
export type QuizMode = 'name' | 'find'

export const DECKS: { id: DeckId; name: string; hint: string }[] = [
  { id: 'provinces', name: '省份', hint: '34个省、自治区、直辖市和特别行政区' },
  { id: 'capitals', name: '省会', hint: '各省的省会和四个直辖市' },
  { id: 'cities', name: '城市', hint: '全国的地级市、自治州和地区，可以一个省一个省地考' },
  { id: 'rivers', name: '河流', hint: '长江、黄河和别的大河，还有大运河' },
  { id: 'peaks', name: '名山', hint: '五岳、四大佛教名山、珠峰和别的名山' },
  { id: 'ranges', name: '山脉', hint: '喜马拉雅、秦岭、太行这些大山脉' },
]
export const deckName = (id: DeckId) => DECKS.find((d) => d.id === id)?.name ?? ''

export interface QuizItem {
  deck: DeckId
  /** province id, city id, or the river / range / peak's name */
  id: string
  name: string
  /** other spellings that count: 江苏省, 珠峰, 天山… */
  alts: string[]
  /** tone marks, for the word card */
  py: string
  /** what it is, under its name: 省会 · 江苏 */
  gloss: string
  /** the province it's in (cities) */
  prov?: string
  /** where to look when asking about it */
  box: Box
}

export const PLACE_NAMES = DETAIL.placeNames as Record<string, { name: string; full: string; py: string; pin: string }>
const W = DETAIL.width
const H = DETAIL.height
export const WHOLE: Box = [0, 0, W, H]

/** too small to see on the whole map: asked about zoomed in on their neighbourhood */
const SMALL = new Set(['beijing', 'tianjin', 'shanghai', 'xianggang', 'aomen'])

/** pinyin-pro gets these wrong */
const PY: Record<string, string> = {
  雅鲁藏布江: 'yǎ lǔ zàng bù jiāng',
  喀喇昆仑山脉: 'kā lǎ kūn lún shān mài',
  九华山: 'jiǔ huá shān',
  图们江: 'tú mén jiāng',
}
const pyOf = (name: string) => PY[name] ?? pinyin(name)

/** more names people use */
const ALTS: Record<string, string[]> = {
  京杭大运河: ['大运河', '京杭运河'],
  珠穆朗玛峰: ['珠峰', '珠穆朗玛', '珠穆朗玛山', '圣母峰'],
  冈仁波齐峰: ['冈仁波齐', '冈仁波齐山'],
  乔戈里峰: ['乔戈里', '乔戈里山'],
  喜马拉雅山脉: ['喜马拉雅山', '喜马拉雅'],
  长白山脉: ['长白山'],
  长江: ['扬子江'],
  黑龙江: ['阿穆尔河'],
  汉江: ['汉水'],
  湘江: ['湘水'],
  玉山: ['新高山'],
}

function pad(b: Box, p: number): Box {
  return [b[0] - p, b[1] - p, b[2] + p, b[3] + p]
}

/** At least this big (about a third of China), so a short river still shows where in China it is. */
function atLeast(b: Box, w = 380, h = 320): Box {
  const cx = (b[0] + b[2]) / 2
  const cy = (b[1] + b[3]) / 2
  const hw = Math.max(w, b[2] - b[0]) / 2
  const hh = Math.max(h, b[3] - b[1]) / 2
  return [cx - hw, cy - hh, cx + hw, cy + hh]
}

function provinceItem(id: string): QuizItem | undefined {
  const p = PLACE_NAMES[id]
  if (!p) return undefined
  const neighbours = MAP_BY_ID.get(id)?.neighbours ?? []
  return {
    deck: 'provinces',
    id,
    name: p.name,
    alts: [p.full],
    py: p.py,
    gloss: p.full,
    box: SMALL.has(id) ? boxOf([id, ...neighbours], 10) : WHOLE,
  }
}

function cityItem(deck: DeckId, id: string): QuizItem | undefined {
  const c = CITY_BY_ID.get(id)
  if (!c) return undefined
  return {
    deck,
    id,
    name: c.name,
    alts: [c.full],
    py: c.py,
    gloss: `${cityKind(c)} · ${PLACE_NAMES[c.prov]?.name ?? ''}`,
    prov: c.prov,
    box: SMALL.has(c.prov) ? boxOf([c.prov, ...(MAP_BY_ID.get(c.prov)?.neighbours ?? [])], 10) : provinceBox(c.prov),
  }
}

function geoItem(deck: DeckId, name: string): QuizItem {
  const line = GEO_LINES.find((g) => g.name === name)
  const label = DETAIL.labels.find((l) => l.zh === name)
  const box: Box = atLeast(line ? pad(line.box, 30) : label ? [label.x, label.y, label.x, label.y] : WHOLE)
  const alts = [...(ALTS[name] ?? [])]
  // 天山山脉 → 天山; 阿尔泰山 → 阿尔泰
  if (name.endsWith('山脉')) alts.push(name.slice(0, -2), `${name.slice(0, -2)}山`)
  return { deck, id: name, name, alts, py: pyOf(name), gloss: deck === 'rivers' ? (name.endsWith('运河') ? '运河' : '河流') : deck === 'peaks' ? '名山' : '山脉', box }
}

/** Cities asked about in 城市: every prefecture-level one (not the little 名胜 towns). */
const QUIZ_CITIES = CITIES.filter((c) => c.kind !== 'spot')

/** Provinces with more than one city: the ones 城市 can be narrowed to. */
export const CITY_SCOPES = MAP.provinces
  .map((p) => p.id)
  .filter((id) => QUIZ_CITIES.filter((c) => c.prov === id).length > 1)
  .sort((a, b) => PLACE_NAMES[a].pin.localeCompare(PLACE_NAMES[b].pin))

/** Everything a deck asks about; `scope` narrows 城市 to one province. */
export function deckItems(deck: DeckId, scope?: string): QuizItem[] {
  const items: (QuizItem | undefined)[] =
    deck === 'provinces'
      ? MAP.provinces.map((p) => provinceItem(p.id))
      : deck === 'capitals'
        ? CITIES.filter((c) => c.rank <= 2 && c.prov !== 'xianggang' && c.prov !== 'aomen').map((c) => cityItem(deck, c.id))
        : deck === 'cities'
          ? (scope ? citiesOf(scope).filter((c) => c.kind !== 'spot') : QUIZ_CITIES).map((c) => cityItem(deck, c.id))
          : deck === 'rivers'
            ? DETAIL.rivers.map((r) => geoItem(deck, r.zh))
            : deck === 'peaks'
              ? DETAIL.labels.filter((l) => l.kind === 'peak').map((l) => geoItem(deck, l.zh))
              : DETAIL.ranges.map((r) => geoItem(deck, r.zh))
  return items.filter((q): q is QuizItem => !!q)
}

// ---------- checking a typed answer ----------

const toneless = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ü/g, 'v')
const clean = (s: string) => toneless(s.toLowerCase()).replace(/[\s'’·,，。.!！?？“”"、\-]/g, '')
const strip = (s: string) => s.replace(/(特别行政区|维吾尔自治区|壮族自治区|回族自治区|自治区|自治州|地区|省|市|盟)$/, '')

/** Right if it's the name or another spelling (with or without 省/市…), in 汉字 or toneless pinyin. */
export function isRight(q: QuizItem, given: string): boolean {
  const g = clean(given)
  if (!g) return false
  for (const n of [q.name, ...q.alts]) {
    const c = clean(n)
    if (c === g || strip(c) === strip(g)) return true
    const p = clean(n === q.name ? q.py : pinyin(n))
    if (p === g || p.replace(/(shi|sheng)$/, '') === g) return true
  }
  return false
}

// ---------- what you know ----------

const STORE = 'zgt-map-quiz'
/** per item (deck:id): answers right in a row, and when last asked */
type Known = Record<string, { n: number; at: number }>

export function loadKnown(): Known {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '{}') as Known
  } catch {
    return {}
  }
}

/** Right twice in a row (either way of asking) counts as known; wrong starts over. */
export function saveAnswer(q: QuizItem, right: boolean) {
  const known = loadKnown()
  const key = `${q.deck}:${q.id}`
  known[key] = { n: right ? (known[key]?.n ?? 0) + 1 : 0, at: Date.now() }
  try {
    localStorage.setItem(STORE, JSON.stringify(known))
  } catch {
    // private mode: progress only lives as long as the page
  }
}

export const isKnown = (known: Known, q: QuizItem) => (known[`${q.deck}:${q.id}`]?.n ?? 0) >= 2

export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export const ROUND = 10

/** A round: ones you don't know yet first, then the ones you knew longest ago. */
export function pickRound(items: QuizItem[], only?: string[]): QuizItem[] {
  if (only) return shuffle(items.filter((q) => only.includes(q.id)))
  const known = loadKnown()
  const fresh = shuffle(items.filter((q) => !isKnown(known, q)))
  const old = items.filter((q) => isKnown(known, q)).sort((a, b) => known[`${a.deck}:${a.id}`].at - known[`${b.deck}:${b.id}`].at)
  return shuffle([...fresh, ...old].slice(0, ROUND))
}

/** Four names to pick from, close ones first so it's a real choice. */
export function optionsFor(q: QuizItem, items: QuizItem[]): string[] {
  const centre = (b: Box) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
  const [cx, cy] = centre(q.box)
  let pool: string[]
  if (q.deck === 'provinces') {
    const near = (MAP_BY_ID.get(q.id)?.neighbours ?? []).map((n) => PLACE_NAMES[n]?.name).filter(Boolean)
    pool = [...shuffle(near), ...shuffle(items.map((i) => i.name))]
  } else if (q.prov) {
    pool = [...shuffle(citiesOf(q.prov).filter((c) => c.kind !== 'spot').map((c) => c.name)), ...shuffle(items.map((i) => i.name))]
  } else {
    // rivers and mountains: the nearest ones
    pool = [...items]
      .sort((a, b) => {
        const [ax, ay] = centre(a.box)
        const [bx, by] = centre(b.box)
        return Math.hypot(ax - cx, ay - cy) - Math.hypot(bx - cx, by - cy)
      })
      .slice(1, 7)
      .map((i) => i.name)
    pool = [...shuffle(pool), ...shuffle(items.map((i) => i.name))]
  }
  const others = [...new Set(pool.filter((n) => n !== q.name))].slice(0, 3)
  return shuffle([q.name, ...others])
}

/** The page a missed item links to. */
export function routeOf(q: QuizItem): string {
  if (q.deck === 'provinces') return `place/${q.id}`
  if (q.deck === 'capitals' || q.deck === 'cities') return `city/${q.id}`
  return `map/geo/${encodeURIComponent(q.id)}`
}
