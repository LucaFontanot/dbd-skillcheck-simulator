import { reactive } from 'vue'
import { sendCommand, sendHit } from './input'
import GameState from './store/gameState'
import { toast } from './toast'

const XBOX = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB',
  5: 'RB',
  6: 'LT',
  7: 'RT',
  8: '⛒',
  9: '⚌',
  10: 'LS',
  11: 'RS',
  12: 'UP',
  13: 'DOWN',
  14: 'LEFT',
  15: 'RIGHT',
  16: '⛌',
}
const PSC = {
  0: 'X',
  1: 'O',
  2: '□',
  3: '△',
  4: 'L1',
  5: 'R1',
  6: 'L2',
  7: 'R2',
  8: '⚇',
  9: '⚌',
  10: 'LS',
  11: 'RS',
  12: 'UP',
  13: 'DOWN',
  14: 'LEFT',
  15: 'RIGHT',
  16: '⛌',
}

/** Button names of each connected controller, by gamepad index. */
const connected = reactive({})
const held = {}
let waiting = null
let frame = null

function onPress (button) {
  if (waiting) {
    waiting(button)
    waiting = null
    return
  }
  const state = GameState.getState()
  const { startKey, stopKey, keys } = state.settings.controller
  if (state.playStatus === 'start') {
    if (keys.includes(button)) {
      sendHit()
    } else if (button === stopKey) {
      sendCommand('stop')
    }
  } else if (button === startKey) {
    sendCommand('start')
  } else if (state.playStatus === 'pause' && button === stopKey) {
    sendCommand('stop')
  }
}

function poll () {
  for (const gamepad of navigator.getGamepads()) {
    if (!gamepad || !connected[gamepad.index]) {
      continue
    }
    const before = held[gamepad.index] ??= {}
    for (const [i, button] of gamepad.buttons.entries()) {
      if (button.pressed && !before[i]) {
        onPress(i)
      }
      before[i] = button.pressed
    }
  }
  frame = isConnected() ? requestAnimationFrame(poll) : null
}

function controllerInit () {
  window.addEventListener('gamepadconnected', ({ gamepad }) => {
    connected[gamepad.index] = /x-?box|xinput|045e/i.test(gamepad.id) ? XBOX : PSC
    frame ??= requestAnimationFrame(poll)
    toast('Controller connected')
  })
  window.addEventListener('gamepaddisconnected', ({ gamepad }) => {
    delete connected[gamepad.index]
    delete held[gamepad.index]
    toast('Controller disconnected')
  })
}

function isConnected () {
  return Object.keys(connected).length > 0
}

/** Label of a button on the connected controller, or on both families when none is connected. */
function buttonName (button) {
  const map = Object.values(connected)[0]
  return map ? map[button] ?? `Button ${button}` : `${XBOX[button] ?? button} / ${PSC[button] ?? button}`
}

/** Resolves with the next button pressed. Calling it again, or cancelInput, drops the previous wait. */
function waitInput () {
  return new Promise(resolve => {
    waiting = resolve
  })
}

function cancelInput () {
  waiting = null
}

export { buttonName, cancelInput, controllerInit, isConnected, PSC, waitInput, XBOX }
