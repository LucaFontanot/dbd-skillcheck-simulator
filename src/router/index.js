/**
 * router/index.js
 *
 * Automatic routes for `./src/pages/*.vue`
 */

import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { documentTitle, pageFor } from '@/content/site'

export function createAppRouter () {
  const base = import.meta.env.BASE_URL
  const router = createRouter({
    history: import.meta.env.SSR ? createMemoryHistory(base) : createWebHistory(base),
    routes,
    scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : { top: 0 }),
  })

  if (!import.meta.env.SSR) {
    // Each page is prerendered with its own tags; this keeps them right while navigating inside the app.
    router.afterEach(to => {
      const page = pageFor(to.path)
      document.title = documentTitle(page)
      document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
      const canonical = document.querySelector('link[rel="canonical"]')
      if (canonical) {
        canonical.href = new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + page.path, canonical.href).href
      }
    })
  }
  return router
}
