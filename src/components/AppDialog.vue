<script setup>
  import { ref, watch } from 'vue'

  defineProps({ title: { type: String, required: true } })
  const open = defineModel({ type: Boolean })
  const dialog = ref(null)

  watch(open, value => {
    if (value) {
      dialog.value.showModal()
    } else {
      dialog.value.close()
    }
  }, { flush: 'post' })

  function onClick (event) {
    // The dialog fills its own box, so a click on the element itself is on the backdrop.
    if (event.target === dialog.value) {
      open.value = false
    }
  }
</script>

<template>
  <dialog ref="dialog" :aria-label="title" @click="onClick" @close="open = false">
    <div v-if="open" class="body">
      <header>
        <h2>{{ title }}</h2>
        <button class="btn btn-small" type="button" @click="open = false">Close</button>
      </header>

      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(920px, 100vw - 24px);
  max-height: min(860px, 100dvh - 24px);
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: var(--pine);
  color: var(--bone);
  overscroll-behavior: contain;
}
dialog::backdrop { background: rgb(6 13 15 / 78%); }
dialog[open] { animation: open 0.2s ease-out; }
@keyframes open {
  from { opacity: 0; transform: translateY(16px); }
}
.body { padding: 0 clamp(18px, 4vw, 32px) 32px; }
header {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0 16px;
  background: var(--pine);
}
@media (max-width: 640px) {
  dialog { width: 100vw; max-width: none; margin: auto 0 0; max-height: 92dvh; border-radius: 10px 10px 0 0; }
}
</style>
