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
  const tools = PAGES.filter(page => page.path !== '/privacy/')

  watch(() => route.path, () => {
    menuOpen.value = false
    // Off the link that was clicked, so Enter starts a run instead of following it again.
    document.querySelector('#main').focus({ preventScroll: true })
  }, { flush: 'post' })

  onMounted(() => {
    GameState.load()
    inputInit()
  })
</script>

<template>
  <a class="skip btn" href="#main">Skip to content</a>

  <header :class="{ dimmed: state.playStatus === 'start' }">
    <RouterLink aria-label="DBD Skill Check Simulator, home" class="brand" to="/">
      <img alt="" height="36" :src="`${BASE}favicon.svg`" width="36">

      <span>Skill Check</span>
    </RouterLink>

    <button :aria-expanded="menuOpen" class="btn btn-small menu" type="button" @click="menuOpen = !menuOpen">Menu</button>

    <div class="links" :class="{ open: menuOpen }">
      <nav aria-label="Training modes" class="modes">
        <RouterLink v-for="mode in MODES" :key="mode.id" :to="mode.path">{{ mode.nav }}</RouterLink>
      </nav>

      <nav aria-label="Tools" class="tools">
        <RouterLink v-for="page in tools" :key="page.path" :to="page.path">{{ page.nav }}</RouterLink>
        <!-- A separate site in its own folder, so not a route -->
        <a class="old" :href="`${BASE}v1/`">Old version</a>
      </nav>
    </div>
  </header>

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

  <div aria-hidden="true" class="grain" :class="{ still: state.settings.calmEffects }" />

  <!-- Eats away the edges of headings and of the painted button, like a print from a worn tape cover -->
  <svg aria-hidden="true" class="visually-hidden" height="0" width="0">
    <filter
      id="worn"
      height="120%"
      width="104%"
      x="-2%"
      y="-10%"
    >
      <feTurbulence
        baseFrequency="0.035 0.05"
        numOctaves="3"
        result="rough"
        seed="4"
        type="fractalNoise"
      />

      <feDisplacementMap in="SourceGraphic" in2="rough" result="bent" scale="2.6" />
      <feTurbulence baseFrequency="0.09 0.32" numOctaves="3" seed="9" type="fractalNoise" />
      <feColorMatrix result="holes" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -13 9" />
      <feComposite in="bent" in2="holes" operator="in" />
    </filter>

    <filter id="worn-small">
      <feTurbulence baseFrequency="0.05 0.09" numOctaves="2" seed="4" type="fractalNoise" />
      <feDisplacementMap in="SourceGraphic" scale="2.4" />
    </filter>

    <filter
      id="rough"
      height="140%"
      width="110%"
      x="-5%"
      y="-20%"
    >
      <feTurbulence baseFrequency="0.02 0.11" numOctaves="4" seed="3" type="fractalNoise" />
      <feDisplacementMap in="SourceGraphic" scale="9" />
    </filter>
  </svg>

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
  gap: clamp(16px, 2.6vw, 44px);
  height: var(--header);
  padding: 0 var(--gutter);
  transition: opacity 0.3s;
}
header.dimmed { opacity: 0.4; }
header.dimmed:hover,
header.dimmed:focus-within { opacity: 1; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--bone); font: 400 1.875rem/1 var(--display); letter-spacing: 0.02em; white-space: nowrap; text-decoration: none; }
.links { display: flex; flex: 1; align-items: center; justify-content: space-between; gap: 16px; font: 400 1.375rem/1 var(--display); letter-spacing: 0.03em; white-space: nowrap; }
.modes,
.tools { display: flex; align-items: center; gap: clamp(0px, 0.5vw, 10px); }
.links a { padding: 12px 8px; color: var(--dust); text-decoration: none; }
.links a:hover { color: var(--bone); }
.links a.router-link-exact-active { color: var(--bone); box-shadow: inset 0 -3px var(--blood); }
.links .old { margin-left: 8px; padding: 8px 12px; border: 1px solid var(--edge); }
.links .old:hover { border-color: var(--dust); }
.menu { display: none; margin-left: auto; }

/* Film grain over everything. It jumps between a few positions instead of moving. */
.grain {
  position: fixed;
  inset: -160px;
  z-index: 30;
  opacity: 0.17;
  pointer-events: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .8 0 0 0 0 .76 0 0 0 0 .68 1.6 0 0 0 -.55'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grain 0.9s steps(1) infinite;
}
.grain.still { animation: none; }
@keyframes grain {
  0% { transform: translate(0, 0); }
  17% { transform: translate(-70px, 45px); }
  33% { transform: translate(55px, -90px); }
  50% { transform: translate(-120px, -40px); }
  67% { transform: translate(95px, 110px); }
  83% { transform: translate(-30px, 130px); }
}

footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px 48px;
  padding: 32px var(--gutter) 40px;
  border-top: 1px solid var(--ash);
  color: var(--dust);
  font-size: 0.9375rem;
}
footer p { max-width: 60ch; }
footer nav { display: flex; flex-wrap: wrap; gap: 6px 22px; }
footer a { color: var(--bone); }

.toasts { position: fixed; right: 16px; bottom: 16px; z-index: 40; display: grid; gap: 8px; max-width: calc(100vw - 32px); }
.toasts p { padding: 12px 18px; border-radius: 1px; background: var(--bone); color: var(--night); font-weight: 600; }

@media (max-width: 1140px) {
  .menu { display: inline-flex; }
  .links {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    display: none;
    max-height: calc(100dvh - var(--header));
    padding: 8px var(--gutter) 24px;
    overflow-y: auto;
    background: var(--night);
    border-bottom: 1px solid var(--edge);
    font-size: 1.625rem;
  }
  .links.open { display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
  .modes,
  .tools { display: grid; justify-items: start; gap: 0; }
  .links .old { margin: 8px 0 0; }
}
@media (max-width: 720px) {
  footer nav a { padding: 8px 0; }
}
</style>
