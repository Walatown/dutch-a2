import { W, MONTHS, SESS } from '@/data'
import { L } from '@/lessons'

export const day = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]) }
export const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()) }
export const range = w => {
  const a = day(w.d), b = addD(a, 6)
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`
    : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`
}
export const curWeek = () => {
  const t = today()
  for (const w of W) { const a = day(w.d); if (t >= a && t <= addD(a, 6)) return w.n }
  return t < day(W[0].d) ? 1 : W.length
}
export const beforeStart = () => today() < day(W[0].d)

export const rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647 }
export const hash = str => { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1 }
export const shuf = (a, seed) => { const r = rng(seed), b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export const norm = s => String(s).toLowerCase().replace(/[.,?!]/g, '').replace(/\s+/g, ' ').trim()

export const done = (S, n) => (S.tasks[n] || []).filter(Boolean).length
export const sessionsOf = w => w.sess || SESS

export function tasksFor(w) {
  if (w.check) return w.tasks
  return [
    'Read the explanation (Uitleg), then do exercises A, B and E.',
    `Learn the ${w.w.length} words with their article and do the de/het drill (C). Add five words of your own to your flashcards.`,
    'Do Snel zeggen (D) twice, the second time faster. Then: ' + w.sp,
    'Do exercise F: write your own sentences. Then in Spreken en schrijven: ' + w.wr.t + ' Check both with Claude.',
    w.li,
    w.rl + (w.n > 1 ? ' Then do the Herhaling.' : ''),
  ]
}

/** Which tab each of the six sessions happens in. */
export function tabsForSessions(w) {
  if (w.check) return ['examens', 'examens', 'examens', 'examens', 'examens', 'herhaling']
  return ['uitleg', 'woorden', 'oefeningen', 'oefeningen', 'spreken', w.n > 1 ? 'herhaling' : 'spreken']
}

export const qItems = w => w.q.map((x, i) => ({ id: w.n + '-' + i, q: x[0], o: x[1], why: x[2] }))

/** Review for week n: wrong answers first, then mostly last week, some older weeks. */
export function pickReview(n, S, seed) {
  const r = rng(seed || n * 7919), pick = (a, k) => shuf(a, 1 + Math.floor(r() * 2e9)).slice(0, k)
  const prevW = W.filter(w => w.n < n)
  const qs = w => w ? w.q.map((x, i) => ({ id: w.n + '-' + i, q: x[0], o: x[1], why: x[2], src: w.n })) : []
  const big = n === 13, T = big ? 12 : 7, pool = []
  const add = a => { for (const it of a) if (!pool.some(p => p.id === it.id)) pool.push(it) }
  const allQ = prevW.flatMap(qs)
  add(pick(allQ.filter(it => S.wrong[it.id]), big ? 5 : 3))
  if (big) add(pick(allQ, T))
  else {
    add(pick(qs(W[n - 2]), 3))
    if (n > 2) add(pick(qs(W[n - 3]), 2))
    add(pick(prevW.filter(w => w.n < n - 2).flatMap(qs), T))
    add(pick(allQ, T))
  }
  const ws = w => w ? w.w.map((x, i) => ({ id: w.n + '-' + i, a: x[0], nl: x[1], en: x[2], src: w.n })) : []
  const allW = prevW.flatMap(ws), WT = big ? 16 : 8, wp = []
  const addW = a => { for (const it of a) if (!wp.some(p => p.id === it.id)) wp.push(it) }
  const mine = (S.mine || []).map(m => ({ id: 'm-' + m.id, a: m.a, nl: m.nl, en: m.en, src: 0 }))
  addW(pick(mine.filter(x => !S.known[x.id]), big ? 4 : 2))
  addW(pick(allW.filter(x => !S.known[x.id] && x.src >= n - 2), 4))
  if (!big) addW(pick(ws(W[n - 2]), 3))
  addW(pick(allW, WT))
  const trs = w => (w && L[w.n] ? L[w.n].tr.map((x, i) => ({ id: 't' + w.n + '-' + i, en: x[0], nl: x[1], alts: x[2], src: w.n })) : [])
  const TT = big ? 8 : 4, tp = []
  const addT = a => { for (const it of a) if (!tp.some(p => p.id === it.id)) tp.push(it) }
  addT(pick(prevW.flatMap(trs).filter(it => S.wrong[it.id]), 2))
  if (!big) addT(pick(trs(W[n - 2]), 2))
  addT(pick(prevW.flatMap(trs), TT))
  return { items: pool.slice(0, T), words: wp.slice(0, WT), trs: tp.slice(0, TT) }
}

export const basePrompt = (task, txt) => `I'm learning Dutch (passed A1.2, working towards A2.1). I speak Lithuanian, English and a Slavic language. My usual mistakes are de/het, word order and verb endings. Please correct my text for this task: "${task}". Explain each mistake in one short English sentence, then give the corrected text in natural, simple Dutch.\n\nMy text:\n${txt}`
export const taskOf = n => n === 13 ? 'An A2 practice exam writing task' : W[n - 1].wr.t
export const CHECK_FORMAT = '\n\nReply ONLY with JSON in this shape: {"corrected":"the whole text corrected","mistakes":[{"wrong":"…","right":"…","why":"short English explanation"}],"good":"one thing done well, in English","tip":"one tip for next time, in English"}. At most 6 mistakes. Keep the learner’s meaning.'
export function parseJ(t) { try { const a = t.indexOf('{'), b = t.lastIndexOf('}'); return a < 0 ? null : JSON.parse(t.slice(a, b + 1)) } catch { return null } }

export function planPrompt(S) {
  const lines = W.filter(w => w.g).map(w => {
    const b = S.best[w.n], wr = Object.keys(S.wrong).filter(k => k.startsWith(w.n + '-')).length
    return `Week ${w.n} (${w.g.t}): best ${b ? b[0] + '/' + b[1] : 'not done'}, still wrong: ${wr}`
  }).join('\n')
  return `I'm learning Dutch by self-study, about 3 hours a week. I just finished a 13-week A2.1 plan. I speak Lithuanian, English and a Slavic language; my usual mistakes are de/het, word order and verb endings, and I tend to freeze when I speak. I use Dutch at work (small talk, stand-ups, chat and email) and in daily life.\n\nMy results per topic:\n${lines}\n\nPlease make a short 12-week A2.2 plan: one line per week with a situation, one grammar topic and one speaking task. Start with my weakest topics.`
}

/** Translation check: normalise case, punctuation and apostrophes. */
export const normT = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,?!;:"“”()…]/g, ' ').replace(/\s+/g, ' ').trim()
const bag = s => normT(s).split(' ').sort().join(' ')
const deHet = s => normT(s).split(' ').map(x => x === 'het' ? 'de' : x).join(' ')

/** ok: right · order: right words, other order · article: only de/het differs · diff: something else. */
export function checkTr(mine, it) {
  const ok = [it.nl].concat(it.alts || [])
  if (!normT(mine)) return { kind: 'empty' }
  if (ok.some(a => normT(a) === normT(mine))) return { kind: 'ok' }
  if (ok.some(a => bag(a) === bag(mine))) return { kind: 'order' }
  if (ok.some(a => deHet(a) === deHet(mine))) return { kind: 'article' }
  return { kind: 'diff' }
}

export const trPrompt = (it, mine) => `I'm learning Dutch (A2.1). I speak Lithuanian, English and a Slavic language. Translate task. English: "${it.en}". Model answer: "${it.nl}". My answer: "${mine}". Is my answer correct, natural Dutch with the same meaning? Small differences in word choice are fine. Reply ONLY with JSON: {"ok": true or false, "better": "my answer corrected (or the same if it is correct)", "why": "one or two short sentences in English about what was wrong, or what was good"}.`
