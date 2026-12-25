/**
 * Game sounds, decoded once and played through Web Audio: an <audio> element
 * adds enough delay to throw off anyone timing their press on the warning cue.
 */
const FILES = {
  advertise_01: 'sfx_hud_skillcheck_open_01',
  advertise_02: 'sfx_hud_skillcheck_open_02',
  advertise_03: 'sfx_hud_skillcheck_open_03',
  advertise_04: 'sfx_hud_skillcheck_open_04',
  generator_done: 'HUD_Generator_Started_Bounce',
  generator_explode: 'sfx_generator_explode_01',
  generator_sparks: 'Generator_Sparks_Bounc_05',
  skillcheck_good: 'sfx_hud_skillcheck_good_01',
  skillcheck_great: 'sfx_hud_skillcheck_bonus_01',
  skillcheck_fail: 'sfx_hud_wiggle_skillcheck_fail_04',
}

class Assets {
  constructor () {
    this.loading = {}
    this.buffers = {}
  }

  /** Must run inside a click or key press the first time, or browsers keep the audio muted. */
  unlock () {
    const Context = window.AudioContext ?? window.webkitAudioContext
    if (!Context) {
      return
    }
    this.context ??= new Context({ latencyHint: 'interactive' })
    if (this.context.state !== 'running') {
      this.context.resume().catch(() => {})
    }
  }

  async fetchSound (name) {
    // Older Safari cannot decode Ogg Vorbis, so an MP3 copy sits next to each file.
    for (const extension of ['ogg', 'mp3']) {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}assets/game/${FILES[name]}.${extension}`)
        if (response.ok) {
          this.buffers[name] = await this.context.decodeAudioData(await response.arrayBuffer())
          return
        }
      } catch {
        // Try the next format.
      }
    }
    delete this.loading[name]
    console.warn(`Sound ${name} is not available`)
  }

  load (names) {
    if (!this.context) {
      return Promise.resolve()
    }
    return Promise.all(names.map(name => this.loading[name] ??= this.fetchSound(name)))
  }

  /** @param {number} volume - 0 to 100 */
  play (name, volume) {
    const buffer = this.buffers[name]
    // A suspended context would queue the sound and play it much later.
    if (this.context?.state !== 'running' || !buffer || volume <= 0) {
      return
    }
    const source = this.context.createBufferSource()
    const gain = this.context.createGain()
    source.buffer = buffer
    gain.gain.value = volume / 100
    source.connect(gain).connect(this.context.destination)
    source.start()
  }

  context = null
}

export default new Assets()
