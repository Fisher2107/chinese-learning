import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon, BookOpenTextIcon, CaretDownIcon, CaretRightIcon, CaretUpIcon, CheckCircleIcon, ScrollIcon, WarningIcon, XIcon } from '@phosphor-icons/react'
import { go } from '../lib/router.ts'
import { eraDone, type Era, type EraSummary, type HistoryIndex, type MapNeighbour, type MapPin, type MapState } from '../lib/history.ts'
import type { WikiIndex, WikiSummary } from '../lib/types.ts'
import { plain } from '../lib/wiki.ts'
import { Photo, usePhoto } from './Photo.tsx'
import { Seal } from './Seal.tsx'
import { NoPhoto } from './WikiCards.tsx'
import { PeekText, ZhText } from './ZhText.tsx'
import type { WordSource } from '../lib/db.ts'

/** words pressed on the 历史 map are saved as coming from the era */
const eraSource = (era: Era): WordSource => ({ kind: 'history', route: `history/${era.id}`, title: era.name })

const KIND_LABEL: Record<MapState['kind'], string> = { state: '', lost: '被割走的土地', leased: '被租借的地方', occupied: '被占领的地方', zone: '经济特区' }

/**
 * 历史 on the map: every era in the order of the 朝代歌, then 卷二. The chosen one fills with its
 * colour; eras whose 朝代印 is earned have a tick.
 */
export function EraStrip({ index, current, seals, onPick }: { index: HistoryIndex; current: string; seals: Map<string, number>; onPick: (id: string) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  useEffect(() => {
    // straight there when the strip appears, gliding when you pick another era
    row.current?.querySelector(`[data-era="${current}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: first.current ? 'instant' : 'smooth' })
    first.current = false
  }, [current])
  return (
    <div ref={row} className="no-scrollbar pointer-events-auto mx-auto flex max-w-xl gap-1.5 overflow-x-auto rounded-2xl" role="tablist" aria-label="朝代">
      {index.eras.map((e, i) => {
        const on = e.id === current
        const book2 = e.book === 2 && index.eras[i - 1]?.book === 1
        return (
          <div key={e.id} className="flex shrink-0 items-center gap-1.5">
            {book2 && <span className="px-1 text-[12px] font-black whitespace-nowrap text-mute">近现代</span>}
            <button
              data-era={e.id}
              role="tab"
              aria-selected={on}
              onClick={() => onPick(e.id)}
              className="flex h-10 items-center gap-1 rounded-xl border-2 px-3 text-[16px] font-black whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
              style={on ? { background: e.color, borderColor: e.color, color: '#fff' } : { background: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              {!on && <span className="size-2.5 rounded-full" style={{ background: e.color }} />}
              {e.name}
              {seals.has(e.id) && <CheckCircleIcon size={15} weight="fill" className={on ? 'text-white' : 'text-lv'} />}
            </button>
          </div>
        )
      })}
    </div>
  )
}

function Shell({ onClose, children }: { onClose?: () => void; children: React.ReactNode }) {
  return (
    <div className="tile relative max-h-[50dvh] overflow-y-auto p-4 shadow-[0_4px_18px_rgba(0,0,0,0.1)]">
      {onClose && (
        <button aria-label="关闭" onClick={onClose} className="absolute top-2 right-2 grid size-9 place-items-center rounded-full text-mute active:bg-sunken">
          <XIcon size={18} weight="bold" />
        </button>
      )}
      {children}
    </div>
  )
}

/** A story as a small card: photo, name, the line that makes you want to read it. */
function StoryThumb({ page, read }: { page: WikiSummary; read: boolean }) {
  const photo = usePhoto(`wiki/${page.id}`)
  return (
    <button onClick={() => go(`wiki/${page.id}`)} className="w-32 shrink-0 overflow-hidden rounded-xl border-2 border-line text-left">
      <div className="relative">
        {photo ? <Photo k={`wiki/${page.id}`} ratio="4 / 3" credit={false} /> : <NoPhoto name={page.name} ratio="4 / 3" />}
        {read && <CheckCircleIcon size={20} weight="fill" className="absolute top-1 right-1 rounded-full bg-white text-lv" />}
      </div>
      <div className="flex items-center gap-1 px-2 py-1.5">
        <span className="truncate text-[15px] font-black">{page.name}</span>
        {page.sensitive && <WarningIcon size={14} weight="fill" className="shrink-0 text-huang-dark" aria-label="敏感" />}
      </div>
    </button>
  )
}

/** Whether the era card is opened up, kept across eras and visits on this device. */
const OPEN_KEY = 'zgt-era-card-open'
let eraOpen = false
try {
  eraOpen = localStorage.getItem(OPEN_KEY) === '1'
} catch {
  // no storage: starts folded
}

/**
 * The era's card under the map. Folded (the default) it is one slim bar, so the map keeps the
 * screen: the era, its dates, its hook and a button to read it. Opened, it adds how far you are
 * and the era's stories.
 */
export function EraCard({ era, index, wiki, read, sealed }: { era: Era; index: HistoryIndex; wiki?: WikiIndex; read: Set<string>; sealed: boolean }) {
  const summary = index.eras.find((e) => e.id === era.id) as EraSummary
  const { done, total } = eraDone(summary, read)
  const pages = era.stories.map((s) => wiki?.pages.find((p) => p.id === s)).filter((p): p is WikiSummary => !!p)
  const [open, setOpenState] = useState(eraOpen)
  const setOpen = (v: boolean) => {
    setOpenState((eraOpen = v))
    try {
      localStorage.setItem(OPEN_KEY, v ? '1' : '0')
    } catch {
      // private mode: remembered until the app closes
    }
  }
  return (
    <Shell>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-x-2">
            <span className="shrink-0 text-[22px] leading-tight font-black" style={{ color: era.color }}>
              <PeekText text={era.name} source={eraSource(era)} glossary={era.glossary} />
            </span>
            <span className="truncate text-sm font-extrabold text-mute">
              <PeekText text={era.dates} source={eraSource(era)} glossary={era.glossary} />
            </span>
            {sealed && <CheckCircleIcon size={15} weight="fill" className="shrink-0 self-center text-lv" aria-label="盖过章" />}
          </div>
          <ZhText
            ui
            id={`era-card-hook-${era.id}`}
            paras={[{ kind: 'p', sentences: era.hook }]}
            glossary={era.glossary}
            source={{ kind: 'place', route: `history/${era.id}`, title: era.name }}
            className={`text-[15px] font-bold ${open ? '' : 'line-clamp-1'}`}
          />
        </div>
        <button
          onClick={() => go(`history/${era.id}`)}
          aria-label={`读${era.name}`}
          className="chunky flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[15px] font-extrabold text-white"
          style={{ background: era.color, ['--edge' as string]: 'rgba(0,0,0,0.25)' }}
        >
          <BookOpenTextIcon size={18} weight="fill" /> 读
        </button>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? '收起' : '展开'}
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-sunken text-mute"
        >
          {open ? <CaretDownIcon size={18} weight="bold" /> : <CaretUpIcon size={18} weight="bold" />}
        </button>
      </div>
      {open && (
        <>
          <div className="mt-3 flex items-center gap-3">
            <Seal char={era.seal} earned={sealed} size={40} />
            <span className="flex-1 text-sm font-extrabold text-mute">{pages.length > 0 && <PeekText text={`故事 · 读完 ${done}/${total}`} />}</span>
            <button onClick={() => go('history')} className="flex h-10 items-center gap-1.5 rounded-xl bg-sunken px-3 text-[15px] font-extrabold">
              <ScrollIcon size={18} weight="fill" className="text-zhu-dark" /> 长卷
            </button>
          </div>
          {pages.length > 0 && (
            <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4">
              {pages.map((p) => (
                <StoryThumb key={p.id} page={p} read={read.has(p.id)} />
              ))}
            </div>
          )}
        </>
      )}
    </Shell>
  )
}

/** A neighbour tapped: who held that land in this era. */
export function NeighbourCard({ era, neighbour, onClose }: { era: Era; neighbour: MapNeighbour; onClose: () => void }) {
  return (
    <Shell onClose={onClose}>
      <div className="pr-8">
        <PeekText text={`${era.name}的邻居 · 大致位置`} source={eraSource(era)} glossary={era.glossary} className="block text-sm font-extrabold text-mute" />
        <PeekText text={neighbour.name} source={eraSource(era)} glossary={era.glossary} className="block text-[22px] leading-tight font-black" />
        {neighbour.note && <PeekText text={neighbour.note} source={eraSource(era)} glossary={era.glossary} className="mt-1 block text-[16px] font-bold" />}
      </div>
    </Shell>
  )
}

/** A state tapped on the map: where it is today, and the era's stories that happened there. */
export function StateCard({ era, state, wiki, onClose }: { era: Era; state: MapState; wiki?: WikiIndex; onClose: () => void }) {
  const cities = new Set(state.cities)
  const pages = era.stories.map((s) => wiki?.pages.find((p) => p.id === s)).filter((p): p is WikiSummary => !!p && p.cities.some((c) => cities.has(c)))
  const shown = state.today.slice(0, 8)
  return (
    <Shell onClose={onClose}>
      <div className="flex flex-wrap items-baseline gap-x-2 pr-8">
        <span className="text-[24px] leading-tight font-black" style={{ color: state.color }}>
          <PeekText text={state.name} source={eraSource(era)} glossary={era.glossary} />
        </span>
        {state.sensitive && <PeekText text="敏感" className="self-center rounded-md bg-huang/25 px-1.5 text-xs leading-5 font-black text-huang-dark" />}
        <span className="text-sm font-extrabold text-mute">
          <PeekText text={KIND_LABEL[state.kind] || `${era.name} · 大致范围`} source={eraSource(era)} glossary={era.glossary} />
        </span>
      </div>
      {state.note && <PeekText text={state.note} source={eraSource(era)} glossary={era.glossary} className="mt-1 block text-[16px] font-bold" />}
      {shown.length > 0 && (
        <PeekText
          text={`大约是今天的${shown.join('、')}${state.today.length > shown.length ? '等地' : ''}。`}
          source={eraSource(era)}
          className="mt-1.5 block text-[15px] font-bold text-mute"
        />
      )}
      {pages.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {pages.map((p) => (
            <button key={p.id} onClick={() => go(`wiki/${p.id}`)} className="flex h-9 items-center gap-1 rounded-lg bg-sunken px-3 text-[15px] font-extrabold">
              {p.name} <CaretRightIcon size={12} weight="bold" className="text-mute" />
            </button>
          ))}
        </div>
      )}
    </Shell>
  )
}

/** A pin tapped: a story opens onto its page, an event onto the 大事年表, a capital says whose it was. */
export function PinCard({ era, pin, wiki, onClose }: { era: Era; pin: MapPin; wiki?: WikiIndex; onClose: () => void }) {
  const page = pin.route ? wiki?.pages.find((p) => `wiki/${p.id}` === pin.route) : undefined
  const event = pin.n ? era.timeline[pin.n - 1] : undefined
  const photo = usePhoto(page ? `wiki/${page.id}` : undefined)
  return (
    <Shell onClose={onClose}>
      {page ? (
        <div className="flex w-full items-stretch gap-3 pr-8">
          {photo && (
            <button onClick={() => go(`wiki/${page.id}`)} aria-label={page.name} className="w-20 shrink-0">
              <Photo k={`wiki/${page.id}`} ratio="1 / 1" credit={false} className="rounded-xl" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <PeekText text={page.name} source={eraSource(era)} className="text-[22px] leading-tight font-black" />
              {page.sensitive && <PeekText text="敏感" className="rounded-md bg-huang/25 px-1.5 text-xs leading-5 font-black text-huang-dark" />}
            </div>
            <PeekText text={plain(page.lede)} source={eraSource(era)} className="mt-0.5 line-clamp-3 block text-[15px] font-bold text-mute" />
            <button onClick={() => go(`wiki/${page.id}`)} className="mt-1 flex h-9 items-center gap-1 text-[14px] font-black text-[var(--link)]">
              读这个故事 <ArrowRightIcon size={14} weight="bold" />
            </button>
          </div>
        </div>
      ) : event ? (
        <div className="w-full pr-8">
          <PeekText text={event.date} source={eraSource(era)} glossary={era.glossary} className="block text-sm font-extrabold text-mute" />
          <PeekText text={event.title} source={eraSource(era)} glossary={era.glossary} className="block text-[22px] leading-tight font-black" />
          {event.place && <PeekText text={event.place} source={eraSource(era)} glossary={era.glossary} className="mt-0.5 block text-[15px] font-bold text-mute" />}
          <button onClick={() => go(`history/${era.id}/${pin.n}`)} className="mt-1 flex h-9 items-center gap-1 text-[14px] font-black text-[var(--link)]">
            在大事年表里看 <ArrowRightIcon size={14} weight="bold" />
          </button>
        </div>
      ) : (
        <div className="pr-8">
          <PeekText
            text={pin.kind === 'capital' ? (pin.of ? `${pin.of}的都城` : `${era.name}的都城`) : era.name}
            source={eraSource(era)}
            glossary={era.glossary}
            className="block text-sm font-extrabold text-mute"
          />
          <PeekText text={pin.name} source={eraSource(era)} glossary={era.glossary} className="block text-[22px] leading-tight font-black" />
          {pin.note && <PeekText text={pin.note} source={eraSource(era)} glossary={era.glossary} className="mt-1 block text-[15px] font-bold" />}
        </div>
      )}
    </Shell>
  )
}
