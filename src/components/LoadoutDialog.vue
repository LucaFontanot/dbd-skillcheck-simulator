<script setup>
  import { computed } from 'vue'
  import GameState from '@/plugins/store/gameState'

  const props = defineProps({ mode: { type: String, required: true } })
  const open = defineModel({ type: Boolean })

  const state = GameState.getState()
  const { perks, effects } = GameState.getStatics()

  const groups = computed(() => {
    const usable = Object.values(perks).filter(perk => perk.modes.includes(props.mode))
    return [
      { title: 'Survivor perks', items: usable.filter(p => p.type === 'buff'), store: state.perks },
      { title: 'Killer perks', items: usable.filter(p => p.type === 'debuff'), store: state.perks },
      { title: 'Effects', items: Object.values(effects), store: state.effects },
    ].filter(group => group.items.length > 0)
  })

  function toggle (entry) {
    entry.active = !entry.active
    GameState.saveState()
  }

  function setLevel (entry, key, value) {
    entry[key] = value
    entry.active = true
    GameState.saveState()
  }

  const tokenKey = item => item.tokenKey ?? 'tokens'

  /** While typing only valid numbers count; leaving the field corrects the rest. */
  function typeTokens (event, entry, item) {
    const [min, max] = item.tokenLimits
    const value = event.target.valueAsNumber
    if (Number.isInteger(value) && value >= min && value <= max) {
      setLevel(entry, tokenKey(item), value)
    } else if (event.type === 'change') {
      if (Number.isFinite(value)) {
        setLevel(entry, tokenKey(item), Math.min(max, Math.max(min, Math.round(value))))
      }
      event.target.value = entry[tokenKey(item)]
    }
  }

  function clearAll () {
    for (const { items, store } of groups.value) {
      for (const item of items) {
        store[item.prop].active = false
      }
    }
    GameState.saveState()
  }
</script>

<template>
  <AppDialog v-model="open" title="Loadout">
    <section v-for="group in groups" :key="group.title">
      <h3>{{ group.title }}</h3>

      <ul>
        <li v-for="item in group.items" :key="item.prop" :class="{ active: group.store[item.prop].active }">
          <button
            :aria-pressed="group.store[item.prop].active"
            class="toggle"
            type="button"
            @click="toggle(group.store[item.prop])"
          >
            <PerkIcon :item="item" :size="60" />

            <span>
              <strong>{{ item.name }}</strong>
              <span class="tip">{{ item.tip }}</span>
            </span>
          </button>

          <div v-if="item.tokenRange" class="levels">
            <span>{{ item.tokenLabel ?? 'Tokens' }}</span>

            <button
              v-for="n in item.tokenRange"
              :key="n"
              :aria-pressed="group.store[item.prop][tokenKey(item)] === n"
              type="button"
              @click="setLevel(group.store[item.prop], tokenKey(item), n)"
            >{{ n }}</button>

            <label>
              <input
                :aria-label="`${item.name}, tokens from ${item.tokenLimits[0]} to ${item.tokenLimits[1]}`"
                inputmode="numeric"
                :max="item.tokenLimits[1]"
                :min="item.tokenLimits[0]"
                step="1"
                type="number"
                :value="group.store[item.prop][tokenKey(item)]"
                @change="typeTokens($event, group.store[item.prop], item)"
                @focus="$event.target.select()"
                @input="typeTokens($event, group.store[item.prop], item)"
              >
              {{ item.tokenLimits[0] }} to {{ item.tokenLimits[1] }}
            </label>
          </div>

          <div v-if="item.tierRange" class="levels">
            <span>Tier</span>

            <button
              v-for="n in item.tierRange"
              :key="n"
              :aria-pressed="group.store[item.prop].tier === n"
              type="button"
              @click="setLevel(group.store[item.prop], 'tier', n)"
            >{{ 'I'.repeat(n) }}</button>
          </div>
        </li>
      </ul>
    </section>

    <button class="btn" type="button" @click="clearAll">Remove everything</button>
  </AppDialog>
</template>

<style scoped>
section { margin-bottom: 28px; }
h3 { margin-bottom: 10px; color: var(--dust); }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); gap: 8px; list-style: none; }
li { background: var(--ash); border-radius: 1px; box-shadow: inset 3px 0 transparent; }
li.active { background: #3a2320; box-shadow: inset 3px 0 var(--lamp); }
.toggle {
  display: flex;
  gap: 14px;
  width: 100%;
  padding: 12px 14px;
  border: 0;
  background: none;
  text-align: left;
  line-height: 1.4;
  cursor: pointer;
}
li:not(.active) .perk { opacity: 0.7; }
.toggle > span:last-child { display: grid; gap: 3px; align-content: start; }
.tip { color: var(--dust); font-size: 0.9063rem; }
.levels { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 0 14px 12px 88px; }
.levels span { margin-right: 6px; color: var(--dust); font-size: 0.9063rem; }
.levels button {
  min-width: 40px;
  height: 40px;
  border: 1px solid var(--edge);
  border-radius: 1px;
  background: none;
  cursor: pointer;
}
.levels label { display: flex; align-items: center; gap: 8px; color: var(--dust); font-size: 0.9063rem; white-space: nowrap; }
.levels input { width: 64px; height: 40px; padding: 0 4px 0 10px; border: 1px solid var(--edge); border-radius: 1px; background: var(--night); color: var(--bone); font: inherit; font-size: 1rem; }
.levels button[aria-pressed='true'] { background: var(--bone); border-color: var(--bone); color: var(--night); font-weight: 650; }
</style>
