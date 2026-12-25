import { createApp } from 'vue'
import { createSkillCheckApp } from './app'
import App from './App.vue'
import { pageFor } from './content/site'
import { createAppRouter } from './router'

const BASE = import.meta.env.BASE_URL
const root = document.querySelector('#app')

/** The page this HTML was prerendered for must be the one in the address bar, or Vue cannot take it over. */
function isPrerendered () {
  const path = `/${location.pathname.slice(BASE.length)}`
  return root.dataset.path === pageFor(path).path
}

function start () {
  // Links to the old hash routes (/#/ds) keep working. A real load is needed: each route has its own HTML.
  if (location.hash.startsWith('#/')) {
    // Leading slashes go too: /#//example.com must not lead to another site.
    const path = location.hash.slice(2).replace(/^[/\\]+|\/+$/g, '')
    if (path) {
      location.replace(`${BASE}${path}/`)
      return
    }
    history.replaceState(null, '', BASE)
  }

  if (location.pathname.endsWith('/index.html')) {
    history.replaceState(null, '', location.pathname.slice(0, -'index.html'.length) + location.search)
  }

  if (isPrerendered()) {
    const { app, router } = createSkillCheckApp()
    router.isReady().then(() => app.mount(root))
  } else {
    // Development server, or a host that answers every address with the home page.
    root.replaceChildren()
    createApp(App).use(createAppRouter()).mount(root)
  }
}

start()
