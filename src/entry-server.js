import { renderToString } from 'vue/server-renderer'
import { createSkillCheckApp } from './app'

export { documentTitle, MODES, NOT_FOUND, PAGES, SITE_NAME } from './content/site'

export async function render (path) {
  const { app, router } = createSkillCheckApp()
  await router.push(path)
  await router.isReady()
  return { html: await renderToString(app) }
}
