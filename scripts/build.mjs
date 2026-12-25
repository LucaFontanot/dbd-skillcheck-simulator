/** Client build, server build and prerender. OUT_DIR, BASE_PATH and SITE_URL are read from the environment. */
import path from 'node:path'
import { build } from 'vite'

const outDir = path.resolve(process.env.OUT_DIR ?? 'dist')
await build({ build: { outDir, emptyOutDir: true, manifest: true } })
await build({
  logLevel: 'warn',
  ssr: { noExternal: true }, // self-contained, so OUT_DIR can be anywhere
  build: { outDir: path.join(outDir, '.server'), ssr: 'src/entry-server.js', copyPublicDir: false, emptyOutDir: true },
})
await import('./prerender.mjs')
