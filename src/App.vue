<script setup>
  import { onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { MODES, PAGES, REPO } from '@/content/site'
  import { inputInit } from '@/plugins/input'
  import GameState from '@/plugins/store/gameState'
  import { toasts } from '@/plugins/toast'

  const BASE = import.meta.env.BASE_URL

  const route = useRoute()
  const state = GameState.getState()
  const menuOpen = ref(false)
  const strip = ref(null)
  const tools = PAGES.filter(page => page.path !== '/privacy/')

  watch(() => route.path, () => {
    menuOpen.value = false
    // Off the link that was clicked, so Enter starts a run instead of following it again.
    document.querySelector('#main').focus({ preventScroll: true })
  }, { flush: 'post' })

  onMounted(() => {
    GameState.load()
    inputInit()
    // On a phone the mode strip scrolls: bring the current mode into view.
    const current = strip.value.querySelector('.router-link-exact-active')
    if (current) {
      strip.value.scrollLeft = current.offsetLeft - (strip.value.clientWidth - current.clientWidth) / 2
    }
  })
</script>

<template>
  <a class="skip btn" href="#main">Skip to content</a>

  <header>
    <RouterLink aria-label="DBD Skill Check Simulator, home" class="brand" to="/">
      <img alt="" height="34" :src="`${BASE}favicon.svg`" width="34">

      <span>Skill Check</span>
    </RouterLink>

    <nav aria-label="Tools" class="tools" :class="{ open: menuOpen }">
      <RouterLink v-for="page in tools" :key="page.path" :to="page.path">{{ page.nav }}</RouterLink>
    </nav>

    <button :aria-expanded="menuOpen" class="btn btn-small menu" type="button" @click="menuOpen = !menuOpen">Menu</button>
  </header>

  <nav ref="strip" aria-label="Training modes" class="modes" :class="{ dimmed: state.playStatus === 'start' }">
    <RouterLink v-for="mode in MODES" :key="mode.id" :to="mode.path">{{ mode.nav }}</RouterLink>
  </nav>

  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>

  <footer>
    <p>Unofficial fan project, not affiliated with Behaviour Interactive. Dead by Daylight and its assets belong to Behaviour Interactive.</p>

    <nav aria-label="Footer">
      <RouterLink to="/guide/">Guide</RouterLink>
      <RouterLink to="/privacy/">Privacy and terms</RouterLink>
      <a :href="REPO">Source code</a>
      <a :href="`${REPO}/issues`">Report a problem</a>
    </nav>
  </footer>

  <div aria-live="polite" class="toasts">
    <p v-for="item in toasts" :key="item.id">{{ item.text }}</p>
  </div>
</template>

<style scoped>
.skip { position: fixed; top: -80px; left: 12px; z-index: 50; }
.skip:focus { top: 12px; }
main { outline: none; }

header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header);
  padding: 0 var(--gutter);
}
.brand { display: flex; align-items: center; gap: 10px; color: var(--bone); font: 800 1.75rem/1 var(--display); text-decoration: none; }
.tools { display: flex; gap: 4px; }
.tools a { padding: 10px 12px; color: var(--mist); text-decoration: none; }
.tools a:hover,
.tools a.router-link-exact-active { color: var(--bone); }
.menu { display: none; }

.modes {
  display: flex;
  gap: clamp(4px, 1.4vw, 20px);
  height: 44px;
  padding: 0 calc(var(--gutter) - 8px);
  overflow-x: auto;
  scrollbar-width: none;
  transition: opacity 0.3s;
}
.modes::-webkit-scrollbar { display: none; }
.modes a {
  flex: none;
  padding: 0 8px;
  color: var(--mist);
  font-weight: 600;
  line-height: 44px;
  text-decoration: none;
  outline-offset: -3px;
}
.modes a:hover { color: var(--bone); }
.modes a.router-link-exact-active { color: var(--bone); box-shadow: inset 0 -3px var(--lamp); }
.modes.dimmed { opacity: 0.35; }

footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px 48px;
  padding: 32px var(--gutter) 40px;
  border-top: 1px solid var(--pine-up);
  color: var(--mist);
  font-size: 0.9375rem;
}
footer p { max-width: 60ch; }
footer nav { display: flex; flex-wrap: wrap; gap: 6px 22px; }
footer a { color: var(--bone); }

.toasts { position: fixed; right: 16px; bottom: 16px; z-index: 40; display: grid; gap: 8px; max-width: calc(100vw - 32px); }
.toasts p { padding: 12px 18px; border-radius: 3px; background: var(--bone); color: var(--night); font-weight: 600; }

@media (max-width: 720px) {
  .menu { display: inline-flex; }
  .tools {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    display: none;
    padding: 8px var(--gutter) 16px;
    background: var(--night);
  }
  .tools.open { display: grid; }
  .tools a { padding: 13px 0; color: var(--bone); font-size: 1.125rem; }
  footer nav a { padding: 8px 0; }
}
</style>
