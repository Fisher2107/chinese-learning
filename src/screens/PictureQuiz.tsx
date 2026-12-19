import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircleIcon, HandTapIcon, PencilSimpleIcon, XCircleIcon, XIcon } from '@phosphor-icons/react'
import { back, go, usePageState } from '../lib/router.ts'
import { addCoins, recordActivity } from '../lib/stats.ts'
import { Button, PageHeader, ProgressBar } from '../components/ui.tsx'
import { Zoom, type ZoomApi } from '../quiz/Zoom.tsx'
import type { Kind, Name, QuizApp, Scene, Shape, Spot } from '../quiz/types.ts'
import { fixAnswer, isKnown, knownKey, loadKnown, match, namesFor, optionsFor, pickRound, pool, pyOf, saveAnswer, type Question } from '../quiz/words.ts'
import { BODY } from '../quiz/body/app.ts'
import { FAMILY } from '../quiz/family/app.ts'

/** 看图考考我: quiz/<app> is its home, quiz/<app>/<scene|all>/<name|find>[/<kind>] a round. */
const APPS: Record<string, QuizApp> = { body: BODY, family: FAMILY }

export function PictureQuiz({ app: id = '', scene, mode, kind }: { app?: string; scene?: string; mode?: string; kind?: string }) {
  const app = APPS[id]
  useEffect(() => {
    if (!app) go('shelf', true)
  }, [app])
  if (!app) return null
  if (scene && (scene === 'all' || app.scenes.some((s) => s.id === scene)) && (mode === 'name' || mode === 'find'))
    return <Round id={id} app={app} sceneId={scene} mode={mode} kind={app.kinds?.find((k) => k.id === kind)} />
  return <Home id={id} app={app} />
}

function remember(key: string, fallback: string): [string, (v: string) => void] {
  let v = fallback
  try {
    v = localStorage.getItem(key) ?? fallback
  } catch {
    // private mode
  }
  return [
    v,
    (next: string) => {
      try {
        localStorage.setItem(key, next)
      } catch {
        // private mode: forgotten next time
      }
    },
  ]
}

/** A word: hold it for its pinyin, let go and it's gone. */
function Peek({ name, className = '' }: { name: Name; className?: string }) {
  const [on, setOn] = useState(false)
  const off = () => setOn(false)
  return (
    <span
      className={`relative inline-block cursor-pointer underline decoration-current/25 decoration-dotted decoration-2 underline-offset-[5px] select-none ${className}`}
      onPointerDown={() => setOn(true)}
      onPointerUp={off}
      onPointerLeave={off}
      onPointerCancel={off}
      onContextMenu={(e) => e.preventDefault()}
    >
      {name.w}
      {on && (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 rounded-lg bg-text px-2.5 py-1 text-[15px] font-bold whitespace-nowrap text-bg no-underline shadow-lg">
          {pyOf(name)}
        </span>
      )}
    </span>
  )
}

// ---------- home ----------

function Home({ id, app }: { id: string; app: QuizApp }) {
  const [savedMode, keepMode] = remember(`${app.key}:mode`, 'name')
  const [savedKind, keepKind] = remember(`${app.key}:kind`, '')
  const [mode, setMode] = useState(savedMode === 'find' ? 'find' : 'name')
  const [kindId, setKindId] = useState(savedKind)
  const kind = app.kinds?.find((k) => k.id === kindId)
  const known = useMemo(() => loadKnown(app), [app])
  const count = (sceneId: string) => {
    const all = pool(app, sceneId, kind)
    return { k: all.filter((x) => isKnown(known, knownKey(x.scene.id, x.spot.id, kind?.id))).length, n: all.length }
  }
  const start = (sceneId: string) => go(`quiz/${id}/${sceneId}/${mode}${kind ? `/${kind.id}` : ''}`)

  return (
    <div>
      <PageHeader title={app.title} fallback="shelf" />
      <div className="mx-auto max-w-xl px-4 pb-16">
        <p className="text-[15px] font-bold text-mute">{app.intro}</p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-sunken p-1.5">
          {(
            [
              ['name', '写名字', app.modes[0], PencilSimpleIcon],
              ['find', '点图片', app.modes[1], HandTapIcon],
            ] as const
          ).map(([m, label, sub, Icon]) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m)
                keepMode(m)
              }}
              className={`flex flex-col items-center rounded-xl px-2 py-2.5 ${mode === m ? 'bg-surface shadow-[0_2px_8px_rgba(0,0,0,0.1)]' : 'text-mute'}`}
            >
              <span className="flex items-center gap-1.5 text-[17px] font-black" style={mode === m ? { color: app.color } : undefined}>
                <Icon size={18} weight="bold" />
                {label}
              </span>
              <span className="text-[12px] font-bold text-mute">{sub}</span>
            </button>
          ))}
        </div>

        {app.kinds && (
          <div className="mt-4">
            <div className="px-1 text-[14px] font-extrabold text-mute">考哪种叫法</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[{ id: '', name: '全部' }, ...app.kinds].map((k) => (
                <button
                  key={k.id || 'all'}
                  aria-pressed={kindId === k.id}
                  onClick={() => {
                    setKindId(k.id)
                    keepKind(k.id)
                  }}
                  className={`h-9 rounded-full border-2 px-3.5 text-[15px] font-extrabold ${kindId === k.id ? 'text-white' : 'border-line'}`}
                  style={kindId === k.id ? { background: app.color, borderColor: app.color } : undefined}
                >
                  {k.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          {app.scenes.map((s) => {
            const { k, n } = count(s.id)
            if (!n) return null
            return (
              <button key={s.id} onClick={() => start(s.id)} className="tile flex w-full items-center gap-3 p-3 text-left">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                  <svg viewBox={s.box.join(' ')} className="size-full" preserveAspectRatio="xMidYMid meet">
                    {s.art}
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[19px] font-black">{s.name}</span>
                    <span className="text-[13px] font-extrabold text-mute">
                      会了 {k}/{n}
                    </span>
                  </div>
                  <div className="truncate text-[13px] font-bold text-mute">{s.blurb}</div>
                  <ProgressBar value={k / n} color={app.color} className="mt-1.5 !h-2.5" />
                </div>
              </button>
            )
          })}
          {(() => {
            const { k, n } = count('all')
            return (
              <Button tone="plain" className="mt-2 w-full" onClick={() => start('all')}>
                全部混着考 · {k}/{n}
              </Button>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

// ---------- drawing spots ----------

const shapesOf = (s: Spot): Shape[] => (Array.isArray(s.shape) ? s.shape : [s.shape])

function ShapeEl({ shape, ...rest }: { shape: Shape } & React.SVGProps<SVGElement>) {
  const props = rest as Record<string, unknown>
  if ('c' in shape) return <circle cx={shape.c[0]} cy={shape.c[1]} r={shape.c[2]} {...props} />
  if ('e' in shape) {
    const [cx, cy, rx, ry, deg = 0] = shape.e
    return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={deg ? `rotate(${deg} ${cx} ${cy})` : undefined} {...props} />
  }
  return <path d={shape.d} {...props} />
}

/** A box around a spot, from what's drawn (so paths count too). */
function spotBox(id: string): [number, number, number, number] | undefined {
  let b: [number, number, number, number] | undefined
  document.querySelectorAll<SVGGraphicsElement>(`[data-spot="${CSS.escape(id)}"]`).forEach((el) => {
    const r = el.getBBox()
    b = b ? [Math.min(b[0], r.x), Math.min(b[1], r.y), Math.max(b[2], r.x + r.width), Math.max(b[3], r.y + r.height)] : [r.x, r.y, r.x + r.width, r.y + r.height]
  })
  return b
}

/** The spot under a finger: the smallest one it's inside, or the nearest one within a fingertip. */
function spotAt(p: { x: number; y: number; clientX: number; clientY: number; unit: number }): string | undefined {
  const all = document.elementsFromPoint(p.clientX, p.clientY)
  const under = all.filter((e): e is SVGGraphicsElement => e instanceof SVGGraphicsElement && !!e.dataset.spot)
  if (under.length) {
    const area = (e: SVGGraphicsElement) => {
      const r = e.getBBox()
      return r.width * r.height
    }
    return under.sort((a, b) => area(a) - area(b))[0].dataset.spot
  }
  // 我, or someone the picture doesn't ask about: a tap on them isn't a guess at a neighbour
  if (all.some((e) => e.closest('[data-nospot]'))) return undefined
  let best: string | undefined
  let bestD = 20 * p.unit
  document.querySelectorAll<SVGGraphicsElement>('[data-spot]').forEach((el) => {
    const r = el.getBBox()
    const dx = Math.max(r.x - p.x, 0, p.x - r.x - r.width)
    const dy = Math.max(r.y - p.y, 0, p.y - r.y - r.height)
    const d = Math.hypot(dx, dy)
    if (d < bestD) [best, bestD] = [el.dataset.spot, d]
  })
  return best
}

// ---------- a round ----------

interface Result {
  right: boolean
  /** 写名字: what was typed or picked */
  given?: string
  /** 写名字: a name of this spot, but not the kind asked for */
  other?: Name
  /** 点图片: the spot tapped instead */
  tapped?: string
}

function Round({ id, app, sceneId, mode, kind }: { id: string; app: QuizApp; sceneId: string; mode: 'name' | 'find'; kind?: Kind }) {
  const [qs, setQs] = usePageState('qs', () => pickRound(app, sceneId, mode, kind))
  const [i, setI] = usePageState('i', 0)
  const [answer, setAnswer] = useState('')
  const [options, setOptions] = usePageState<string[] | undefined>('options', undefined)
  const [result, setResult] = usePageState<Result | undefined>('result', undefined)
  const [hint, setHint] = usePageState('hint', false)
  const [log, setLog] = usePageState<{ q: Question; right: boolean }[]>('log', [])
  const [before, setBefore] = usePageState<{ n: number; at: number } | undefined>('before', undefined)
  const zoom = useRef<ZoomApi>(null)
  const home = () => back(`quiz/${id}`)

  const q = qs[i]
  const scene = q ? app.scenes.find((s) => s.id === q.scene) : undefined
  const spot = q && scene ? scene.spots.find((s) => s.id === q.spot) : undefined

  // after a wrong tap (or 不知道), show where it is
  useEffect(() => {
    if (!result || result.right || !spot || !scene || mode !== 'find') return
    const b = spotBox(spot.id)
    if (!b) return
    const [, , sw, sh] = scene.box
    const w = Math.max(b[2] - b[0], sw * 0.35)
    const h = Math.max(b[3] - b[1], sh * 0.35)
    zoom.current?.show([(b[0] + b[2]) / 2 - w / 2, (b[1] + b[3]) / 2 - h / 2, w, h])
  }, [result, spot, scene, mode])

  function reset() {
    setResult(undefined)
    setAnswer('')
    setOptions(undefined)
    setHint(false)
  }
  function start(only?: string[]) {
    setQs(pickRound(app, sceneId, mode, kind, only))
    setI(0)
    setLog([])
    reset()
  }
  function next() {
    reset()
    setI((n) => n + 1)
  }

  if (!q || !scene || !spot) return <Done id={id} app={app} log={log} onAgain={(only) => start(only)} />

  const key = knownKey(scene.id, spot.id, kind?.id)
  const names = namesFor(spot, kind)
  const ask = kind?.ask ?? app.ask

  function finish(right: boolean, extra: Omit<Result, 'right'> = {}) {
    if (result) return
    setBefore(loadKnown(app)[key])
    setResult({ right, ...extra })
    setLog((l) => [...l, { q, right }])
    saveAnswer(app, key, right)
    if (right) void addCoins(1)
    void recordActivity()
  }
  function check(given: string) {
    const hit = match(names, given)
    if (hit) return finish(true, { given })
    // one of its names, but not the kind asked for (老爸 when asked for the 敬称)
    const other = match(spot!.names, given)
    finish(false, { given, other })
  }
  function overrule() {
    if (!result || result.right) return
    setResult({ ...result, right: true })
    setLog((l) => l.map((x, n) => (n === l.length - 1 ? { ...x, right: true } : x)))
    fixAnswer(app, key, before)
    void addCoins(1)
  }
  function tap(p: { x: number; y: number; clientX: number; clientY: number; unit: number }) {
    if (mode !== 'find' || result) return
    const hit = spotAt(p)
    if (!hit) return
    const tapped = scene!.spots.find((s) => s.id === hit)
    // a name shared by more than one (表哥) counts for each
    const right = hit === spot!.id || !!tapped?.names.some((n) => n.w === q.word)
    finish(right, right ? {} : { tapped: hit })
  }

  const on = mode === 'name' || !!result
  const tappedSpot = result?.tapped ? scene.spots.find((s) => s.id === result.tapped) : undefined
  const ring = scene.ring ? ' spot-outline' : ''

  return (
    <div className="mx-auto flex h-dvh max-w-xl flex-col">
      <header className="safe-top flex h-14 shrink-0 items-center gap-3 px-3">
        <button aria-label="关闭" onClick={home} className="grid size-10 place-items-center rounded-xl text-mute active:bg-sunken">
          <XIcon size={24} weight="bold" />
        </button>
        <ProgressBar value={i / qs.length} color={app.color} className="flex-1" />
        <span className="text-[14px] font-black text-mute">
          {i + 1}/{qs.length}
        </span>
      </header>

      <Zoom key={scene.id} box={scene.box} onTap={tap} api={zoom} className="mx-3 min-h-0 flex-1 rounded-2xl border-2 border-line bg-paper">
        {scene.art}
        {/* what's asked about (写名字), or the answer once it's in */}
        {on && shapesOf(spot).map((s, n) => <ShapeEl key={`on-${n}`} shape={s} className={(mode === 'find' ? 'spot-right' : 'spot-on') + ring} pointerEvents="none" />)}
        {on && !scene.ring && <Ring spot={spot} scene={scene} />}
        {/* a face: a red ？ on it says which one is asked about */}
        {scene.ring && mode === 'name' && !result && shapesOf(spot).map((s, n) => 'c' in s && <Ask key={`ask-${n}`} c={s.c} />)}
        {tappedSpot && shapesOf(tappedSpot).map((s, n) => <ShapeEl key={`wrong-${n}`} shape={s} className={'spot-wrong' + ring} pointerEvents="none" />)}
        {/* what a tap can land on */}
        {scene.spots.map((s) => shapesOf(s).map((sh, n) => <ShapeEl key={`hit-${s.id}-${n}`} shape={sh} data-spot={s.id} fill="transparent" />))}
      </Zoom>

      <div className="safe-bottom shrink-0 px-4 pt-3 pb-4">
        <div className="flex items-center gap-1.5 text-[13px] font-black" style={{ color: app.color }}>
          {mode === 'name' ? <PencilSimpleIcon size={16} weight="bold" /> : <HandTapIcon size={16} weight="bold" />}
          {sceneId === 'all' ? `全部 · ${scene.name}` : scene.name}
          {kind ? ` · ${kind.name}` : ''} · {mode === 'name' ? '写名字' : '点图片'}
        </div>
        {mode === 'find' ? (
          <div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[17px] font-extrabold text-mute">找到</span>
              <span className="text-[30px] leading-tight font-black">{q.word}</span>
            </div>
            <p className="mt-0.5 text-[14px] font-bold text-mute">在图上点一下，可以拖动、放大</p>
            {!result && (
              <Button tone="plain" size="md" className="mt-2 w-full" onClick={() => finish(false)}>
                不知道
              </Button>
            )}
          </div>
        ) : options ? (
          <div>
            <div className="mt-1 text-[20px] font-black">{ask}</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {options.map((o) => {
                const right = result && names.some((n) => n.w === o)
                const wrong = result && !result.right && o === result.given
                return (
                  <button
                    key={o}
                    disabled={!!result}
                    onClick={() => check(o)}
                    className="tile flex h-13 items-center justify-center text-[19px] font-black"
                    style={{ borderColor: right ? 'var(--color-lv)' : wrong ? 'var(--color-zhu)' : undefined, background: right ? 'var(--lv-soft)' : wrong ? 'var(--zhu-soft)' : undefined }}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (answer.trim()) check(answer.trim())
            }}
          >
            <div className="mt-1 text-[20px] font-black">{ask}</div>
            {hint && spot.hint && <div className="mt-0.5 text-[15px] font-bold text-mute">提示：{spot.hint}</div>}
            <div className="mt-2 flex gap-2">
              <input
                value={answer}
                disabled={!!result}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="汉字或者拼音"
                enterKeyHint="done"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="h-13 min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-4 text-[20px] font-bold outline-none focus:border-dai"
              />
              <Button tone="lv" disabled={!answer.trim() || !!result}>
                确定
              </Button>
            </div>
            {!result && (
              <div className="mt-1.5 flex items-center gap-1">
                <button type="button" onClick={() => setOptions(optionsFor(app, q, kind))} className="h-10 px-1 text-[15px] font-extrabold text-mute">
                  给我四个选项
                </button>
                {spot.hint && !hint && (
                  <button type="button" onClick={() => setHint(true)} className="h-10 px-2 text-[15px] font-extrabold text-mute">
                    提示
                  </button>
                )}
                <button type="button" onClick={() => finish(false)} className="ml-auto h-10 px-1 text-[15px] font-extrabold text-mute">
                  不知道
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {result && <Answer app={app} spot={spot} kind={kind} result={result} tapped={tappedSpot} onNext={next} onOverrule={overrule} />}
    </div>
  )
}

function Ask({ c: [x, y, r] }: { c: [number, number, number] }) {
  const [bx, by] = [x + r * 0.72, y - r * 0.72]
  return (
    <g pointerEvents="none">
      <circle cx={bx} cy={by} r={8} fill="#ED5126" stroke="#fff" strokeWidth={1.6} />
      <text x={bx} y={by + 4} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fff">
        ?
      </text>
    </g>
  )
}

/** A pulsing ring around a small spot, so it can't be missed. */
function Ring({ spot, scene }: { spot: Spot; scene: Scene }) {
  const [b, setB] = useState<[number, number, number, number]>()
  useEffect(() => {
    setB(spotBox(spot.id))
  }, [spot.id])
  if (!b) return null
  const size = Math.max(b[2] - b[0], b[3] - b[1])
  if (size > scene.box[2] * 0.12) return null
  return <circle cx={(b[0] + b[2]) / 2} cy={(b[1] + b[3]) / 2} r={Math.max(size * 0.9, scene.box[2] * 0.03)} className="spot-ring" pointerEvents="none" />
}

function NameGroups({ app, spot }: { app: QuizApp; spot: Spot }) {
  const order = Object.keys(app.tagNames ?? {})
  const groups = new Map<string, Name[]>()
  for (const n of spot.names.slice(1)) {
    const t = n.tag ?? ''
    groups.set(t, [...(groups.get(t) ?? []), n])
  }
  const tags = [...groups.keys()].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
  const notes = spot.names.filter((n) => n.note)
  if (!tags.length && !notes.length) return null
  return (
    <div className="mt-2 space-y-1">
      {tags.map((t) => (
        <div key={t} className="flex gap-2 text-[17px] leading-snug">
          <span className="w-10 shrink-0 pt-0.5 text-[13px] font-extrabold text-mute">{t ? (app.tagNames?.[t] ?? t) : '也叫'}</span>
          <span className="flex flex-wrap gap-x-3 gap-y-1 font-black">
            {groups.get(t)!.map((n) => (
              <Peek key={n.w} name={n} />
            ))}
          </span>
        </div>
      ))}
      {notes.map((n) => (
        <div key={`note-${n.w}`} className="text-[14px] font-bold text-mute">
          {n.w}：{n.note}
        </div>
      ))}
    </div>
  )
}

function Answer({ app, spot, kind, result, tapped, onNext, onOverrule }: { app: QuizApp; spot: Spot; kind?: Kind; result: Result; tapped?: Spot; onNext: () => void; onOverrule: () => void }) {
  const main = namesFor(spot, kind)[0] ?? spot.names[0]
  const first = spot.names[0]
  const Icon = result.right ? CheckCircleIcon : XCircleIcon
  return (
    <div className={`safe-bottom fixed inset-x-0 bottom-0 z-20 max-h-[62dvh] overflow-y-auto border-t-2 ${result.right ? 'border-lv bg-lv-soft' : 'border-zhu bg-zhu-soft'}`}>
      <div className="mx-auto max-w-xl px-4 pt-4 pb-4">
        <div className={`flex items-center gap-2 text-[20px] font-black ${result.right ? 'text-lv-ink' : 'text-zhu-ink'}`}>
          <Icon size={28} weight="fill" className="shrink-0" />
          <span className="shrink-0">{result.right ? '对了！' : '是'}</span>
          <Peek name={main} className="text-[26px] text-text" />
          {main !== first && <span className="text-[15px] font-bold text-mute">（{first.w}）</span>}
        </div>
        {spot.hint && <div className="mt-1 text-[15px] font-bold text-mute">{spot.hint}</div>}
        {!result.right && result.other && (
          <div className="mt-1 text-[15px] font-bold">
            “{result.other.w}”也是{spot.names[0].w}，不过是{app.tagNames?.[result.other.tag ?? ''] ?? '别的'}的说法。
          </div>
        )}
        {!result.right && result.given && !result.other && <div className="mt-1 text-[15px] font-bold text-mute">你写的是“{result.given}”</div>}
        {!result.right && tapped && <div className="mt-1 text-[15px] font-bold text-mute">你点的是{tapped.names[0].w}</div>}
        <NameGroups app={app} spot={spot} />
        <div className="mt-3 flex gap-3">
          {!result.right && result.given && (
            <Button tone="plain" className="shrink-0" onClick={onOverrule}>
              算我对
            </Button>
          )}
          <Button tone={result.right ? 'lv' : 'zhu'} className="flex-1" onClick={onNext}>
            继续 →
          </Button>
        </div>
      </div>
    </div>
  )
}

function Done({ id, app, log, onAgain }: { id: string; app: QuizApp; log: { q: Question; right: boolean }[]; onAgain: (only?: string[]) => void }) {
  const right = log.filter((l) => l.right).length
  const missed = log.filter((l) => !l.right)
  const spotOf = (q: Question) => app.scenes.find((s) => s.id === q.scene)?.spots.find((s) => s.id === q.spot)
  return (
    <div>
      <PageHeader close fallback={`quiz/${id}`} />
      <div className="mx-auto max-w-md px-6 pb-12">
        <div className="pt-4 text-center">
          <div className="text-[56px] leading-none font-black" style={{ color: app.color }}>
            {right}/{log.length}
          </div>
          <h1 className="mt-2 text-[22px] font-black">答对了</h1>
          <p className="mt-1 font-bold text-mute">{missed.length ? '错的再看一看，下次就记住了。' : '全对！'}</p>
        </div>
        {missed.length > 0 && (
          <div className="tile mt-6 divide-y-2 divide-line">
            {missed.map(({ q }, n) => {
              const s = spotOf(q)
              if (!s) return null
              return (
                <div key={n} className="flex items-baseline gap-3 p-3">
                  <span className="text-[18px] font-black">
                    <Peek name={s.names[0]} />
                  </span>
                  <span className="truncate text-[14px] font-bold text-mute">{s.hint ?? s.names.slice(1, 4).map((x) => x.w).join(' · ')}</span>
                </div>
              )
            })}
          </div>
        )}
        <div className="mt-6 space-y-3">
          {missed.length > 0 && (
            <Button tone="zhu" className="w-full" onClick={() => onAgain(missed.map(({ q }) => `${q.scene}/${q.spot}`))}>
              再考一遍错的
            </Button>
          )}
          <Button tone={missed.length ? 'plain' : 'lv'} className="w-full" onClick={() => onAgain()}>
            再来一轮
          </Button>
          <Button tone="plain" className="w-full" onClick={() => go(`quiz/${id}`)}>
            换一张图
          </Button>
        </div>
      </div>
    </div>
  )
}
