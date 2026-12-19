import type { ReactNode } from 'react'
import type { Shape } from '../types.ts'

/** Draws shapes as one silhouette: an outline pass under a fill pass, so overlaps show no seams. */
export function Silhouette({ shapes, fill = 'var(--skin)', line = 'var(--skin-line)', width = 2.6 }: { shapes: Shape[]; fill?: string; line?: string; width?: number }) {
  return (
    <>
      <g fill={line} stroke={line} strokeWidth={width} strokeLinejoin="round">
        {shapes.map((s, i) => (
          <Draw key={i} s={s} />
        ))}
      </g>
      <g fill={fill}>
        {shapes.map((s, i) => (
          <Draw key={i} s={s} />
        ))}
      </g>
    </>
  )
}

export function Draw({ s, ...rest }: { s: Shape } & React.SVGProps<SVGElement>) {
  const p = rest as Record<string, unknown>
  if ('c' in s) return <circle cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...p} />
  if ('e' in s) {
    const [cx, cy, rx, ry, deg = 0] = s.e
    return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={deg ? `rotate(${deg} ${cx} ${cy})` : undefined} {...p} />
  }
  return <path d={s.d} {...p} />
}

/** Thin detail lines (creases, outlines inside the body). */
export function Lines({ children, color = 'var(--skin-line)', width = 1.3 }: { children: ReactNode; color?: string; width?: number }) {
  return (
    <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  )
}
