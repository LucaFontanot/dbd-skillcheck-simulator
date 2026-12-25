import { createSSRApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import '@fontsource-variable/league-gothic/wdth.css'
import '@fontsource-variable/crimson-pro/wght.css'
import './styles/main.css'

/** Shared by the browser and by the prerender step, which needs a fresh app for every page. */
export function createSkillCheckApp () {
  const app = createSSRApp(App)
  const router = createAppRouter()
  app.use(router)
  return { app, router }
}
