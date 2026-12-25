import { reactive } from 'vue'
import Static from '@/plugins/store/static'

const STORAGE_KEY = 'gameState'

function defaults () {
  return {
    playStatus: 'stop',
    modifiers: JSON.parse(JSON.stringify(Static.modifiers)),
    effects: {
      madness: { active: false },
      correctiveaction: { active: false },
    },
    perks: {
      lullaby: { active: false, tokens: 5, tier: 3 },
      oppression: { active: false },
      ruin: { active: false, tier: 3 },
      coulrophobia: { active: false },
      unnervingPresence: { active: false, tier: 3 },
      deadline: { active: false },
      thisisnothappening: { active: false, tier: 3 },
      stakeout: { active: false, tokens: 4 },
      fasttrack: { active: false, tokens: 3 },
      hyperfocus: { active: false, startTokens: 0 },
      mercilessStorm: { active: false },
    },
    settings: {
      fps: 120,
      dialScale: 100, // percent of the size in the game
      calmEffects: false,
      mouse: true,
      specialMouse: false,
      wheel: true,
      click: true,
      sound: 100,
      surround: 100,
      keyboard: {
        startKey: 'Enter',
        stopKey: 'Enter',
        pauseKey: 'KeyP',
        keys: ['Space'],
      },
      controller: {
        startKey: 2,
        stopKey: 2,
        keys: [1],
      },
    },
    records: {
      endlessScore: 0,
      endlessChecks: 0,
    },
  }
}

/** Merge a saved object into the defaults, ignoring unknown keys and wrong types. */
export function updateObjProps (obj, props) {
  if (typeof props !== 'object' || props === null) {
    return
  }
  for (const key of Object.keys(obj)) {
    const saved = props[key]
    const current = obj[key]
    if (saved === undefined || saved === null) {
      continue
    }
    if (typeof current === 'object' && !Array.isArray(current)) {
      updateObjProps(current, saved)
    } else if (typeof saved === typeof current && Array.isArray(saved) === Array.isArray(current)) {
      obj[key] = saved
    }
  }
}

class GameState {
  constructor () {
    this.gameState = reactive(defaults())
    this.loaded = false
  }

  /**
   * Read the save. Called once the app is mounted, never at import time: the
   * prerendered HTML is built from the defaults and must match the first render.
   */
  load () {
    if (this.loaded) {
      return
    }
    this.loaded = true
    try {
      updateObjProps(this.gameState, JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'))
    } catch (error) {
      console.warn('Saved settings could not be read, using defaults', error)
    }
    this.gameState.playStatus = 'stop'
    // Older or hand-edited saves can hold values a perk does not allow.
    for (const [prop, perk] of Object.entries(Static.perks)) {
      const saved = this.gameState.perks[prop]
      if (perk.tokenLimits) {
        const key = perk.tokenKey ?? 'tokens'
        const [min, max] = perk.tokenLimits
        saved[key] = Math.min(max, Math.max(min, Math.round(saved[key])))
      }
      if (perk.tierRange && !perk.tierRange.includes(saved.tier)) {
        saved.tier = perk.tierRange.at(-1)
      }
    }
  }

  getStatics () {
    return Static
  }

  getState () {
    return this.gameState
  }

  saveState () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.gameState))
    } catch (error) {
      console.warn('Settings could not be saved', error)
    }
  }
}

export default new GameState()
