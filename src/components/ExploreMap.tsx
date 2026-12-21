import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react'
import { MAP } from '../lib/places.ts'
import { CITIES, DETAIL, isCanal, type MapCity } from '../lib/cities.ts'
import type { EraLayer, MapPin } from '../lib/history.ts'
import { ALL_LAYERS, GEO_LINES, distToLines, type Landmark, type LayerId } from '../lib/geo.ts'

/**
 * What a tap picked: on the 历史 map also a state or a neighbour (its index in the layer) or a pin (its id);
 * `geo` is a river, lake, range, peak, landform, sea or 名胜 with no 百科 page, by name.
 */
export type Selection = { kind: 'province' | 'city' | 'country' | 'state' | 'pin' | 'neighbour' | 'geo'; id: string }
/** a big name over a block of provinces (分区), in map coordinates */
/** A name over an area: a 分区 region, or a state on the 历史 map (`small`: a port or a lost territory). */
export type Area = { key: string; text: string; x: number; y: number; color: string; small?: boolean }
type Box = [number, number, number, number]
type LabelHit = { selection: Selection; box: Box }
type CityHit = { id: string; x: number; y: number; r: number }

/** 考考我: a map with no names on it, only the marks a quiz asks about (each can be tapped). */
export interface QuizMarks {
  /** city ids drawn as dots at every zoom; no other city shows */
  cities?: ReadonlySet<string>
  /** famous peaks (DETAIL.labels of kind peak) drawn as ▲ at every zoom */
  peaks?: ReadonlySet<string>
}
/** a 百科 page pinned on the map (a sight, or where a person is remembered), in map coordinates */
export type MapSight = { id: string; name: string; x: number; y: number; person?: boolean }
/** sights show from this zoom on (all of China = 1) */
const SIGHT_Z = 2.4

/** 名胜 by fame: the top ones show on the whole-China map, the rest as you zoom in */
const landmarkZ = (l: Landmark) => (l.famous && l.famous <= 10 ? 0 : l.famous ? 1.3 : 2)

/** screen = map · k + (x, y) */
interface View {
  k: number
  x: number
  y: number
}

export interface MapApi {
  /** fly so this map box fills the free part of the screen */
  flyToBox: (box: Box, maxZoom?: number) => void
  /** zoom in or out around the centre (+/− buttons) */
  zoomBy: (factor: number) => void
  /** back to all of China */
  reset: () => void
}

const W = DETAIL.width
const H = DETAIL.height
/** the whole map, China and the world around it */
const [WX0, WY0, WX1, WY1] = DETAIL.world
export const WORLD_BOX: Box = [WX0, WY0, WX1, WY1]
const MAX_ZOOM = 16
const PROVINCE_CENTRE = new Map(MAP.provinces.map((p) => [p.id, p]))

/** The view survives tab switches, kept as a map centre and a zoom relative to "all of China". */
let remembered: { cx: number; cy: number; z: number } | undefined

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * The explorable map: drag to move, pinch / wheel / double-tap / +− to zoom, tap a province or a
 * city. While a finger is down only a CSS transform changes (smooth on phones); when it lifts,
 * the SVG is redrawn sharp and labels are laid out again so they don't overlap.
 * More appears as you zoom in: capitals, then big cities, then every prefecture-level city.
 */
export function ExploreMap({
  names,
  fill,
  selected,
  onSelect,
  stories,
  insets = { top: 0, bottom: 0 },
  initialBox,
  areas,
  sights = [],
  onSight,
  layer,
  layers = ALL_LAYERS,
  landmarks = [],
  geoTaps = false,
  quiz,
  api,
}: {
  /** 考考我: draw no names at all, and only these cities and peaks */
  quiz?: QuizMarks
  /** what to draw (see LAYERS); the selection always shows */
  layers?: ReadonlySet<LayerId>
  /** 名胜: tapping one with a 百科 page calls onSight, one without selects it as `geo` */
  landmarks?: Landmark[]
  /** rivers, lakes, ranges, peaks, landforms and seas can be tapped (selected as `geo`) */
  geoTaps?: boolean
  /** open looking at this box instead of where the user left off */
  initialBox?: Box
  /** province id → name */
  names: Map<string, string>
  /** province fill colour */
  fill: (id: string) => string
  selected?: Selection
  onSelect: (s?: Selection) => void
  /** city ids that have a written page: they show up earlier */
  stories: Set<string>
  /** parts of the screen covered by floating UI, for fitting */
  insets?: { top: number; bottom: number }
  /** region names drawn big over their provinces, ahead of every other label (分区) */
  areas?: Area[]
  /** 百科 pages with a place, drawn as pins once zoomed in; tapping one calls onSight */
  sights?: MapSight[]
  onSight?: (id: string) => void
  /** 历史: an era's states, routes and pins over today's map (province names stand back) */
  layer?: EraLayer
  api?: Ref<MapApi>
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>()
  const base = useRef<View>(undefined)
  const live = useRef<View>(undefined)
  const anim = useRef(0)
  const hits = useRef<{ labels: LabelHit[]; cities: CityHit[]; sights: CityHit[]; landmarks: (CityHit & { page?: string })[]; peaks: CityHit[] }>({ labels: [], cities: [], sights: [], landmarks: [], peaks: [] })
  const insetsRef = useRef(insets)
  insetsRef.current = insets

  // ---------- geometry helpers ----------
  const fitK = (w: number, h: number) => Math.min(w / W, (h - insetsRef.current.top - insetsRef.current.bottom) / H) * 0.96

  function clamp(v: View): View {
    const { w, h } = size
    if (!w) return v
    const k0 = fitK(w, h)
    // zoom out as far as the whole world, in as far as a city
    const kWorld = Math.min(w / (WX1 - WX0), (h - insetsRef.current.top - insetsRef.current.bottom) / (WY1 - WY0))
    const k = Math.min(Math.max(v.k, Math.min(kWorld, k0 * 0.75)), k0 * MAX_ZOOM)
    const m = 140
    // keep the centre of the screen over (or near) the map
    const x = Math.min(Math.max(v.x, w / 2 - (WX1 + m) * k), w / 2 - (WX0 - m) * k)
    const y = Math.min(Math.max(v.y, h / 2 - (WY1 + m) * k), h / 2 - (WY0 - m) * k)
    return { k, x, y }
  }

  function boxView(b: Box, maxZoom = 8): View {
    const { w, h } = size
    const { top, bottom } = insetsRef.current
    const k0 = fitK(w, h)
    const bw = Math.max(b[2] - b[0], 1)
    const bh = Math.max(b[3] - b[1], 1)
    const k = Math.min((w * 0.88) / bw, ((h - top - bottom) * 0.86) / bh, k0 * maxZoom)
    const cx = (b[0] + b[2]) / 2
    const cy = (b[1] + b[3]) / 2
    return clamp({ k, x: w / 2 - cx * k, y: top + (h - top - bottom) / 2 - cy * k })
  }

  /** Shows `v` right away by moving the already-drawn SVG (no React render). */
  function apply(v: View) {
    live.current = v
    const b = base.current
    const el = svg.current
    if (!b || !el) return
    const s = v.k / b.k
    el.style.transform = `translate(${v.x - s * b.x}px, ${v.y - s * b.y}px) scale(${s})`
  }

  /** Redraws the map at `v`. */
  function commit(v: View) {
    live.current = v
    base.current = v
    setView(v)
    const { w, h } = size
    // a quiz moves its own map: the explore map stays where the user left it
    if (w && !quiz) remembered = { cx: (w / 2 - v.x) / v.k, cy: (h / 2 - v.y) / v.k, z: v.k / fitK(w, h) }
  }
  useLayoutEffect(() => {
    if (svg.current) svg.current.style.transform = ''
  }, [view])

  function stop() {
    cancelAnimationFrame(anim.current)
    anim.current = 0
  }

  function flyTo(target: View, ms = 520) {
    stop()
    const from = live.current ?? target
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      const e = ease(t)
      // zoom in log space; keep the screen centre moving in a straight line
      const k = from.k * (target.k / from.k) ** e
      const { w, h } = size
      const c0 = [(w / 2 - from.x) / from.k, (h / 2 - from.y) / from.k]
      const c1 = [(w / 2 - target.x) / target.k, (h / 2 - target.y) / target.k]
      const cx = c0[0] + (c1[0] - c0[0]) * e
      const cy = c0[1] + (c1[1] - c0[1]) * e
      apply({ k, x: w / 2 - cx * k, y: h / 2 - cy * k })
      if (t < 1) anim.current = requestAnimationFrame(step)
      else {
        anim.current = 0
        commit(target)
      }
    }
    anim.current = requestAnimationFrame(step)
  }

  function zoomAt(sx: number, sy: number, f: number, animate = false) {
    const v = live.current
    if (!v) return
    const k = clamp({ ...v, k: v.k * f }).k
    const mx = (sx - v.x) / v.k
    const my = (sy - v.y) / v.k
    const next = clamp({ k, x: sx - mx * k, y: sy - my * k })
    if (animate) flyTo(next, 320)
    else apply(next)
  }

  // ---------- size and first view ----------
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    const { w, h } = size
    if (!w || !h) return
    if (!base.current) {
      if (initialBox) commit(boxView(initialBox, 12))
      else if (remembered) {
        const k = remembered.z * fitK(w, h)
        commit(clamp({ k, x: w / 2 - remembered.cx * k, y: h / 2 - remembered.cy * k }))
      } else commit(boxView([0, 0, W, H], 1))
    } else commit(clamp(base.current))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h])

  useEffect(() => () => stop(), [])

  // ---------- imperative API ----------
  useEffect(() => {
    if (!api) return
    const value: MapApi = {
      // before the map knows its size there's nothing to fly: initialBox sets the first view
      flyToBox: (b, maxZoom) => size.w && flyTo(boxView(b, maxZoom)),
      zoomBy: (f) => zoomAt(size.w / 2, insetsRef.current.top + (size.h - insetsRef.current.top - insetsRef.current.bottom) / 2, f, true),
      reset: () => flyTo(boxView([0, 0, W, H], 1)),
    }
    if (typeof api === 'function') api(value)
    else (api as { current: MapApi | null }).current = value
  })

  // ---------- gestures ----------
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const pts = new Map<number, { x: number; y: number }>()
    let g:
      | { kind: 'pan'; v: View; x: number; y: number; t: number; moved: number; trail: { x: number; y: number; t: number }[] }
      | { kind: 'pinch'; v: View; mid: [number, number]; dist: number }
      | undefined
    let lastTap = { t: 0, x: 0, y: 0 }
    let wheelTimer = 0

    const local = (e: PointerEvent | WheelEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const two = () => {
      const [a, b] = [...pts.values()]
      return { mid: [(a.x + b.x) / 2, (a.y + b.y) / 2] as [number, number], dist: Math.hypot(a.x - b.x, a.y - b.y) || 1 }
    }
    const startPan = (p: { x: number; y: number }) => {
      g = { kind: 'pan', v: live.current!, x: p.x, y: p.y, t: performance.now(), moved: 0, trail: [{ ...p, t: performance.now() }] }
    }

    function down(e: PointerEvent) {
      if (!live.current) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      stop()
      el!.setPointerCapture(e.pointerId)
      const p = local(e)
      pts.set(e.pointerId, p)
      if (pts.size === 1) startPan(p)
      else if (pts.size === 2) g = { kind: 'pinch', v: live.current, ...two() }
    }

    function move(e: PointerEvent) {
      if (!pts.has(e.pointerId) || !g) return
      const p = local(e)
      pts.set(e.pointerId, p)
      if (g.kind === 'pinch' && pts.size >= 2) {
        const { mid, dist } = two()
        const k = clamp({ ...g.v, k: (g.v.k * dist) / g.dist }).k
        const mx = (g.mid[0] - g.v.x) / g.v.k
        const my = (g.mid[1] - g.v.y) / g.v.k
        apply(clamp({ k, x: mid[0] - mx * k, y: mid[1] - my * k }))
      } else if (g.kind === 'pan') {
        const dx = p.x - g.x
        const dy = p.y - g.y
        g.moved = Math.max(g.moved, Math.hypot(dx, dy))
        const now = performance.now()
        g.trail.push({ ...p, t: now })
        while (g.trail.length > 2 && now - g.trail[0].t > 90) g.trail.shift()
        apply(clamp({ k: g.v.k, x: g.v.x + dx, y: g.v.y + dy }))
      }
    }

    function up(e: PointerEvent) {
      if (!pts.has(e.pointerId)) return
      const p = local(e)
      pts.delete(e.pointerId)
      if (pts.size === 1) {
        // one finger lifted from a pinch: carry on panning with the other
        startPan([...pts.values()][0])
        if (g?.kind === 'pan') g.moved = 99
        return
      }
      if (pts.size > 0 || !g) return
      const ended = g
      g = undefined
      if (ended.kind === 'pan' && ended.moved < 8 && performance.now() - ended.t < 450) {
        const now = performance.now()
        if (now - lastTap.t < 300 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
          lastTap = { t: 0, x: 0, y: 0 }
          zoomAt(p.x, p.y, 2, true)
          return
        }
        lastTap = { t: now, x: p.x, y: p.y }
        // through the ref: this handler is set up once, the props it needs change
        tapRef.current(p.x, p.y, e.clientX, e.clientY)
        return
      }
      // a flick keeps gliding for a moment
      if (ended.kind === 'pan' && ended.trail.length >= 2) {
        const a = ended.trail[0]
        const b = ended.trail[ended.trail.length - 1]
        const dt = Math.max(16, b.t - a.t)
        let vx = (b.x - a.x) / dt
        let vy = (b.y - a.y) / dt
        if (Math.hypot(vx, vy) > 0.35 && performance.now() - b.t < 80) {
          let prev = performance.now()
          const glide = (now: number) => {
            const dtf = now - prev
            prev = now
            const v = live.current!
            apply(clamp({ ...v, x: v.x + vx * dtf, y: v.y + vy * dtf }))
            const decay = Math.pow(0.994, dtf)
            vx *= decay
            vy *= decay
            if (Math.hypot(vx, vy) > 0.02) anim.current = requestAnimationFrame(glide)
            else {
              anim.current = 0
              commit(live.current!)
            }
          }
          anim.current = requestAnimationFrame(glide)
          return
        }
      }
      commit(live.current!)
    }

    function wheel(e: WheelEvent) {
      e.preventDefault()
      if (!live.current) return
      stop()
      const p = local(e)
      if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)))
      } else {
        const v = live.current
        apply(clamp({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
      }
      clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => commit(live.current!), 140)
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      clearTimeout(wheelTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h])

  function tap(sx: number, sy: number, clientX: number, clientY: number) {
    // Match the displayed positions even if a tap interrupts a pan or zoom.
    const b = base.current!
    const v = live.current!
    const scale = b.k / v.k
    const x = (sx - v.x) * scale + b.x
    const y = (sy - v.y) * scale + b.y
    if (layer) {
      // 历史: a pin, then the state under the finger (events only once they're drawn)
      const z = v.k / fitK(size.w, size.h)
      let pin: string | undefined
      let pinD = 18
      for (const p of layer.pins) {
        if (p.kind === 'event' && z < 1.4 && p.id !== selected?.id) continue
        const d = Math.hypot(p.x * v.k + v.x - sx, p.y * v.k + v.y - sy)
        if (d < pinD) [pin, pinD] = [p.id, d]
      }
      if (pin) return onSelect({ kind: 'pin', id: pin })
      for (const { selection, box } of hits.current.labels)
        if (selection.kind === 'neighbour' && x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3]) return onSelect(selection)
      const st = document.elementFromPoint(clientX, clientY)?.closest('[data-state]')?.getAttribute('data-state')
      return onSelect(st ? { kind: 'state', id: st } : undefined)
    }
    for (const { selection, box } of hits.current.labels) {
      if (x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3]) return onSelect(selection)
    }
    // a 百科 pin (or its name) opens its page
    for (const h of hits.current.sights) {
      if (Math.hypot(h.x - x, h.y - y) / scale < h.r) return onSight?.(h.id)
    }
    // a 名胜: its 百科 page, or its card
    for (const h of hits.current.landmarks) {
      if (Math.hypot(h.x - x, h.y - y) / scale < h.r) return h.page && onSight ? onSight(h.page) : onSelect({ kind: 'geo', id: h.id })
    }

    // 考考我: the nearest ▲ peak
    let peak: string | undefined
    let peakD = Infinity
    for (const h of hits.current.peaks) {
      const d = Math.hypot(h.x - x, h.y - y) / scale
      if (d < h.r && d < peakD) [peak, peakD] = [h.id, d]
    }
    if (peak) return onSelect({ kind: 'geo', id: peak })

    // Then try the nearest city dot.
    let best: string | undefined
    let bestD = 20
    for (const h of hits.current.cities) {
      const d = (Math.hypot(h.x - x, h.y - y) - h.r) / scale
      if (d < bestD) [best, bestD] = [h.id, d]
    }
    if (best) return onSelect({ kind: 'city', id: best })
    // a river, or a mountain range's ridge, close to the finger
    if (geoTaps) {
      const mx = (sx - v.x) / v.k
      const my = (sy - v.y) / v.k
      let geo: string | undefined
      let geoD = Infinity
      for (const g of GEO_LINES) {
        if (!layers.has(g.kind === 'river' ? 'water' : 'mountains')) continue
        // in screen pixels: rivers are thin lines, ranges wide bands
        const reach = (g.kind === 'river' ? 13 : 9) / v.k
        if (mx < g.box[0] - reach || mx > g.box[2] + reach || my < g.box[1] - reach || my > g.box[3] + reach) continue
        const d = distToLines(mx, my, g.lines)
        if (d < reach && d * (g.kind === 'river' ? 1 : 1.4) < geoD) [geo, geoD] = [g.name, d * (g.kind === 'river' ? 1 : 1.4)]
      }
      if (geo) return onSelect({ kind: 'geo', id: geo })
    }
    // tiny divisions (Hong Kong, Macau…) catch taps near them
    for (const p of MAP.provinces) {
      if (!p.small) continue
      if (Math.hypot(p.cx * v.k + v.x - sx, p.cy * v.k + v.y - sy) < 18) return onSelect({ kind: 'province', id: p.id })
    }
    const el = document.elementFromPoint(clientX, clientY)?.closest('[data-prov],[data-country]')
    const id = el?.getAttribute('data-prov')
    const country = el?.getAttribute('data-country')
    onSelect(id ? { kind: 'province', id } : country ? { kind: 'country', id: country } : undefined)
  }

  const tapRef = useRef(tap)
  tapRef.current = tap

  // ---------- what to draw at this zoom ----------
  const layout = useMemo(() => {
    if (!view || !size.w) return undefined
    const { k, x, y } = view
    const z = k / fitK(size.w, size.h)
    const sx = (mx: number) => mx * k + x
    const sy = (my: number) => my * k + y
    const onScreen = (px: number, py: number, m = 40) => px > -m && px < size.w + m && py > -m && py < size.h + m

    const placed: Box[] = []
    const fits = (b: Box) => {
      if (b[0] < 4 || b[2] > size.w - 4 || b[1] < insets.top || b[3] > size.h - insets.bottom) return false
      for (const p of placed) if (b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]) return false
      placed.push(b)
      return true
    }
    type Anchor = 'middle' | 'start' | 'end'
    const textBox = (cx: number, cy: number, text: string, size: number, anchor: Anchor, tracking = 0): Box => {
      const w = [...text].length * size * (1 + tracking)
      const x0 = anchor === 'middle' ? cx - w / 2 : anchor === 'end' ? cx - w : cx
      return [x0 - 3, cy - size * 0.95 - 3, x0 + w + 3, cy + size * 0.3 + 3]
    }

    // cities visible at this zoom
    const minZ = (c: MapCity) => {
      if (quiz || (selected?.kind === 'city' && selected.id === c.id)) return 0
      if (c.rank === 1) return 0
      if (c.rank === 2) return 1.3
      if (c.rank === 3) return 1.7
      if (stories.has(c.id)) return 2.1
      return 2.7
    }
    const labelZ = (c: MapCity) => (c.rank === 1 ? 0 : c.rank === 2 ? 1.45 : c.rank === 3 ? 2.1 : stories.has(c.id) ? 2.5 : 3.2)
    // 省会 is 北京 and the capitals (rank 1–2), 城市 the rest; a picked city shows either way.
    // 历史 draws none: the era's own capitals and places stand in for today's cities.
    const shown = (c: MapCity) =>
      (selected?.kind === 'city' && selected.id === c.id) || (quiz ? !!quiz.cities?.has(c.id) : !layer && layers.has(c.rank <= 2 ? 'capitals' : 'cities'))
    const dots = CITIES.filter((c) => shown(c) && z >= minZ(c) && onScreen(sx(c.x), sy(c.y)))
    const selCity = selected?.kind === 'city' ? dots.find((c) => c.id === selected.id) : undefined

    type Label = { key: string; x: number; y: number; text: string; size: number; anchor: Anchor; cls: string; color?: string }
    const labels: Label[] = []
    const labelHits: LabelHit[] = []
    const cityHits = dots.map((c) => ({ id: c.id, x: sx(c.x), y: sy(c.y), r: c.rank === 1 ? 7 : c.rank === 2 ? 4.5 : 3.5 }))
    const cityLabel = (c: MapCity, active = false) => {
      const r = c.rank === 1 ? 7 : c.rank === 2 ? 4.5 : 3.5
      const px = sx(c.x)
      const py = sy(c.y)
      // a size or two under the province names, so the provinces still read first
      const size = active ? 17 : c.rank === 1 ? 15 : c.rank === 2 ? 14 : 13
      const text = c.name
      const gap = r + (active ? 7 : 5)
      const positions: [number, number, Anchor][] = [
        [px + gap, py + size * 0.32, 'start'],
        [px - gap, py + size * 0.32, 'end'],
        [px, py - gap - size * 0.3, 'middle'],
        [px, py + gap + size * 0.95, 'middle'],
      ]
      for (const [x, y, anchor] of positions) {
        const box = textBox(x, y, text, size, anchor)
        if (!active && cityHits.some((dot) => dot.id !== c.id &&
          dot.x + dot.r > box[0] && dot.x - dot.r < box[2] &&
          dot.y + dot.r > box[1] && dot.y - dot.r < box[3])) continue
        if (!fits(box)) continue
        const cls = active ? 'map-city map-selected' : c.rank <= 2 ? 'map-city map-capital' : 'map-city'
        labels.push({ key: `c-${c.id}`, x, y, text, size, anchor, cls })
        labelHits.push({ selection: { kind: 'city', id: c.id }, box })
        break
      }
    }

    const provinceLabel = (p: (typeof MAP.provinces)[number], active = false) => {
      const px = sx(p.cx)
      const py = sy(p.cy)
      const name = names.get(p.id)
      if (!name || !onScreen(px, py, 0)) return
      const text = name
      const size = active ? 19 : z < 1.3 ? 16 : 18
      const box = textBox(px, py, text, size, 'middle', 0.04)
      if (!fits(box)) return
      labels.push({ key: `p-${p.id}`, x: px, y: py, text, size, anchor: 'middle', cls: active ? 'map-province map-selected' : 'map-province' })
      labelHits.push({ selection: { kind: 'province', id: p.id }, box })
    }

    // Geography: a river, lake, range, peak, landform or sea's name (tap it for its card)
    const selGeo = selected?.kind === 'geo' ? selected.id : undefined
    type GeoSpec = { x: number; y: number; dy: number; text: string; size: number; cls: string; tracking: number }
    const labelSpec = (l: (typeof DETAIL.labels)[number]): GeoSpec =>
      l.kind === 'sea'
        ? { x: l.x, y: l.y, dy: 0, text: l.zh, size: 13, cls: 'map-sea', tracking: 0.4 }
        : l.kind === 'peak'
          ? { x: l.x, y: l.y, dy: 0, text: `▲${l.zh}`, size: 11, cls: 'map-shan', tracking: 0 }
          : l.kind === 'shan'
            ? { x: l.x, y: l.y, dy: 0, text: l.zh, size: 12, cls: 'map-range', tracking: 0.25 }
            : { x: l.x, y: l.y, dy: 0, text: l.zh, size: 12, cls: 'map-land', tracking: 0.3 }
    const geoSpec = (name: string): GeoSpec | undefined => {
      const r = DETAIL.rivers.find((g) => g.zh === name)
      if (r) return { x: r.x, y: r.y, dy: -4, text: name, size: 11, cls: 'map-water', tracking: 0 }
      const k = DETAIL.lakes.labels.find((g) => g.zh === name)
      if (k) return { x: k.x, y: k.y, dy: 14, text: name, size: 11, cls: 'map-water', tracking: 0 }
      const l = DETAIL.labels.find((g) => g.zh === name)
      return l && labelSpec(l)
    }
    const geoLabel = (name: string, g: GeoSpec) => {
      const on = name === selGeo
      const size = on ? g.size + 4 : g.size
      const px = sx(g.x)
      const py = sy(g.y) + g.dy
      const box = textBox(px, py, g.text, size, 'middle', g.tracking)
      if (!onScreen(px, py) || !fits(box)) return
      labels.push({ key: `g-${name}`, x: px, y: py, text: g.text, size, anchor: 'middle', cls: on ? `${g.cls} map-selected` : g.cls })
      if (geoTaps && !layer) labelHits.push({ selection: { kind: 'geo', id: name }, box })
    }

    // Region names first: they're what the 分区 map is for. Taps go through them to the province.
    if (areas && z < 5)
      for (const a of areas) {
        const size = a.small ? (z < 1.3 ? 14 : 16) : z < 1.3 ? 21 : 26
        const box = textBox(sx(a.x), sy(a.y), a.text, size, 'middle', 0.12)
        if (onScreen(sx(a.x), sy(a.y), 0) && fits(box)) labels.push({ key: `a-${a.key}`, x: sx(a.x), y: sy(a.y), text: a.text, size, anchor: 'middle', cls: 'map-region', color: a.color })
      }

    // 历史: the era's capitals, stories and places, named where there's room
    if (layer) {
      const order = { capital: 0, story: 1, event: 2, place: 3 } as const
      const pins = [...layer.pins].sort((a, b) => +(b.id === selected?.id) - +(a.id === selected?.id) || order[a.kind] - order[b.kind])
      for (const p of pins) {
        const px = sx(p.x)
        const py = sy(p.y)
        if (!onScreen(px, py, 0)) continue
        if (p.kind === 'event' && z < 1.4 && p.id !== selected?.id) continue
        const size = p.id === selected?.id ? 17 : p.kind === 'capital' ? 15 : 14
        for (const [lx, anchor] of [[px + 12, 'start'], [px - 12, 'end']] as const) {
          const box = textBox(lx, py + size * 0.32, p.name, size, anchor)
          if (fits(box)) {
            labels.push({ key: `pin-${p.id}`, x: lx, y: py + size * 0.32, text: p.name, size, anchor, cls: p.id === selected?.id ? 'map-city map-selected' : 'map-city map-capital' })
            break
          }
        }
      }
      // who held the land around, in place of today's country names
      layer.neighbours.forEach((n, i) => {
        const active = selected?.kind === 'neighbour' && selected.id === String(i)
        const size = active ? 17 : z < 1.3 ? 13 : 15
        const box = textBox(sx(n.x), sy(n.y), n.name, size, 'middle', 0.15)
        if (!onScreen(sx(n.x), sy(n.y), 0) || !fits(box)) return
        labels.push({ key: `nb-${i}`, x: sx(n.x), y: sy(n.y), text: n.name, size, anchor: 'middle', cls: active ? 'map-neighbour map-selected' : 'map-neighbour' })
        labelHits.push({ selection: { kind: 'neighbour', id: String(i) }, box })
      })
    }

    // Keep the selection and nearby place names ahead of background geography.
    if (selCity) cityLabel(selCity, true)
    const selProvince = selected?.kind === 'province' ? PROVINCE_CENTRE.get(selected.id) : undefined
    if (selProvince) provinceLabel(selProvince, true)
    const selGeoSpec = selGeo ? geoSpec(selGeo) : undefined
    if (selGeo && selGeoSpec) geoLabel(selGeo, selGeoSpec)
    for (const c of dots.filter((c) => c.rank === 1)) if (c !== selCity) cityLabel(c)
    // zoomed in, province names make way for cities; with no cities to show they stay
    if (layers.has('provinces') && (z < 2.9 || !layers.has('cities')) && z >= 0.6 && !layer)
      for (const p of MAP.provinces)
        if (p !== selProvince && (!p.small || z >= 1.6)) provinceLabel(p)
    if (z < 0.6 && fits(textBox(sx(W * 0.55), sy(H * 0.55), '中国', 20, 'middle', 0.2)))
      labels.push({ key: 'china', x: sx(W * 0.55), y: sy(H * 0.55), text: '中国', size: 20, anchor: 'middle', cls: 'map-province' })
    const ranked = dots.filter((c) => c.rank > 1 && c !== selCity && z >= labelZ(c)).sort((a, b) => a.rank - b.rank || +stories.has(b.id) - +stories.has(a.id) || b.pop - a.pop)
    for (const c of ranked) cityLabel(c)

    // 名胜: the famous ones from the start, the rest as you zoom in (the picked one always)
    const marks: (Landmark & { px: number; py: number; on: boolean })[] = []
    const landmarkHits: (CityHit & { page?: string })[] = []
    if (!layer)
      for (const l of [...landmarks].sort((a, b) => (a.famous ?? 99) - (b.famous ?? 99))) {
        const on = selGeo === l.name
        if (!on && (!layers.has('landmarks') || z < landmarkZ(l))) continue
        const px = sx(l.x)
        const py = sy(l.y)
        if (!onScreen(px, py, 0)) continue
        marks.push({ ...l, px, py, on })
        landmarkHits.push({ id: l.name, page: l.page, x: px, y: py, r: 15 })
        const size = on ? 16 : 12
        for (const [x, y, anchor] of [[px + 10, py + 4, 'start'], [px - 10, py + 4, 'end'], [px, py + 20, 'middle']] as [number, number, Anchor][]) {
          const box = textBox(x, y, l.name, size, anchor)
          if (!fits(box)) continue
          labels.push({ key: `m-${l.name}`, x, y, text: l.name, size, anchor, cls: on ? 'map-city map-selected' : 'map-city map-landmark' })
          landmarkHits.push({ id: l.name, page: l.page, x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, r: Math.max(14, (box[2] - box[0]) / 2) })
          break
        }
      }

    // 百科 pins: once zoomed in, after cities, before the background geography
    const pins: (MapSight & { px: number; py: number })[] = []
    const sightHits: CityHit[] = []
    if (z >= SIGHT_Z && onSight && layers.has('wiki'))
      for (const p of sights) {
        const px = sx(p.x)
        const py = sy(p.y)
        if (!onScreen(px, py, 0)) continue
        pins.push({ ...p, px, py })
        sightHits.push({ id: p.id, x: px, y: py, r: 16 })
        const size = 12
        for (const [x, y, anchor] of [[px + 9, py + 4, 'start'], [px - 9, py + 4, 'end'], [px, py + 19, 'middle']] as [number, number, Anchor][]) {
          const box = textBox(x, y, p.name, size, anchor)
          if (!fits(box)) continue
          labels.push({ key: `s-${p.id}`, x, y, text: p.name, size, anchor, cls: p.person ? 'map-city map-person' : 'map-city map-sight' })
          sightHits.push({ id: p.id, x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, r: Math.max(14, (box[2] - box[0]) / 2) })
          break
        }
      }

    const world = layers.has('world')
    for (const l of DETAIL.labels) if (l.kind === 'sea' && world && z >= 0.6 && l.zh !== selGeo) geoLabel(l.zh, labelSpec(l))
    // countries: China's neighbours always, the rest of the world as there's room (big ones first)
    const selCountry = selected?.kind === 'country' ? DETAIL.neighbours.find((n) => n.id === selected.id) : undefined
    const countryZ = (rank: number) => (rank <= 1 ? 0 : rank === 2 ? 0.25 : rank === 3 ? 0.7 : rank === 4 ? 1.4 : 2.4)
    const countries = [...DETAIL.neighbours].sort((a, b) => +(b === selCountry) - +(a === selCountry) || a.rank - b.rank)
    // 历史: today's countries didn't exist yet; the era names its own neighbours (above)
    if (z < 6 && (!layer || layer.today))
      for (const n of countries) {
        const active = n === selCountry
        if (!active && (!world || z < countryZ(n.rank))) continue
        const size = active ? 17 : 12
        const box = textBox(sx(n.x), sy(n.y), n.zh, size, 'middle', 0.15)
        if (onScreen(sx(n.x), sy(n.y)) && fits(box)) {
          labels.push({ key: `n-${n.id}`, x: sx(n.x), y: sy(n.y), text: n.zh, size, anchor: 'middle', cls: active ? 'map-country map-selected' : 'map-country' })
          labelHits.push({ selection: { kind: 'country', id: n.id }, box })
        }
      }
    if (layer && z >= 0.8)
      for (const r of layer.routes)
        if (onScreen(sx(r.x), sy(r.y)) && fits(textBox(sx(r.x), sy(r.y) - 6, r.name, 12, 'middle')))
          labels.push({ key: `route-${r.name}`, x: sx(r.x), y: sy(r.y) - 6, text: r.name, size: 12, anchor: 'middle', cls: 'map-route' })
    // water and land last: they give way to cities
    if (layers.has('water')) {
      for (const r of DETAIL.rivers) if (z >= r.lz && r.zh !== selGeo) geoLabel(r.zh, geoSpec(r.zh)!)
      if (z >= 1.5) for (const l of DETAIL.lakes.labels) if (l.zh !== selGeo) geoLabel(l.zh, geoSpec(l.zh)!)
    }
    const rangeRank = new Map(DETAIL.ranges.map((r) => [r.zh, r.rank]))
    for (const l of DETAIL.labels) {
      if (l.kind === 'sea' || l.zh === selGeo) continue
      if (!layers.has(l.kind === 'land' ? 'land' : 'mountains')) continue
      if (l.kind === 'peak' && z < 1.8) continue
      if (l.kind === 'shan' && z < (rangeRank.get(l.zh) === 1 ? 0.9 : 1.6)) continue
      if (l.kind === 'land' && z < 0.7) continue
      geoLabel(l.zh, labelSpec(l))
    }
    // 考考我: famous peaks as bare ▲ marks, each tappable
    const peaks = quiz?.peaks
      ? DETAIL.labels
          .filter((l) => l.kind === 'peak' && (quiz.peaks!.has(l.zh) || l.zh === selGeo) && onScreen(sx(l.x), sy(l.y)))
          .map((l) => ({ id: l.zh, x: sx(l.x), y: sy(l.y), r: 16, on: l.zh === selGeo }))
      : []
    // a quiz shows no names: the names are what it asks about
    if (quiz) return { z, dots, pins, marks, peaks, labels: [], selGeoSpec, hits: { labels: [], cities: cityHits, sights: sightHits, landmarks: landmarkHits, peaks } }
    return { z, dots, pins, marks, peaks, labels, selGeoSpec, hits: { labels: labelHits, cities: cityHits, sights: sightHits, landmarks: landmarkHits, peaks } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, size.w, size.h, insets.top, insets.bottom, selected?.kind, selected?.id, stories, names, areas, sights, onSight, layer, layers, landmarks, geoTaps, quiz])

  useLayoutEffect(() => {
    if (layout) hits.current = layout.hits
  }, [layout])

  const v = view
  const selProv = selected?.kind === 'province' ? selected.id : undefined
  const selCity = selected?.kind === 'city' ? selected.id : undefined
  const selCountry = selected?.kind === 'country' ? selected.id : undefined
  const selState = selected?.kind === 'state' ? selected.id : undefined
  const riverW = (major: boolean) => (layout ? (major ? Math.min(3.2, 1.3 + layout.z * 0.12) : Math.min(2, 0.6 + layout.z * 0.1)) : 1)
  /** a range's band, in screen pixels: wider as you zoom in */
  const rangeW = (rank: number) => (layout ? (rank === 1 ? Math.min(13, 5 + layout.z * 1.6) : Math.min(9, 3.5 + layout.z * 1.2)) : 6)
  const selGeo = selected?.kind === 'geo' ? selected.id : undefined
  const selRiver = selGeo ? DETAIL.rivers.find((r) => r.zh === selGeo) : undefined

  return (
    <div ref={wrap} className="map-ocean absolute inset-0 touch-none overflow-hidden select-none" style={{ cursor: 'grab' }}>
      {v && (
        <svg ref={svg} width={size.w} height={size.h} className="absolute top-0 left-0 origin-top-left will-change-transform" role="img" aria-label="可以拖动和放大的中国地图">
          <g transform={`translate(${v.x} ${v.y}) scale(${v.k})`} strokeLinejoin="round">
            {DETAIL.neighbours.map((n) => (
              <path
                key={n.id}
                data-country={n.id}
                d={n.d}
                className="map-abroad"
                style={n.id === selCountry ? { fill: 'color-mix(in oklab, var(--color-huang) 45%, var(--map-abroad))' } : undefined}
                strokeWidth={0.8}
                strokeOpacity={layer && !layer.today ? 0.35 : 1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* 历史: today's provinces stay as faint lines under the era, for finding your way */}
            {Object.entries(DETAIL.provinces).map(([id, d]) => (
              <path
                key={id}
                data-prov={id}
                d={d}
                fill={fill(id)}
                stroke="var(--map-province-line)"
                strokeWidth={layer ? 0.8 : 1.3}
                strokeOpacity={layer ? 0.3 : 1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {layer?.states.map((st, i) => (
              <path
                key={`${st.name}-${i}`}
                data-state={i}
                d={st.d}
                fillRule="evenodd"
                fill={`color-mix(in oklab, ${st.color} ${selState === String(i) ? 52 : 34}%, transparent)`}
                stroke={st.color}
                strokeWidth={selState === String(i) ? 2.6 : 1.4}
                strokeDasharray={st.kind === 'state' ? undefined : '5 3'}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* mountain ranges: a soft band with a darker ridge down the middle */}
            {DETAIL.ranges.map((r) =>
              layers.has('mountains') || r.zh === selGeo ? (
                <g key={r.zh} pointerEvents="none" className={r.zh === selGeo ? 'map-ridge map-ridge-on' : 'map-ridge'}>
                  <path d={r.d} strokeWidth={rangeW(r.rank)} className="map-ridge-band" vectorEffect="non-scaling-stroke" />
                  <path d={r.d} strokeWidth={rangeW(r.rank) * 0.38} className="map-ridge-line" vectorEffect="non-scaling-stroke" />
                </g>
              ) : null,
            )}
            {layers.has('water') && <path d={DETAIL.lakes.d} className="map-lake" pointerEvents="none" />}
            {DETAIL.rivers.map((r) =>
              !layers.has('water') && r.zh !== selGeo ? null : isCanal(r.zh) ? (
                <path key={r.zh} d={r.d} fill="none" className="map-canal" strokeWidth={riverW(false) + 0.4} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" pointerEvents="none" />
              ) : (
                <path key={r.zh} d={r.d} fill="none" className="map-river" strokeWidth={riverW(r.major)} strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
              ),
            )}
            {/* the picked river: drawn again on top, thicker, with a halo */}
            {selRiver && (
              <g pointerEvents="none" fill="none" strokeLinecap="round">
                <path d={selRiver.d} stroke="var(--map-halo)" strokeWidth={riverW(true) + 7} vectorEffect="non-scaling-stroke" />
                {/* 考考我: the river asked about is red, like everything else a quiz points at */}
                <path d={selRiver.d} className="map-river-on" style={quiz ? { stroke: 'var(--color-zhu)' } : undefined} strokeWidth={riverW(true) + (quiz ? 3 : 2.5)} vectorEffect="non-scaling-stroke" />
              </g>
            )}
            {layer?.routes.map((r) => (
              <path key={r.name} d={r.d} fill="none" stroke="var(--map-route)" strokeWidth={2.4} strokeDasharray="7 5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
            ))}
            {selCountry && (
              <path
                d={DETAIL.neighbours.find((n) => n.id === selCountry)?.d}
                fill="none"
                stroke="var(--text)"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />
            )}
            {selProv && (
              <path
                d={(DETAIL.provinces as Record<string, string>)[selProv]}
                fill="none"
                stroke="var(--text)"
                strokeWidth={2.6}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />
            )}
          </g>
          {layout && (
            <g pointerEvents="none">
              {MAP.provinces
                .filter((p) => p.small && layout.z < 3 && !layer)
                .map((p) => (
                  <circle key={p.id} cx={p.cx * v.k + v.x} cy={p.cy * v.k + v.y} r={selProv === p.id ? 7 : 4} fill={fill(p.id)} stroke="var(--text)" strokeWidth={selProv === p.id ? 2.5 : 1} />
                ))}
              {layout.dots.map((c) => {
                const cx = c.x * v.k + v.x
                const cy = c.y * v.k + v.y
                const r = c.rank <= 2 ? 4.5 : 3.5
                return (
                  <g key={c.id}>
                    {c.id === selCity && <circle cx={cx} cy={cy} r={11} className="map-pulse" />}
                    {c.rank === 1 ? (
                      <path d={star(cx, cy, 7)} fill="#ED5126" stroke="var(--map-halo)" strokeWidth={1.5} />
                    ) : (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={c.id === selCity ? r + 1.5 : r}
                        fill={quiz && c.id === selCity ? '#ED5126' : c.kind === 'spot' ? '#F7A43A' : 'var(--map-halo)'}
                        stroke={c.rank <= 2 ? 'var(--text)' : 'var(--mute)'}
                        strokeWidth={c.rank <= 2 ? 2 : 1.5}
                      />
                    )}
                  </g>
                )
              })}
              {layout.peaks.map((p) => (
                <path
                  key={`pk-${p.id}`}
                  d={`M${p.x} ${p.y - (p.on ? 10 : 8)}L${p.x + (p.on ? 9 : 7.5)} ${p.y + (p.on ? 6 : 5)}L${p.x - (p.on ? 9 : 7.5)} ${p.y + (p.on ? 6 : 5)}Z`}
                  fill={p.on ? 'var(--color-zhu)' : '#8a6d4c'}
                  stroke="var(--map-halo)"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
              ))}
              {/* a picked lake, peak, landform or sea: a ring where it is */}
              {layout.selGeoSpec && !selRiver && !DETAIL.ranges.some((r) => r.zh === selGeo) && (
                <circle cx={layout.selGeoSpec.x * v.k + v.x} cy={layout.selGeoSpec.y * v.k + v.y} r={13} className="map-pulse" />
              )}
              {layout.marks.map((m) => (
                <g key={`lm-${m.name}`}>
                  {m.on && <circle cx={m.px} cy={m.py} r={13} className="map-pulse" />}
                  <circle cx={m.px} cy={m.py} r={m.on ? 8 : m.famous && m.famous <= 10 ? 7 : 6} className="map-landmark-dot" strokeWidth={1.5} />
                  <path d={roof(m.px, m.py, m.on ? 1.2 : m.famous && m.famous <= 10 ? 1.05 : 0.9)} fill="white" />
                </g>
              ))}
              {layout.pins.map((p) =>
                p.person ? (
                  <g key={`pin-${p.id}`}>
                    <circle cx={p.px} cy={p.py} r={6} fill="#8E5BB5" stroke="var(--map-halo)" strokeWidth={1.5} />
                    <circle cx={p.px} cy={p.py - 1.6} r={1.7} fill="white" />
                    <path d={`M${p.px - 3} ${p.py + 3.2}a3 2.6 0 0 1 6 0z`} fill="white" />
                  </g>
                ) : (
                  <rect key={`pin-${p.id}`} x={p.px - 4} y={p.py - 4} width={8} height={8} transform={`rotate(45 ${p.px} ${p.py})`} fill="var(--color-zhu)" stroke="var(--map-halo)" strokeWidth={1.5} />
                ),
              )}
              {layer?.pins.map((p) => (
                <PinMark key={p.id} pin={p} x={p.x * v.k + v.x} y={p.y * v.k + v.y} on={selected?.kind === 'pin' && selected.id === p.id} z={layout.z} />
              ))}
              {layer?.routes.map((r) => (
                <circle key={`end-${r.name}`} cx={r.end[0] * v.k + v.x} cy={r.end[1] * v.k + v.y} r={4.5} fill="var(--map-route)" stroke="var(--map-halo)" strokeWidth={1.5} />
              ))}
              {layout.labels.map((l) => (
                <text
                  key={l.key}
                  x={l.x}
                  y={l.y}
                  fontSize={l.size}
                  textAnchor={l.anchor}
                  className={l.cls}
                  style={l.color ? { fill: l.color } : undefined}
                >
                  {l.text}
                </text>
              ))}
            </g>
          )}
        </svg>
      )}
    </div>
  )
}

/** 历史 pins: 都 for capitals, the first character of a story, a dot for places, a diamond for events. */
function PinMark({ pin, x, y, on, z }: { pin: MapPin; x: number; y: number; on: boolean; z: number }) {
  if (pin.kind === 'event' && z < 1.4 && !on) return null
  const ring = on ? <circle cx={x} cy={y} r={15} className="map-pulse" /> : null
  if (pin.kind === 'capital')
    return (
      <g>
        {ring}
        <rect x={x - 8} y={y - 8} width={16} height={16} rx={3} fill="#C8341A" stroke="var(--map-halo)" strokeWidth={1.5} />
        <text x={x} y={y + 4.5} fontSize={12} textAnchor="middle" className="map-pin-text">
          都
        </text>
      </g>
    )
  if (pin.kind === 'story')
    return (
      <g>
        {ring}
        <circle cx={x} cy={y} r={on ? 11 : 10} fill="var(--map-halo)" stroke="var(--color-zhu)" strokeWidth={2.5} />
        <text x={x} y={y + 4.5} fontSize={12} textAnchor="middle" className="map-pin-story">
          {[...pin.name][0]}
        </text>
      </g>
    )
  if (pin.kind === 'event')
    return (
      <g>
        {ring}
        <path d={`M${x},${y - 7}L${x + 7},${y}L${x},${y + 7}L${x - 7},${y}Z`} fill="var(--color-huang)" stroke="var(--text)" strokeWidth={1.5} />
      </g>
    )
  return (
    <g>
      {ring}
      <circle cx={x} cy={y} r={on ? 6.5 : 5} fill="var(--color-dai)" stroke="var(--map-halo)" strokeWidth={2} />
    </g>
  )
}

/** A little temple, white on the 名胜 dot: a roof over a wall. */
function roof(x: number, y: number, s: number) {
  const r = (n: number) => n.toFixed(1)
  return `M${r(x - 4 * s)} ${r(y - 0.4 * s)}L${r(x)} ${r(y - 4 * s)}L${r(x + 4 * s)} ${r(y - 0.4 * s)}ZM${r(x - 2.6 * s)} ${r(y + 0.2 * s)}h${r(5.2 * s)}v${r(3.4 * s)}h${r(-5.2 * s)}Z`
}

function star(cx: number, cy: number, r: number) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r * 0.45 : r
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}
