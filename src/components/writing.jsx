import { useRef, useState } from 'react'
import { Copy, Sparkles, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { update, useProgress, useMeta, disableAi, getProgress } from '@/lib/store'
import { basePrompt, taskOf, CHECK_FORMAT, parseJ, planPrompt } from '@/lib/plan'

export async function copyText(text, setSt) {
  try { await navigator.clipboard.writeText(text); setSt('Copied. Paste it into a chat with Claude.') }
  catch { setSt('Copying is blocked here. Select your text and copy it yourself.') }
}

export function Feedback({ j, raw }) {
  if (!j) return <div className="whitespace-pre-wrap rounded-lg border bg-muted p-4" lang="nl">{raw}</div>
  const m = Array.isArray(j.mistakes) ? j.mistakes : []
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted p-4">
      <div>
        <h3 className="mb-1 text-base">Corrected</h3>
        <p className="whitespace-pre-wrap" lang="nl">{j.corrected}</p>
      </div>
      {m.length > 0 && (
        <div>
          <h3 className="mb-1 text-base">Mistakes</h3>
          <ul className="flex flex-col gap-2">
            {m.map((x, i) => (
              <li key={i} className="flex flex-col">
                <span className="flex flex-wrap items-center gap-x-2" lang="nl">
                  <s className="text-bad">{x.wrong}</s><ArrowRight className="size-4 text-muted-foreground" aria-label="becomes" /><b className="text-ok">{x.right}</b>
                </span>
                <span className="text-sm text-muted-foreground">{x.why}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {j.good && <p><b>Good:</b> {j.good}</p>}
      {j.tip && <p><b>Tip:</b> {j.tip}</p>}
    </div>
  )
}

/** Draft box with sentence frames and a Claude check. */
export function Writing({ n, frames, label = 'Jouw tekst', rows = 7 }) {
  const S = useProgress()
  const { ai } = useMeta()
  const ta = useRef(null)
  const [st, setSt] = useState('')
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(null)
  const value = S.drafts[n] || ''
  const setValue = v => update(P => { P.drafts[n] = v })

  const addFrame = f => {
    const el = ta.current, v = el ? el.value : value
    const s = el ? el.selectionStart : v.length, e = el ? el.selectionEnd : v.length
    const ins = (v && !/\s$/.test(v.slice(0, s)) ? ' ' : '') + f + ' '
    setValue(v.slice(0, s) + ins + v.slice(e))
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(s + ins.length, s + ins.length) } })
  }

  const check = async () => {
    const txt = (getProgress().drafts[n] || '').trim()
    if (txt.length < 10) { setSt('Write a few sentences first.'); return }
    if (!ai) return
    setBusy(true); setSt('Claude is reading your text…')
    try {
      const r = await ai(basePrompt(taskOf(n), txt) + CHECK_FORMAT, { modelTier: 'default' })
      setOut({ j: parseJ(r.text || ''), raw: r.text }); setSt('')
    } catch (e) {
      const c = e && e.code
      setSt(c === 'rate_limited' ? 'Too many checks right now. Try again in a minute.' : c === 'not_granted' ? 'Claude checks are off here. Use Copy for Claude instead.' : 'That did not work. Try again, or copy it for Claude.')
      if (c === 'not_granted') disableAi()
    }
    setBusy(false)
  }
  const copy = () => {
    const txt = (getProgress().drafts[n] || '').trim()
    if (!txt) { setSt('Write your text first.'); return }
    copyText(basePrompt(taskOf(n), txt), setSt)
  }

  return (
    <div className="flex flex-col gap-3">
      {frames && (
        <>
          <p className="text-sm text-muted-foreground">Tap a frame to add it to your text.</p>
          <div className="flex flex-wrap gap-2">
            {frames.map(f => (
              <Button key={f} type="button" variant="secondary" className="h-auto min-h-11 whitespace-normal py-2 text-left" lang="nl" onClick={() => addFrame(f)}>{f}</Button>
            ))}
          </div>
        </>
      )}
      <Label htmlFor={'draft-' + n} className="mt-1">{label}</Label>
      <Textarea id={'draft-' + n} ref={ta} rows={rows} lang="nl" value={value} onChange={e => setValue(e.target.value)} className="min-h-40 text-base" />
      <div className="flex flex-wrap items-center gap-2">
        {ai
          ? <Button type="button" className="h-11" disabled={busy} onClick={check}><Sparkles />Check with Claude</Button>
          : <Button type="button" variant="outline" className="h-11" onClick={copy}><Copy />Copy for Claude</Button>}
        <span role="status" className="text-sm text-muted-foreground">{st}</span>
      </div>
      {out && <Feedback j={out.j} raw={out.raw} />}
    </div>
  )
}

/** Week 13: ask Claude for the next plan. */
export function PlanBox() {
  const { ai } = useMeta()
  const [st, setSt] = useState('')
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState('')
  const make = async () => {
    if (!ai) return
    setBusy(true); setSt('Claude is making your plan…')
    try { const r = await ai(planPrompt(getProgress()) + ' Reply in plain text, no tables.', { modelTier: 'default' }); setOut(r.text || ''); setSt('') }
    catch (e) { setSt(e && e.code === 'rate_limited' ? 'Too many requests right now. Try again in a minute.' : 'That did not work. Use the copy button instead.') }
    setBusy(false)
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {ai && <Button type="button" className="h-11" disabled={busy} onClick={make}><Sparkles />Make my A2.2 plan</Button>}
        <Button type="button" variant="outline" className="h-11" onClick={() => copyText(planPrompt(getProgress()), setSt)}><Copy />Copy the request for Claude</Button>
        <span role="status" className="text-sm text-muted-foreground">{st}</span>
      </div>
      {out && <div className="whitespace-pre-wrap rounded-lg border bg-muted p-4">{out}</div>}
    </div>
  )
}
