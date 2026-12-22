import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppShell } from './App.jsx'
import { getSeoMeta, PRERENDER_ROUTES } from './data/seoRoutes.js'

export { PRERENDER_ROUTES }

export function render(url) {
  const html = renderToString(
    <StaticRouter location={url}>
      <AppShell />
    </StaticRouter>
  )
  const seo = getSeoMeta(url)
  return { html, seo }
}
