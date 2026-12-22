import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function applySeoToTemplate(template, appHtml, seo, route, posterPreloadHref) {
  const safeTitle = escapeHtml(seo.title)
  const safeDesc = escapeHtml(seo.description)
  const safeCanonical = escapeHtml(seo.canonicalUrl)
  const safeRobots = escapeHtml(seo.robots || 'index, follow')

  let out = template
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${appHtml}</div>`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta[^>]*?\bname="description"[^>]*?>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta[^>]*?\bname="robots"[^>]*?>/,
      `<meta name="robots" content="${safeRobots}" />`
    )
    .replace(
      /<link[^>]*?\brel="canonical"[^>]*?>/,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta[^>]*?\bproperty="og:title"[^>]*?>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta[^>]*?\bproperty="og:description"[^>]*?>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta[^>]*?\bproperty="og:url"[^>]*?>/,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta[^>]*?\bname="twitter:title"[^>]*?>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta[^>]*?\bname="twitter:description"[^>]*?>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )

  // WebSite JSON-LD and hero locker poster preload should appear on the home page only
  if (route !== '/') {
    out = out.replace(/<script[^>]*?\bid="website-jsonld"[^>]*?>[\s\S]*?<\/script>\s*/, '')
  } else if (posterPreloadHref) {
    out = out.replace(
      '<link rel="preconnect" href="https://fonts.googleapis.com" />',
      `<link rel="preload" as="image" type="image/webp" href="${escapeHtml(posterPreloadHref)}" fetchpriority="high" />\n    <link rel="preconnect" href="https://fonts.googleapis.com" />`
    )
  }

  return out
}

async function runPrerender() {
  // Build SSR bundle (Three.js is skipped cleanly during SSR; HeroLocker3D is client-only)
  await build({
    root: rootDir,
    logLevel: 'silent',
    build: {
      ssr: path.join(rootDir, 'src/entry-server.jsx'),
      outDir: ssrDir,
      emptyOutDir: true,
    },
  })

  const manifestPath = path.join(distDir, '.vite', 'manifest.json')
  let posterPreloadHref = ''
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    const entry = manifest['src/assets/locker-poster.webp']
    if (entry?.file) {
      posterPreloadHref = `/${entry.file.replace(/^\/+/, '')}`
    }
  }

  const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8')
  const serverEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
  const { render, PRERENDER_ROUTES } = await import(serverEntryUrl)

  for (const route of PRERENDER_ROUTES) {
    const { html, seo } = render(route)
    const fullHtml = applySeoToTemplate(template, html, seo, route, posterPreloadHref)
    if (route === '/') {
      const rootHtml = path.join(distDir, 'index.html')
      fs.writeFileSync(rootHtml, fullHtml, 'utf-8')
      console.log(`Prerendered / -> ${path.relative(rootDir, rootHtml)}`)
    } else {
      const cleanRel = route.replace(/^\/+/, '')
      const dirTarget = path.join(distDir, cleanRel, 'index.html')
      const flatTarget = path.join(distDir, `${cleanRel}.html`)
      fs.mkdirSync(path.dirname(dirTarget), { recursive: true })
      fs.writeFileSync(dirTarget, fullHtml, 'utf-8')
      fs.writeFileSync(flatTarget, fullHtml, 'utf-8')
      console.log(
        `Prerendered ${route} -> ${path.relative(rootDir, flatTarget)} & ${path.relative(rootDir, dirTarget)}`
      )
    }
  }

  fs.rmSync(ssrDir, { recursive: true, force: true })
}

runPrerender().catch((err) => {
  console.error('Prerender failed:', err)
  process.exit(1)
})
