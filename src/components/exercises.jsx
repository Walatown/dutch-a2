import { useMemo, useRef, useState } from 'react'
import { Check, X, RotateCcw, Shuffle, Sparkles, Copy, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { W } from '@/data'
import { update, useProgress, getProgress } from '@/lib/store'
import { hash, shuf, norm, pickReview, checkTr, trPrompt, parseJ, basePrompt, CHECK_FORMAT } from '@/lib/plan'
import { L } from '@/lessons'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMeta, disableAi } from '@/lib/store'
import { Feedback, copyText } from '@/components/writing'
import { Say, Art, SectionTitle } from '@/components/bits'

const tone = state => state === 'ok'
  ? 'border-ok bg-ok-bg text-ok hover:bg-ok-bg hover:text-ok dark:border-ok dark:bg-ok-bg'
  : state === 'bad'
    ? 'border-bad bg-bad-bg text-bad hover:bg-bad-bg hover:text-bad dark:border-bad dark:bg-bad-bg'
    : ''
const Mark = ({ state }) => state === 'ok' ? <Check aria-hidden="true" /> : state === 'bad' ? <X aria-hidden="true" /> : null

export function ExCard({ k, title, hint, aside, children, className }) {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          {k && <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary text-sm text-primary-foreground">{k}</span>}
          {title}
        </CardTitle>
        {hint && <CardDescription>{hint}{aside && <> <span className="font-medium text-foreground">{aside}</span></>}</CardDescription>}
      </CardHeader>
      <CardContent className="gap-5">{children}</CardContent>
    </Card>
  )
}

/** Multiple choice. The first option in the data is the right one. */
export function Quiz({ items, bestFor }) {
  const [ans, setAnsState] = useState({})
  const ansRef = useRef({})
  const setAns = v => { ansRef.current = v; setAnsState(v) }
  const S = useProgress()
  const answered = Object.keys(ans).length
  const right = Object.values(ans).filter(i => i === 0).length
  const best = bestFor ? S.best[bestFor] : null

  const choose = (it, idx) => {
    if (ansRef.current[it.id] != null) return
    const next = { ...ansRef.current, [it.id]: idx }
    setAns(next)
    update(P => {
      if (idx === 0) delete P.wrong[it.id]; else P.wrong[it.id] = 1
      if (bestFor && Object.keys(next).length === items.length) {
        const c = Object.values(next).filter(i => i === 0).length, p = P.best[bestFor]
        if (!p || c > p[0]) P.best[bestFor] = [c, items.length]
      }
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground" role="status">
        {answered ? `${right} / ${items.length} right` : best ? `Best so far: ${best[0]} / ${best[1]}` : `${items.length} questions`}
      </p>
      {items.map((it, k) => {
        const opts = shuf(it.o.map((t, i) => [t, i]), hash(it.id))
        const a = ans[it.id]
        return (
          <div key={it.id} className="flex flex-col gap-2">
            <p className="font-medium">
              {k + 1}. {it.q}
              {it.src && <Badge variant="outline" className="ml-2 align-middle">week {it.src}</Badge>}
            </p>
            <div className="flex flex-wrap gap-2">
              {opts.map(([t, i]) => {
                const st = a == null ? '' : i === 0 ? 'ok' : i === a ? 'bad' : ''
                return (
                  <Button key={i} type="button" variant="outline" className={cn('h-11 px-3.5 text-[15px]', tone(st), a != null && !st && 'opacity-60')}
                    aria-disabled={a != null} onClick={() => choose(it, i)}>
                    <Mark state={st} />{t}
                  </Button>
                )
              })}
            </div>
            {a != null && <p className="text-sm text-muted-foreground">{a === 0 ? 'Goed! ' : ''}{it.why}</p>}
          </div>
        )
      })}
      {answered === items.length && (
        <Button type="button" variant="outline" className="h-11 self-start" onClick={() => setAns({})}><RotateCcw />Try again</Button>
      )}
    </div>
  )
}

/** Build a sentence by tapping the words in order. */
function OrderItem({ o, en }) {
  const toks = useMemo(() => {
    const t = o[0].replace(/[.,?!]/g, '').split(' ')
    let sh = shuf(t.map((x, i) => [x, i]), hash(o[0]))
    if (sh.every((x, i) => x[1] === i)) sh = sh.reverse()
    return sh.map((x, k) => ({ w: x[0], k }))
  }, [o])
  const [slot, setSlot] = useState([])
  const [tries, setTries] = useState(0)
  const [fb, setFb] = useState(null)
  const solved = fb?.kind === 'good'
  const pool = toks.filter(t => !slot.includes(t.k))

  const check = () => {
    const built = slot.map(k => toks.find(t => t.k === k).w).join(' ')
    if (!built) { setFb({ kind: 'hint', text: 'Tap the words first.' }); return }
    if ([o[0]].concat(o[1]).some(s => norm(s) === norm(built))) { setFb({ kind: 'good' }); return }
    const t = tries + 1; setTries(t)
    setFb({ kind: 'no', text: t > 1 ? 'Answer: ' + o[0] : 'Not yet. Check where the verb is, and try again.' })
  }
  const reset = () => { setSlot([]); setFb(null) }

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      {en && <p className="text-sm"><span className="text-muted-foreground">Say in Dutch:</span> <span className="font-medium">{en}</span></p>}
      <div className={cn('flex min-h-13 flex-wrap items-center gap-2 rounded-md border border-dashed p-2', solved && 'border-ok bg-ok-bg')} aria-label="Your sentence">
        {slot.length === 0 && <span className="px-1 text-sm text-muted-foreground">Your sentence</span>}
        {slot.map(k => (
          <Button key={k} type="button" variant="secondary" className="h-11 px-3 text-[15px]" disabled={solved}
            onClick={() => { setSlot(p => p.filter(x => x !== k)); setFb(null) }}>{toks.find(t => t.k === k).w}</Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map(t => (
          <Button key={t.k} type="button" variant="outline" className="h-11 px-3 text-[15px]" onClick={() => { setSlot(p => p.includes(t.k) ? p : [...p, t.k]); setFb(null) }}>{t.w}</Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!solved && <Button type="button" className="h-11" onClick={check}>Check</Button>}
        <Button type="button" variant="ghost" className="h-11" onClick={reset}><RotateCcw />Start again</Button>
        <span role="status" className={cn('flex items-center gap-1 text-sm', fb?.kind === 'good' && 'font-medium text-ok', fb?.kind === 'no' && 'text-bad', fb?.kind === 'hint' && 'text-muted-foreground')}>
          {fb?.kind === 'good' ? <><Check className="size-4" aria-hidden="true" />Goed! {o[0]}<Say text={o[0]} /></> : fb?.text}
        </span>
      </div>
    </div>
  )
}
export function OrderSet({ w }) {
  const l = L[w.n]
  const items = w.o.map((o, k) => ({ o, en: l?.oen?.[k] })).concat((l?.build || []).map(b => ({ o: [b[0], b[2]], en: b[1] })))
  return <div className="flex flex-col gap-3">{items.map((it, k) => <OrderItem key={w.n + '-' + k} o={it.o} en={it.en} />)}</div>
}

/** de or het, this week's nouns. */
export function DeHet({ w }) {
  // This week's nouns, topped up to 8 with nouns from earlier weeks (de/het is a weak spot).
  const list = useMemo(() => {
    const own = w.w.filter(x => x[0]).map(x => [x[0], x[1], null])
    const older = shuf(W.filter(v => v.n < w.n).flatMap(v => v.w.filter(x => x[0]).map(x => [x[0], x[1], v.n])), hash('dho' + w.n))
      .filter(x => !own.some(o => o[1] === x[1])).slice(0, Math.max(0, 8 - own.length))
    return shuf(own.concat(older), hash('dh' + w.n))
  }, [w])
  const [ans, setAns] = useState({})
  const n = Object.keys(ans).length, right = list.filter(x => ans[x[1]] === x[0]).length
  return (
    <div className="flex flex-col gap-1">
      <p className="mb-2 text-sm text-muted-foreground" role="status">{n ? `${right} / ${list.length} right` : `${list.length} nouns`}</p>
      {list.map(x => {
        const a = ans[x[1]]
        return (
          <div key={x[1]} className="flex items-center gap-2 border-b py-1.5 last:border-0">
            <span className="flex-1 font-medium" lang="nl">{x[1]}{x[2] && <Badge variant="outline" className="ml-2 align-middle font-normal">week {x[2]}</Badge>}</span>
            {['de', 'het'].map(c => {
              const st = a == null ? '' : c === x[0] ? 'ok' : c === a ? 'bad' : ''
              return (
                <Button key={c} type="button" variant="outline" className={cn('h-11 w-16', tone(st), a != null && !st && 'opacity-50')}
                  aria-disabled={a != null} aria-label={`${c} ${x[1]}`} onClick={() => setAns(p => p[x[1]] != null ? p : { ...p, [x[1]]: c })}>
                  <Mark state={st} />{c}
                </Button>
              )
            })}
          </div>
        )
      })}
      {n === list.length && n > 0 && <Button type="button" variant="outline" className="mt-3 h-11 self-start" onClick={() => setAns({})}><RotateCcw />Try again</Button>}
    </div>
  )
}

/** Snel zeggen: say it before you look. */
export function SpeakDrill({ items }) {
  const [shown, setShown] = useState({})
  return (
    <div className="flex flex-col gap-1">
      {items.map((x, i) => (
        <div key={i} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b py-1.5 last:border-0">
          <span className="flex-1 basis-48">{x[0]}</span>
          {shown[i]
            ? <span className="flex items-center gap-1 font-semibold text-primary" lang="nl">{x[1]}<Say text={x[1]} /></span>
            : <Button type="button" variant="outline" className="h-11" onClick={() => setShown(p => ({ ...p, [i]: 1 }))}>Toon</Button>}
        </div>
      ))}
      <Button type="button" variant="outline" className="mt-3 h-11 self-start" onClick={() => setShown({})}><RotateCcw />Again, faster</Button>
    </div>
  )
}

/** Word cards from earlier weeks. */
function Flashcards({ words }) {
  const [shown, setShown] = useState({})
  const [mark, setMark] = useState({})
  return (
    <div className="flex flex-col gap-1">
      {words.map(x => {
        const m = mark[x.id], text = (x.a ? x.a + ' ' : '') + x.nl
        return (
          <div key={x.id} className={cn('flex flex-col gap-2 border-b py-2.5 last:border-0')}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex-1">{x.en} <Badge variant="outline" className="ml-1 align-middle">{x.src ? 'week ' + x.src : 'your word'}</Badge></span>
              {!shown[x.id] && <Button type="button" variant="outline" className="h-11" onClick={() => setShown(p => ({ ...p, [x.id]: 1 }))}>Toon</Button>}
            </div>
            {shown[x.id] && (
              <div className="flex flex-wrap items-center gap-2">
                <Art a={x.a} />
                <span className="font-semibold" lang="nl">{x.nl}</span>
                <Say text={text} />
                <span className="ml-auto flex gap-2">
                  <Button type="button" variant={m === 'k' ? 'default' : 'outline'} className="h-11" aria-pressed={m === 'k'}
                    onClick={() => { setMark(p => ({ ...p, [x.id]: 'k' })); update(P => { P.known[x.id] = 1 }) }}>
                    {m === 'k' && <Check />}Ken ik
                  </Button>
                  <Button type="button" variant={m === 'n' ? 'secondary' : 'ghost'} className="h-11" aria-pressed={m === 'n'}
                    onClick={() => { setMark(p => ({ ...p, [x.id]: 'n' })); update(P => { delete P.known[x.id] }) }}>
                    Nog niet
                  </Button>
                </span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Herhaling: earlier grammar and words, wrong answers first. */
export function Review({ n }) {
  const [seed, setSeed] = useState(0)
  // Picked once per mix, so answering does not reshuffle the set you are working on.
  const { items, words, trs } = useMemo(() => pickReview(n, getProgress(), seed), [n, seed])
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle aside={<Button type="button" variant="outline" className="h-11" onClick={() => setSeed(1 + Math.floor(Math.random() * 2e9))}><Shuffle />New mix</Button>}>Herhaling</SectionTitle>
      <p className="max-w-[70ch] text-muted-foreground">
        {n === 13 ? 'A big review of all 12 weeks. The questions you still get wrong come first.' : 'Grammar and words from earlier weeks: mostly last week, some from two or more weeks ago. The questions you got wrong come back first.'}
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <ExCard title="Grammatica" hint="Mixed from earlier weeks.">
          <Quiz key={'r' + seed} items={items} />
        </ExCard>
        <ExCard title="Woorden" hint="Say the Dutch word with its article out loud, then tap Toon.">
          <Flashcards key={'f' + seed} words={words} />
        </ExCard>
        {trs.length > 0 && (
          <ExCard title="Vertalen" hint="Sentences from earlier weeks. Type them in Dutch." className="xl:col-span-2">
            <Translate key={'t' + seed} items={trs} />
          </ExCard>
        )}
      </div>
    </section>
  )
}

export const weekOf = n => W[n - 1]

const aiMsg = e => {
  const c = e && e.code
  if (c === 'not_granted') disableAi()
  return c === 'rate_limited' ? 'Too many checks right now. Try again in a minute.' : c === 'not_granted' ? 'Claude checks are off here.' : 'That did not work. Try again.'
}

const TR_FB = {
  ok: 'Goed!',
  order: 'All the right words, but in another order. Check where the verb goes.',
  article: 'Almost: check de or het.',
  diff: 'Not quite. Compare with the model answer.',
}

/** Translate one sentence from English. */
function TrItem({ it, k }) {
  const { ai } = useMeta()
  const [v, setV] = useState('')
  const [res, setRes] = useState(null)
  const [shown, setShown] = useState(false)
  const [cl, setCl] = useState(null)
  const [busy, setBusy] = useState(false)
  const check = () => {
    const r = checkTr(v, it)
    if (r.kind === 'empty') { setRes({ kind: 'empty' }); return }
    setRes(r); setCl(null)
    update(P => { if (r.kind === 'ok') delete P.wrong[it.id]; else P.wrong[it.id] = 1 })
  }
  const ask = async () => {
    setBusy(true)
    try { const r = await ai(trPrompt(it, v.trim()), { modelTier: 'default' }); const j = parseJ(r.text || ''); setCl(j || { why: r.text }) }
    catch (e) { setCl({ why: aiMsg(e) }) }
    setBusy(false)
  }
  const ok = res?.kind === 'ok', reveal = shown || (res && res.kind !== 'ok' && res.kind !== 'empty')
  const id = 'tr-' + it.id
  return (
    <div className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0">
      <label htmlFor={id} className="font-medium">
        {k + 1}. {it.en}
        {it.src && <Badge variant="outline" className="ml-2 align-middle font-normal">week {it.src}</Badge>}
      </label>
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); check() }}>
        <Input id={id} value={v} lang="nl" autoComplete="off" autoCorrect="off" autoCapitalize="sentences" spellCheck={false}
          placeholder="Type in Dutch" className={cn('h-11 min-w-0 flex-1 basis-60 text-base', ok && 'border-ok')}
          onChange={e => { setV(e.target.value); if (res) setRes(null) }} />
        <Button type="submit" className="h-11">Check</Button>
        {!reveal && <Button type="button" variant="ghost" className="h-11" onClick={() => setShown(true)}><Eye />Show answer</Button>}
      </form>
      {res && (
        <p role="status" className={cn('flex items-center gap-1.5 text-sm', ok ? 'font-medium text-ok' : res.kind === 'empty' ? 'text-muted-foreground' : 'text-bad')}>
          {ok && <Check className="size-4" aria-hidden="true" />}
          {res.kind === 'empty' ? 'Type your sentence first.' : TR_FB[res.kind]}
        </p>
      )}
      {(reveal || ok) && (
        <p className="flex flex-wrap items-center gap-x-1 text-[15px]">
          <span className="text-muted-foreground">{ok ? 'Model answer:' : 'Answer:'}</span>
          <b className="font-semibold" lang="nl">{it.nl}</b><Say text={it.nl} className="-my-2" />
        </p>
      )}
      {res && !ok && res.kind !== 'empty' && ai && !cl && (
        <Button type="button" variant="outline" className="h-11 self-start" disabled={busy} onClick={ask}><Sparkles />{busy ? 'Claude is checking…' : 'Is my answer also right? Ask Claude'}</Button>
      )}
      {cl && (
        <div className="rounded-lg border bg-muted p-3 text-[15px]">
          {cl.ok != null && <p className={cn('font-medium', cl.ok ? 'text-ok' : 'text-bad')}>{cl.ok ? 'Your answer is also correct.' : 'Not quite right.'}</p>}
          {cl.better && !cl.ok && <p lang="nl"><b>Better:</b> {cl.better}</p>}
          {cl.why && <p className="text-muted-foreground">{cl.why}</p>}
        </div>
      )}
    </div>
  )
}

export function Translate({ items }) {
  return <div className="flex flex-col gap-4">{items.map((it, k) => <TrItem key={it.id} it={it} k={k} />)}</div>
}

/** Write your own sentence for a situation. */
function OwnItem({ n, it, i }) {
  const S = useProgress()
  const { ai } = useMeta()
  const key = 'own-' + n + '-' + i, id = 'own-' + n + '-' + i
  const v = S.drafts[key] || ''
  const [show, setShow] = useState(false)
  const [st, setSt] = useState('')
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(null)
  const task = it.p + ' Use: ' + it.use
  const check = async () => {
    const txt = v.trim()
    if (txt.length < 4) { setSt('Write your sentence first.'); return }
    setBusy(true); setSt('Claude is reading your sentence…')
    try { const r = await ai(basePrompt(task, txt) + CHECK_FORMAT, { modelTier: 'default' }); setOut({ j: parseJ(r.text || ''), raw: r.text }); setSt('') }
    catch (e) { setSt(aiMsg(e)) }
    setBusy(false)
  }
  return (
    <div className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0">
      <label htmlFor={id} className="flex flex-col">
        <span className="font-medium">{i + 1}. {it.p}</span>
        <span className="text-sm text-muted-foreground">Use: <span lang="nl">{it.use}</span></span>
      </label>
      <Textarea id={id} rows={2} lang="nl" value={v} placeholder="Schrijf hier je zin" className="min-h-16 text-base"
        onChange={e => update(P => { P.drafts[key] = e.target.value })} />
      <div className="flex flex-wrap items-center gap-2">
        {ai
          ? <Button type="button" className="h-11" disabled={busy} onClick={check}><Sparkles />Check with Claude</Button>
          : <Button type="button" variant="outline" className="h-11" onClick={() => v.trim() ? copyText(basePrompt(task, v.trim()), setSt) : setSt('Write your sentence first.')}><Copy />Copy for Claude</Button>}
        {!show && <Button type="button" variant="ghost" className="h-11" onClick={() => setShow(true)}><Eye />Show an example</Button>}
        <span role="status" className="text-sm text-muted-foreground">{st}</span>
      </div>
      {show && (
        <p className="flex flex-wrap items-center gap-x-1 text-[15px]">
          <span className="text-muted-foreground">Example:</span> <span lang="nl">{it.model}</span><Say text={it.model} className="-my-2" />
        </p>
      )}
      {out && <Feedback j={out.j} raw={out.raw} />}
    </div>
  )
}

export function OwnSentences({ w }) {
  const l = L[w.n]
  if (!l) return null
  return <div className="flex flex-col gap-4">{l.own.map((it, i) => <OwnItem key={i} n={w.n} it={it} i={i} />)}</div>
}

export const trItems = w => (L[w.n] ? L[w.n].tr.map((x, i) => ({ id: 't' + w.n + '-' + i, en: x[0], nl: x[1], alts: x[2] })) : [])
