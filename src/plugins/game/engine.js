/**
 * Skill-check game logic. No DOM, no canvas, no timers: callers feed it
 * timestamps, so every rule can be tested with a fake clock.
 *
 * Angles are degrees clockwise from 12 o'clock. A check stores its zones as
 * distance travelled by the needle, so counter-clockwise checks need no special
 * case: only `dir` changes when an absolute angle is drawn.
 */

const PERCENT = 3.6 // 1 % of the dial, in degrees

/** Zone sizes (percent of the dial) and rotation time (ms) of the live game. */
export const CHECKS = {
  generator: { great: 3, good: 13, rotation: 1100, earliest: 120 },
  healing: { great: 3, good: 15, rotation: 1200, earliest: 120 },
  ds: { great: 7, good: 0, rotation: 1100, earliest: 240 },
  special: { great: 5, good: 0, rotation: 1000, earliest: 120 },
}
const GLYPH_ROTATION = 1050
const WIGGLE_ROTATION = 1150

const LATEST_END = 352
const MISS_GRACE = 24 // ms: lets a press that happened in time arrive after the frame
const CHAIN_GUARD = 150 // ms: ignores a double press right after a chained check
const ROUND_BREAK = 1800
const FAIL_LOCK = 3000

const ROUND_MODES = new Set(['generator', 'healing', 'glyph', 'wiggle'])
const CHAIN_MODES = new Set(['glyph', 'wiggle'])
const PERK_MODES = new Set(['generator', 'healing'])

const mod = (value, n) => ((value % n) + n) % n
const clone = value => JSON.parse(JSON.stringify(value))

export class TrainerEngine {
  constructor ({ mode, modifiers, perks = {}, effects = {}, rng = Math.random, emit = () => {} }) {
    this.mode = mode
    this.mods = modifiers
    // Tokens are spent during a run, so work on copies and leave the loadout alone.
    this.perks = PERK_MODES.has(mode) ? clone(perks) : {}
    this.effects = clone(effects)
    this.rng = rng
    this.emit = emit
    this.status = 'idle'
    this.t = 0
    this.offset = 0
    this.progress = 0
    this.check = null
    this.nextAt = 0
    this.lockUntil = 0
    this.breakUntil = null
    this.storm = 'idle'
    this.combo = 0
    this.cleared = 0
    this.streak = 0
    this.score = 0
    this.wiggleDir = 1
    if (this.active('hyperfocus')) {
      this.perks.hyperfocus.tokens = 0
    }
    if (this.madEffect('correctiveaction')) {
      this.effects.correctiveaction.tokens = 3
    }
  }

  active (perk) {
    return Boolean(this.perks[perk]?.active)
  }

  madEffect (effect) {
    return Boolean(this.effects[effect]?.active)
  }

  get chained () {
    return CHAIN_MODES.has(this.mode) || this.storm === 'active'
  }

  random (min, max) {
    return min + this.rng() * (max - min)
  }

  // ── Clock ────────────────────────────────────────────────────────────────

  start (now) {
    this.status = 'running'
    this.offset = now
    this.t = 0
    this.beginRound()
  }

  pause (now) {
    if (this.status !== 'running') {
      return
    }
    this.status = 'paused'
    this.pausedAt = now
    // Resuming halfway through a rotation would be unfair: drop the check.
    this.check = null
    // A pause must not cut the wait after a miss short.
    this.nextAt = Math.max(this.nextAt, this.t + 1000)
  }

  resume (now) {
    if (this.status !== 'paused') {
      return
    }
    this.offset = now - this.t
    this.status = 'running'
  }

  stop () {
    this.status = 'idle'
    this.check = null
  }

  update (now) {
    if (this.status !== 'running') {
      return
    }
    let dt = now - this.offset - this.t
    if (dt > 250) {
      // The page was frozen: carry on from where it stopped instead of jumping.
      this.offset += dt - 16
      dt = 16
    }
    if (dt <= 0) {
      return
    }
    this.t += dt

    if (this.breakUntil !== null) {
      if (this.t < this.breakUntil) {
        return
      }
      this.beginRound()
    }

    this.advanceProgress(dt)
    if (this.breakUntil !== null) {
      return
    }

    const check = this.check
    if (check) {
      if (!check.shown && this.t >= check.startAt) {
        check.shown = true
        this.emit('show', check)
      }
      if (this.distance(this.t - MISS_GRACE) > check.end) {
        this.resolve('fail', check.end, null, this.t)
      }
    } else if (this.t >= this.nextAt) {
      this.spawn()
    }
  }

  advanceProgress (dt) {
    if (!ROUND_MODES.has(this.mode) || this.t < this.lockUntil) {
      return
    }
    if (CHAIN_MODES.has(this.mode) && !this.check?.shown) {
      return
    }
    const duration = {
      generator: this.mods.gentime,
      healing: this.mods.healtime,
      glyph: this.mods.glyphduration,
      wiggle: this.mods.wiggleDuration,
    }[this.mode]
    this.progress += dt / duration
    if (this.active('mercilessStorm') && this.mode === 'generator' && this.storm === 'idle' && this.progress >= 0.9) {
      this.storm = 'active'
      this.check = null
      this.nextAt = this.t
    }
    if (this.progress >= 1) {
      this.endRound(true)
    }
  }

  // ── Rounds ───────────────────────────────────────────────────────────────

  beginRound () {
    this.breakUntil = null
    this.progress = 0
    this.storm = 'idle'
    this.combo = 0
    this.wiggleDir = 1
    this.check = null
    this.lockUntil = 0
    this.nextAt = this.t + 900
    this.emit('roundStart')
  }

  endRound (won) {
    this.check = null
    this.progress = won ? 1 : this.progress
    this.storm = 'idle'
    this.breakUntil = this.t + ROUND_BREAK
    if (this.active('hyperfocus')) {
      this.perks.hyperfocus.tokens = 0
    }
    this.emit('roundEnd', { won })
  }

  addProgress (amount) {
    this.progress = Math.max(0, this.progress + amount)
    if (this.progress >= 1) {
      this.endRound(true)
    }
  }

  nextDelay () {
    if (this.mode === 'ds') {
      return this.mods.dstime
    }
    if (this.mode === 'endless') {
      return this.random(450, 1300)
    }
    let odds = 1
    if (this.active('hyperfocus')) {
      odds += 0.04 * this.perks.hyperfocus.tokens
    }
    if (this.active('unnervingPresence')) {
      odds += 0.1
    }
    if (this.active('deadline')) {
      odds += 0.1
    }
    return this.random(500, this.mods.frequency) / odds
  }

  // ── Building checks ──────────────────────────────────────────────────────

  spawn (chainFrom = null) {
    const check = this.chained ? this.buildChained(chainFrom) : this.buildSingle()
    let lead = this.mods.advertisetime
    let silent = false
    if (chainFrom) {
      check.startAt = chainFrom.at
      check.shown = true
      check.chained = true
    } else {
      if (this.mode === 'endless') {
        lead = Math.max(250, 500 - this.cleared * 8)
      }
      if (this.active('lullaby')) {
        lead *= 1 - 0.14 * this.perks.lullaby.tokens
        silent = this.perks.lullaby.tokens >= 5
      }
      check.startAt = this.t + lead
      check.shown = false
      check.chained = false
    }
    this.check = check
    if (!chainFrom) {
      this.emit('warn', { silent })
    }
  }

  buildSingle () {
    let type = this.mode
    // Endless scores are kept as records, so its speed is the same for everyone.
    let speed = this.mode === 'endless' ? 1 : this.mods.speed
    let goodScale = 1
    let stakeout = false
    let madness = this.madEffect('madness')

    if (this.mode === 'endless') {
      type = 'generator'
      speed *= 1 + Math.min(0.6, this.cleared * 0.012)
      if (this.cleared >= 10 && this.rng() < 0.25) {
        type = 'special'
      }
      if (this.cleared >= 20) {
        goodScale = 0.6
      }
      madness ||= this.cleared >= 30 && this.rng() < 0.35
    }

    if (this.active('stakeout') && this.perks.stakeout.tokens > 0) {
      type = 'special'
      stakeout = true
    }
    if (this.active('oppression')) {
      type = 'special'
    }
    if (this.active('unnervingPresence')) {
      goodScale *= [0.6, 0.5, 0.4][this.perks.unnervingPresence.tier - 1]
    }
    if (this.active('thisisnothappening')) {
      goodScale *= [2.5, 2.75, 3][this.perks.thisisnothappening.tier - 1]
    }
    if (this.active('hyperfocus')) {
      speed *= 1 + 0.04 * this.perks.hyperfocus.tokens
    }
    if (this.active('coulrophobia') && this.mode === 'healing') {
      speed *= 1.5
    }

    const spec = CHECKS[type]
    const great = spec.great * PERCENT
    const good = spec.good * PERCENT * goodScale
    const latest = Math.max(spec.earliest, Math.min(330, LATEST_END - great - good))
    const start = this.random(spec.earliest, latest)

    const check = {
      type,
      stakeout,
      from: 0,
      dir: 1,
      great: [start, start + great],
      good: good > 0 ? [start + great, start + great + good] : null,
      begin: start,
      end: start + great + good,
      rate: (360 * speed) / spec.rotation,
      place: null,
      shake: false,
      hex: this.active('ruin'),
    }
    this.applyMadness(check, madness)
    if (this.active('deadline')) {
      check.place ??= this.randomPlace()
    }
    return check
  }

  buildChained (chain) {
    const from = chain?.angle ?? 0
    const wiggle = this.mode === 'wiggle'
    const check = {
      type: wiggle ? 'wiggle' : 'glyph',
      from,
      dir: wiggle ? this.wiggleDir : 1,
      rate: (360 * this.mods.speed) / (wiggle ? WIGGLE_ROTATION : GLYPH_ROTATION),
      place: null,
      shake: false,
    }
    const mad = this.madEffect('madness')
    if (mad) {
      if (this.rng() < 0.4) {
        check.place = this.randomPlace()
      }
      check.shake = this.rng() < 0.5
      if (wiggle && this.rng() < 0.4) {
        check.rate *= 1.1
      }
      if (!wiggle && this.rng() < 0.4) {
        check.dir = -1
      }
    }
    if (wiggle) {
      const great = Math.max(Math.min(4, this.mods.wiggleGreat), this.mods.wiggleGreat - this.combo * 0.5)
      const half = great + this.mods.wiggleGood + Math.min(4, this.combo * 0.5)
      // Zones sit at 3 and 9 o'clock; aim for the next one the needle is not already in.
      let centre = mod((90 - from) * check.dir, 180)
      if (centre < half + 8) {
        centre += 180
      }
      check.great = [centre - great, centre + great]
      check.good = [centre - half, centre + half]
    } else {
      const size = this.mods.glyphbasesize
      const start = this.random(120, Math.max(125, 250 - size))
      check.great = null
      check.good = [start, start + size]
    }
    check.begin = check.good[0]
    check.end = check.good[1]
    return check
  }

  applyMadness (check, active) {
    if (!active) {
      return
    }
    // Off-centre, reversed, or both, with equal chances.
    const roll = Math.min(2, Math.floor(this.rng() * 3))
    if (roll !== 1) {
      check.place = this.randomPlace()
    }
    if (roll !== 0) {
      check.dir = -1
    }
    check.shake = this.rng() < 0.5
  }

  /** Position inside the free area of the stage, from -1 to 1 on each axis. */
  randomPlace () {
    return { x: this.random(-1, 1), y: this.random(-1, 1) }
  }

  // ── Needle and judging ───────────────────────────────────────────────────

  distance (t = this.t) {
    return this.check ? (t - this.check.startAt) * this.check.rate : 0
  }

  angleAt (distance, check = this.check) {
    return mod(check.from + check.dir * distance, 360)
  }

  /** @returns {boolean} true when the press was judged */
  press (now) {
    const check = this.check
    if (this.status !== 'running' || !check) {
      return false
    }
    const t = now - this.offset
    if (t < check.startAt || (check.chained && t - check.startAt < CHAIN_GUARD)) {
      return false
    }
    const d = this.distance(t)
    const [from, to] = check.great ?? check.good
    const offsetMs = Math.round((d - (from + to) / 2) / check.rate) || 0 // never -0
    const inside = zone => zone && d >= zone[0] && d <= zone[1]
    let kind = 'fail'
    if (inside(check.great)) {
      kind = 'great'
    } else if (inside(check.good)) {
      kind = 'good'
    }
    this.resolve(kind, d, offsetMs, t)
    return true
  }

  resolve (kind, d, offsetMs, t) {
    const check = this.check
    let saved = false
    const corrective = this.effects.correctiveaction
    if (corrective?.active) {
      if (kind === 'fail' && corrective.tokens > 0 && check.type !== 'special') {
        corrective.tokens--
        kind = 'good'
        saved = true
      } else if (kind === 'great') {
        corrective.tokens = Math.min(5, corrective.tokens + 1)
      }
    }

    this.check = null
    if (kind === 'great') {
      this.streak++
    } else if (kind === 'fail' || check.great) {
      // A good on a check without a great zone is the best result there is.
      this.streak = 0
    }
    if (kind !== 'fail') {
      this.cleared++
      this.score += (kind === 'great' ? 300 : 50) * this.multiplier
    }
    this.emit('result', { kind, d, offsetMs, check, saved, angle: this.angleAt(d, check) })
    // A listener may have stopped the run.
    if (this.status === 'running') {
      // A chained check starts from where the needle is right now.
      this.applyOutcome(kind, check, { angle: this.angleAt((t - check.startAt) * check.rate, check), at: t })
    }
  }

  get multiplier () {
    return Math.min(8, 1 + Math.floor(Math.max(0, this.streak - 1) / 5))
  }

  applyOutcome (kind, check, chain) {
    if (this.mode === 'endless') {
      if (kind === 'fail') {
        this.stop()
        this.emit('over')
        return
      }
      this.nextAt = this.t + this.nextDelay()
      return
    }
    if (this.mode === 'ds') {
      this.nextAt = this.t + this.nextDelay()
      return
    }
    if (this.mode === 'wiggle') {
      if (kind === 'fail') {
        this.combo = 0
      } else {
        this.wiggleDir *= -1
        this.combo = kind === 'great' ? this.combo + 1 : 0
      }
      this.spawn(chain)
      return
    }
    if (this.mode === 'glyph') {
      if (kind === 'fail') {
        this.endRound(false)
      } else {
        this.spawn(chain)
      }
      return
    }

    if (this.storm === 'active') {
      if (kind === 'fail') {
        this.storm = 'done'
        this.lockUntil = this.t + FAIL_LOCK
        this.nextAt = this.lockUntil + this.nextDelay()
        this.addProgress(-0.1)
      } else {
        this.spawn(chain)
      }
      return
    }
    this.nextAt = this.t + this.nextDelay()
    this.applyPerkOutcome(kind, check)
  }

  applyPerkOutcome (kind, check) {
    const hyperfocus = this.active('hyperfocus') ? this.perks.hyperfocus : null
    let gain = 0
    if (kind === 'fail') {
      let penalty = 0.1
      if (this.active('lullaby')) {
        penalty += 0.02 * this.perks.lullaby.tier
      }
      if (this.active('deadline')) {
        penalty *= 0.5
      }
      gain = -penalty
      this.lockUntil = this.t + FAIL_LOCK
      this.nextAt += FAIL_LOCK
    } else if (kind === 'great') {
      const base = this.mode === 'healing' ? 0.03 : 0.01
      gain = this.active('ruin') ? 0 : base * (1 + 0.3 * (hyperfocus?.tokens ?? 0))
      if (this.active('fasttrack') && this.mode === 'generator') {
        gain += (this.perks.fasttrack.tokens * 5) / 90
        this.perks.fasttrack.tokens = 0
      }
    } else if (this.active('ruin')) {
      gain = -(0.02 + 0.01 * this.perks.ruin.tier)
      this.lockUntil = this.t + 600
    }
    if (hyperfocus) {
      hyperfocus.tokens = kind === 'great'
        ? Math.min(this.mods.hyperfocusStacksMax, hyperfocus.tokens + 1)
        : 0
    }
    if (check.stakeout) {
      this.perks.stakeout.tokens--
      if (kind !== 'fail') {
        gain += 0.04
      }
    }
    this.addProgress(gain)
  }
}
