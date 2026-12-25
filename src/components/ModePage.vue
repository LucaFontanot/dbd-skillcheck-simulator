<script setup>
  import { modeById, MODES } from '@/content/site'
  import GameState from '@/plugins/store/gameState'

  const props = defineProps({ mode: { type: String, required: true } })

  const page = modeById(props.mode)
  const others = MODES.filter(mode => mode.id !== props.mode)
  const perks = Object.values(GameState.getStatics().perks).filter(perk => perk.modes.includes(props.mode))
</script>

<template>
  <div>
    <TrainerStage :lead="page.lead" :mode="mode" :title="page.h1" />

    <article class="page">
      <div class="prose">
        <template v-for="section in page.sections" :key="section.heading">
          <h2>{{ section.heading }}</h2>
          <p v-for="text in section.body" :key="text">{{ text }}</p>
        </template>
      </div>

      <section v-if="perks.length > 0">
        <h2>Perks you can train with</h2>

        <ul class="perks">
          <li v-for="perk in perks" :key="perk.prop">
            <PerkIcon :item="perk" :size="56" />

            <div>
              <h3>{{ perk.name }}</h3>
              <p>{{ perk.tip }}</p>
            </div>
          </li>
        </ul>
      </section>

      <section class="faq">
        <h2>Questions</h2>

        <div v-for="[question, answer] in page.faq" :key="question">
          <h3>{{ question }}</h3>
          <p>{{ answer }}</p>
        </div>
      </section>

      <nav aria-label="Other training modes" class="others">
        <h2>Train something else</h2>

        <RouterLink v-for="other in others" :key="other.id" :to="other.path">
          <strong>{{ other.nav }}</strong>
          <span>{{ other.lead }}</span>
        </RouterLink>
      </nav>
    </article>
  </div>
</template>

<style scoped>
.page { padding-top: 24px; }
.page > section,
.others { margin-top: 72px; }
h2 { margin-bottom: 22px; }
.perks { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: 26px 44px; list-style: none; }
.perks li { display: flex; gap: 16px; }
.perks p,
.faq p { margin-top: 3px; color: var(--mist); }
.faq > div { max-width: 70ch; }
.faq > div + div { margin-top: 22px; }
.others { display: grid; }
.others a {
  display: grid;
  grid-template-columns: 190px 1fr;
  gap: 4px 24px;
  padding: 16px 0;
  border-top: 1px solid var(--pine-up);
  color: var(--bone);
  text-decoration: none;
}
.others a:hover strong { color: var(--lamp); }
.others strong { font-size: 1.1875rem; }
.others span { color: var(--mist); }
@media (max-width: 640px) {
  .others a { grid-template-columns: 1fr; }
}
</style>
