import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRightIcon, BookOpenTextIcon, CheckCircleIcon, CoinsIcon, MapPinIcon, XCircleIcon } from '@phosphor-icons/react'
import { loadCityCards, useLoad } from '../lib/content.ts'
import { CITY_BY_ID, cityKind } from '../lib/cities.ts'
import {
  COUNTED,
  again,
  buildRound,
  byProvince,
  gradeCity,
  meetCity,
  planRound,
  provinceName,
  roundLabel,
  useCityRows,
  type Plan,
  type Question,
  type Step,
} from '../lib/cityloop.ts'
import type { WordSource } from '../lib/db.ts'
import { go } from '../lib/router.ts'
import type { CityCardsFile, Sentence } from '../lib/types.ts'
import { Photo } from '../components/Photo.tsx'
import { CHINA_BOX, StaticMap } from '../components/StaticMap.tsx'
import { Button, Loading, PageHeader, Pill, ProgressBar } from '../components/ui.tsx'
import { PeekText, ZhText } from '../components/ZhText.tsx'

const PROVINCE_ORDER = ['beijing', 'tianjin', 'hebei', 'shanxi', 'neimenggu', 'liaoning', 'jilin', 'heilongjiang', 'shanghai', 'jiangsu', 'zhejiang', 'anhui', 'fujian', 'jiangxi', 'shandong', 'henan', 'hubei', 'hunan', 'guangdong', 'guangxi', 'hainan', 'chongqing', 'sichuan', 'guizhou', 'yunnan', 'xizang', 'shaanxi', 'gansu', 'qinghai', 'ningxia', 'xinjiang', 'taiwan', 'xianggang', 'aomen']

const source = (id: string): WordSource => ({ kind: 'place', route: 'cities', title: `${CITY_BY_ID.get(id)?.name ?? id} · 认城市` })

/** #/cities: how many you know, by province, and the button that starts today's round. */
export function CityHome() {
  const file = useLoad(loadCityCards, 'city-cards').data
  const rows = useCityRows()
  const plan = useMemo(() => file && rows && planRound(file, rows), [file, rows])
  const provinces = useMemo(() => rows && byProvince(rows), [rows])
  if (!file || !rows || !plan || !provinces) return <Loading />
  const known = COUNTED.filter((c) => rows.get(c.id)?.known).length
  const next = plan.next ?? plan.fresh[0]
  return (
    <div className="mx-auto max-w-xl px-4 pb-10">
      <PageHeader title="认城市" fallback="" />
      <div className="tile p-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[40px] leading-none font-black">{known}</span>
          <span className="text-[17px] font-extrabold text-mute">/ {COUNTED.length} 座城市</span>
        </div>
        <ProgressBar value={known / COUNTED.length} className="mt-3" />
        <p className="mt-3 text-[15px] font-bold text-mute">
          <PeekText text="每天学五座新城市：名字的由来、在哪儿、最出名的东西、吃什么，还有一段历史。每道题都答对了，才算认识。" />
        </p>
        <div className="mt-4">
          {plan.fresh.length + plan.reviews.length > 0 ? (
            <Button className="w-full" onClick={() => go('cities/go')}>
              开始：{roundLabel(plan)}
            </Button>
          ) : plan.left > 0 ? (
            <Button tone="plain" className="w-full" onClick={() => go('cities/more')}>
              今天的学完了，再学 5 座
            </Button>
          ) : (
            <p className="text-[15px] font-extrabold text-mute">新的城市还在准备，明天再来吧。</p>
          )}
        </div>
        {next && plan.fresh.length === 0 && (
          <p className="mt-3 text-[14px] font-bold text-mute">
            下一座：{CITY_BY_ID.get(next)?.name} · {file.cards[next]?.famous.short}
          </p>
        )}
      </div>

      <h2 className="mt-6 mb-2 px-1 text-[17px] font-black">各省</h2>
      <div className="tile divide-y-2 divide-line">
        {PROVINCE_ORDER.filter((p) => provinces.has(p)).map((p) => {
          const [k, n] = provinces.get(p)!
          return (
            <button key={p} onClick={() => go(`place/${p}`)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left active:bg-sunken">
              <span className="w-16 shrink-0 text-[16px] font-extrabold">{provinceName(p)}</span>
              <ProgressBar value={k / n} className="h-2.5 flex-1" color={k === n ? 'var(--color-huang)' : undefined} />
              <span className={`w-12 shrink-0 text-right text-sm font-extrabold ${k === n ? 'text-huang-dark' : 'text-mute'}`}>
                {k}/{n}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** #/cities/go (and /more for 5 past today's): one round, then a summary. */
export function CityRound({ more: moreAtStart = false }: { more?: boolean }) {
  const file = useLoad(loadCityCards, 'city-cards').data
  const rows = useCityRows()
  const [more, setMore] = useState(moreAtStart)
  // built once, from the rows as they were when the round started
  const [round, setRound] = useState<{ plan: Plan; steps: Step[] }>()
  useEffect(() => {
    if (round || !file || !rows) return
    const plan = planRound(file, rows, more)
    const met = new Set([...rows.values()].filter((r) => r.met).map((r) => r.id))
    setRound({ plan, steps: buildRound(plan, file, met) })
  }, [round, file, rows, more])

  const [at, setAt] = useState(0)
  // the step on screen: a second tap while a step slides away must not move on twice
  const current = useRef(0)
  const [extra, setExtra] = useState<Step[]>([])
  /** cities with a wrong answer this round */
  const [missed, setMissed] = useState<Set<string>>(new Set())
  const [coins, setCoins] = useState(0)
  const [learnt, setLearnt] = useState<string[]>([])

  const restart = () => {
    setRound(undefined)
    current.current = 0
    setAt(0)
    setExtra([])
    setMissed(new Set())
    setCoins(0)
    setLearnt([])
    setMore(true)
    window.scrollTo(0, 0)
  }

  if (!file || !round) return <Loading />
  const steps = [...round.steps, ...extra]
  const step = steps[at]

  if (!steps.length) {
    return (
      <div className="mx-auto max-w-xl px-4">
        <PageHeader title="认城市" close fallback="cities" />
        <p className="tile p-4 text-[16px] font-bold text-mute">今天没有要学的城市了。</p>
      </div>
    )
  }

  // a city is done for the round once none of its questions are still ahead
  const pendingFor = (city: string, from: number, list: Step[]) => list.slice(from).some((s) => s.kind === 'q' && s.q.city === city)

  /** Moves on from step `from`, once. */
  const advance = (from: number) => {
    current.current = from + 1
    setAt(from + 1)
    window.scrollTo(0, 0)
  }

  const answered = async (from: number, q: Question, right: boolean) => {
    if (current.current !== from) return
    current.current = -1 // nothing else moves on while this is being saved
    let list = steps
    if (!right) {
      const retry: Step = { kind: 'q', q: again(q) }
      setExtra((e) => [...e, retry])
      list = [...steps, retry]
      setMissed((m) => new Set(m).add(q.city))
    }
    if (!pendingFor(q.city, from + 1, list)) {
      const got = await gradeCity(q.city, right && !missed.has(q.city))
      if (got) {
        setCoins((c) => c + got)
        setLearnt((l) => [...l, q.city])
      }
    }
    advance(from)
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-10">
      <PageHeader
        title="认城市"
        close
        fallback="cities"
        below={<ProgressBar value={Math.min(at, steps.length) / steps.length} className="mx-4 mb-2 h-3" />}
      />
      <AnimatePresence mode="wait">
        <motion.div key={step ? (step.kind === 'card' ? `c-${step.city}` : step.q.key) : 'done'} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
          {!step ? (
            <Summary file={file} plan={round.plan} learnt={learnt} missed={missed} coins={coins} onMore={restart} />
          ) : step.kind === 'card' ? (
            <CardStep id={step.city} file={file} onNext={() => current.current === at && advance(at)} />
          ) : (
            <QuestionStep q={step.q} file={file} onDone={(right) => answered(at, step.q, right)} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Say({ id, sentences, glossary, city, className = '' }: { id: string; sentences: Sentence[]; glossary: Record<string, string>; city: string; className?: string }) {
  return <ZhText ui id={id} paras={[{ kind: 'p', sentences }]} glossary={glossary} source={source(city)} className={className} />
}

/** A city's 名片: photo, name, then its five lines. */
function CardStep({ id, file, onNext }: { id: string; file: CityCardsFile; onNext: () => void }) {
  useEffect(() => {
    meetCity(id)
  }, [id])
  return (
    <>
      <CityCardView id={id} file={file} />
      <Button className="mt-4 w-full" onClick={onNext}>
        记住了 <ArrowRightIcon size={18} weight="bold" />
      </Button>
    </>
  )
}

export function CityCardView({ id, file }: { id: string; file: CityCardsFile }) {
  const c = CITY_BY_ID.get(id)!
  const card = file.cards[id]
  const g = file.glossary
  const row = (label: string, body: React.ReactNode, key: string) => (
    <div key={key} className="flex gap-3 px-4 py-3">
      <span className="mt-0.5 w-9 shrink-0 text-[13px] font-black text-mute">{label}</span>
      <div className="min-w-0 flex-1">{body}</div>
    </div>
  )
  const pair = (k: 'name' | 'famous' | 'food', label: string) => {
    const p = card[k]
    if (!p) return null
    return row(
      label,
      <>
        <PeekText text={p.short} source={source(id)} glossary={g} className="block text-[17px] font-black" />
        <Say id={`cc-${id}-${k}`} sentences={p.long} glossary={g} city={id} className="mt-0.5 text-[15px] !leading-relaxed text-mute" />
        {p.page && (
          <button onClick={() => go(`wiki/${p.page}`)} className="mt-1 inline-flex items-center gap-1 text-[13px] font-extrabold text-lv">
            <BookOpenTextIcon size={14} weight="fill" /> 百科
          </button>
        )}
      </>,
      k,
    )
  }
  return (
    <div className="tile overflow-hidden">
      <Photo k={[`city/${id}`, `place/${c.prov}`]} />
      <div className="flex items-end justify-between gap-3 px-4 pt-3">
        <div>
          <PeekText text={c.name} source={source(id)} glossary={g} className="block text-[30px] leading-tight font-black" />
          <div className="text-[14px] font-extrabold text-mute">
            {c.kind === 'muni' ? cityKind(c) : `${provinceName(c.prov)} · ${cityKind(c)}`}
          </div>
        </div>
        <button
          onClick={() => go(c.kind === 'muni' ? `place/${c.prov}` : `city/${id}`)}
          className="mb-1 inline-flex shrink-0 items-center gap-1 text-[13px] font-extrabold text-lv"
        >
          更多 <ArrowRightIcon size={13} weight="bold" />
        </button>
      </div>
      <div className="divide-y-2 divide-line">
        {pair('name', '名字')}
        {row(
          '在哪',
          <div className="flex gap-3">
            <Say id={`cc-${id}-where`} sentences={card.where} glossary={g} city={id} className="min-w-0 flex-1 text-[15px] !leading-relaxed" />
            <div className="w-28 shrink-0 overflow-hidden rounded-lg border-2 border-line">
              <StaticMap box={CHINA_BOX} focus={c.kind === 'muni' ? undefined : c.prov} dots={[{ id, x: c.x, y: c.y }]} target={id} />
            </div>
          </div>,
          'where',
        )}
        {pair('famous', '招牌')}
        {pair('food', '美食')}
        {row(
          '历史',
          <>
            <Say id={`cc-${id}-history`} sentences={card.history} glossary={g} city={id} className="text-[15px] !leading-relaxed" />
            {card.source && <span className="mt-1 inline-block rounded-md bg-sunken px-1.5 py-0.5 text-[12px] font-extrabold text-mute">{card.source}</span>}
          </>,
          'history',
        )}
        {card.sensitive &&
          row(
            '敏感',
            <Say id={`cc-${id}-sensitive`} sentences={card.sensitive} glossary={g} city={id} className="text-[15px] !leading-relaxed" />,
            'sensitive',
          )}
      </div>
    </div>
  )
}

function QuestionStep({ q, file, onDone }: { q: Question; file: CityCardsFile; onDone: (right: boolean) => void }) {
  const [picked, setPicked] = useState<string>()
  const right = picked === q.answer
  const c = CITY_BY_ID.get(q.city)!
  return (
    <div>
      {q.kind === 'map' && (
        <div className="tile overflow-hidden">
          <StaticMap box={CHINA_BOX} dots={[{ id: q.city, x: c.x, y: c.y }]} target={q.city} />
        </div>
      )}
      <h2 className="mt-4 text-[22px] font-black">
        <PeekText text={q.prompt} source={source(q.city)} glossary={file.glossary} />
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {q.options.map((o) => {
          const isAnswer = o.id === q.answer
          const state = !picked ? '' : isAnswer ? 'border-lv bg-lv-soft text-lv-ink' : o.id === picked ? 'border-zhu bg-zhu-soft text-zhu-ink' : 'opacity-50'
          return (
            <button
              key={o.id}
              disabled={!!picked}
              onClick={() => setPicked(o.id)}
              className={`chunky min-h-14 rounded-2xl border-2 border-line bg-surface px-3 py-2 text-[17px] font-extrabold ${state}`}
              style={{ ['--edge' as string]: 'var(--line)' }}
            >
              {o.label}
            </button>
          )
        })}
      </div>
      {picked && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <div className={`flex items-center gap-2 text-[18px] font-black ${right ? 'text-lv' : 'text-zhu'}`}>
            {right ? <CheckCircleIcon size={24} weight="fill" /> : <XCircleIcon size={24} weight="fill" />}
            {right ? '对了！' : `答案是“${q.options.find((o) => o.id === q.answer)?.label}”`}
          </div>
          {q.explain && (
            <div className="tile mt-2 p-3">
              <Say id={`q-${q.key}`} sentences={q.explain} glossary={file.glossary} city={q.city} className="text-[15px] !leading-relaxed" />
            </div>
          )}
          {!right && <p className="mt-2 text-[14px] font-bold text-mute">这道题一会儿还会再考一次。</p>}
          <Button className="mt-4 w-full" tone={right ? 'lv' : 'zhu'} onClick={() => onDone(right)}>
            继续
          </Button>
        </motion.div>
      )}
    </div>
  )
}

function Summary({ file, plan, learnt, missed, coins, onMore }: { file: CityCardsFile; plan: Plan; learnt: string[]; missed: Set<string>; coins: number; onMore: () => void }) {
  const rows = useCityRows()
  const known = rows ? COUNTED.filter((c) => rows.get(c.id)?.known).length : 0
  const met = [...plan.fresh, ...plan.reviews]
  const next = rows && planRound(file, rows).next
  const upNext = next ?? plan.next
  return (
    <div>
      <div className="tile p-5 text-center">
        <div className="text-[15px] font-extrabold text-mute">已认识</div>
        <div className="text-[44px] leading-tight font-black">
          {known}
          <span className="text-[20px] text-mute"> / {COUNTED.length}</span>
        </div>
        <ProgressBar value={known / COUNTED.length} className="mt-2" />
        {learnt.length > 0 && <p className="mt-3 text-[16px] font-extrabold">这一轮新认识了 {learnt.length} 座城市{coins > 0 && <Pill color="var(--color-huang-dark)"><CoinsIcon size={14} weight="fill" className="mr-1" />+{coins}</Pill>}</p>}
      </div>
      <div className="tile mt-4 divide-y-2 divide-line">
        {met.map((id) => {
          const c = CITY_BY_ID.get(id)!
          const ok = !missed.has(id)
          return (
            <button key={id} onClick={() => go(c.kind === 'muni' ? `place/${c.prov}` : `city/${id}`)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left active:bg-sunken">
              <MapPinIcon size={20} weight="fill" className={ok ? 'text-lv' : 'text-zhu'} />
              <span className="text-[17px] font-black">{c.name}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-bold text-mute">{file.cards[id]?.famous.short}</span>
              <span className={`text-sm font-extrabold ${ok ? 'text-lv' : 'text-zhu'}`}>{ok ? '认识了' : '还要复习'}</span>
            </button>
          )
        })}
      </div>
      {upNext && file.cards[upNext] && (
        <div className="tile mt-4 p-4">
          <div className="text-[13px] font-black text-mute">下一座</div>
          <div className="mt-1 text-[20px] font-black">
            {CITY_BY_ID.get(upNext)?.name} <span className="text-[16px] text-mute">· {file.cards[upNext].famous.short}</span>
          </div>
        </div>
      )}
      <div className="mt-4 grid gap-3">
        <Button onClick={() => go('', true)}>完成</Button>
        {upNext && (
          <Button tone="plain" onClick={onMore}>
            再学 5 座
          </Button>
        )}
      </div>
    </div>
  )
}
