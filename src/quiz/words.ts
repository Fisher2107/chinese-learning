import { pinyin } from 'pinyin-pro'
import type { Kind, Name, QuizApp, Scene, Spot } from './types.ts'

/** Tone-marked pinyin for a name (its own `py` where pinyin-pro gets it wrong). */
export const pyOf = (n: Name) => n.py ?? pinyin(n.w)

const toneless = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ü/g, 'v')
export const clean = (s: string) => toneless(s.toLowerCase()).replace(/[\s'’·,，。.!！?？“”"、\-（）()]/g, '')

/** The names a question accepts: all of them, or only those of the picked kind (敬称…). */
export function namesFor(spot: Spot, kind?: Kind): Name[] {
  return kind ? spot.names.filter((n) => n.tag && kind.tags.includes(n.tag)) : spot.names
}

/** Which name was typed (in 汉字, or pinyin without tones), if any. */
export function match(names: Name[], given: string): Name | undefined {
  const g = clean(given)
  if (!g) return undefined
  return names.find((n) => clean(n.w) === g || clean(pyOf(n)) === g)
}

// ---------- what you know ----------

type Known = Record<string, { n: number; at: number }>

export function loadKnown(app: QuizApp): Known {
  try {
    return JSON.parse(localStorage.getItem(`${app.key}:known`) ?? '{}') as Known
  } catch {
    return {}
  }
}

export const knownKey = (scene: string, spot: string, kind?: string) => `${scene}:${spot}:${kind ?? '*'}`

/** Right twice in a row (either way of asking) counts as known; wrong starts over. */
export function saveAnswer(app: QuizApp, key: string, right: boolean) {
  const known = loadKnown(app)
  known[key] = { n: right ? (known[key]?.n ?? 0) + 1 : 0, at: Date.now() }
  try {
    localStorage.setItem(`${app.key}:known`, JSON.stringify(known))
  } catch {
    // private mode: progress lives as long as the page
  }
}

/** Takes back the last answer saved for `key` (算我对 turns a wrong into a right). */
export function fixAnswer(app: QuizApp, key: string, before: { n: number; at: number } | undefined) {
  const known = loadKnown(app)
  known[key] = { n: (before?.n ?? 0) + 1, at: Date.now() }
  try {
    localStorage.setItem(`${app.key}:known`, JSON.stringify(known))
  } catch {
    // nothing to fix
  }
}

export const isKnown = (known: Known, key: string) => (known[key]?.n ?? 0) >= 2

export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** A question: a spot on a scene; 点图片 also carries the word you're asked to find. */
export interface Question {
  scene: string
  spot: string
  word?: string
}

/** Everything a scene (or all of them) can ask, narrowed to a kind of word. */
export function pool(app: QuizApp, sceneId: string, kind?: Kind): { scene: Scene; spot: Spot }[] {
  const scenes = sceneId === 'all' ? app.scenes : app.scenes.filter((s) => s.id === sceneId)
  return scenes.flatMap((scene) => scene.spots.filter((spot) => namesFor(spot, kind).length).map((spot) => ({ scene, spot })))
}

export const ROUND = 10

/** A round: ones you don't know yet first, then the ones you knew longest ago. */
export function pickRound(app: QuizApp, sceneId: string, mode: 'name' | 'find', kind?: Kind, only?: string[]): Question[] {
  const all = pool(app, sceneId, kind)
  const known = loadKnown(app)
  const key = (x: { scene: Scene; spot: Spot }) => knownKey(x.scene.id, x.spot.id, kind?.id)
  let chosen: typeof all
  if (only) chosen = all.filter((x) => only.includes(`${x.scene.id}/${x.spot.id}`))
  else {
    const fresh = shuffle(all.filter((x) => !isKnown(known, key(x))))
    const old = all.filter((x) => isKnown(known, key(x))).sort((a, b) => known[key(a)].at - known[key(b)].at)
    chosen = [...fresh, ...old].slice(0, ROUND)
  }
  return shuffle(chosen).map(({ scene, spot }) => {
    const names = namesFor(spot, kind)
    // 点图片: usually the main name, sometimes another way of saying it
    const word = mode === 'find' ? (kind || Math.random() < 0.3 ? names[Math.floor(Math.random() * names.length)] : names[0]).w : undefined
    return { scene: scene.id, spot: spot.id, word }
  })
}

/** Four names to pick from: others from the same picture. */
export function optionsFor(app: QuizApp, q: Question, kind?: Kind): string[] {
  const scene = app.scenes.find((s) => s.id === q.scene)!
  const spot = scene.spots.find((s) => s.id === q.spot)!
  const right = namesFor(spot, kind)[0].w
  const taken = new Set(spot.names.map((n) => n.w))
  const others = shuffle(scene.spots.filter((s) => s !== spot).flatMap((s) => namesFor(s, kind).slice(0, 1).map((n) => n.w))).filter((w) => !taken.has(w))
  return shuffle([right, ...[...new Set(others)].slice(0, 3)])
}
