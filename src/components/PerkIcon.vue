<script setup>
  import buff from '@/assets/icons/buff_combo.png'
  import debuff from '@/assets/icons/debuff_combo.png'

  defineProps({
    item: { type: Object, required: true },
    size: { type: Number, default: 64 },
    tokens: { type: Number, default: null },
  })
</script>

<template>
  <span class="perk" :class="{ spent: tokens === 0 }" :style="{ width: `${size}px`, height: `${size}px` }">
    <img alt="" :height="size" :src="item.type === 'buff' ? buff : debuff" :width="size">

    <img
      alt=""
      :height="size"
      loading="lazy"
      :src="item.icon"
      :width="size"
    >

    <b v-if="tokens !== null">{{ tokens }}</b>
  </span>
</template>

<style scoped>
.perk { position: relative; display: inline-block; flex: none; }
img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.spent img { opacity: 0.45; }
b {
  position: absolute;
  right: 0;
  bottom: 0;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 1px;
  background: var(--night);
  font-size: 0.8125rem;
  line-height: 20px;
  text-align: center;
}
</style>
