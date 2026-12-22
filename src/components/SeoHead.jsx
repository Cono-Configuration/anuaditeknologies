import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getSeoMeta, OG_IMAGE_URL } from '../data/seoRoutes'

function upsertMeta(selector, attrName, attrVal, content) {
  let el = document.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrVal)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function SeoHead({ title, description }) {
  const { pathname } = useLocation()

  useEffect(() => {
    const routeMeta = getSeoMeta(pathname)
    const fullTitle = title || routeMeta.title
    const fullDesc = description || routeMeta.description
    const canonicalUrl = routeMeta.canonicalUrl
    const robotsContent = routeMeta.robots || 'index, follow'

    document.title = fullTitle

    upsertMeta('meta[name="description"]', 'name', 'description', fullDesc)
    upsertMeta('meta[name="robots"]', 'name', 'robots', robotsContent)
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', fullDesc)
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', OG_IMAGE_URL)
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle)
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', fullDesc)

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)
  }, [pathname, title, description])

  return null
}
