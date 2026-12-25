import { reactive } from 'vue'

export const toasts = reactive([])
let nextId = 0

export function toast (text) {
  const id = nextId++
  toasts.push({ id, text })
  setTimeout(() => {
    toasts.splice(toasts.findIndex(t => t.id === id), 1)
  }, 4000)
}
