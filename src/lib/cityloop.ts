import { useMemo } from 'react'
import { Rating } from 'ts-fsrs'
import { db, progressKey, type CityProgress } from './db.ts'
import { useLiveQuery } from './live.ts'
import { newCard, reviewCard } from './srs.ts'
import { addCoins, recordActivity } from './stats.ts'
import { CITY_BY_ID, DETAIL, type MapCity } from './cities.ts'
import { MAP_BY_ID } from './places.ts'
import type { CityCardsFile, Sentence } from './types.ts'

/**
 * 认城市: learn every city in China, a few a day. Each city has a 名片 (where its name comes from,
 * where it is, what it's famous for, one dish, one moment in history). You read it, answer a question
 * about it straight away, and another at the end of the day's round. Get them all right and it counts
 * as 认识; after that it comes back for review on an FSRS schedule.
 */

export const NEW_PER_DAY = 5
const MAX_REVIEWS = 10

const PLACE_NAMES = DETAIL.placeNames as Record<string, { name: string; full: string }>
export const provinceName = (id: string) => PLACE_NAMES[id]?.name ?? id

export const startOfDay = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime()

/** The 认城市 rows, by city id, live (undefined while they load). */
export function useCityRows(): Map<string, CityProgress> | undefined {
  const rows = useLiveQuery(() => db.cities.toArray(), [])
  return useMemo(() => rows && new Map(rows.map((r) => [r.id, r])), [rows])
}

/** The cities that count towards 已认识: everything on the map but the 小城 (they're a bonus). */
export const COUNTED = DETAIL.cities.filter((c) => c.kind !== 'spot')

export interface Plan {
  reviews: string[]
  fresh: string[]
  /** met today already */
  metToday: number
  /** the next city waiting, after today's */
  next?: string
  /** cities with a 名片 nobody has met yet */
  left: number
}

/** What a round holds now: due reviews, then today's new cities (5 a day; `more` for another 5). */
export function planRound(file: CityCardsFile, rows: Map<string, CityProgress>, more = false): Plan {
  const now = Date.now()
  const start = startOfDay()
  const metToday = [...rows.values()].filter((r) => (r.met ?? 0) >= start).length
  const reviews = [...rows.values()]
    .filter((r) => r.met && r.met < start && r.due !== undefined && r.due <= now && file.cards[r.id])
    .sort((a, b) => a.due! - b.due!)
    .slice(0, MAX_REVIEWS)
    .map((r) => r.id)
  const waiting = file.order.filter((id) => file.cards[id] && !rows.get(id)?.met)
  const n = more ? NEW_PER_DAY : Math.max(0, NEW_PER_DAY - metToday)
  return { reviews, fresh: waiting.slice(0, n), metToday, next: waiting[n], left: waiting.length }
}

/** What the start button says: "新学 5 座，复习 3 座". */
export function roundLabel(plan: Plan): string {
  return [plan.fresh.length && `新学 ${plan.fresh.length} 座`, plan.reviews.length && `复习 ${plan.reviews.length} 座`].filter(Boolean).join('，')
}

/** Shown its 名片 for the first time: it gets a card, due now. */
export async function meetCity(id: string) {
  const prev = await db.cities.get(progressKey(id))
  if (prev?.met) return
  const { card, due } = await newCard()
  await db.cities.upsert(progressKey(id), { id, met: Date.now(), card, due, updated: Date.now() })
}

/** A city's questions in this round are done: all right first time (Good) or not (Again). */
export async function gradeCity(id: string, right: boolean): Promise<number> {
  const prev = await db.cities.get(progressKey(id))
  const base = prev?.card ?? (await newCard()).card
  const { card, due } = await reviewCard(base, right ? Rating.Good : Rating.Again)
  const firstTime = right && !prev?.known
  await db.cities.upsert(progressKey(id), {
    id,
    met: prev?.met ?? Date.now(),
    card,
    due,
    ...(firstTime ? { known: Date.now() } : {}),
    updated: Date.now(),
  })
  await recordActivity()
  if (firstTime) {
    await addCoins(2)
    return 2
  }
  return 0
}

// ---------- questions ----------

export type QKind = 'map' | 'prov' | 'famous' | 'food' | 'name'

export interface Question {
  key: string
  city: string
  kind: QKind
  prompt: string
  options: { id: string; label: string }[]
  answer: string
  /** the 名片 line that answers it */
  explain?: Sentence[]
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

const seat = (c: MapCity) => (['neimenggu', 'guangxi', 'xizang', 'ningxia', 'xinjiang'].includes(c.prov) ? '首府' : '省会')

/** Which kinds of question a city can have. */
export function kindsFor(id: string, file: CityCardsFile): QKind[] {
  const c = CITY_BY_ID.get(id)
  const card = file.cards[id]
  if (!c || !card) return []
  const out: QKind[] = ['map', 'famous', 'name']
  if (card.food) out.push('food')
  if (c.kind !== 'muni' && MAP_BY_ID.has(c.prov)) out.push('prov')
  return out
}

/**
 * Three other cities to choose from. Ones already met come first (telling apart cities you know is
 * the useful part); ones with the field the question is about, when it needs one.
 */
function others(id: string, file: CityCardsFile, met: Set<string>, has: (cid: string) => boolean = () => true): string[] {
  const pool = file.order.filter((cid) => cid !== id && file.cards[cid] && has(cid))
  const seen = shuffle(pool.filter((cid) => met.has(cid)))
  const rest = shuffle(pool.filter((cid) => !met.has(cid)))
  return [...seen, ...rest].slice(0, 3)
}

let serial = 0

export function makeQuestion(id: string, kind: QKind, file: CityCardsFile, met: Set<string>): Question {
  const c = CITY_BY_ID.get(id)!
  const card = file.cards[id]
  const key = `${id}-${kind}-${serial++}`
  const cityOptions = (ids: string[]) => shuffle([id, ...ids]).map((cid) => ({ id: cid, label: CITY_BY_ID.get(cid)?.name ?? cid }))
  switch (kind) {
    case 'map':
      return { key, city: id, kind, prompt: '红点是哪座城市？', options: cityOptions(others(id, file, met)), answer: id, explain: card.where }
    case 'famous':
      return {
        key,
        city: id,
        kind,
        prompt: `哪座城市以“${card.famous.short}”出名？`,
        options: cityOptions(others(id, file, met)),
        answer: id,
        explain: card.famous.long,
      }
    case 'food':
      return {
        key,
        city: id,
        kind,
        prompt: `“${card.food!.short}”是哪座城市的名吃？`,
        options: cityOptions(others(id, file, met, (cid) => !!file.cards[cid].food)),
        answer: id,
        explain: card.food!.long,
      }
    case 'name': {
      const ids = others(id, file, met)
      return {
        key,
        city: id,
        kind,
        prompt: `“${c.name}”这个名字是怎么来的？`,
        options: shuffle([id, ...ids]).map((cid) => ({ id: cid, label: file.cards[cid].name.short })),
        answer: id,
        explain: card.name.long,
      }
    }
    case 'prov': {
      const near = shuffle(MAP_BY_ID.get(c.prov)?.neighbours ?? []).filter((p) => p !== c.prov && PLACE_NAMES[p])
      const far = shuffle([...MAP_BY_ID.keys()].filter((p) => p !== c.prov && !near.includes(p) && PLACE_NAMES[p]))
      const opts = shuffle([c.prov, ...[...near, ...far].slice(0, 3)])
      return {
        key,
        city: id,
        kind,
        prompt: c.kind === 'capital' && c.prov !== 'taiwan' ? `${c.name}是哪个${seat(c) === '首府' ? '自治区的首府' : '省的省会'}？` : `${c.name}在哪个省？`,
        options: opts.map((p) => ({ id: p, label: provinceName(p) })),
        answer: c.prov,
      }
    }
  }
}

/** The same question again, its options in a new order (after a wrong answer). */
export const again = (q: Question): Question => ({ ...q, key: `${q.key}-again`, options: shuffle(q.options) })

export type Step = { kind: 'card'; city: string } | { kind: 'q'; q: Question }

/**
 * A round: reviews (one question each), then each new city's 名片 followed by "红点是哪座城市？",
 * then one more question for each new city, of another kind, in a mixed order.
 */
export function buildRound(plan: Plan, file: CityCardsFile, met: Set<string>): Step[] {
  const steps: Step[] = []
  const known = new Set([...met, ...plan.fresh])
  for (const id of shuffle(plan.reviews)) {
    const kinds = kindsFor(id, file)
    if (kinds.length) steps.push({ kind: 'q', q: makeQuestion(id, shuffle(kinds)[0], file, known) })
  }
  for (const id of plan.fresh) {
    steps.push({ kind: 'card', city: id })
    steps.push({ kind: 'q', q: makeQuestion(id, 'map', file, known) })
  }
  for (const id of shuffle(plan.fresh)) {
    const kinds = kindsFor(id, file).filter((k) => k !== 'map')
    if (kinds.length) steps.push({ kind: 'q', q: makeQuestion(id, shuffle(kinds)[0], file, known) })
  }
  return steps
}

/** 已认识, per province: [known, all] (the 小城 left out). */
export function byProvince(rows: Map<string, CityProgress>): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>()
  for (const c of COUNTED) {
    const [k, n] = out.get(c.prov) ?? [0, 0]
    out.set(c.prov, [k + (rows.get(c.id)?.known ? 1 : 0), n + 1])
  }
  return out
}
