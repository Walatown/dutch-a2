import { useSyncExternalStore } from 'react'

const KEY = 'a21-progress'
const blank = () => ({ v: 1, tasks: {}, best: {}, wrong: {}, known: {}, drafts: {}, mine: [] })
const copy = o => JSON.parse(JSON.stringify(o))

let S = blank()
try { const l = localStorage.getItem(KEY); if (l) S = { ...blank(), ...JSON.parse(l) } } catch { /* no storage */ }

let meta = { status: 'Progress is saved on this device', tts: null, ai: null }
const subs = new Set()
const emit = () => subs.forEach(f => f())
const subscribe = f => { subs.add(f); return () => subs.delete(f) }
const setMeta = p => { meta = { ...meta, ...p }; emit() }

export const useProgress = () => useSyncExternalStore(subscribe, () => S)
export const useMeta = () => useSyncExternalStore(subscribe, () => meta)
export const getProgress = () => S

/** Change progress: fn edits a copy, which then replaces the state and is saved. */
export function update(fn) { const next = copy(S); fn(next); S = next; emit(); save() }

export function hydrate(data) { if (data && data.v) { S = { ...blank(), ...data }; emit() } }

let ref = null, writing = false, again = false, tmr = 0
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { /* no storage */ }
  clearTimeout(tmr); tmr = setTimeout(flush, 900)
}
async function flush() {
  if (!ref) return
  if (writing) { again = true; return }
  writing = true; setMeta({ status: 'Saving…' })
  try { await ref.set(copy(S)); setMeta({ status: 'Saved to your account' }) }
  catch { setMeta({ status: 'Not saved to your account; saved on this device' }) }
  writing = false
  if (again) { again = false; flush() }
}

const use = name => {
  try { return window.claude && window.claude.use ? Promise.resolve(window.claude.use(name)).catch(() => null) : Promise.resolve(null) }
  catch { return Promise.resolve(null) }
}

/** Light up speech, Claude feedback and account saving when the page offers them. */
export async function initCaps() {
  use('tts').then(async t => {
    if (!t) return
    // Dutch only: show the listen buttons only when the voice can be pinned to Dutch.
    let langs
    try { langs = t.languages ? await t.languages() : undefined } catch { langs = undefined }
    if (Array.isArray(langs) && langs.some(x => String(x).toLowerCase().split('-')[0] === 'nl')) setMeta({ tts: t })
  })
  use('sample').then(s => { if (s) setMeta({ ai: s }) })
  const [db, user] = await Promise.all([use('db'), use('user')])
  let id = null
  try { id = user ? await user.id() : null } catch { id = null }
  if (!db || !id) { setMeta({ status: 'Progress is saved on this device' }); return }
  const r = db.doc('data/users/' + id + '/progress')
  const to = setTimeout(() => setMeta({ status: 'Your account is not reachable yet; progress is saved on this device' }), 10000)
  try {
    const snap = await r.get()
    clearTimeout(to); ref = r
    if (snap.exists) {
      S = { ...blank(), ...copy(snap.data()) }
      try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { /* no storage */ }
      emit()
    } else if (Object.keys(S.tasks).length || Object.keys(S.known).length || Object.keys(S.best).length || S.mine.length) flush()
    setMeta({ status: 'Saved to your account' })
  } catch {
    clearTimeout(to); setMeta({ status: 'Progress is saved on this device' })
  }
}

/** Always Netherlands Dutch, always the same voice. */
export function speak(text) {
  const t = meta.tts
  if (!t) return
  try {
    Promise.resolve(t.speak(text, { language: 'nl-NL', voice: 'buttery', rate: 0.9 }))
      .catch(e => { if (e && (e.code === 'not_granted' || e.code === 'unavailable')) setMeta({ tts: null }) })
  } catch { /* ignore */ }
}

export const disableAi = () => setMeta({ ai: null })
