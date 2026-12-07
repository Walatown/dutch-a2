import { useMemo, useRef, useState } from 'react'
import { Plus, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { W } from '@/data'
import { update, useProgress } from '@/lib/store'
import { curWeek, done } from '@/lib/plan'
import { Art, Say, SectionTitle } from '@/components/bits'

const Wrap = ({ className = '', children }) => <div className={'mx-auto w-full max-w-[1240px] ' + className}>{children}</div>
const FILTERS = [['known', 'Ken ik'], ['learning', 'Nog leren'], ['all', 'Alles']]
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function Profile() {
  const S = useProgress()
  const cw = curWeek()
  const [filter, setFilter] = useState('known')
  const [q, setQ] = useState('')
  const [removed, setRemoved] = useState(null)

  const mine = (S.mine || []).map(m => ({ id: 'm-' + m.id, raw: m, a: m.a, nl: m.nl, en: m.en, week: 0 }))
  const course = W.filter(w => w.w.length).flatMap(w => w.w.map((x, i) => ({ id: w.n + '-' + i, a: x[0], nl: x[1], en: x[2], week: w.n })))
  const all = mine.concat(course)
  const isKnown = x => !!S.known[x.id]
  const counts = {
    known: all.filter(isKnown).length,
    learning: all.filter(x => !isKnown(x) && x.week <= cw).length,
    all: all.length,
  }
  const pick = filter === 'known' ? all.filter(isKnown) : filter === 'learning' ? all.filter(x => !isKnown(x) && x.week <= cw) : all
  const nq = norm(q.trim())
  const shown = nq ? pick.filter(x => norm(x.nl).includes(nq) || norm(x.en).includes(nq)) : pick
  const groups = [[0, 'Your own words']].concat(W.filter(w => w.w.length).map(w => [w.n, `Week ${w.n} · ${w.tile}`]))
    .map(([n, label]) => [n, label, shown.filter(x => x.week === n)]).filter(g => g[2].length)

  const best = Object.values(S.best), c = best.reduce((a, x) => a + x[0], 0), t = best.reduce((a, x) => a + x[1], 0)
  const sessions = W.reduce((a, w) => a + done(S, w.n), 0)
  const figs = [
    [`${counts.known}`, 'words you know'],
    [`${mine.length}`, 'words you added'],
    [`${sessions} / 78`, 'study sessions done'],
    [t ? Math.round(100 * c / t) + '%' : '–', 'of your exercises right'],
  ]

  const remove = m => {
    const at = (S.mine || []).findIndex(x => x.id === m.raw.id)
    update(P => { P.mine = P.mine.filter(x => x.id !== m.raw.id); delete P.known[m.id] })
    setRemoved({ item: m.raw, at, known: isKnown(m) })
  }
  const undo = () => {
    const r = removed
    update(P => { P.mine.splice(Math.min(r.at, P.mine.length), 0, r.item); if (r.known) P.known['m-' + r.item.id] = 1 })
    setRemoved(null)
  }

  return (
    <>
      <section className="bg-band px-4 py-8 text-white sm:px-[5vw] sm:py-12">
        <Wrap className="grid items-end gap-x-14 gap-y-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h1 className="text-[34px] sm:text-[48px]">Mijn profiel</h1>
            <p className="mt-3 max-w-[56ch] text-[17px] text-white/80">All the words you know and the ones you are still learning. Tick “ken ik” in any week, or tap Ken ik in the Herhaling, and the word shows up here.</p>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            {figs.map(([v, l]) => (
              <div key={l} className="flex flex-col border-t-2 border-white/30 pt-2">
                <dt className="order-2 text-sm text-white/75">{l}</dt>
                <dd className="order-1 text-[28px] font-semibold leading-tight tracking-tight whitespace-nowrap sm:text-[34px]">{v}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
      </section>

      <section className="px-4 py-6 sm:px-[5vw] sm:py-10">
        <Wrap className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <div className="flex flex-col gap-4">
            <SectionTitle>Mijn woorden</SectionTitle>
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label="Show" className="inline-flex rounded-lg bg-muted p-[3px]">
                {FILTERS.map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                    className={cn('inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-[15px] font-medium text-foreground/60 transition-colors hover:text-foreground', filter === id && 'bg-background text-foreground shadow-sm')}>
                    {label}<span className="text-sm text-muted-foreground tabular-nums">{counts[id]}</span>
                  </button>
                ))}
              </div>
              <div className="relative min-w-0 flex-1 basis-56">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search in Dutch or English" aria-label="Search your words" className="h-11 pl-9 text-base" />
              </div>
            </div>
            {filter === 'learning' && <p className="-mt-1 text-sm text-muted-foreground">Words from week 1 up to this week (week {cw}) that you haven’t ticked yet, and your own words.</p>}

            {removed && (
              <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted px-4 py-2 text-sm">
                <span>Removed “{removed.item.nl}”.</span>
                <Button type="button" variant="outline" className="h-9" onClick={undo}>Undo</Button>
                <Button type="button" variant="ghost" size="icon" className="ml-auto size-9" aria-label="Close" onClick={() => setRemoved(null)}><X /></Button>
              </div>
            )}

            {groups.length === 0 ? (
              <Empty filter={filter} q={q} clear={() => setQ('')} cw={cw} />
            ) : groups.map(([n, label, list]) => (
              <Card key={n} className="gap-2 py-4">
                <CardHeader className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">{n ? <a href={'#week-' + n} className="hover:text-primary">{label}</a> : label}</CardTitle>
                  <span className="text-sm text-muted-foreground tabular-nums">{list.length}</span>
                </CardHeader>
                <CardContent className="gap-0 px-3 sm:px-5">
                  {list.map(x => (
                    <div key={x.id} className="flex items-center gap-x-3 border-b py-1 last:border-0">
                      <Art a={x.a} className="shrink-0" />
                      <span className="flex min-w-0 flex-1 flex-col py-1 sm:flex-row sm:items-center sm:gap-x-3">
                        <span className="flex items-center">
                          <span className="font-semibold" lang="nl">{x.nl}</span>
                          <Say text={(x.a ? x.a + ' ' : '') + x.nl} className="-my-2 ml-0.5" />
                        </span>
                        <span className="text-[15px] text-muted-foreground">{x.en}</span>
                      </span>
                      <label htmlFor={'p-' + x.id} className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm">
                        <Checkbox id={'p-' + x.id} aria-label={`Ken ik: ${x.nl}`} checked={isKnown(x)} onCheckedChange={v => update(P => { if (v) P.known[x.id] = 1; else delete P.known[x.id] })} />
                        ken ik
                      </label>
                      {x.raw && <Button type="button" variant="ghost" size="icon" className="size-11 text-muted-foreground" aria-label={`Remove ${x.nl}`} onClick={() => remove(x)}><Trash2 /></Button>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            <AddWord />
            <Card className="gap-3" size="sm">
              <CardHeader><CardTitle className="text-base font-semibold">Words per week</CardTitle></CardHeader>
              <CardContent className="gap-2.5">
                {W.filter(w => w.w.length).map(w => {
                  const k = w.w.filter((x, i) => S.known[w.n + '-' + i]).length
                  return (
                    <a key={w.n} href={'#week-' + w.n} aria-label={`Week ${w.n}: ${k} of ${w.w.length} words known`} className="grid grid-cols-[64px_minmax(0,1fr)_44px] items-center gap-2 text-sm hover:text-primary">
                      <span>Week {w.n}</span>
                      <Progress value={Math.round(100 * k / w.w.length)} aria-hidden="true" />
                      <span className="text-right tabular-nums text-muted-foreground">{k}/{w.w.length}</span>
                    </a>
                  )
                })}
              </CardContent>
            </Card>
          </aside>
        </Wrap>
      </section>
    </>
  )
}

function Empty({ filter, q, clear, cw }) {
  return (
    <Card className="items-start gap-3 p-6">
      {q ? (
        <>
          <p className="font-medium">No words match “{q}”.</p>
          <Button type="button" variant="outline" className="h-11" onClick={clear}>Clear the search</Button>
        </>
      ) : filter === 'known' ? (
        <>
          <p className="font-medium">No words yet.</p>
          <p className="text-muted-foreground">Tick “ken ik” in a week’s word list, or tap Ken ik on a word card in the Herhaling.</p>
          <a href={'#week-' + cw} className="font-medium text-primary underline underline-offset-4">Go to week {cw}</a>
        </>
      ) : (
        <p className="font-medium">Nothing left to learn here. Goed gedaan!</p>
      )}
    </Card>
  )
}

/** Add your own word; it also comes back in the Herhaling. */
function AddWord() {
  const [a, setA] = useState('none')
  const [nl, setNl] = useState('')
  const [en, setEn] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')
  const nlRef = useRef(null)
  const submit = e => {
    e.preventDefault()
    const word = nl.trim()
    if (!word) { setErr('Type the Dutch word.'); nlRef.current?.focus(); return }
    const id = Date.now().toString(36)
    update(P => { P.mine = (P.mine || []).concat([{ id, a: a === 'none' ? '' : a, nl: word, en: en.trim() }]) })
    setNl(''); setEn(''); setA('none'); setOk(`Added “${word}”. You’ll find it under Nog leren until you tick ken ik.`)
    nlRef.current?.focus()
  }
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Add your own word</CardTitle>
        <CardDescription>Words you hear at work or in town. They come back in the Herhaling.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
          <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="add-art">Article</Label>
              <Select value={a} onValueChange={setA}>
                <SelectTrigger id="add-art" className="h-11! w-full text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="de" className="min-h-10">de</SelectItem>
                  <SelectItem value="het" className="min-h-10">het</SelectItem>
                  <SelectItem value="none" className="min-h-10">none</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="add-nl">Dutch</Label>
              <Input id="add-nl" ref={nlRef} value={nl} lang="nl" autoComplete="off" className="h-11 text-base" aria-invalid={!!err} aria-describedby={err ? 'add-err' : undefined}
                onChange={e => { setNl(e.target.value); setErr(''); setOk('') }} />
            </div>
          </div>
          {err && <p id="add-err" className="-mt-1 text-sm text-destructive">{err}</p>}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-en">English</Label>
            <Input id="add-en" value={en} autoComplete="off" className="h-11 text-base" onChange={e => { setEn(e.target.value); setOk('') }} />
          </div>
          <Button type="submit" className="h-11"><Plus />Add word</Button>
          <p role="status" className="text-sm text-ok">{ok}</p>
        </form>
      </CardContent>
    </Card>
  )
}
