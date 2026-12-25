import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import Assets from '@/plugins/drawer/assets'
import Skillcheck from '@/plugins/drawer/skillcheck'
import { TrainerEngine } from '@/plugins/game/engine'
import GameState from '@/plugins/store/gameState'
import { endSession, recordResult, recordRound, startSession } from '@/plugins/store/sessionManager'

/** Stage lights when there is no repair bar to follow: how many checks in a row fill them. */
const STREAK_FOR_FULL_POWER = 12

/**
 * Runs one training mode: engine, drawing, sound, inputs and session history.
 * @param {string} mode
 * @param {{canvas: import('vue').Ref, hint: () => string}} options
 */
export function useTrainer (mode, { canvas, hint }) {
  const state = GameState.getState()
  const statics = GameState.getStatics()
  const phase = ref('idle') // idle | running | paused | ended
  const run = reactive(blankRun())
  const summary = ref(null)

  let engine = null
  let dial = null
  let frame = null
  let lastRender = 0
  let calmQuery = null

  function blankRun () {
    return {
      great: 0,
      good: 0,
      fail: 0,
      progress: 0,
      power: 0,
      streak: 0,
      score: 0,
      multiplier: 1,
      roundsWon: 0,
      recent: [],
      perks: {},
      effects: {},
      place: null,
      shaking: false,
      flash: null,
      flashId: 0,
    }
  }

  const isCalm = () => state.settings.calmEffects || Boolean(calmQuery?.matches)

  function sound (name) {
    const { sound: checks, surround } = state.settings
    Assets.play(name, name.startsWith('generator') || name === 'skillcheck_fail' ? surround : checks)
  }

  function onEngineEvent (type, data = {}) {
    switch (type) {
      case 'warn': {
        if (!data.silent) {
          sound(state.modifiers.advertise)
        }
        break
      }
      case 'show': {
        run.place = data.place
        run.shaking = data.shake && !isCalm()
        break
      }
      case 'result': {
        onResult(data)
        break
      }
      case 'roundEnd': {
        recordRound(data.won)
        if (data.won) {
          run.roundsWon++
          sound('generator_done')
          flash('done')
        }
        break
      }
      case 'over': {
        // Let the last miss play out before the summary covers it.
        run.power = 0
        const finished = engine
        setTimeout(() => engine === finished && stop(), 700)
        break
      }
    // No default
    }
  }

  function onResult (result) {
    const { kind, offsetMs, check } = result
    run[kind]++
    run.recent.push({ kind, offsetMs })
    if (run.recent.length > 40) {
      run.recent.shift()
    }
    recordResult(kind, offsetMs, engine.streak, Boolean(check.great))
    dial.hit(result, performance.now(), isCalm())
    if (kind === 'great') {
      sound('skillcheck_great')
    } else if (kind === 'good') {
      sound(check.hex ? 'generator_sparks' : 'skillcheck_good')
    } else {
      sound(mode === 'generator' || mode === 'endless' ? 'generator_explode' : 'skillcheck_fail')
    }
    flash(kind)
    run.shaking = false
    // Chained checks are already visible, so no "show" event follows for them.
    queueMicrotask(() => {
      if (engine?.check?.chained) {
        run.place = engine.check.place
        run.shaking = engine.check.shake && !isCalm()
      }
    })
  }

  function flash (kind) {
    run.flash = kind
    run.flashId++
  }

  function syncRun () {
    run.progress = engine.progress
    run.streak = engine.streak
    run.score = engine.score
    run.multiplier = engine.multiplier
    if (engine.status === 'running') {
      run.power = mode === 'ds' || mode === 'endless'
        ? Math.min(1, engine.streak / STREAK_FOR_FULL_POWER)
        : engine.progress
    }
  }

  function loop () {
    const now = performance.now()
    if (engine) {
      engine.update(now)
      syncRun()
    }
    // 1 ms of slack, or a 60 fps cap on a 60 Hz screen would skip every other frame.
    const interval = 1000 / state.settings.fps
    const waited = now - lastRender
    if (waited >= interval - 1) {
      dial.render(now, { engine, hint: hint() })
      // Carry the remainder: a 120 fps cap on a 144 Hz screen would otherwise fall to 72.
      lastRender = waited > interval * 2 ? now : lastRender + interval
    }
    frame = engine?.status === 'running' || dial.isBusy(now) ? requestAnimationFrame(loop) : null
    if (frame === null) {
      dial.render(now, { engine, hint: hint() })
    }
  }

  function wake () {
    frame ??= requestAnimationFrame(loop)
  }

  function start () {
    if (phase.value === 'running') {
      return
    }
    Assets.unlock()
    if (phase.value === 'paused') {
      engine.resume(performance.now())
      phase.value = 'running'
      state.playStatus = 'start'
      wake()
      return
    }
    Assets.load([
      state.modifiers.advertise,
      'skillcheck_great',
      'skillcheck_good',
      'skillcheck_fail',
      'generator_done',
      'generator_explode',
      'generator_sparks',
    ])
    dial.reset()
    summary.value = null
    Object.assign(run, blankRun())
    // The loadout is shared between modes: leave out what this one does not offer.
    const perks = Object.fromEntries(Object.entries(state.perks).filter(([prop]) => statics.perks[prop]?.modes.includes(mode)))
    engine = new TrainerEngine({
      mode,
      modifiers: state.modifiers,
      perks,
      effects: state.effects,
      emit: onEngineEvent,
    })
    engine.perks = reactive(engine.perks)
    engine.effects = reactive(engine.effects)
    run.perks = engine.perks
    run.effects = engine.effects
    startSession(mode, perks, state.effects)
    engine.start(performance.now())
    phase.value = 'running'
    state.playStatus = 'start'
    wake()
  }

  function pause () {
    if (phase.value !== 'running' || engine.status !== 'running') {
      return
    }
    engine.pause(performance.now())
    phase.value = 'paused'
    state.playStatus = 'pause'
    run.place = null
    run.shaking = false
  }

  function stop () {
    if (phase.value !== 'running' && phase.value !== 'paused') {
      return
    }
    syncRun()
    const { t: duration, score } = engine
    engine.stop()
    engine = null
    state.playStatus = 'stop'
    const session = endSession({ duration, score: mode === 'endless' ? score : 0 })
    run.place = null
    run.shaking = false
    run.power = 0
    if (session) {
      let record = false
      if (mode === 'endless') {
        const checks = session.results.great + session.results.good
        record = session.score > state.records.endlessScore
        state.records.endlessScore = Math.max(state.records.endlessScore, session.score)
        state.records.endlessChecks = Math.max(state.records.endlessChecks, checks)
        GameState.saveState()
      }
      summary.value = { session, record }
      phase.value = 'ended'
    } else {
      phase.value = 'idle'
    }
    wake()
  }

  function onHit (event) {
    Assets.unlock() // iOS suspends the sound after a call or a notification
    if (engine && phase.value === 'running') {
      engine.press(event.detail.time)
    }
  }

  function onCommand (event) {
    ;({ start, pause, stop })[event.detail]?.()
  }

  function onVisibility () {
    if (document.hidden) {
      pause()
    }
  }

  function resize (size, scale) {
    if (!dial) {
      return
    }
    dial.resize(size, scale)
    wake()
  }

  onMounted(() => {
    GameState.load() // the page mounts before App.vue does
    calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    dial = new Skillcheck(canvas.value, mode)
    dial.onDemoHit = () => {
      flash('done')
    }
    dial.playDemo(performance.now() + 500, isCalm())
    document.addEventListener('skillchedkClick', onHit)
    document.addEventListener('trainerCommand', onCommand)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', stop)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('skillchedkClick', onHit)
    document.removeEventListener('trainerCommand', onCommand)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', stop)
    stop()
    cancelAnimationFrame(frame)
    frame = -1 // nothing may wake the loop after this
  })

  return { state, phase, run, summary, start, pause, stop, resize }
}
