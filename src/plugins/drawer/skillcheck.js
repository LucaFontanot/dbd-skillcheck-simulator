/**
 * Draws the skill-check dial. It owns no rules: the engine says where the needle
 * and the zones are, this class turns that into pixels and hit effects.
 */

import { CHECKS } from '@/plugins/game/engine'

const COLORS = {
  bone: '#eef0e6',
  great: '#ffc861',
  good: '#7cc0ea',
  fail: '#ff5a46',
  needle: '#e8392b',
  hex: '#ff5a46',
  ink: '#0b0b0a',
}
/** Side of the canvas, in CSS pixels, at which the dial is as big as in the game: a ring 130 px wide. */
export const GAME_SIZE = 200

const FREEZE = 420 // ms a judged check stays on screen
const DEMO_SPIN = 1100
const MAX_MARKS = 40

function zones (start, { great, good }) {
  return {
    great: [start, start + great * 3.6],
    good: good ? [start + great * 3.6, start + (great + good) * 3.6] : null,
  }
}

/** A typical check of each mode, in the same shape the engine uses. */
const PREVIEWS = {
  generator: { type: 'generator', from: 0, dir: 1, ...zones(205, CHECKS.generator) },
  healing: { type: 'healing', from: 0, dir: 1, ...zones(150, CHECKS.healing) },
  ds: { type: 'ds', from: 0, dir: 1, ...zones(248, CHECKS.ds) },
  glyph: { type: 'glyph', from: 0, dir: 1, great: null, good: [140, 175] },
  wiggle: { type: 'wiggle', from: 0, dir: 1, great: [81, 99], good: [56, 124] },
  // The needle turns backwards here, as it does late in a run.
  endless: { type: 'special', from: 0, dir: -1, ...zones(210, CHECKS.special) },
}

const rad = deg => ((deg - 90) * Math.PI) / 180

class Skillcheck {
  constructor (canvas, mode) {
    this.canvas = canvas
    this.mode = mode
    this.ctx = canvas.getContext('2d')
    this.size = 0
    this.frozen = null
    this.particles = []
    this.rings = []
    this.marks = []
    this.lastDraw = 0
    this.demoStart = null
    this.demoDone = false
    this.line = 2
  }

  resize (size, scale = 1) {
    // At rest the dial is shown enlarged, so it needs more pixels than its own size.
    const ratio = Math.min(1400 / size, (window.devicePixelRatio || 1) * scale)
    this.size = size
    this.canvas.width = Math.round(size * ratio)
    this.canvas.height = Math.round(size * ratio)
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  get radius () {
    return this.size * 0.325
  }

  reset () {
    this.frozen = null
    this.particles = []
    this.rings = []
    this.marks = []
    this.demoStart = null
  }

  /** The dial shown before and after a run. */
  get preview () {
    return PREVIEWS[this.mode]
  }

  playDemo (now, still = false) {
    this.demoStart = still ? now - DEMO_SPIN * 2 : now
    this.demoDone = still
  }

  isBusy (now) {
    return this.particles.length > 0 || this.rings.length > 0
      || (this.frozen !== null && now - this.frozen.at < FREEZE)
      || (this.demoStart !== null && !this.demoDone)
  }

  /** Record a judged check and set off its effect. */
  hit ({ kind, d, offsetMs, check, angle }, now, calm) {
    this.frozen = { kind, check, distance: d, offsetMs, at: now }
    if (offsetMs !== null) {
      const [from, to] = check.great ?? check.good
      this.marks.push({ kind, offset: d - (from + to) / 2 })
      this.marks = this.marks.slice(-MAX_MARKS)
    }
    this.burst(kind, angle, now, calm)
  }

  burst (kind, angle, now, calm) {
    this.rings.push({ kind, at: now })
    if (calm || kind === 'good') {
      return
    }
    const great = kind === 'great'
    const x = Math.cos(rad(angle)) * this.radius
    const y = Math.sin(rad(angle)) * this.radius
    for (let i = 0; i < (great ? 26 : 44); i++) {
      // Greats throw sparks along the needle's path, misses blow up in every direction.
      const heading = great
        ? rad(angle) + Math.PI / 2 + (Math.random() - 0.5) * 1.5
        : Math.random() * Math.PI * 2
      const speed = this.size * (great ? 0.3 + Math.random() * 0.75 : 0.15 + Math.random() * 0.95)
      this.particles.push({
        x,
        y,
        vx: Math.cos(heading) * speed,
        vy: Math.sin(heading) * speed,
        born: now,
        life: 260 + Math.random() * 480,
        color: great ? COLORS.great : (Math.random() < 0.5 ? COLORS.fail : COLORS.great),
      })
    }
  }

  // ── Frame ────────────────────────────────────────────────────────────────

  /**
   * @param {number} now
   * @param {{engine: object|null, hint: string}} view - engine is null before and after a run
   */
  render (now, { engine, hint }) {
    const { ctx, size } = this
    const dt = Math.min(50, now - this.lastDraw) / 1000
    this.lastDraw = now
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2, size / 2)

    if (this.frozen && now - this.frozen.at >= FREEZE) {
      this.frozen = null
    }
    this.line = engine ? 2 : 1.25
    if (engine) {
      this.renderRun(engine, hint, now)
    } else {
      this.renderResting(hint, now)
    }
    this.renderEffects(now, dt)
    ctx.restore()
  }

  renderRun (engine, hint, now) {
    const live = engine.check?.shown ? engine.check : null
    // In a chain the next check is already running: show it, not the last result.
    if (live) {
      this.drawDial(live)
      this.drawMarks(live, 0.4)
      this.drawNeedle(engine.angleAt(engine.distance()), live.dir)
      this.drawHint(hint)
    } else if (this.frozen) {
      const { check, distance, kind, offsetMs } = this.frozen
      this.drawDial(check, kind)
      this.drawMarks(check, 0.4)
      this.drawNeedle(engine.angleAt(distance, check), check.dir, false)
      this.drawOffset(offsetMs)
    }
  }

  renderResting (hint, now) {
    const check = this.preview
    const [from, to] = check.great ?? check.good
    const best = check.great ? 'great' : 'good'
    const target = (from + to) / 2
    let travel = target
    if (this.demoStart !== null) {
      const travelled = ((now - this.demoStart) / DEMO_SPIN) * 360
      if (travelled < target) {
        travel = Math.max(0, travelled)
      } else if (!this.demoDone) {
        this.demoDone = true
        this.burst(best, check.dir * target, now, false)
        this.onDemoHit?.()
      }
    }
    this.drawDial(check, this.demoDone && this.marks.length === 0 ? best : null)
    this.drawMarks(check, 0.95)
    if (this.marks.length === 0) {
      this.drawNeedle(check.dir * travel, check.dir, !this.demoDone)
      this.drawHint(hint)
    }
  }

  arc (radius, from, to) {
    this.ctx.beginPath()
    this.ctx.arc(0, 0, radius, rad(from), rad(to))
    this.ctx.stroke()
  }

  drawDial (check, result = null) {
    const { ctx, radius } = this
    const band = this.size * 0.036
    const absolute = zone => {
      const a = check.from + check.dir * zone[0]
      const b = check.from + check.dir * zone[1]
      return a < b ? [a, b] : [b, a]
    }

    const backing = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.45)
    backing.addColorStop(0, 'rgba(8, 8, 7, 0.62)')
    backing.addColorStop(0.72, 'rgba(8, 8, 7, 0.5)')
    backing.addColorStop(1, 'rgba(8, 8, 7, 0)')
    ctx.fillStyle = backing
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size)

    const color = check.hex ? COLORS.hex : COLORS.bone
    ctx.strokeStyle = color
    ctx.lineCap = 'butt'

    // The thin ring stops where the success zone sits, except in wiggle, which has a zone on each side.
    const zone = check.good && check.great && check.good[0] < check.great[0]
      ? check.good
      : [check.great?.[0] ?? check.good[0], check.good?.[1] ?? check.great[1]]
    const spans = [absolute(zone)]
    if (check.type === 'wiggle') {
      spans.push(spans[0].map(a => a + 180))
    }
    spans.sort((a, b) => a[0] - b[0])
    ctx.lineWidth = this.line
    for (const [i, span] of spans.entries()) {
      this.arc(radius, span[1], i === spans.length - 1 ? spans[0][0] + 360 : spans[i + 1][0])
    }

    const mirrored = check.type === 'wiggle' ? [0, 180] : [0]
    for (const turn of mirrored) {
      if (check.good) {
        const [a, b] = absolute(check.good).map(v => v + turn)
        ctx.lineWidth = band
        ctx.strokeStyle = result === 'good' && turn === 0 ? 'rgba(124, 192, 234, 0.6)' : 'rgba(238, 240, 230, 0.13)'
        this.arc(radius, a, b)
        ctx.strokeStyle = result === 'good' && turn === 0 ? COLORS.good : color
        ctx.lineWidth = this.line
        ctx.beginPath()
        ctx.arc(0, 0, radius + band / 2, rad(a), rad(b))
        ctx.arc(0, 0, radius - band / 2, rad(b), rad(a), true)
        ctx.closePath()
        ctx.stroke()
      }
      if (check.great) {
        const [a, b] = absolute(check.great).map(v => v + turn)
        const lit = result === 'great' && turn === 0
        ctx.save()
        if (lit) {
          ctx.shadowColor = COLORS.great
          ctx.shadowBlur = band * 2
        }
        ctx.strokeStyle = lit ? COLORS.great : color
        ctx.lineWidth = band + this.line
        this.arc(radius, a, b)
        ctx.restore()
      }
    }
  }

  /** Past presses, placed around the current zone exactly where they landed. */
  drawMarks (check, alpha) {
    const { ctx, radius } = this
    const zone = check.great ?? check.good
    const centre = (zone[0] + zone[1]) / 2
    const inner = radius + this.size * 0.04
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.lineWidth = Math.max(1.5, this.size * 0.006)
    ctx.lineCap = 'round'
    for (const mark of this.marks) {
      const angle = rad(check.from + check.dir * (centre + mark.offset))
      const length = this.size * { great: 0.05, good: 0.034, fail: 0.02 }[mark.kind]
      ctx.strokeStyle = COLORS[mark.kind]
      ctx.beginPath()
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
      ctx.lineTo(Math.cos(angle) * (inner + length), Math.sin(angle) * (inner + length))
      ctx.stroke()
    }
    ctx.restore()
  }

  drawNeedle (angle, dir, trail = true) {
    const { ctx, radius } = this
    const tip = radius * 1.05
    if (trail && ctx.createConicGradient) {
      const sweep = 0.42
      const start = rad(angle) - (dir > 0 ? sweep : 0)
      const gradient = ctx.createConicGradient(start, 0, 0)
      const stop = sweep / (Math.PI * 2)
      gradient.addColorStop(0, `rgba(232, 57, 43, ${dir > 0 ? 0 : 0.34})`)
      gradient.addColorStop(stop, `rgba(232, 57, 43, ${dir > 0 ? 0.34 : 0})`)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(0, 0, radius, start, start + sweep)
      ctx.arc(0, 0, radius * 0.45, start + sweep, start, true)
      ctx.fill()
    }
    ctx.save()
    ctx.rotate(rad(angle))
    ctx.shadowColor = COLORS.needle
    ctx.shadowBlur = this.size * 0.03
    ctx.fillStyle = COLORS.needle
    const width = Math.max(1.6, this.size * 0.008)
    ctx.beginPath()
    ctx.moveTo(radius * 0.36, -width * 0.35)
    ctx.lineTo(tip, -width)
    ctx.lineTo(tip + width * 1.6, 0)
    ctx.lineTo(tip, width)
    ctx.lineTo(radius * 0.36, width * 0.35)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  drawText (text, size, color) {
    const { ctx } = this
    ctx.font = `${size * 1.3}px "League Gothic Variable", "Arial Narrow", sans-serif`
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 0, size * 0.06)
  }

  drawHint (hint) {
    if (!hint) {
      return
    }
    const { ctx } = this
    const size = this.size * 0.06
    ctx.font = `${size * 1.3}px "League Gothic Variable", "Arial Narrow", sans-serif`
    const width = ctx.measureText(hint).width + size * 1.3
    ctx.fillStyle = COLORS.bone
    ctx.beginPath()
    ctx.roundRect(-width / 2, -size, width, size * 2, size * 0.35)
    ctx.fill()
    this.drawText(hint, size, COLORS.ink)
  }

  drawOffset (offsetMs) {
    if (offsetMs === null) {
      this.drawText('No press', this.size * 0.065, COLORS.bone)
    } else {
      this.drawText(`${offsetMs > 0 ? '+' : ''}${offsetMs} ms`, this.size * 0.07, COLORS.bone)
    }
  }

  renderEffects (now, dt) {
    const { ctx, radius } = this
    this.rings = this.rings.filter(ring => now - ring.at < 520)
    for (const ring of this.rings) {
      const progress = Math.max(0, now - ring.at) / 520
      const eased = 1 - (1 - progress) ** 3
      ctx.globalAlpha = (1 - progress) * 0.8
      ctx.strokeStyle = COLORS[ring.kind]
      ctx.lineWidth = (1 - progress) * this.size * 0.02 + 0.5
      ctx.beginPath()
      ctx.arc(0, 0, radius * (1 + eased * 0.42), 0, Math.PI * 2)
      ctx.stroke()
    }
    this.particles = this.particles.filter(p => now - p.born < p.life)
    ctx.lineCap = 'round'
    for (const p of this.particles) {
      p.vx *= 1 - 2.2 * dt
      p.vy = p.vy * (1 - 2.2 * dt) + this.size * 1.5 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      ctx.globalAlpha = 1 - (now - p.born) / p.life
      ctx.strokeStyle = p.color
      ctx.lineWidth = this.size * 0.006
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
}

export default Skillcheck
