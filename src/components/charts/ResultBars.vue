<script setup>
  import { RESULT_KINDS, RESULT_LABELS } from '@/plugins/store/statsCompute'

  defineProps({ rows: { type: Array, required: true } })

  const share = (row, kind) => (row[kind] / row.checks) * 100
</script>

<template>
  <div>
    <ResultLegend />

    <dl>
      <div v-for="row in rows" :key="row.mode">
        <dt>{{ row.label }} <span>{{ row.checks.toLocaleString('en') }} checks</span></dt>

        <dd>
          <template v-for="kind in RESULT_KINDS" :key="kind">
            <i
              v-if="row[kind] > 0"
              :aria-label="`${RESULT_LABELS[kind]}: ${row[kind]}, ${Math.round(share(row, kind))}%`"
              :class="kind"
              role="img"
              :style="{ flexGrow: row[kind] }"
              tabindex="0"
              :title="`${RESULT_LABELS[kind]}: ${row[kind].toLocaleString('en')} (${Math.round(share(row, kind))}%)`"
            ><b v-if="share(row, kind) >= 12">{{ Math.round(share(row, kind)) }}%</b></i>
          </template>
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
dl { display: grid; gap: 14px; margin-top: 16px; }
dt { font-weight: 600; }
dt span { margin-left: 6px; color: var(--dust); font-weight: 400; font-size: 0.9375rem; }
dd { display: flex; gap: 2px; margin-top: 4px; }
i { flex: 0 1 0; min-width: 4px; height: 28px; border-radius: 1px; font-style: normal; }
b { display: block; padding-left: 9px; font-size: 0.875rem; font-weight: 650; line-height: 28px; }
.great { background: var(--c-great); color: var(--night); }
.good { background: var(--c-good); color: var(--night); }
.fail { background: var(--c-fail); color: #fff; }
</style>
