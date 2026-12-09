import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRightIcon,
  ArrowsOutIcon,
  BuildingsIcon,
  CaretDownIcon,
  CheckCircleIcon,
  ExamIcon,
  HandPointingIcon,
  ListBulletsIcon,
  MapTrifoldIcon,
  MountainsIcon,
  PencilSimpleIcon,
  StarIcon,
  TriangleIcon,
  WavesIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import type { WordSource } from '../lib/db.ts'
import { CITY_BY_ID, DETAIL, citiesOf } from '../lib/cities.ts'
import { recordTest } from '../lib/learn.ts'
import { addCoins, recordActivity } from '../lib/stats.ts'
import { loadGeoCards, useLoad } from '../lib/content.ts'
import { go, usePageState } from '../lib/router.ts'
import { provinceBox } from '../components/StaticMap.tsx'
import { ExploreMap, type MapApi, type QuizMarks, type Selection } from '../components/ExploreMap.tsx'
import type { LayerId } from '../lib/geo.ts'
import { Photo } from '../components/Photo.tsx'
import { NameWord } from '../components/LearntButton.tsx'
import { Button, PageHeader, ProgressBar } from '../components/ui.tsx'
import { PeekText, TapText } from '../components/ZhText.tsx'
import {
  CITY_SCOPES,
  DECKS,
  PLACE_NAMES,
  WHOLE,
  deckItems,
  deckName,
  isKnown,
  isRight,
  loadKnown,
  optionsFor,
  pickRound,
  routeOf,
  saveAnswer,
  type DeckId,
  type QuizItem,
  type QuizMode,
} from '../lib/quiz.ts'

const ICON: Record<DeckId, typeof StarIcon> = {
  provinces: MapTrifoldIcon,
  capitals: StarIcon,
  cities: BuildingsIcon,
  rivers: WavesIcon,
  peaks: TriangleIcon,
  ranges: MountainsIcon,
}
const COLOR: Record<DeckId, string> = {
  provinces: '#ED5126',
  capitals: '#C98A00',
  cities: '#8E5BB5',
  rivers: '#1f6fb0',
  peaks: '#8a6d4c',
  ranges: '#2BAE85',
}

const isDeck = (s?: string): s is DeckId => DECKS.some((d) => d.id === s)

/** 考考我: map/test is the list of decks; map/test/<deck>/<name|find>[/<province>] is a round. */
export function MapTest({ deck, mode, scope }: { deck?: string; mode?: string; scope?: string }) {
  if (isDeck(deck) && (mode === 'name' || mode === 'find')) return <Round deck={deck} mode={mode} scope={deck === 'cities' && scope && PLACE_NAMES[scope] ? scope : undefined} />
  return <Decks />
}

// ---------- the decks ----------

const SCOPE_KEY = 'zgt-map-quiz-scope'

function Decks() {
  const known = useMemo(loadKnown, [])
  const [scope, setScope] = useState<string>(() => {
    try {
      return localStorage.getItem(SCOPE_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [picking, setPicking] = useState(false)
  function pick(s: string) {
    setScope(s)
    setPicking(false)
    try {
      localStorage.setItem(SCOPE_KEY, s)
    } catch {
      // private mode: forgotten next time
    }
  }
  const count = (items: QuizItem[]) => items.filter((q) => isKnown(known, q)).length

  return (
    <div className="mx-auto max-w-xl px-4 pb-16">
      <PageHeader close fallback="map" title="考考我" />
      <PeekText text="两种考法：写名字，地图上指着一个地方，你写出它叫什么；点地图，告诉你名字，你在地图上点出来。" className="block px-1 text-[15px] font-bold text-mute" />
      <div className="mt-4 space-y-3">
        {DECKS.map((d) => {
          const items = deckItems(d.id, d.id === 'cities' ? scope || undefined : undefined)
          const k = count(items)
          const I = ICON[d.id]
          const path = (m: QuizMode) => `map/test/${d.id}/${m}${d.id === 'cities' && scope ? `/${scope}` : ''}`
          return (
            <div key={d.id} className="tile p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in oklab, ${COLOR[d.id]} 14%, transparent)`, color: COLOR[d.id] }}>
                  <I size={26} weight="fill" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <PeekText text={d.name} className="text-[20px] font-black" />
                    <span className="text-[14px] font-extrabold text-mute">
                      <PeekText text="会了" /> {k}/{items.length}
                    </span>
                  </div>
                  <ProgressBar value={items.length ? k / items.length : 0} color={COLOR[d.id]} className="mt-1 !h-2.5" />
                </div>
              </div>
              <PeekText text={d.hint} className="mt-2 block text-[14px] font-bold text-mute" />
              {d.id === 'cities' && (
                <>
                  <button
                    onClick={() => setPicking((p) => !p)}
                    className="mt-3 flex h-10 w-full items-center gap-2 rounded-xl border-2 border-line px-3 text-[15px] font-extrabold"
                  >
                    <span className="text-mute">范围</span>
                    <span className="flex-1 text-left">{scope ? PLACE_NAMES[scope]?.name : '全国'}</span>
                    <CaretDownIcon size={16} weight="bold" className={`text-mute transition-transform ${picking ? 'rotate-180' : ''}`} />
                  </button>
                  {picking && (
                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {['', ...CITY_SCOPES].map((s) => {
                        const its = deckItems('cities', s || undefined)
                        return (
                          <button
                            key={s || 'all'}
                            onClick={() => pick(s)}
                            className={`flex h-12 flex-col items-center justify-center rounded-lg border-2 text-[14px] leading-tight font-extrabold ${s === scope ? 'border-dai bg-dai/10 text-dai' : 'border-line'}`}
                          >
                            {s ? PLACE_NAMES[s].name : '全国'}
                            <span className="text-[11px] font-bold text-mute">
                              {count(its)}/{its.length}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button tone="zhu" size="md" onClick={() => go(path('name'))}>
                  <PencilSimpleIcon size={18} weight="bold" /> 写名字
                </Button>
                <Button tone="dai" size="md" onClick={() => go(path('find'))}>
                  <HandPointingIcon size={18} weight="bold" /> 点地图
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- a round ----------

const NO_LAYERS: ReadonlySet<LayerId> = new Set()
const WATER: ReadonlySet<LayerId> = new Set(['water'])
const MOUNTAINS: ReadonlySet<LayerId> = new Set(['mountains'])
const NO_NAMES = new Map<string, string>()
const NO_STORIES = new Set<string>()
const PEAKS = new Set(DETAIL.labels.filter((l) => l.kind === 'peak').map((l) => l.zh))
const RED = 'color-mix(in oklab, #ED5126 85%, var(--map-china))'
const GREEN = 'color-mix(in oklab, var(--color-lv) 75%, var(--map-china))'

const PROMPT: Record<DeckId, string> = {
  provinces: '涂红的是哪儿？',
  capitals: '红点是哪个城市？',
  cities: '红点是哪个城市？',
  rivers: '红色的是哪条河？',
  peaks: '红色的是哪座山？',
  ranges: '红色的是哪条山脉？',
}

interface Result {
  right: boolean
  /** 写名字: what was typed or picked */
  given?: string
  /** 点地图: the name of what was tapped instead */
  tapped?: string
  /** 点地图: its id, to colour it */
  tappedId?: string
}

function Round({ deck, mode, scope }: { deck: DeckId; mode: QuizMode; scope?: string }) {
  const items = useMemo(() => deckItems(deck, scope), [deck, scope])
  const byId = useMemo(() => new Map(items.map((q) => [q.id, q])), [items])
  // kept with the page, so following a link (a missed place, a word's card) and coming back carries on
  const [ids, setIds] = usePageState<string[] | undefined>('ids', undefined)
  const [i, setI] = usePageState('i', 0)
  const [answer, setAnswer] = usePageState('answer', '')
  const [options, setOptions] = usePageState<string[] | undefined>('options', undefined)
  const [result, setResult] = usePageState<Result | undefined>('result', undefined)
  const [log, setLog] = usePageState<{ id: string; right: boolean }[]>('log', [])
  const [miss, setMiss] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const map = useRef<MapApi>(null)

  function start(only?: string[]) {
    setIds(pickRound(items, only).map((q) => q.id))
    setI(0)
    setLog([])
    setAnswer('')
    setOptions(undefined)
    setResult(undefined)
  }
  useEffect(() => {
    if (!ids) start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const q = ids ? byId.get(ids[i]) : undefined
  /** 点地图 looks at the whole deck; 写名字 at the one asked about */
  const deckBox = scope ? provinceBox(scope) : WHOLE
  const viewBox = mode === 'find' && !(result && !result.right) ? deckBox : (q?.box ?? WHOLE)

  // a new question (or the answer shown after a wrong tap): fly there. The first view is initialBox.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    map.current?.flyToBox(viewBox, 12)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id, mode, !!result && !result.right])

  // what the map draws: no names, only the marks this deck needs
  const marks: QuizMarks = useMemo(() => {
    if (deck === 'capitals' || deck === 'cities') {
      if (mode === 'find') return { cities: new Set(items.map((x) => x.id)) }
      if (!q) return {}
      return { cities: new Set(deck === 'capitals' ? [q.id] : citiesOf(q.prov!).filter((c) => c.kind !== 'spot').map((c) => c.id)) }
    }
    if (deck === 'peaks') return { peaks: mode === 'find' ? PEAKS : new Set(q ? [q.id] : []) }
    return {}
  }, [deck, mode, items, q])
  const layers = deck === 'rivers' || deck === 'peaks' ? WATER : deck === 'ranges' ? MOUNTAINS : NO_LAYERS
  const reveal = mode === 'name' || !!result
  const selected: Selection | undefined =
    !q || !reveal || deck === 'provinces' ? undefined : deck === 'capitals' || deck === 'cities' ? { kind: 'city', id: q.id } : { kind: 'geo', id: q.id }
  const fill = (id: string) => {
    if (!q) return 'var(--map-china)'
    if (deck === 'provinces') {
      // 写名字: the one asked about is red; 点地图: once answered it's green, and a wrong tap red
      if (id === q.id && mode === 'name') return RED
      if (id === q.id && result) return GREEN
      if (id === result?.tappedId) return RED
      return 'var(--map-china)'
    }
    // cities: their province, lightly
    if (q.prov && id === q.prov && (mode === 'name' || result)) return 'color-mix(in oklab, #ED5126 16%, var(--map-china))'
    if (scope && id === scope && mode === 'find') return 'color-mix(in oklab, #ED5126 10%, var(--map-china))'
    return 'var(--map-china)'
  }

  if (!ids) return null
  if (!q) return <Done deck={deck} log={log} byId={byId} onAgain={start} />

  const source: WordSource = { kind: 'place', route: routeOf(q), title: '考考我' }

  async function finish(right: boolean, extra: Omit<Result, 'right'>) {
    if (result || !q) return
    setResult({ right, ...extra })
    setLog((l) => [...l, { id: q.id, right }])
    saveAnswer(q, right)
    if (q.deck === 'provinces') await recordTest('province', q.id, right)
    else if (q.deck === 'capitals' || q.deck === 'cities') await recordTest('city', q.id, right)
    else {
      if (right) await addCoins(1)
      await recordActivity()
    }
  }

  /** 算我对: a spelling the quiz didn't know */
  function overrule() {
    if (!q || !result || result.right) return
    setResult({ ...result, right: true })
    setLog((l) => l.map((x, n) => (n === l.length - 1 ? { ...x, right: true } : x)))
    saveAnswer(q, true)
    if (q.deck === 'provinces') recordTest('province', q.id, true)
    else if (q.deck === 'capitals' || q.deck === 'cities') recordTest('city', q.id, true)
  }

  function onTap(s?: Selection) {
    if (mode !== 'find' || result || !q || !s) return
    const hit =
      deck === 'provinces'
        ? s.kind === 'province' && s.id
        : deck === 'capitals' || deck === 'cities'
          ? s.kind === 'city' && byId.has(s.id) && s.id
          : s.kind === 'geo' && byId.has(s.id) && s.id
    // a tap on nothing this deck asks about (the sea, a province on the river map…): try again
    if (!hit) return setMiss((n) => n + 1)
    const right = hit === q.id
    const name = deck === 'provinces' ? PLACE_NAMES[hit]?.name : deck === 'capitals' || deck === 'cities' ? CITY_BY_ID.get(hit)?.name : hit
    finish(right, right ? {} : { tapped: name, tappedId: hit })
  }

  function next() {
    setResult(undefined)
    setAnswer('')
    setOptions(undefined)
    setMiss(0)
    setI((n) => n + 1)
  }

  const missHint = deck === 'provinces' ? '点在一个省上' : deck === 'rivers' ? '点在一条河上，放大一点更好点' : deck === 'ranges' ? '点在一条山脉上' : deck === 'peaks' ? '点一个▲' : '点一个城市的圆点，放大一点更好点'

  return (
    <div className="mx-auto flex h-dvh max-w-xl flex-col">
      <PageHeader
        close
        fallback="map/test"
        title={
          <div className="flex items-center gap-3">
            <ProgressBar value={i / ids.length} color={COLOR[deck]} className="flex-1" />
            <span className="shrink-0 text-[14px] font-black text-mute">
              {i + 1}/{ids.length}
            </span>
          </div>
        }
      />
      <div className="relative mx-3 min-h-0 flex-1 overflow-hidden rounded-2xl border-2 border-line">
        <ExploreMap
          names={NO_NAMES}
          stories={NO_STORIES}
          fill={fill}
          selected={selected}
          onSelect={onTap}
          layers={layers}
          geoTaps={mode === 'find' && (deck === 'rivers' || deck === 'ranges')}
          quiz={marks}
          initialBox={viewBox}
          api={map}
        />
        <button
          aria-label="回到开始的位置"
          onClick={() => map.current?.flyToBox(viewBox, 12)}
          className="absolute top-2 right-2 grid size-10 place-items-center rounded-xl border-2 border-line bg-surface text-mute shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
        >
          <ArrowsOutIcon size={20} weight="bold" />
        </button>
      </div>

      <div className="safe-bottom px-4 pt-3 pb-4">
        <div className="flex items-center gap-1.5 text-sm font-black" style={{ color: COLOR[deck] }}>
          {mode === 'name' ? <PencilSimpleIcon size={16} weight="bold" /> : <HandPointingIcon size={16} weight="bold" />}
          <PeekText text={`${deckName(deck)}${scope ? ` · ${PLACE_NAMES[scope]?.name}` : ''} · ${mode === 'name' ? '写名字' : '点地图'}`} />
        </div>
        {mode === 'find' ? (
          <motion.div key={`${q.id}-${i}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[17px] font-extrabold text-mute">找到</span>
              <span className="text-[30px] leading-tight font-black">{q.name}</span>
            </div>
            <p className="mt-0.5 min-h-5 text-[14px] font-bold text-mute">
              <PeekText key={miss} text={miss ? missHint : '在地图上点一下，可以拖动、放大'} />
            </p>
            {!result && (
              <Button tone="plain" size="md" className="mt-2 w-full" onClick={() => finish(false, {})}>
                不知道
              </Button>
            )}
          </motion.div>
        ) : options ? (
          <div>
            <TapText inline id="quiz-q" text={PROMPT[deck]} source={source} className="mt-1 block text-[20px] font-black" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              {options.map((o) => {
                const right = result && o === q.name
                const wrong = result && !result.right && o === result.given
                return (
                  <button
                    key={o}
                    aria-disabled={!!result}
                    onClick={() => finish(o === q.name, { given: o })}
                    className="tile flex h-13 items-center justify-center text-[19px] font-black"
                    style={{ borderColor: right ? 'var(--color-lv)' : wrong ? 'var(--color-zhu)' : undefined, background: right ? 'var(--color-lv-soft)' : wrong ? 'var(--color-zhu-soft)' : undefined }}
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
              if (answer.trim()) finish(isRight(q, answer), { given: answer.trim() })
            }}
          >
            <TapText inline id="quiz-q" text={PROMPT[deck]} source={source} className="mt-1 block text-[20px] font-black" />
            <div className="mt-2 flex gap-2">
              <input
                ref={input}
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
              <div className="mt-2 flex items-center justify-between">
                <button type="button" onClick={() => setOptions(optionsFor(q, items))} className="flex h-10 items-center gap-1.5 text-[15px] font-extrabold text-mute">
                  <ListBulletsIcon size={18} weight="bold" /> 给我四个选项
                </button>
                <button type="button" onClick={() => finish(false, {})} className="h-10 px-2 text-[15px] font-extrabold text-mute">
                  不知道
                </button>
              </div>
            )}
          </form>
        )}
      </div>

      {result && <Answer q={q} result={result} source={source} mode={mode} onNext={next} onOverrule={overrule} />}
    </div>
  )
}

/** What a river or mountain is: the first line of its map card. */
function useGeoLine(q: QuizItem): string | undefined {
  const geo = q.deck === 'rivers' || q.deck === 'peaks' || q.deck === 'ranges'
  const { data } = useLoad(loadGeoCards, 'geo-cards')
  if (!geo) return undefined
  const first = data?.cards[q.id]?.intro[0]
  return first?.tokens.map((t) => t.t).join('')
}

function Answer({ q, result, source, mode, onNext, onOverrule }: { q: QuizItem; result: Result; source: WordSource; mode: QuizMode; onNext: () => void; onOverrule: () => void }) {
  const line = useGeoLine(q)
  const place = q.deck === 'provinces' ? `place/${q.id}` : q.deck === 'capitals' || q.deck === 'cities' ? `city/${q.id}` : undefined
  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`safe-bottom fixed inset-x-0 bottom-0 z-20 border-t-2 ${result.right ? 'border-lv bg-lv-soft' : 'border-zhu bg-zhu-soft'}`}
    >
      <div className="mx-auto max-w-xl px-4 pt-4 pb-4">
        <div className={`flex items-center gap-2 text-[20px] font-black ${result.right ? 'text-lv-ink' : 'text-zhu-ink'}`}>
          {result.right ? <CheckCircleIcon size={28} weight="fill" className="shrink-0" /> : <XCircleIcon size={28} weight="fill" className="shrink-0" />}
          <span className="shrink-0">{result.right ? '对了！' : mode === 'find' ? '在这儿：' : '是'}</span>
          <NameWord name={q.name} py={q.py} gloss={q.gloss} source={source} className="text-[24px]" />
          {/* the photo ties the name to a picture: what you see when you think of the place */}
          {place && <Photo k={place} ratio="4 / 3" fit="cover" credit={false} className="ml-auto w-20 shrink-0 rounded-xl" />}
        </div>
        {!result.right && result.given && <TapText id="quiz-given" text={`你写的是“${result.given}”`} source={source} className="mt-1 text-[15px] font-bold text-mute" />}
        {!result.right && result.tapped && <TapText id="quiz-tapped" text={`你点的是${result.tapped}`} source={source} className="mt-1 text-[15px] font-bold text-mute" />}
        {line && <TapText id="quiz-line" text={line} source={source} className="mt-1.5 text-[15px] font-bold" />}
        <div className="mt-3 flex gap-3">
          {!result.right && result.given && (
            <Button tone="plain" className="shrink-0" onClick={onOverrule}>
              算我对
            </Button>
          )}
          <Button tone={result.right ? 'lv' : 'zhu'} className="flex-1" onClick={onNext}>
            继续 <ArrowRightIcon size={20} weight="bold" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

function Done({ deck, log, byId, onAgain }: { deck: DeckId; log: { id: string; right: boolean }[]; byId: Map<string, QuizItem>; onAgain: (only?: string[]) => void }) {
  const right = log.filter((l) => l.right).length
  const missed = log.filter((l) => !l.right).map((l) => byId.get(l.id)).filter((q): q is QuizItem => !!q)
  return (
    <div className="mx-auto max-w-md px-6 pb-12">
      <PageHeader close fallback="map/test" />
      <div className="pt-6 text-center">
        <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
          <ExamIcon size={80} weight="fill" className="mx-auto" style={{ color: COLOR[deck] }} />
        </motion.div>
        <h1 className="mt-3 text-[26px] font-black">
          {right}/{log.length} 答对了
        </h1>
        <PeekText text={missed.length ? '错的再看一看，下次就记住了。' : '全对！'} className="mt-1 block font-bold text-mute" />
      </div>
      {missed.length > 0 && (
        <div className="tile mt-6 divide-y-2 divide-line">
          {missed.map((q) => (
            <button key={q.id} onClick={() => go(routeOf(q))} className="flex w-full items-center gap-3 p-3 text-left">
              <XCircleIcon size={22} weight="fill" className="shrink-0 text-zhu" />
              <span className="text-[18px] font-black">{q.name}</span>
              <span className="truncate text-sm font-bold text-mute">{q.gloss}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-6 space-y-3">
        {missed.length > 0 && (
          <Button tone="zhu" className="w-full" onClick={() => onAgain(missed.map((q) => q.id))}>
            再考一遍错的
          </Button>
        )}
        <Button tone={missed.length ? 'plain' : 'lv'} className="w-full" onClick={() => onAgain()}>
          再来一轮
        </Button>
        <Button tone="plain" className="w-full" onClick={() => go('map/test', true)}>
          换一个考
        </Button>
      </div>
    </div>
  )
}
