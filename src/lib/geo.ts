import { DETAIL } from './cities.ts'
import type { Sentence } from './types.ts'

type Box = [number, number, number, number]
type Pt = [number, number]

/** What the map says about a river, lake, range, peak, landform or sea (content/geo/*.md). */
export interface GeoCard {
  /** 河流, 湖泊, 山脉, 名山, 高原, 盆地, 海, 建筑… */
  kind: string
  /** its English name (asked for on 2026-12-05: the one place the map shows English, like a country's) */
  en?: string
  intro: Sentence[]
  /** a few numbers: 全长约6300公里, 流经11个省区市… */
  stats: string[]
  /** where the name comes from */
  name?: Sentence[]
  /** places named after it, or the areas around it with a name of their own */
  places: { name: string; why: Sentence[] }[]
  fun: Sentence[][]
  /** a 敏感 topic: the official view and the other one */
  sensitive?: Sentence[]
  /** its 百科 page */
  page?: string
}

export interface GeoCardsFile {
  cards: Record<string, GeoCard>
  glossary: Record<string, string>
}

/** A 名胜 on the map: a 百科 page (tap opens it), or one with no page yet (tap shows its card). */
export interface Landmark {
  name: string
  x: number
  y: number
  kind: string
  page?: string
  /** among the famous ones, by fame (1 = 长城): these show on the whole-China map */
  famous?: number
}

export interface GeoFile {
  landmarks: Landmark[]
}

/** The map's layers: each can be on or off, so the map can be anything from bare outlines to everything. */
export const LAYERS = [
  { id: 'provinces', name: '省名', hint: '省、自治区和直辖市的名字' },
  { id: 'capitals', name: '省会', hint: '北京和各省的省会' },
  { id: 'cities', name: '城市', hint: '别的城市和有名的小城' },
  { id: 'water', name: '河湖', hint: '大河、运河和湖，点一下看名字的来历' },
  { id: 'mountains', name: '山脉', hint: '大山脉、五岳和名山' },
  { id: 'land', name: '地形', hint: '高原、盆地、平原和沙漠' },
  { id: 'landmarks', name: '名胜', hint: '长城、故宫这些名胜古迹' },
  { id: 'wiki', name: '百科', hint: '百科里的人物、美食和故事' },
  { id: 'world', name: '海和邻国', hint: '海的名字和别的国家' },
] as const
export type LayerId = (typeof LAYERS)[number]['id']
export const ALL_LAYERS: ReadonlySet<LayerId> = new Set(LAYERS.map((l) => l.id))

/** "M1,2L3,4M5,6…" → its lines */
function lines(d: string): Pt[][] {
  return d
    .split('M')
    .filter(Boolean)
    .map((part) => {
      const n = part.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
      const pts: Pt[] = []
      for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]])
      return pts
    })
}

/** Rivers and mountain ranges as lines in map coordinates, with a box each, for finding the one under a finger. */
export const GEO_LINES: { name: string; kind: 'river' | 'range'; lines: Pt[][]; box: Box }[] = [
  ...DETAIL.rivers.map((r) => ({ name: r.zh, kind: 'river' as const, lines: lines(r.d) })),
  ...DETAIL.ranges.map((r) => ({ name: r.zh, kind: 'range' as const, lines: r.lines as Pt[][] })),
].map((g) => {
  const pts = g.lines.flat()
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { ...g, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as Box }
})

/** Distance from a point to the nearest line of a river or range, in map units. */
export function distToLines(x: number, y: number, ls: Pt[][]) {
  let best = Infinity
  for (const l of ls)
    for (let i = 0; i < l.length - 1; i++) {
      const [ax, ay] = l[i]
      const [bx, by] = l[i + 1]
      const dx = bx - ax
      const dy = by - ay
      const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy))
    }
  return best
}

/** Where a geo name is on the map: a river or range's box, or a box around its label. */
export function geoBox(name: string, landmarks: Landmark[] = []): Box | undefined {
  const g = GEO_LINES.find((l) => l.name === name)
  if (g) return g.box
  const p = DETAIL.labels.find((l) => l.zh === name) ?? DETAIL.lakes.labels.find((l) => l.zh === name) ?? landmarks.find((l) => l.name === name)
  if (p) return [p.x - 14, p.y - 14, p.x + 14, p.y + 14]
  return undefined
}

/** Every name on the map with a card: rivers, lakes, ranges, peaks, landforms and seas. */
export const GEO_NAMES: { name: string; sub: string }[] = [
  ...DETAIL.rivers.map((r) => ({ name: r.zh, sub: r.zh.endsWith('运河') ? '运河' : '河流' })),
  ...DETAIL.lakes.labels.map((l) => ({ name: l.zh, sub: l.zh.endsWith('水库') ? '水库' : '湖泊' })),
  ...DETAIL.labels.map((l) => ({ name: l.zh, sub: { shan: '山脉', peak: '名山', land: '地形', sea: '海' }[l.kind] ?? '' })),
]
