import { controllerInit } from './controller'
import GameState from './store/gameState'

const INTERACTIVE = 'a, button, input, select, textarea, summary, label, dialog'
const WHEEL_GAP = 200 // ms: one flick of the wheel sends many events

/** Every input ends up here. The original event time is passed on so a busy frame never costs accuracy. */
export function sendHit (time) {
  const now = performance.now()
  const valid = Number.isFinite(time) && time <= now && now - time < 500
  document.dispatchEvent(new CustomEvent('skillchedkClick', { detail: { time: valid ? time : now } }))
}

export function sendCommand (command) {
  document.dispatchEvent(new CustomEvent('trainerCommand', { detail: command }))
}

function onControl (event) {
  return event.target instanceof Element && event.target.closest(INTERACTIVE) !== null
}

export function inputInit () {
  const state = GameState.getState()
  const { settings } = state
  const playing = () => state.playStatus === 'start'
  let lastWheel = 0

  window.addEventListener('mousedown', e => {
    if (!playing() || onControl(e)) {
      return
    }
    const side = e.button === 3 || e.button === 4
    if (side ? settings.specialMouse : settings.mouse) {
      e.preventDefault()
      sendHit(e.timeStamp)
    }
  })
  // Side buttons go back and forward in the history when released.
  window.addEventListener('mouseup', e => {
    if (playing() && settings.specialMouse && (e.button === 3 || e.button === 4)) {
      e.preventDefault()
    }
  })
  document.addEventListener('contextmenu', e => {
    if (playing() && settings.mouse && !onControl(e)) {
      e.preventDefault()
    }
  })
  window.addEventListener('touchstart', e => {
    if (!playing() || onControl(e)) {
      return
    }
    // Also stops the browser from sending a second, emulated mouse press.
    e.preventDefault()
    if (settings.click) {
      sendHit(e.timeStamp)
    }
  }, { passive: false })
  window.addEventListener('wheel', e => {
    if (!playing() || !settings.wheel || document.querySelector('dialog[open]')) {
      return
    }
    e.preventDefault()
    if (e.timeStamp - lastWheel > WHEEL_GAP) {
      sendHit(e.timeStamp)
    }
    lastWheel = e.timeStamp
  }, { passive: false })

  window.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) {
      return
    }
    const { startKey, stopKey, pauseKey, keys } = settings.keyboard
    if (playing()) {
      const hit = keys.includes(e.code)
      if (hit || e.code === stopKey || e.code === pauseKey) {
        e.preventDefault() // no page scroll, no click on a focused button
      }
      if (e.repeat) {
        return
      }
      if (hit) {
        sendHit(e.timeStamp)
      } else if (e.code === stopKey) {
        sendCommand('stop')
      } else if (e.code === pauseKey) {
        sendCommand('pause')
      }
      return
    }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || onControl(e)) {
      return
    }
    if (state.playStatus === 'pause' && e.code === stopKey && stopKey !== startKey) {
      e.preventDefault()
      sendCommand('stop')
    } else if (e.code === startKey || (state.playStatus === 'pause' && e.code === pauseKey)) {
      e.preventDefault()
      sendCommand('start')
    }
  })
  controllerInit()
}
