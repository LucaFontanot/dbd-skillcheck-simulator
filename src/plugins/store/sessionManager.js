import { deflate, inflate } from 'pako'

const STORAGE_KEY = 'gameHistory'
const MAX_HISTORY = 5000
const MAX_HITS = 400 // presses kept per session for the timing chart

export const KINDS = ['great', 'good', 'fail']

let currentSession = null

function compress (data) {
  const bytes = deflate(JSON.stringify(data))
  let binary = ''
  // Spreading the whole array overflows the call stack on a long history.
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCodePoint(...bytes.subarray(i, i + 8192))
  }
  return btoa(binary)
}

function decompress (b64) {
  const bytes = Uint8Array.from(atob(b64), c => c.codePointAt(0))
  return JSON.parse(inflate(bytes, { to: 'string' }))
}

export function encodeHistory (history) {
  return compress(history)
}

export function decodeHistory (raw) {
  // Support both legacy plain JSON and the compressed format
  return raw.startsWith('[') ? JSON.parse(raw) : decompress(raw)
}

function isSession (s) {
  return Boolean(s) && typeof s.mode === 'string' && Number.isFinite(s.startTime)
    && KINDS.every(kind => Number.isFinite(s.results?.[kind]))
}

/** Fill in what older or hand-edited sessions lack, so the stats page can rely on it. */
function normalize (s) {
  const list = value => Array.isArray(value) ? value : []
  return { ...s, perks: list(s.perks), effects: list(s.effects), hits: list(s.hits).filter(hit => Array.isArray(hit)) }
}

function readSessions (raw) {
  return decodeHistory(raw).filter(s => isSession(s)).map(s => normalize(s))
}

/** @returns {Array|null} the stored history, or null when it exists but cannot be read */
function loadHistory () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? readSessions(raw) : []
  } catch (error) {
    console.warn('Session history could not be read', error)
    return null
  }
}

function saveHistory (history) {
  let kept = history.slice(-MAX_HISTORY)
  for (;;) {
    try {
      localStorage.setItem(STORAGE_KEY, compress(kept))
      return true
    } catch (error) {
      // Storage is full: drop the oldest quarter and try again.
      if (kept.length < 8) {
        console.warn('Session could not be saved', error)
        return false
      }
      kept = kept.slice(Math.ceil(kept.length / 4))
    }
  }
}

/**
 * Begin tracking a new session: everything between Start and Stop.
 * @param {'generator'|'healing'|'ds'|'glyph'|'wiggle'|'endless'} mode
 * @param {object} perks  - the full perks state object
 * @param {object} effects - the full effects state object
 */
export function startSession (mode, perks, effects) {
  currentSession = {
    id: Date.now(),
    mode,
    startTime: Date.now(),
    endTime: null,
    duration: 0,
    perks: Object.keys(perks).filter(k => perks[k].active),
    effects: Object.keys(effects).filter(k => effects[k].active),
    results: { great: 0, good: 0, fail: 0 },
    greatable: 0, // checks that had a great zone
    rounds: 0,
    roundsWon: 0,
    bestStreak: 0,
    score: 0,
    hits: [],
  }
}

/**
 * Record a skill-check result for the active session.
 * @param {'great'|'good'|'fail'} result
 * @param {number|null} offsetMs - early (negative) or late (positive), null when nothing was pressed
 * @param {number} streak - current run of great checks
 * @param {boolean} greatable - whether the check had a great zone
 */
export function recordResult (result, offsetMs = null, streak = 0, greatable = true) {
  if (!currentSession) {
    return
  }
  currentSession.results[result]++
  currentSession.greatable += greatable ? 1 : 0
  currentSession.bestStreak = Math.max(currentSession.bestStreak, streak)
  if (currentSession.hits.length < MAX_HITS) {
    currentSession.hits.push([KINDS.indexOf(result), offsetMs])
  }
}

export function recordRound (won) {
  if (currentSession) {
    currentSession.rounds++
    currentSession.roundsWon += won ? 1 : 0
  }
}

/**
 * Finalise the current session and persist it. Empty sessions are dropped.
 * @param {{duration: number, score?: number}} totals - active time without pauses
 * @returns {object|null}
 */
export function endSession ({ duration, score = 0 }) {
  const session = currentSession
  currentSession = null
  if (!session || Object.values(session.results).every(n => n === 0)) {
    return null
  }
  session.endTime = Date.now()
  session.duration = Math.round(duration)
  session.score = score
  const history = loadHistory()
  if (history === null) {
    try {
      // Keep the unreadable data aside rather than overwrite it.
      localStorage.setItem(`${STORAGE_KEY}.unreadable`, localStorage.getItem(STORAGE_KEY))
    } catch {
      // Storage is blocked or full: the run still gets its summary, it is just not saved.
      return session
    }
  }
  saveHistory([...(history ?? []), session])
  return session
}

/** Return a copy of the stored history array (newest last). */
export function getHistory () {
  return loadHistory() ?? []
}

/** Add imported sessions, skipping the ones already stored. Returns how many were added. */
export function importHistory (raw) {
  const incoming = readSessions(raw.trim())
  const history = getHistory()
  const known = new Set(history.map(s => s.id))
  const fresh = incoming.filter(s => !known.has(s.id))
  if (fresh.length > 0 && !saveHistory([...history, ...fresh].toSorted((a, b) => a.startTime - b.startTime))) {
    throw new Error('Storage is full')
  }
  return fresh.length
}

/** Wipe all stored game history. */
export function clearHistory () {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.warn('Session history could not be deleted', error)
  }
}
