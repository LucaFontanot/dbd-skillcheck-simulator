<script setup>
  import { onBeforeUnmount, ref, watch } from 'vue'
  import { buttonName, cancelInput, isConnected, waitInput } from '@/plugins/controller'
  import { keyName } from '@/plugins/keys'
  import GameState from '@/plugins/store/gameState'
  import { toast } from '@/plugins/toast'

  const { settings } = GameState.getState()
  const waiting = ref(null) // { device, target } while a new key or button is awaited
  const waitingOpen = ref(false)

  watch(settings, () => GameState.saveState())
  watch(waitingOpen, open => {
    if (!open) {
      stopWaiting()
    }
  })

  const single = {
    keyboard: [
      { target: 'startKey', label: 'Start or resume' },
      { target: 'stopKey', label: 'Stop' },
      { target: 'pauseKey', label: 'Pause' },
    ],
    controller: [
      { target: 'startKey', label: 'Start or resume' },
      { target: 'stopKey', label: 'Stop' },
    ],
  }

  function assign (code) {
    const { device, target } = waiting.value
    if (target !== 'keys') {
      settings[device][target] = code
    } else if (!settings[device].keys.includes(code)) {
      settings[device].keys.push(code)
    }
    waitingOpen.value = false
  }

  function onKey (event) {
    event.preventDefault()
    event.stopPropagation()
    if (event.code === 'Escape') {
      waitingOpen.value = false
    } else if (event.code) {
      assign(event.code)
    }
  }

  async function listen (device, target) {
    if (device === 'controller' && !isConnected()) {
      toast('Connect the controller and press any button on it first')
      return
    }
    waiting.value = { device, target }
    waitingOpen.value = true
    if (device === 'keyboard') {
      window.addEventListener('keydown', onKey, true)
    } else {
      assign(await waitInput())
    }
  }

  function stopWaiting () {
    window.removeEventListener('keydown', onKey, true)
    cancelInput()
    waiting.value = null
  }

  function remove (device, code) {
    settings[device].keys = settings[device].keys.filter(key => key !== code)
  }

  onBeforeUnmount(stopWaiting)

  const label = (device, code) => device === 'keyboard' ? keyName(code) : buttonName(code)
  const volume = value => value === 0 ? 'Off' : `${value}%`
</script>

<template>
  <div class="page">
    <h1>Settings</h1>
    <p class="lead">Match your setup: use the keys you use in the game, and a frame rate close to it.</p>

    <section class="panel">
      <h2>Display and sound</h2>

      <div class="fields">
        <RangeField
          v-model="settings.dialScale"
          :format="v => `${v}%`"
          hint="100% is the size in the game."
          :initial="100"
          label="Dial size"
          :max="250"
          :min="70"
          :step="10"
        />

        <RangeField
          v-model="settings.fps"
          :format="v => `${v} fps`"
          hint="Lower it to 30 or 60 to feel like a console."
          :initial="120"
          label="Frame rate limit"
          :max="240"
          :min="15"
          :step="5"
        />

        <RangeField
          v-model="settings.sound"
          :format="volume"
          hint="Warning, great and good sounds."
          :initial="100"
          label="Skill check volume"
          :max="100"
          :min="0"
          :step="5"
        />

        <RangeField
          v-model="settings.surround"
          :format="volume"
          hint="Explosions and finished generators."
          :initial="100"
          label="Generator volume"
          :max="100"
          :min="0"
          :step="5"
        />
      </div>

      <CheckField v-model="settings.calmEffects" class="calm" hint="No shaking, sparks or flashing lights. Also follows your system’s reduced motion setting." label="Calm effects" />
    </section>

    <section class="panel">
      <h2>Mouse and touch</h2>

      <div class="fields">
        <CheckField v-model="settings.mouse" hint="Left, right and middle button." label="Mouse buttons" />
        <CheckField v-model="settings.specialMouse" hint="Buttons 4 and 5. They will not go back or forward during a run." label="Side buttons" />
        <CheckField v-model="settings.wheel" hint="One flick counts as one press." label="Mouse wheel" />
        <CheckField v-model="settings.click" hint="Tap anywhere on the screen." label="Touch" />
      </div>
    </section>

    <div class="devices">
      <section v-for="device in ['keyboard', 'controller']" :key="device" class="panel">
        <h2>{{ device === 'keyboard' ? 'Keyboard' : 'Controller' }}</h2>
        <h3>Hit the skill check</h3>

        <ul>
          <li v-for="code in settings[device].keys" :key="code">
            <span class="key">{{ label(device, code) }}</span>
            <button :aria-label="`Remove ${label(device, code)}`" type="button" @click="remove(device, code)">Remove</button>
          </li>

          <li v-if="settings[device].keys.length === 0">None</li>
        </ul>

        <button class="btn btn-small" type="button" @click="listen(device, 'keys')">Add {{ device === 'keyboard' ? 'a key' : 'a button' }}</button>

        <dl>
          <div v-for="row in single[device]" :key="row.target">
            <dt>{{ row.label }}</dt>

            <dd>
              <span class="key">{{ label(device, settings[device][row.target]) }}</span>
              <button :aria-label="`Change ${row.label}`" type="button" @click="listen(device, row.target)">Change</button>
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <AppDialog v-model="waitingOpen" :title="waiting?.device === 'controller' ? 'Press a button' : 'Press a key'">
      <p>{{ waiting?.device === 'controller' ? 'Press the controller button you want to use.' : 'Press the key you want to use, or Escape to cancel.' }}</p>
    </AppDialog>
  </div>
</template>

<style scoped>
.panel { margin: 20px 0; }
.lead + .panel { margin-top: 36px; }
h2 { margin-bottom: 18px; font-size: 1.9rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 16px 48px; }
.calm { margin-top: 14px; }
.devices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 20px; }
.devices .panel { margin: 0; }
ul { margin: 10px 0 14px; list-style: none; }
li,
dl > div { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; border-bottom: 1px solid var(--pine-up); }
dl { margin-top: 22px; }
dd { display: flex; align-items: center; gap: 14px; }
li button,
dd button { min-height: 44px; padding: 0 4px; border: 0; background: none; color: var(--lamp); text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
</style>
