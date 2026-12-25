import { createSSRApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import '@fontsource-variable/big-shoulders-stencil/wght.css'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import './styles/main.css'

/** Shared by the browser and by the prerender step, which needs a fresh app for every page. */
export function createSkillCheckApp () {
  const app = createSSRApp(App)
  const router = createAppRouter()
  app.use(router)
  return { app, router }
}
