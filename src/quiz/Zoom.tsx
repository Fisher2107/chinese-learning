import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'

type Box = [number, number, number, number]
/** the part of the picture on screen: its top-left corner and width (the height follows the screen) */
interface View {
  x: number
  y: number
  w: number
}

export interface ZoomApi {
  /** fly so this box (x, y, width, height) fills the screen */
  show: (b: Box) => void
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * A picture you can drag, pinch, wheel or double-tap to zoom. A tap (a touch that barely moved)
 * calls onTap with where it landed in the picture's own coordinates.
 */
export function Zoom({
  box,
  children,
  onTap,
  api,
  className = '',
}: {
  box: Box
  children: ReactNode
  onTap?: (p: { x: number; y: number; clientX: number; clientY: number; unit: number }) => void
  api?: Ref<ZoomApi>
  className?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>()
  const live = useRef<View>(undefined)
  const anim = useRef(0)
  const tapRef = useRef(onTap)
  tapRef.current = onTap

  const fit = (b: Box, s = size): View => {
    const pad = 1.06
    const w = Math.max(b[2], (b[3] * s.w) / s.h) * pad
    const h = (w * s.h) / s.w
    return { x: b[0] + b[2] / 2 - w / 2, y: b[1] + b[3] / 2 - h / 2, w }
  }
  const home = () => fit(box)

  const clampW = (w: number) => Math.min(Math.max(w, home().w / 10), home().w * 1.3)

  /** zoom between a tenth of the picture and a bit more than all of it, and keep it on screen */
  function clamp(v: View): View {
    if (!size.w) return v
    const w = clampW(v.w)
    const h = (w * size.h) / size.w
    const x = Math.min(Math.max(v.x, box[0] - w * 0.6), box[0] + box[2] - w * 0.4)
    const y = Math.min(Math.max(v.y, box[1] - h * 0.6), box[1] + box[3] - h * 0.4)
    return { x, y, w }
  }

  function set(v: View) {
    live.current = v
    setView(v)
  }

  function flyTo(target: View, ms = 450) {
    cancelAnimationFrame(anim.current)
    const from = live.current ?? target
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      const e = ease(t)
      const w = from.w * (target.w / from.w) ** e
      // the centre moves in a straight line
      const h = (w * size.h) / size.w
      const c0 = [from.x + from.w / 2, from.y + (from.w * size.h) / size.w / 2]
      const c1 = [target.x + target.w / 2, target.y + (target.w * size.h) / size.w / 2]
      const cx = c0[0] + (c1[0] - c0[0]) * e
      const cy = c0[1] + (c1[1] - c0[1]) * e
      set({ x: cx - w / 2, y: cy - h / 2, w })
      if (t < 1) anim.current = requestAnimationFrame(step)
    }
    anim.current = requestAnimationFrame(step)
  }

  useImperativeHandle(api, () => ({ show: (b) => size.w && flyTo(clamp(fit(b))) }))

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // first view, and a new picture: the whole of it
  useLayoutEffect(() => {
    if (!size.w || !size.h) return
    set(fit(box))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h, box[0], box[1], box[2], box[3]])

  useEffect(() => () => cancelAnimationFrame(anim.current), [])

  // ---------- gestures ----------
  useEffect(() => {
    const el = wrap.current
    if (!el || !size.w) return
    const pts = new Map<number, { x: number; y: number }>()
    let g: { kind: 'pan'; v: View; x: number; y: number; t: number; moved: number } | { kind: 'pinch'; v: View; mid: [number, number]; dist: number } | undefined
    let lastTap = { t: 0, x: 0, y: 0 }
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const two = () => {
      const [a, b] = [...pts.values()]
      return { mid: [(a.x + b.x) / 2, (a.y + b.y) / 2] as [number, number], dist: Math.hypot(a.x - b.x, a.y - b.y) || 1 }
    }
    const zoomAt = (v: View, sx: number, sy: number, want: number): View => {
      const w = clampW(want)
      const px = v.x + (sx * v.w) / size.w
      const py = v.y + (sy * v.w) / size.w
      return clamp({ x: px - (sx * w) / size.w, y: py - (sy * w) / size.w, w })
    }
    function down(e: PointerEvent) {
      cancelAnimationFrame(anim.current)
      el!.setPointerCapture(e.pointerId)
      pts.set(e.pointerId, local(e))
      const v = live.current!
      if (pts.size === 1) g = { kind: 'pan', v, ...local(e), t: performance.now(), moved: 0 }
      else if (pts.size === 2) g = { kind: 'pinch', v, ...two() }
    }
    function move(e: PointerEvent) {
      if (!pts.has(e.pointerId) || !g) return
      const p = local(e)
      pts.set(e.pointerId, p)
      if (g.kind === 'pinch' && pts.size >= 2) {
        const { mid, dist } = two()
        const w = clampW(g.v.w * (g.dist / dist))
        // the point under the fingers' middle stays under it
        const px = g.v.x + (g.mid[0] * g.v.w) / size.w
        const py = g.v.y + (g.mid[1] * g.v.w) / size.w
        set(clamp({ x: px - (mid[0] * w) / size.w, y: py - (mid[1] * w) / size.w, w }))
      } else if (g.kind === 'pan') {
        g.moved = Math.max(g.moved, Math.hypot(p.x - g.x, p.y - g.y))
        const k = g.v.w / size.w
        set(clamp({ x: g.v.x - (p.x - g.x) * k, y: g.v.y - (p.y - g.y) * k, w: g.v.w }))
      }
    }
    function up(e: PointerEvent) {
      if (!pts.has(e.pointerId)) return
      pts.delete(e.pointerId)
      const p = local(e)
      if (g?.kind === 'pan' && g.moved < 8 && performance.now() - g.t < 500) {
        const now = performance.now()
        const v = live.current!
        // double tap: zoom in there
        if (now - lastTap.t < 300 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
          flyTo(zoomAt(v, p.x, p.y, v.w / 2), 300)
          lastTap = { t: 0, x: 0, y: 0 }
        } else {
          lastTap = { t: now, x: p.x, y: p.y }
          tapRef.current?.({ x: v.x + (p.x * v.w) / size.w, y: v.y + (p.y * v.w) / size.w, clientX: e.clientX, clientY: e.clientY, unit: v.w / size.w })
        }
      }
      // one finger lifted from a pinch: carry on panning with the other
      if (pts.size === 1) {
        const [q] = [...pts.values()]
        g = { kind: 'pan', v: live.current!, ...q, t: 0, moved: 99 }
      } else if (!pts.size) g = undefined
    }
    function wheel(e: WheelEvent) {
      e.preventDefault()
      const p = local(e)
      const v = live.current!
      set(zoomAt(v, p.x, p.y, v.w * Math.exp(e.deltaY * 0.002)))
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h, box[0], box[1], box[2], box[3]])

  const v = view
  const h = v && size.w ? (v.w * size.h) / size.w : 0
  return (
    <div ref={wrap} className={`relative touch-none overflow-hidden select-none ${className}`}>
      {v && size.w > 0 && (
        <svg className="absolute inset-0 block size-full" viewBox={`${v.x} ${v.y} ${v.w} ${h}`} preserveAspectRatio="none">
          {children}
        </svg>
      )}
    </div>
  )
}
