import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, UserRound } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { W } from '@/data'
import { useMeta } from '@/lib/store'
import { curWeek } from '@/lib/plan'
import { OrnamentDefs, Orn } from '@/components/bits'
import { Overview } from '@/pages/overview'
import { Week } from '@/pages/week'
import { Profile } from '@/pages/profile'

const parse = h => { if (h === '#profiel') return 'profiel'; const m = /^#week-(\d+)$/.exec(h); return m ? Math.min(13, Math.max(1, +m[1])) : 0 }
const go = n => { location.hash = n ? '#week-' + n : '#overzicht' }

export default function App() {
  const [r, setR] = useState(() => parse(location.hash))
  const n = typeof r === 'number' ? r : 0, prof = r === 'profiel'
  const { status } = useMeta()
  useEffect(() => {
    const f = () => setR(parse(location.hash))
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => { scrollTo(0, 0) }, [r])

  return (
    <>
      <OrnamentDefs />
      <header className="sticky top-0 z-20 border-b bg-background px-4 sm:px-[5vw]">
        <div className="mx-auto flex min-h-16 w-full max-w-[1240px] items-center gap-3 py-2">
          <a href="#overzicht" className="flex min-h-11 items-center gap-2 text-xl font-semibold tracking-tight">
            <Orn className="size-7 text-primary" />A2.1
          </a>
          <span className="hidden text-sm text-muted-foreground md:inline" role="status">{status}</span>
          <nav aria-label="Go to" className="ml-auto flex items-center gap-1.5">
            <a href="#profiel" aria-current={prof ? 'page' : undefined} aria-label="Mijn profiel"
              className={cn(buttonVariants({ variant: prof ? 'secondary' : 'ghost' }), 'h-11 min-w-11 px-2.5 text-[15px]')}>
              <UserRound className="size-5" /><span className="hidden lg:inline">Mijn profiel</span>
            </a>
            <Button type="button" variant="outline" size="icon" className="size-11" aria-label="Previous" disabled={r === 0} onClick={() => go(n > 1 ? n - 1 : 0)}><ChevronLeft /></Button>
            <Select value={prof ? 'profiel' : n ? String(n) : 'overzicht'} onValueChange={v => v === 'profiel' ? (location.hash = '#profiel') : go(v === 'overzicht' ? 0 : +v)}>
              <SelectTrigger className="h-11! w-[min(200px,34vw)] text-[15px]" aria-label="Go to"><SelectValue>{prof ? 'Profiel' : n ? `Week ${n}` : 'Overzicht'}</SelectValue></SelectTrigger>
              <SelectContent position="popper" align="end" className="max-h-[70vh]">
                <SelectItem value="overzicht" className="min-h-10">Overzicht</SelectItem>
                <SelectItem value="profiel" className="min-h-10">Mijn profiel</SelectItem>
                {W.map(w => <SelectItem key={w.n} value={String(w.n)} className="min-h-10">Week {w.n} · {w.tile}{w.n === curWeek() ? ' (nu)' : ''}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" size="icon" className="size-11" aria-label="Next" disabled={n === 13} onClick={() => go(n ? n + 1 : curWeek())}><ChevronRight /></Button>
          </nav>
        </div>
      </header>
      <main>{prof ? <Profile /> : n ? <Week key={n} n={n} /> : <Overview />}</main>
      <footer className="border-t px-4 py-6 text-sm text-muted-foreground sm:px-[5vw]">
        <div className="mx-auto w-full max-w-[1240px]">
          <p className="md:hidden" role="status">{status}</p>
          <p>Explanations and exercises written by Claude for your plan, based on your answers in December 2026. Practice-exam links checked in December 2026. If an example looks odd, ask Claude.</p>
        </div>
      </footer>
    </>
  )
}
