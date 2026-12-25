import assert from 'node:assert/strict'
import test from 'node:test'
import { decodeHistory, encodeHistory, endSession, getHistory, importHistory, recordResult, startSession } from '../src/plugins/store/sessionManager.js'
import { calendar, histogram, loadoutImpact, summarize, timing, timingAdvice, trend } from '../src/plugins/store/statsCompute.js'

function session (mode, great, good, fail, extra = {}) {
  return {
    id: 1, mode, startTime: Date.UTC(2026, 0, 5, 12), duration: 60_000, perks: [], effects: [], results: { great, good, fail }, ...extra,
  }
}

test('glyph checks do not drag the great rate down', () => {
  const s = summarize([session('generator', 5, 3, 2), session('glyph', 0, 10, 0)])
  assert.equal(s.greatRate, 50)
  assert.equal(s.hitRate, 90)
})

test('summary of nothing has no rates', () => {
  assert.equal(summarize([]).greatRate, null)
  assert.equal(timing([]), null)
})

test('sessions saved before timing existed still count', () => {
  assert.equal(summarize([session('ds', 1, 0, 1)]).greatRate, 50)
  assert.equal(trend([session('ds', 1, 0, 1)]).points.length, 1)
})

test('timing reports bias and spread', () => {
  const result = timing([[0, 10], [0, 20], [1, 30], [1, 40], [2, 500]])
  assert.equal(result.bias, 30)
  assert.equal(result.spread, 10)
  assert.match(timingAdvice(result), /30 ms late/)
})

test('histogram keeps every press, outliers included', () => {
  const bins = histogram([[0, 0], [1, 119], [2, 900], [2, -900]])
  assert.equal(bins.reduce((n, b) => n + b.total, 0), 4)
  assert.equal(bins.at(-1).total, 2)
  assert.equal(bins[0].fail, 1)
})

test('calendar ends today and starts on a Monday', () => {
  const now = new Date(2026, 11, 25, 9).getTime()
  const days = calendar([], 4, now)
  assert.equal(new Date(days[0].time).getDay(), 1)
  assert.equal(new Date(days.at(-1).time).getDate(), 25)
})

test('loadout impact needs enough checks', () => {
  const catalog = { ruin: { prop: 'ruin', name: 'Ruin' }, deadline: { prop: 'deadline', name: 'Deadline' } }
  const { base, rows } = loadoutImpact([
    session('generator', 9, 1, 0),
    session('generator', 2, 6, 4, { perks: ['ruin'] }),
    session('generator', 1, 0, 0, { perks: ['deadline'] }),
  ], catalog)
  assert.equal(base.greatRate, 90)
  assert.deepEqual(rows.map(r => r.item.prop), ['ruin'])
})

test('a full history survives compression (used to overflow the stack)', () => {
  const history = Array.from({ length: 5000 }, (_, i) => session('generator', Math.floor(Math.random() * 1e9), i, 1, { id: i, noise: Math.random() }))
  assert.deepEqual(decodeHistory(encodeHistory(history)), history)
})

test('checks without a great zone stay out of the great rate', () => {
  assert.equal(summarize([session('generator', 17, 14, 0, { greatable: 17 })]).greatRate, 100)
})

test('glyph sessions do not bend a mixed trend', () => {
  const day = n => ({ startTime: Date.UTC(2026, 0, n, 12) })
  const mixed = [session('generator', 2, 8, 0, day(1)), session('glyph', 0, 19, 1, day(2)), session('generator', 2, 8, 0, day(3)), session('ds', 1, 0, 4, day(4))]
  assert.deepEqual(trend(mixed).points.map(p => p.value), [20, 20, 20])
  assert.deepEqual(trend([mixed[1]]).points.map(p => p.value), [95])
})

test('incomplete imported sessions are filled in', () => {
  const store = new Map()
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }
  const { perks, effects, hits, ...bare } = session('generator', 5, 5, 5)
  assert.equal(importHistory(JSON.stringify([bare])), 1)
  assert.equal(loadoutImpact(getHistory(), {}).base.checks, 15)
  delete globalThis.localStorage
})

test('a run still ends with a summary when storage is blocked', () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get () {
      throw new Error('blocked')
    },
  })
  startSession('ds', {}, {})
  recordResult('great', 3, 1)
  assert.equal(endSession({ duration: 10 }).results.great, 1)
  delete globalThis.localStorage
})
