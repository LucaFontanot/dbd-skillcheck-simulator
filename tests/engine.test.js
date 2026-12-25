import assert from 'node:assert/strict'
import test from 'node:test'
import { TrainerEngine } from '../src/plugins/game/engine.js'

const modifiers = {
  gentime: 90_000,
  healtime: 16_000,
  frequency: 2500,
  hyperfocusStacksMax: 6,
  dstime: 3000,
  advertisetime: 500,
  glyphduration: 5000,
  glyphbasesize: 35,
  wiggleGreat: 9,
  wiggleGood: 25,
  wiggleDuration: 16_000,
  speed: 1,
}

function seeded (seed = 1) {
  return () => {
    seed = (seed * 16_807) % 2_147_483_647
    return seed / 2_147_483_647
  }
}

function setup (options = {}) {
  const events = []
  const engine = new TrainerEngine({
    mode: 'generator',
    modifiers: { ...modifiers, ...options.modifiers },
    perks: options.perks,
    effects: options.effects,
    rng: options.rng ?? seeded(options.seed),
    emit: (type, data) => events.push({ type, ...data }),
    ...(options.mode && { mode: options.mode }),
  })
  let now = 1000
  engine.start(now)
  return {
    engine,
    events,
    results: () => events.filter(e => e.type === 'result'),
    run (ms) {
      for (let i = 0; i < ms; i += 8) {
        now += 8
        engine.update(now)
      }
    },
    untilShown (limit = 20_000) {
      for (let i = 0; i < limit && !engine.check?.shown; i += 8) {
        now += 8
        engine.update(now)
      }
      assert.ok(engine.check?.shown, 'a check should be on screen')
      return engine.check
    },
    /** Press exactly when the needle is at `distance`. */
    pressAt (distance) {
      const check = engine.check
      const at = engine.offset + check.startAt + distance / check.rate
      while (now + 8 < at) {
        now += 8
        engine.update(now)
      }
      now = Math.max(now, at)
      return engine.press(at)
    },
  }
}

const middle = zone => (zone[0] + zone[1]) / 2

test('zone sizes match the live game', () => {
  const { untilShown } = setup()
  const check = untilShown()
  assert.ok(Math.abs(check.great[1] - check.great[0] - 10.8) < 1e-9)
  assert.ok(Math.abs(check.good[1] - check.good[0] - 46.8) < 1e-9)
  assert.equal(Math.round(360 / check.rate), 1100)
})

test('great, good and missed presses are judged from the press time', () => {
  const game = setup()
  game.pressAt(middle(game.untilShown().great))
  assert.equal(game.results().at(-1).kind, 'great')
  assert.equal(game.results().at(-1).offsetMs, 0)
  game.pressAt(middle(game.untilShown().good))
  assert.equal(game.results().at(-1).kind, 'good')
  assert.ok(game.results().at(-1).offsetMs > 0)
  game.pressAt(game.untilShown().begin - 5)
  assert.equal(game.results().at(-1).kind, 'fail')
  assert.ok(game.results().at(-1).offsetMs < 0)
})

test('not pressing fails exactly once', () => {
  const game = setup()
  game.untilShown()
  game.run(1200)
  assert.equal(game.results().length, 1)
  assert.equal(game.results()[0].kind, 'fail')
  assert.equal(game.results()[0].offsetMs, null)
})

test('pressing before the check is visible does nothing', () => {
  const { engine, events, run } = setup()
  run(900)
  assert.equal(engine.press(engine.offset + engine.t), false)
  assert.equal(events.filter(e => e.type === 'result').length, 0)
})

test('zones always fit in one rotation, for every loadout', () => {
  for (let seed = 1; seed < 400; seed++) {
    const perks = {
      thisisnothappening: { active: seed % 2 === 0, tier: 3 },
      unnervingPresence: { active: seed % 3 === 0, tier: 3 },
    }
    for (const mode of ['generator', 'healing', 'ds']) {
      const check = setup({ mode, perks, seed }).engine.buildSingle()
      assert.ok(check.begin >= 120 && check.end <= 356, `${mode} ${check.begin} ${check.end}`)
    }
  }
})

test('Unnerving Presence shrinks only the good zone, with Oppression off', () => {
  const game = setup({ perks: { unnervingPresence: { active: true, tier: 3 }, oppression: { active: false } } })
  const check = game.engine.buildSingle()
  assert.ok(Math.abs(check.good[1] - check.good[0] - 46.8 * 0.4) < 1e-9)
  assert.ok(Math.abs(check.great[1] - check.great[0] - 10.8) < 1e-9)
})

test('tokens are spent on a copy, never on the saved loadout', () => {
  const perks = { stakeout: { active: true, tokens: 2 }, fasttrack: { active: true, tokens: 3 } }
  const game = setup({ perks })
  game.pressAt(middle(game.untilShown().great))
  assert.equal(game.engine.perks.stakeout.tokens, 1)
  assert.equal(game.engine.perks.fasttrack.tokens, 0)
  assert.ok(game.engine.progress > 0.2)
  assert.deepEqual(perks, { stakeout: { active: true, tokens: 2 }, fasttrack: { active: true, tokens: 3 } })
})

test('Hyperfocus stacks on greats and resets on a good', () => {
  const game = setup({ perks: { hyperfocus: { active: true } } })
  game.pressAt(middle(game.untilShown().great))
  game.pressAt(middle(game.untilShown().great))
  assert.equal(game.engine.perks.hyperfocus.tokens, 2)
  assert.ok(Math.abs(360 / game.engine.buildSingle().rate - 1100 / 1.08) < 1e-6)
  game.pressAt(middle(game.untilShown().good))
  assert.equal(game.engine.perks.hyperfocus.tokens, 0)
})

test('Corrective Action turns 3 misses into goods, then stops', () => {
  const game = setup({ effects: { correctiveaction: { active: true } } })
  for (let i = 0; i < 4; i++) {
    game.pressAt(game.untilShown().begin - 10)
  }
  assert.deepEqual(game.results().map(r => r.kind), ['good', 'good', 'good', 'fail'])
})

test('Merciless Storm chains checks and ends after a miss', () => {
  const game = setup({ perks: { mercilessStorm: { active: true } } })
  game.engine.progress = 0.9
  game.run(16)
  assert.equal(game.engine.storm, 'active')
  game.pressAt(middle(game.untilShown().good))
  assert.ok(game.engine.check.chained, 'the next check starts at once')
  game.run(1500)
  assert.equal(game.engine.storm, 'done')
  assert.ok(game.engine.progress < 0.9)
})

test('glyph checks continue from the needle position without a jump', () => {
  const game = setup({ mode: 'glyph' })
  const first = game.untilShown()
  const d = middle(first.good)
  game.pressAt(d)
  assert.ok(Math.abs(game.engine.angleAt(0) - (d % 360)) < 0.01)
  game.run(1500)
  assert.equal(game.events.find(e => e.type === 'roundEnd').won, false)
})

test('wiggle alternates direction and always targets 3 or 9 o\'clock', () => {
  const game = setup({ mode: 'wiggle' })
  game.untilShown()
  for (let i = 0; i < 8; i++) {
    const { check } = game.engine
    const angle = Math.round(game.engine.angleAt(middle(check.great)))
    assert.ok(angle === 90 || angle === 270, `angle ${angle}`)
    assert.equal(check.dir, i % 2 ? -1 : 1)
    game.pressAt(middle(check.great))
    assert.equal(game.results().at(-1).kind, 'great')
  }
})

test('madness can reverse the needle and is still judged correctly', () => {
  const game = setup({ effects: { madness: { active: true } }, rng: () => 0 })
  const check = game.untilShown()
  assert.equal(check.dir, -1)
  assert.ok(check.place)
  game.pressAt(middle(check.great))
  assert.equal(game.results().at(-1).kind, 'great')
})

test('pausing drops the running check and freezes the clock', () => {
  const game = setup()
  game.untilShown()
  const { engine } = game
  const at = engine.offset + engine.t
  const { t, progress } = engine
  engine.pause(at)
  engine.update(at + 60_000)
  assert.equal(engine.t, t)
  engine.resume(at + 60_000)
  engine.update(at + 60_016)
  assert.equal(engine.check, null)
  assert.ok(engine.progress - progress < 0.001)
  assert.equal(game.results().length, 0)
})

test('a frozen page does not skip ahead', () => {
  const game = setup()
  const { engine } = game
  engine.update(engine.offset + 30_000)
  assert.ok(engine.t < 100)
})

test('endless ends on the first miss and speeds up', () => {
  const game = setup({ mode: 'endless' })
  for (let i = 0; i < 6; i++) {
    game.pressAt(middle(game.untilShown().great))
  }
  assert.equal(game.engine.score, 5 * 300 + 600)
  assert.ok(game.engine.buildSingle().rate > 360 / 1100)
  game.untilShown()
  game.run(1500)
  assert.equal(game.engine.status, 'idle')
  assert.equal(game.events.at(-1).type, 'over')
})

test('a generator finishes and the next one starts', () => {
  const game = setup({ modifiers: { gentime: 2000, frequency: 100_000 } })
  game.engine.nextAt = Infinity
  game.run(2100)
  assert.equal(game.events.at(-1).type, 'roundEnd')
  game.run(1900)
  assert.equal(game.events.at(-1).type, 'roundStart')
  assert.ok(game.engine.progress < 0.2)
})

test('pausing after a miss does not skip the penalty', () => {
  const { engine, untilShown, pressAt } = setup()
  untilShown()
  pressAt(20)
  const due = engine.nextAt
  engine.pause(engine.offset + engine.t)
  assert.equal(engine.nextAt, due)
})

test('endless ignores the needle speed modifier', () => {
  const slow = setup({ mode: 'endless', modifiers: { speed: 0.5 } }).untilShown()
  const normal = setup({ mode: 'endless' }).untilShown()
  assert.equal(slow.rate, normal.rate)
})

test('a good on a check without a great zone keeps the streak', () => {
  const { engine } = setup()
  engine.streak = 4
  engine.check = { type: 'glyph', great: null, good: [10, 40], startAt: 0, rate: 1, from: 0, dir: 1 }
  engine.resolve('good', 20, 0, engine.t)
  assert.equal(engine.streak, 4)
})

test('hyperfocus starts from the chosen tokens, even above the limit', () => {
  const perks = { hyperfocus: { active: true, startTokens: 10 } }
  const { engine, untilShown, pressAt } = setup({ perks })
  const check = untilShown()
  assert.equal(check.rate.toFixed(4), ((360 * 1.4) / 1100).toFixed(4))
  pressAt(middle(check.great))
  assert.equal(engine.perks.hyperfocus.tokens, 10)
  untilShown()
  pressAt(5)
  assert.equal(engine.perks.hyperfocus.tokens, 0)
  assert.equal(perks.hyperfocus.startTokens, 10)
})

test('madness reverses about one check in four', () => {
  for (const mode of ['generator', 'healing', 'ds', 'glyph']) {
    const { engine } = setup({ mode, effects: { madness: { active: true } }, rng: Math.random })
    let reversed = 0
    for (let i = 0; i < 4000; i++) {
      const check = engine.chained ? engine.buildChained() : engine.buildSingle()
      reversed += check.dir === -1 ? 1 : 0
    }
    assert.ok(reversed > 800 && reversed < 1200, `${mode}: ${reversed} of 4000`)
  }
})
