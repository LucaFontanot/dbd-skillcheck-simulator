/**
 * Turns the client build into one real HTML file per route, with its own title,
 * description, canonical, social tags and structured data, plus sitemap.xml and
 * robots.txt. Run by `npm run build` after both Vite builds.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const out = path.resolve(process.env.OUT_DIR ?? 'dist')
const serverDir = path.join(out, '.server')
const base = process.env.BASE_PATH ?? '/'
const origin = (process.env.SITE_URL ?? 'https://dbd.lucaservers.com').replace(/\/+$/, '')

const { render, MODES, PAGES, NOT_FOUND, SITE_NAME, documentTitle } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href,
)
const template = await readFile(path.join(out, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(path.join(out, '.vite/manifest.json'), 'utf8'))

const urlOf = page => origin + base.replace(/\/$/, '') + page.path
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const image = `${origin}${base}og.jpg`

// The two latin font files are needed for the first paint of every page.
const fonts = Object.values(manifest)
  .flatMap(entry => entry.assets ?? [])
  .filter((file, i, all) => /(league-gothic-latin-wdth|crimson-pro-latin-wght)-normal.*\.woff2$/.test(file) && all.indexOf(file) === i)

// The forest behind every training page.
const backdrop = Object.values(manifest).flatMap(entry => entry.assets ?? []).find(file => /forest.*\.webp$/.test(file))

/** Styles and scripts of a lazy page, so it is styled on first paint instead of after its chunk loads. */
function chunkTags (page) {
  const name = page === NOT_FOUND ? '[...path]' : page.path.replaceAll('/', '') || 'index'
  const entry = Object.values(manifest).find(item => item.isEntry)
  const loaded = new Set([entry])
  const css = []
  const js = []
  const visit = key => {
    const item = manifest[key]
    if (!item) {
      throw new Error(`No chunk for ${key}`)
    }
    if (loaded.has(item)) {
      return
    }
    loaded.add(item)
    for (const dependency of item.imports ?? []) {
      visit(dependency)
    }
    css.push(...(item.css ?? []))
    js.push(item.file)
  }
  visit(`src/pages/${name}.vue`)
  return [
    ...css.map(file => `<link rel="stylesheet" href="${base}${file}" />`),
    ...js.map(file => `<link rel="modulepreload" href="${base}${file}" />`),
  ]
}

function structuredData (page) {
  const home = MODES[0]
  const graph = [
    { '@type': 'WebSite', '@id': `${urlOf(home)}#website`, 'url': urlOf(home), 'name': SITE_NAME, 'inLanguage': 'en' },
  ]
  if (page.id) {
    graph.push({
      '@type': 'WebApplication',
      'name': page.id === 'generator' ? SITE_NAME : page.h1,
      'url': urlOf(page),
      'description': page.description,
      'applicationCategory': 'GameApplication',
      'operatingSystem': 'Any',
      'browserRequirements': 'Requires JavaScript',
      'isAccessibleForFree': true,
      'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
      image,
      'isPartOf': { '@id': `${urlOf(home)}#website` },
    }, {
      '@type': 'FAQPage',
      'mainEntity': page.faq.map(([question, answer]) => ({
        '@type': 'Question',
        'name': question,
        'acceptedAnswer': { '@type': 'Answer', 'text': answer },
      })),
    })
  }
  if (page.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': SITE_NAME, 'item': urlOf(home) },
        { '@type': 'ListItem', 'position': 2, 'name': page.nav, 'item': urlOf(page) },
      ],
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, String.raw`\u003c`)
}

function head (page) {
  const title = escape(documentTitle(page))
  const description = escape(page.description)
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    ...fonts.map(file => `<link rel="preload" href="${base}${file}" as="font" type="font/woff2" crossorigin />`),
    ...(page.id ? [`<link rel="preload" href="${base}${backdrop}" as="image" />`] : []),
    ...chunkTags(page),
  ]
  if (page.private) {
    return [...tags, '<meta name="robots" content="noindex, follow" />'].join('\n  ')
  }
  return [
    ...tags,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<link rel="canonical" href="${urlOf(page)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${urlOf(page)}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="A skill check dial in a foggy forest, lit by a floodlight" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${structuredData(page)}</script>`,
  ].join('\n  ')
}

async function writePage (page, file) {
  const { html } = await render(page.path)
  if (!html.includes('<h1')) {
    throw new Error(`${page.path} rendered without a heading`)
  }
  // Replacement functions: the content may contain "$&" and similar patterns.
  const document = template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head(page))
    .replace('<div id="app"><!--app-->', () => `<div id="app" data-path="${page.path}">${html}`)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, document)
}

const pages = [...MODES, ...PAGES]
await Promise.all([
  ...pages.map(page => writePage(page, path.join(out, page.path, 'index.html'))),
  writePage(NOT_FOUND, path.join(out, '404.html')),
])

const listed = pages.filter(page => !page.private)
await writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map(page => `  <url><loc>${urlOf(page)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`)
await writeFile(path.join(out, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${origin}${base}sitemap.xml
`)
await rm(serverDir, { recursive: true })
await rm(path.join(out, '.vite'), { recursive: true })
console.log(`Prerendered ${pages.length + 1} pages for ${origin}${base}, ${listed.length} of them in sitemap.xml`)
