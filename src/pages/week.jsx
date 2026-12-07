import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { W } from '@/data'
import { update, useProgress } from '@/lib/store'
import { curWeek, range, done, sessionsOf, tasksFor, tabsForSessions, qItems } from '@/lib/plan'
import { Tile, Md, Say, Art, SectionTitle } from '@/components/bits'
import { ExCard, Quiz, OrderSet, DeHet, SpeakDrill, Review, Translate, OwnSentences, trItems } from '@/components/exercises'
import { Explain } from '@/components/explain'
import { Writing, PlanBox } from '@/components/writing'

const Wrap = ({ className = '', children }) => <div className={'mx-auto w-full max-w-[1240px] ' + className}>{children}</div>
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function Week({ n }) {
  const w = W[n - 1], cw = curWeek()
  const tabs = w.check
    ? [['examens', 'Oefenexamens'], ['herhaling', 'Herhaling'], ['plan', 'A2.2-plan']]
    : [['uitleg', 'Uitleg'], ['woorden', 'Woorden'], ['oefeningen', 'Oefeningen'], ...(n > 1 ? [['herhaling', 'Herhaling']] : []), ['spreken', 'Spreken en schrijven']]
  const [tab, setTab] = useState(tabs[0][0])
  const top = useRef(null)
  const open = id => {
    setTab(id)
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }))
  }

  return (
    <>
      <section className="onband bg-band px-4 py-8 text-white sm:px-[5vw] sm:py-12">
        <Wrap className="grid grid-cols-[clamp(72px,12vw,140px)_minmax(0,1fr)] items-start gap-[clamp(16px,3vw,36px)] sm:items-center">
          <Tile w={w} cw={cw} />
          <div className="flex flex-col gap-2">
            <p className="text-sm text-white/75">Week {n} of 13 · <span className="whitespace-nowrap">{range(w)}</span>{n === cw ? ' · this week' : ''}</p>
            <h1 className="text-[30px] sm:text-[48px]">{w.nl}</h1>
            <p className="text-lg text-white/80">{w.en}</p>
            <p className="max-w-[62ch]"><b>After this week:</b> {w.goal}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {(w.g ? [w.g.t, 'Jouw valkuil: ' + w.fix.t, w.w.length + ' words'] : ['Practice exams', 'Big review', 'Your A2.2 plan']).map(x => (
                <Badge key={x} variant="outline" className="h-auto max-w-full whitespace-normal border-white/40 px-2.5 py-1 text-left text-[13px] text-white">{x}</Badge>
              ))}
            </div>
          </div>
        </Wrap>
      </section>

      <section className="px-4 py-6 sm:px-[5vw] sm:py-10">
        <Wrap className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <aside className="lg:sticky lg:top-20 lg:order-2">
            <Checklist w={w} onOpen={open} />
          </aside>
          <div ref={top} className="scroll-mt-20 lg:order-1">
            <Tabs value={tab} onValueChange={setTab} className="gap-5">
              <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
                <TabsList className="h-11! w-max">
                  {tabs.map(([id, label]) => <TabsTrigger key={id} value={id} className="h-full flex-none px-3.5 text-[15px]">{label}</TabsTrigger>)}
                </TabsList>
              </div>
              {w.check ? <CheckWeek n={n} /> : <Lesson w={w} n={n} />}
            </Tabs>
          </div>
        </Wrap>
      </section>

      <nav aria-label="Weeks" className="border-t px-4 py-6 sm:px-[5vw]">
        <Wrap className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <a className={cn(buttonVariants({ variant: 'outline' }), 'h-auto min-h-11 justify-start whitespace-normal py-2 text-left')} href={n > 1 ? '#week-' + (n - 1) : '#overzicht'}>
            <ArrowLeft />{n > 1 ? `Week ${n - 1}: ${W[n - 2].en}` : 'Overview'}
          </a>
          <a className={cn(buttonVariants(), 'h-auto min-h-11 justify-end whitespace-normal py-2 text-right')} href={n < 13 ? '#week-' + (n + 1) : '#overzicht'}>
            {n < 13 ? `Week ${n + 1}: ${W[n].en}` : 'Overview'}<ArrowRight />
          </a>
        </Wrap>
      </nav>
    </>
  )
}

/** "Deze week doen": six sessions with a tick each. */
function Checklist({ w, onOpen }) {
  const S = useProgress()
  const n = w.n, labels = sessionsOf(w), texts = tasksFor(w), tabsOf = tabsForSessions(w)
  const ts = S.tasks[n] || [], d = done(S, n)
  const [openList, setOpenList] = useState(false)
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Deze week doen</CardTitle>
        <CardDescription>About three hours. Tick a session when you finish it.</CardDescription>
        <div className="mt-2 flex items-center gap-3">
          <Progress value={Math.round(d / 6 * 100)} aria-label={`${d} of 6 sessions done`} />
          <span className="shrink-0 text-sm font-medium" role="status">{d} / 6</span>
        </div>
        <Button type="button" variant="outline" className="mt-2 h-11 justify-between lg:hidden" aria-expanded={openList} aria-controls={'sessions-' + n} onClick={() => setOpenList(o => !o)}>
          {openList ? 'Hide the sessions' : 'Show the sessions'}<ChevronDown className={cn('transition-transform', openList && 'rotate-180')} />
        </Button>
      </CardHeader>
      <CardContent id={'sessions-' + n} className={cn('gap-0', !openList && 'max-lg:hidden')}>
        {labels.map((l, i) => (
          <div key={i} className="flex gap-3 border-t py-3">
            <Checkbox id={`t-${n}-${i}`} className="mt-1 size-5" checked={!!ts[i]}
              onCheckedChange={v => update(P => { const a = P.tasks[n] || (P.tasks[n] = [0, 0, 0, 0, 0, 0]); a[i] = v ? 1 : 0 })} />
            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor={`t-${n}-${i}`} className={cn('cursor-pointer font-semibold', ts[i] && 'text-muted-foreground line-through decoration-1')}>
                {l[0]} <span className="font-normal text-muted-foreground">· {l[1]} min</span>
              </label>
              <p className="text-sm text-muted-foreground">{texts[i]}</p>
              <button type="button" className="-my-1.5 inline-flex min-h-11 items-center self-start text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => onOpen(tabsOf[i])}>Open</button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

const Pane = ({ value, children }) => <TabsContent value={value} forceMount className="flex flex-col gap-5 data-[state=inactive]:hidden">{children}</TabsContent>

function Lesson({ w, n }) {
  const S = useProgress()
  const g = w.g, kn = w.w.filter((x, i) => S.known[n + '-' + i]).length
  return (
    <>
      <Pane value="uitleg">
        <Explain w={w} />
      </Pane>

      <Pane value="woorden">
        <SectionTitle aside={<span className="flex items-center gap-3 text-sm"><span className="font-medium text-primary" role="status">{kn} / {w.w.length} known</span><a href="#profiel" className="font-medium text-primary underline underline-offset-4">All your words</a></span>}>Woorden</SectionTitle>
        <p className="-mt-2 flex flex-wrap items-center gap-1.5 text-muted-foreground">Learn every noun with its article: <Art a="de" /> is blue, <Art a="het" /> is orange. Tick the words you can say without looking.</p>
        <Card className="py-1">
          <CardContent className="gap-0 px-3 sm:px-5">
            {w.w.map((x, i) => {
              const id = n + '-' + i
              return (
                <div key={id} className="flex flex-wrap items-center gap-x-3 gap-y-0 border-b py-1.5 last:border-0">
                  <Art a={x[0]} />
                  <span className="font-semibold" lang="nl">{x[1]}</span>
                  <Say text={(x[0] ? x[0] + ' ' : '') + x[1]} className="-ml-2" />
                  <span className="flex-1 basis-40 text-muted-foreground">{x[2]}</span>
                  <label htmlFor={'k-' + id} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                    <Checkbox id={'k-' + id} checked={!!S.known[id]} onCheckedChange={v => update(P => { if (v) P.known[id] = 1; else delete P.known[id] })} />
                    ken ik
                  </label>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </Pane>

      <Pane value="oefeningen">
        <SectionTitle>Oefeningen</SectionTitle>
        <div className="grid gap-4 xl:grid-cols-2">
          <ExCard k="A" title="Grammatica" hint="Choose the right answer."><Quiz items={qItems(w)} bestFor={n} /></ExCard>
          <ExCard k="B" title="Zinnen bouwen" hint="Read the English, then tap the Dutch words in the right order. Watch where the verb goes."><OrderSet w={w} /></ExCard>
          <ExCard k="C" title="de of het?" hint={w.w.filter(x => x[0]).length >= 8 ? 'This week’s nouns.' : 'This week’s nouns, plus nouns from earlier weeks.'}><DeHet w={w} /></ExCard>
          <ExCard k="D" title="Snel zeggen" hint={<>Against freezing: read the English and say the Dutch out loud <b>before</b> you tap Toon. Second round: within three seconds.</>}><SpeakDrill items={w.s} /></ExCard>
          <ExCard k="E" title="Vertalen" hint="Type the sentence in Dutch. Capitals and full stops don’t matter." className="xl:col-span-2"><Translate items={trItems(w)} /></ExCard>
          <ExCard k="F" title="Maak je eigen zin" hint="Write about your own life. There is no single right answer: check it with Claude, or compare with the example." className="xl:col-span-2"><OwnSentences w={w} /></ExCard>
        </div>
      </Pane>

      {n > 1 && <Pane value="herhaling"><Review n={n} /></Pane>}

      <Pane value="spreken">
        <SectionTitle>Spreken en schrijven</SectionTitle>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <Card className="gap-4">
            <CardHeader><CardTitle className="text-lg font-semibold">Spreken</CardTitle></CardHeader>
            <CardContent className="gap-4">
              <p>{w.sp}</p>
              <p className="text-sm text-muted-foreground">Use the sentences from D and the frames for writing. Record yourself on your phone, listen back and fix three mistakes.</p>
              <div><h3 className="mb-1 text-base">Echt gebruiken</h3><p>{w.rl}</p></div>
              <div><h3 className="mb-1 text-base">Luisteren en lezen</h3><p>{w.li}</p></div>
            </CardContent>
          </Card>
          <Card className="gap-4">
            <CardHeader><CardTitle className="text-lg font-semibold">Schrijven</CardTitle><CardDescription className="text-[15px] text-foreground">{w.wr.t}</CardDescription></CardHeader>
            <CardContent><Writing n={n} frames={w.wr.f} /></CardContent>
          </Card>
        </div>
      </Pane>
    </>
  )
}

function Note({ title, accent, children }) {
  return (
    <div className={cn('rounded-lg border-l-4 bg-muted p-4', accent ? 'border-now' : 'border-primary')}>
      <p className={cn('mb-1 text-sm font-semibold', accent ? 'text-het' : 'text-primary')}>{title}</p>
      <p>{children}</p>
    </div>
  )
}

function CheckWeek({ n }) {
  return (
    <>
      <Pane value="examens">
        <SectionTitle>Officiële oefenexamens</SectionTitle>
        <p className="-mt-2 max-w-[70ch] text-muted-foreground">The real A2 exam has the same parts. You are aiming for A2.1, so not passing everything yet is expected: look at which parts feel closest.</p>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-lg font-semibold">Where</CardTitle></CardHeader>
            <CardContent>
              <p><a className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline" href="https://www.inburgeren.nl/en/taking-the-integration-exam/practicing.jsp">inburgeren.nl: practice exams<ExternalLink className="size-3.5" aria-hidden="true" /></a></p>
              <p>Free: Lezen, Luisteren, Spreken and Schrijven, 15 in total.</p>
              <p className="text-sm text-muted-foreground">Spreken does not work in Safari; use Chrome or Edge. Schrijven is a PDF: write your answers here and check them with Claude.</p>
            </CardContent>
          </Card>
          <Card className="gap-3">
            <CardHeader><CardTitle className="text-lg font-semibold">Your notes</CardTitle></CardHeader>
            <CardContent><Writing n={13} label="Paste a writing answer or notes on what went well" rows={6} /></CardContent>
          </Card>
        </div>
      </Pane>
      <Pane value="herhaling"><Review n={n} /></Pane>
      <Pane value="plan">
        <SectionTitle>Jouw A2.2-plan</SectionTitle>
        <p className="-mt-2 text-muted-foreground">Uses your scores and the questions you still get wrong.</p>
        <PlanBox />
      </Pane>
    </>
  )
}
