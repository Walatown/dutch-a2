import { Check, X, Lightbulb } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { L } from '@/lessons'
import { Say, Md, SectionTitle } from '@/components/bits'

/** 'Ik|moet*|het ontwerp|maken*.' → parts with a role: v = verb, l = linking / question word, p = plain. */
const parse = s => s.split('|').map(raw => {
  const m = /^(.*?)([*^])?([.,?!]*)$/.exec(raw)
  return { text: m[1], role: m[2] === '*' ? 'v' : m[2] === '^' ? 'l' : 'p', punct: m[3] }
})
const plain = s => s.replace(/[*^]/g, '').split('|').join(' ')

const chip = {
  v: 'bg-primary text-primary-foreground font-semibold',
  l: 'bg-het-bg text-het font-semibold',
  p: 'border bg-background',
}

/** Sentence as coloured blocks, so word order is visible. */
export function Pattern({ rows, k }) {
  const hasLink = rows.some(r => r[0].includes('^'))
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-muted p-3 sm:p-4">
      {rows.map(([s, en], ri) => (
        <div key={ri} className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-start gap-x-1.5 gap-y-2">
            {parse(s).map((p, i) => (
              <span key={i} className="flex flex-col items-start gap-1">
                <span className="inline-flex items-end">
                  <span className={cn('rounded-md px-2 py-1 text-[16px] leading-tight', chip[p.role])} lang="nl">{p.text}</span>
                  {p.punct && <span className="px-0.5 text-[16px]">{p.punct}</span>}
                </span>
                {ri === 0 && k?.[i] && <span className="max-w-28 px-0.5 text-[13px] leading-tight text-muted-foreground">{k[i]}</span>}
              </span>
            ))}
            <Say text={plain(s)} className="-my-1.5" />
          </div>
          <span className="text-sm text-muted-foreground">{en}</span>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t pt-2 text-[13px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-sm bg-primary" />verb</span>
        {hasLink && <span className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-sm bg-het" />linking or question word</span>}
      </div>
    </div>
  )
}

/** Dutch example with English under it. */
export function ExampleList({ ex }) {
  return (
    <ul className="flex flex-col">
      {ex.map(([nl, en]) => (
        <li key={nl} className="flex items-center gap-1 border-b py-0.5 last:border-0">
          <Say text={nl} />
          <span className="flex flex-col py-1.5">
            <b className="font-semibold" lang="nl">{nl}</b>
            <span className="text-sm text-muted-foreground">{en}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Step({ i, s }) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-start gap-3 text-lg font-semibold leading-snug">
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">{i}</span>
          <span className="pt-0.5">{s.t}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        <p className="max-w-[70ch] text-[16px]">{s.x}</p>
        {s.pat && <Pattern rows={s.pat} k={s.k} />}
        <ExampleList ex={s.ex} />
      </CardContent>
    </Card>
  )
}

function Verbs({ verbs }) {
  return (
    <Card className="gap-3">
      <CardHeader><CardTitle className="text-lg font-semibold">Werkwoorden van deze week</CardTitle></CardHeader>
      <CardContent className="px-2 sm:px-4">
        <Table>
          <TableHeader><TableRow><TableHead>Dutch</TableHead><TableHead>English</TableHead><TableHead className="hidden sm:table-cell">Forms or example</TableHead></TableRow></TableHeader>
          <TableBody>
            {verbs.map(([nl, en, f]) => (
              <TableRow key={nl}>
                <TableCell className="whitespace-normal align-top">
                  <span className="flex items-center gap-0.5"><b className="font-semibold" lang="nl">{nl}</b><Say text={nl.replace(/\s*\(.*\)/, '')} className="-my-2 size-9" /></span>
                  <span className="block text-[13px] text-muted-foreground sm:hidden" lang="nl">{f}</span>
                </TableCell>
                <TableCell className="whitespace-normal align-top">{en}</TableCell>
                <TableCell className="hidden whitespace-normal align-top text-muted-foreground sm:table-cell" lang="nl">{f}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function Pitfall({ fix }) {
  return (
    <Card className="gap-4 border-l-4 border-l-now">
      <CardHeader>
        <p className="text-sm font-semibold text-het">Jouw valkuil</p>
        <CardTitle className="text-lg font-semibold">{fix.t}</CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        <p className="max-w-[70ch]">{fix.x}</p>
        <ul className="flex flex-col gap-3">
          {fix.pairs.map(([bad, good, en]) => (
            <li key={good} className="grid gap-1 rounded-lg border p-3 sm:grid-cols-2 sm:gap-4">
              <span className="flex items-start gap-2 text-bad"><X className="mt-0.5 size-4 shrink-0" aria-label="Wrong" /><s lang="nl">{bad}</s></span>
              <span className="flex flex-col">
                <span className="flex items-start gap-2 font-semibold text-ok"><Check className="mt-0.5 size-4 shrink-0" aria-label="Right" /><span lang="nl">{good}</span></span>
                <span className="pl-6 text-sm text-muted-foreground">{en}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-[15px]"><Lightbulb className="mt-0.5 size-4 shrink-0 text-het" aria-hidden="true" /><span><b>Tip:</b> {fix.tip}</span></p>
      </CardContent>
    </Card>
  )
}

/** The Uitleg tab. */
export function Explain({ w }) {
  const l = L[w.n], g = w.g
  return (
    <>
      <SectionTitle>Uitleg: {g.t}</SectionTitle>
      <p className="max-w-[70ch] text-[17px]">{l.intro}</p>
      <ol className="flex flex-col gap-4">{l.steps.map((s, i) => <li key={i}><Step i={i + 1} s={s} /></li>)}</ol>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card className="gap-3 py-4">
          <CardHeader><CardTitle className="text-lg font-semibold">Overzicht</CardTitle></CardHeader>
          <CardContent className="px-2 sm:px-4">
            <Table>
              <TableHeader><TableRow>{g.tbl[0].map((h, i) => <TableHead key={i}>{h}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{g.tbl.slice(1).map((r, i) => <TableRow key={i}>{r.map((c, j) => <TableCell key={j} className="whitespace-normal align-top">{c}</TableCell>)}</TableRow>)}</TableBody>
            </Table>
          </CardContent>
        </Card>
        <Verbs verbs={l.verbs} />
      </div>
      <Pitfall fix={l.fix} />
      <div className="rounded-lg border-l-4 border-primary bg-muted p-4">
        <p className="mb-1 text-sm font-semibold text-primary">Why this is tricky for you</p>
        <p><Md s={g.warn} /></p>
      </div>
    </>
  )
}
