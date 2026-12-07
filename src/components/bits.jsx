import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useMeta, speak, useProgress } from '@/lib/store'
import { done } from '@/lib/plan'

/** The Delft ornament, defined once and reused by every tile. */
export function OrnamentDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <g id="corner">
          <path d="M0 0H16A16 16 0 0 1 0 16Z" />
          <path d="M23 4C28 9 28 13 23 18C18 13 18 9 23 4Z" />
          <path d="M4 23C9 18 13 18 18 23C13 28 9 28 4 23Z" />
          <circle cx="15" cy="15" r="2.6" />
        </g>
        <symbol id="orn" viewBox="0 0 100 100">
          <g fill="currentColor">
            <use href="#corner" />
            <use href="#corner" transform="rotate(90 50 50)" />
            <use href="#corner" transform="rotate(180 50 50)" />
            <use href="#corner" transform="rotate(270 50 50)" />
          </g>
          <circle cx="50" cy="50" r="31" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth=".9" strokeDasharray="2 3" />
        </symbol>
      </defs>
    </svg>
  )
}

export const Orn = ({ className = 'orn' }) => (
  <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><use href="#orn" width="100" height="100" /></svg>
)

/** One week as a tile. small = on the wall (label + "nu"), otherwise the big header tile. */
export function Tile({ w, cw, small, href, className }) {
  const S = useProgress()
  const d = done(S, w.n)
  const cls = cn('tile', d === 6 && 'done', small && w.n === cw && 'now', !small && 'big', className)
  const inner = (
    <>
      <Orn />
      {small && w.n === cw && <span className="nu">nu</span>}
      <span className="tn">{w.n}</span>
      {small && <span className="tt">{w.tile}</span>}
      <span className="bar" style={{ width: Math.round(d / 6 * 100) + '%' }} />
    </>
  )
  if (href) return <a className={cls} href={href} aria-label={`Week ${w.n}: ${w.en}, ${d} of 6 sessions done`}>{inner}</a>
  return <span className={cls} aria-hidden="true">{inner}</span>
}

/** Renders **bold** in the lesson texts. */
export const Md = ({ s }) => String(s).split(/\*\*(.+?)\*\*/g).map((p, i) => i % 2 ? <b key={i} className="font-semibold">{p}</b> : p)

/** Listen button. Hidden when Dutch speech is not available. */
export function Say({ text, className }) {
  const { tts } = useMeta()
  if (!tts) return null
  return (
    <Button type="button" variant="ghost" size="icon" className={cn('size-11 shrink-0 text-primary', className)} aria-label={`Listen: ${text}`} onClick={() => speak(text)}>
      <Volume2 className="size-5" />
    </Button>
  )
}

/** de / het pill in its colour. */
export function Art({ a, className }) {
  if (!a) return <span className={cn('inline-flex h-6 min-w-10 items-center justify-center rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground', className)} aria-hidden="true">·</span>
  return (
    <span className={cn('inline-flex h-6 min-w-10 items-center justify-center rounded-full px-2 text-xs font-semibold', a === 'het' ? 'bg-het-bg text-het' : 'bg-de-bg text-de', className)}>{a}</span>
  )
}

export function SectionTitle({ children, aside, className }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-4 gap-y-1', className)}>
      <h2 className="text-[26px] sm:text-[32px]">{children}</h2>
      {aside}
    </div>
  )
}
