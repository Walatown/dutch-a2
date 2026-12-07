import { ArrowRight, ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { W, LEARNED, RES } from '@/data'
import { useProgress } from '@/lib/store'
import { curWeek, beforeStart, range, done } from '@/lib/plan'
import { Tile, Orn, SectionTitle } from '@/components/bits'

const Wrap = ({ className = '', children }) => <div className={'mx-auto w-full max-w-[1240px] ' + className}>{children}</div>
const Band = ({ className = '', children }) => <section className={'px-4 py-10 sm:px-[5vw] sm:py-14 ' + className}>{children}</section>

export function Overview() {
  const S = useProgress()
  const cw = curWeek(), cwk = W[cw - 1], before = beforeStart()
  const sessions = W.reduce((a, w) => a + done(S, w.n), 0)
  const weeks = W.filter(w => done(S, w.n) === 6).length
  const ids = W.flatMap(w => w.w.map((x, i) => w.n + '-' + i)), known = ids.filter(i => S.known[i]).length
  const best = Object.values(S.best), c = best.reduce((a, x) => a + x[0], 0), t = best.reduce((a, x) => a + x[1], 0)
  const figs = [
    [`${weeks} / 13`, 'weeks finished'],
    [`${sessions} / 78`, 'study sessions done'],
    [t ? Math.round(100 * c / t) + '%' : '–', 'of your exercises right'],
    [`${known} / ${ids.length}`, 'words you know'],
  ]

  return (
    <>
      <Band className="bg-band text-white">
        <Wrap className="grid items-end gap-x-14 gap-y-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            <h1 className="text-[34px] sm:text-[52px]">Mijn Nederlands A2.1</h1>
            <p className="mt-4 max-w-[60ch] text-[17px] text-white/80">
              From your A1.2 exam to A2.1 in 13 weeks, 7 December 2026 to 7 March 2027, about three hours a week. Built around what you already know, so nothing is taught twice.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            {figs.map(([v, l]) => (
              <div key={l} className="flex flex-col border-t-2 border-white/30 pt-2">
                <dt className="order-2 text-sm text-white/75">{l === 'words you know' ? <a href="#profiel" className="underline underline-offset-4 hover:text-white">{l}</a> : l}</dt>
                <dd className="order-1 text-[28px] font-semibold leading-tight tracking-tight whitespace-nowrap sm:text-[36px]">{v}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
      </Band>

      <section className="bg-muted px-4 py-6 sm:px-[5vw] sm:py-10">
        <Wrap>
          <div className="wall grid grid-cols-7 gap-[clamp(6px,1.2vw,14px)]">
            <span className="tile done" role="img" aria-label="A1.2 passed"><Orn /><span className="tn">A1</span><span className="tt">Behaald</span></span>
            {W.map(w => <Tile key={w.n} w={w} cw={cw} small href={'#week-' + w.n} />)}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><i className="inline-block size-3.5 rounded-sm bg-band" />Week finished</span>
            <span className="flex items-center gap-2"><i className="inline-block size-3.5 rounded-sm border-2 border-now" />This week</span>
            <span className="flex items-center gap-2"><i className="inline-block h-1.5 w-3.5 rounded-sm bg-now" />Sessions done</span>
          </div>
        </Wrap>
      </section>

      <Band>
        <Wrap className="flex flex-col gap-10">
          <Card className="p-0">
            <a href={'#week-' + cw} className="group grid grid-cols-[clamp(76px,11vw,128px)_minmax(0,1fr)] items-center gap-5 p-5 sm:gap-7 sm:p-6">
              <Tile w={cwk} cw={cw} />
              <span className="flex flex-col gap-1.5">
                <span className="text-sm text-muted-foreground">{before ? 'Starts Monday' : 'This week'} · Week {cw} · <span className="whitespace-nowrap">{range(cwk)}</span></span>
                <span className="text-[24px] font-semibold leading-tight tracking-tight sm:text-[32px]">{cwk.nl}</span>
                <span className="text-muted-foreground">{cwk.en}. {cwk.goal}</span>
                <span className={cn(buttonVariants(), 'mt-2 h-11 self-start px-4 group-hover:bg-primary/85')}>{done(S, cw) ? 'Continue' : 'Start'} week {cw}<ArrowRight /></span>
              </span>
            </a>
          </Card>

          <div className="flex flex-col gap-4">
            <SectionTitle>Jouw profiel</SectionTitle>
            <p className="max-w-[70ch] text-muted-foreground">Your plan is built on your answers. Change of plans? Ask Claude to update this page.</p>
            <div className="grid gap-4 md:grid-cols-3">
              <ProfileCard title="Wat je al kunt" note="Not taught again. These come back inside the exercises.">
                <li>Introduce yourself; shop, order and pay.</li>
                <li>Words for numbers, time and dates, family, home and routine, food, shopping and money, travel and transport, free time.</li>
                <li>Grammar: {LEARNED.join(', ')}.</li>
              </ProfileCard>
              <ProfileCard title="Wat je gaat leren">
                <li>Talk about your day and weekend (week 3), the stand-up (5), asking for help (6), your opinion (7), the GP and calling in sick (8), phone appointments (9), your story and a project (11–12).</li>
                <li>New word topics: work and studies, health and body, opinions and feelings.</li>
                <li>A1 gaps you named: questions (week 1), possessives (5), prepositions (8).</li>
              </ProfileCard>
              <ProfileCard title="Elke week terug" note="Why these? Lithuanian and Slavic languages have no articles and a freer word order, so Dutch gives your ear no hint. Your English helps with work words.">
                <li><b>de or het:</b> articles in colour, a de/het drill every week, and a whole light week (4).</li>
                <li><b>Word order:</b> sentence building every week.</li>
                <li><b>Verb endings:</b> a “Jouw valkuil” note whenever a topic touches them.</li>
                <li><b>Freezing when you speak:</b> Snel zeggen drills and sentence frames.</li>
                <li><b>Herhaling:</b> last week’s grammar and words, older ones, and what you got wrong.</li>
              </ProfileCard>
            </div>
          </div>
        </Wrap>
      </Band>

      <Band className="bg-muted">
        <Wrap className="flex flex-col gap-4">
          <SectionTitle>Grammatica</SectionTitle>
          <p className="text-muted-foreground">Your score is your best round of exercise A in that week.</p>
          <Card className="py-2">
            <CardContent className="px-2 sm:px-4">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Topic</TableHead><TableHead className="text-right">Week</TableHead><TableHead className="w-[34%] text-right">Your score</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {W.filter(w => w.g).map(w => {
                    const s = S.best[w.n]
                    return (
                      <TableRow key={w.n}>
                        <TableCell className="whitespace-normal">{w.g.t}{w.gap && <Badge variant="outline" className="ml-2 border-now text-now">A1 gap</Badge>}</TableCell>
                        <TableCell className="text-right"><a className="font-medium text-primary underline-offset-4 hover:underline" href={'#week-' + w.n}>Week {w.n}</a></TableCell>
                        <TableCell className="text-right">
                          {s
                            ? <span className="flex items-center justify-end gap-2"><Progress value={Math.round(100 * s[0] / s[1])} className="hidden w-20 sm:flex" aria-label={`${s[0]} of ${s[1]} right`} />{s[0]} / {s[1]}</span>
                            : <span className="text-muted-foreground">Not yet</span>}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {LEARNED.map(x => (
                    <TableRow key={x}>
                      <TableCell className="whitespace-normal">{x}</TableCell>
                      <TableCell className="text-right text-muted-foreground">before</TableCell>
                      <TableCell className="text-right"><Badge variant="secondary">Already learned</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Wrap>
      </Band>

      <Band>
        <Wrap className="flex flex-col gap-4">
          <SectionTitle>Bronnen</SectionTitle>
          <p className="text-muted-foreground">Free resources, checked in December 2026. The weekly tasks tell you which one to use when.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RES.map(r => (
              <Card key={r[0]} className="gap-2" size="sm">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">
                    {r[4] ? <a href={r[4]} className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline">{r[0]}<ExternalLink className="size-3.5" aria-hidden="true" /></a> : r[0]}
                  </CardTitle>
                  <CardDescription>{r[1]} · {r[3]}</CardDescription>
                </CardHeader>
                <CardContent><p className="text-sm">{r[2]}</p></CardContent>
              </Card>
            ))}
          </div>
        </Wrap>
      </Band>
    </>
  )
}

function ProfileCard({ title, note, children }) {
  return (
    <Card className="gap-3">
      <CardHeader><CardTitle className="text-lg font-semibold">{title}</CardTitle></CardHeader>
      <CardContent>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] marker:text-primary">{children}</ul>
        {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
      </CardContent>
    </Card>
  )
}
