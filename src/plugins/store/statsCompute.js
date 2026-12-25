/** Pure calculations behind the stats page and the end-of-run summary. */

export const MODE_LABELS = {
  generator: 'Generator',
  healing: 'Healing',
  ds: 'Decisive Strike',
  glyph: 'Glyph',
  wiggle: 'Wiggle',
  endless: 'Endless',
}
export const RESULT_LABELS = { great: 'Great', good: 'Good', fail: 'Miss' }
export const RESULT_KINDS = ['great', 'good', 'fail']

const DAY = 86_400_000

export function percent (part, whole) {
  return whole === 0 ? null : Math.round((part / whole) * 100)
}

export function median (values) {
  if (values.length === 0) {
    return null
  }
  const sorted = values.toSorted((a, b) => a - b)
  const middle = sorted.length >> 1
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

/** Checks that had a great zone. Glyphs and Merciless Storm have none, so they stay out of the great rate. */
function greatableChecks (session, checks) {
  return session.greatable ?? (session.mode === 'glyph' ? 0 : checks)
}

/** Totals of any list of sessions. */
export function summarize (sessions) {
  const totals = { great: 0, good: 0, fail: 0 }
  let greatable = 0
  let duration = 0
  let bestStreak = 0
  for (const s of sessions) {
    const checks = s.results.great + s.results.good + s.results.fail
    for (const kind of RESULT_KINDS) {
      totals[kind] += s.results[kind]
    }
    greatable += greatableChecks(s, checks)
    duration += s.duration || 0
    bestStreak = Math.max(bestStreak, s.bestStreak || 0)
  }
  const checks = totals.great + totals.good + totals.fail
  return {
    ...totals,
    sessions: sessions.length,
    checks,
    greatable,
    greatRate: percent(totals.great, greatable),
    hitRate: percent(totals.great + totals.good, checks),
    duration,
    bestStreak,
  }
}

/** Every recorded press as [kindIndex, offsetMs]; checks without a press are left out. */
export function presses (sessions) {
  return sessions.flatMap(s => s.hits ?? []).filter(hit => Number.isFinite(hit[1]))
}

export function timing (hits) {
  const offsets = hits.map(hit => hit[1])
  const middle = median(offsets)
  if (middle === null) {
    return null
  }
  return {
    count: offsets.length,
    bias: Math.round(middle),
    // Half of the presses fall within this distance of the usual one.
    spread: Math.round(median(offsets.map(v => Math.abs(v - middle)))),
  }
}

/** One plain sentence of advice drawn from the press timing. */
export function timingAdvice (result) {
  if (!result || result.count < 5) {
    return 'Land at least 5 presses to see whether you hit early or late.'
  }
  const { bias, spread } = result
  if (Math.abs(bias) <= 6) {
    return spread > 25
      ? `Your aim is centred, but presses scatter by about ${spread} ms. Work on consistency.`
      : 'Your presses are centred on the zone. Turn the speed up.'
  }
  return bias > 0
    ? `You usually press ${bias} ms late. Commit a touch sooner.`
    : `You usually press ${-bias} ms early. Hold a touch longer.`
}

/** Stacked histogram bins around the centre of the zone. The outer bins collect everything beyond. */
export function histogram (hits, { size = 10, limit = 120 } = {}) {
  const bins = []
  for (let from = -limit; from < limit; from += size) {
    bins.push({ from, to: from + size, great: 0, good: 0, fail: 0, total: 0 })
  }
  for (const [kind, offset] of hits) {
    const index = Math.min(bins.length - 1, Math.max(0, Math.floor((offset + limit) / size)))
    bins[index][RESULT_KINDS[kind]]++
    bins[index].total++
  }
  return bins
}

export function dayKey (time) {
  const d = new Date(time)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const TREND_WINDOW = 5

/** Add the pooled rate of each point with the few before it, so one short run does not make a spike. */
function smooth (points) {
  return points.map((point, i) => {
    const group = points.slice(Math.max(0, i - TREND_WINDOW + 1), i + 1)
    const checks = group.reduce((sum, p) => sum + p.checks, 0)
    return { ...point, smooth: Math.round(group.reduce((sum, p) => sum + p.value * p.checks, 0) / checks) }
  })
}

/** Rate over time: one point per day, or one per session while there are fewer than 3 days. */
export function trend (sessions) {
  // Great rate where there is one. Glyph sessions only show up on their own, as a hit rate.
  const hasGreats = summarize(sessions).greatable > 0
  const weight = hasGreats ? 'greatable' : 'checks'
  const usable = sessions.filter(s => summarize([s])[weight] > 0)
  const rate = list => {
    const s = summarize(list)
    return { value: hasGreats ? s.greatRate : s.hitRate, checks: s[weight] }
  }
  const days = Map.groupBy
    ? Map.groupBy(usable, s => dayKey(s.startTime))
    : usable.reduce((map, s) => map.set(dayKey(s.startTime), [...(map.get(dayKey(s.startTime)) ?? []), s]), new Map())
  if (days.size >= 3) {
    return {
      unit: 'day',
      points: smooth([...days.values()].slice(-60).map(list => ({ time: list[0].startTime, ...rate(list) }))),
    }
  }
  return { unit: 'session', points: smooth(usable.slice(-40).map(s => ({ time: s.startTime, ...rate([s]) }))) }
}

/** Checks per day for a calendar of whole weeks ending today. Weeks start on Monday. */
export function calendar (sessions, weeks = 16, now = Date.now()) {
  const counts = new Map()
  for (const s of sessions) {
    const key = dayKey(s.startTime)
    counts.set(key, (counts.get(key) ?? 0) + s.results.great + s.results.good + s.results.fail)
  }
  const today = new Date(now)
  today.setHours(12, 0, 0, 0)
  const weekday = (today.getDay() + 6) % 7
  const first = today.getTime() - (weekday + (weeks - 1) * 7) * DAY
  return Array.from({ length: weekday + (weeks - 1) * 7 + 1 }, (_, i) => {
    const time = first + i * DAY
    return { time, week: Math.floor(i / 7), weekday: i % 7, checks: counts.get(dayKey(time)) ?? 0 }
  })
}

export function byMode (sessions) {
  return Object.keys(MODE_LABELS)
    .map(mode => ({ mode, label: MODE_LABELS[mode], ...summarize(sessions.filter(s => s.mode === mode)) }))
    .filter(row => row.checks > 0)
}

/** Hit rate with each perk or effect equipped, against sessions with nothing equipped. */
export function loadoutImpact (sessions, catalog) {
  const eligible = sessions.filter(s => s.mode === 'generator' || s.mode === 'healing')
  const base = summarize(eligible.filter(s => s.perks.length === 0 && s.effects.length === 0))
  const rows = Object.values(catalog)
    .map(item => ({
      item,
      ...summarize(eligible.filter(s => s.perks.includes(item.prop) || s.effects.includes(item.prop))),
    }))
    .filter(row => row.checks >= 10)
    .toSorted((a, b) => a.greatRate - b.greatRate)
  return { base: base.checks >= 10 ? base : null, rows }
}

export function formatDuration (ms) {
  const minutes = Math.round(ms / 60_000)
  if (minutes < 1) {
    return `${Math.round(ms / 1000)}s`
  }
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}
