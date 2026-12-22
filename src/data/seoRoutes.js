import { projects } from './projects'

export const SITE_URL = 'https://anuaditechnologies.com'
export const OG_IMAGE_URL = `${SITE_URL}/images/og-image.png`
export const SITE_NAME = 'Anuadi Technologies LLP'

export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/anuadi-logo.jpg`,
}

const staticRouteMeta = {
  '/': {
    title: 'Anuadi Technologies | Digital Locker Services in India',
    description:
      'Anuadi Technologies deploys and manages card-access digital lockers for companies across India.',
    canonicalPath: '/',
  },
  '/about': {
    title: 'About Us | Anuadi Technologies',
    description:
      'Learn about Anuadi Technologies LLP — deploying and managing card-access digital locker systems for companies across India and Southeast Asia.',
    canonicalPath: '/about',
  },
  '/services': {
    title: 'Digital Locker Services | Anuadi Technologies',
    description:
      'End-to-end card-access digital locker deployment, smart access integration, and lifecycle management from Anuadi Technologies LLP.',
    canonicalPath: '/services',
  },
  '/projects': {
    title: 'Enterprise Projects | Anuadi Technologies',
    description:
      'Explore Anuadi Technologies LLP digital locker deployments across Bangalore, Hyderabad, Chennai, Mumbai, Pune, Malaysia, and Indonesia.',
    canonicalPath: '/projects',
  },
  '/contact': {
    title: 'Contact Us | Anuadi Technologies',
    description:
      'Contact Anuadi Technologies LLP to deploy and manage card-access digital lockers for your workplace across India and Southeast Asia.',
    canonicalPath: '/contact',
  },
}

export const PRERENDER_ROUTES = [
  '/',
  '/about',
  '/services',
  '/projects',
  ...projects.map((p) => `/projects/${p.slug}`),
  '/contact',
]

export function getSeoMeta(pathname) {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')

  if (staticRouteMeta[normalized]) {
    const entry = staticRouteMeta[normalized]
    return {
      ...entry,
      canonicalUrl: `${SITE_URL}${entry.canonicalPath}`,
    }
  }

  if (normalized.startsWith('/projects/')) {
    const slug = normalized.slice('/projects/'.length)
    const project = projects.find((p) => p.slug === slug)
    if (project) {
      return {
        title: `${project.company} — ${project.location} | Anuadi Technologies`,
        description: `Enterprise card-access digital locker engagement for ${project.company} in ${project.location} by Anuadi Technologies LLP.`,
        canonicalPath: normalized,
        canonicalUrl: `${SITE_URL}${normalized}`,
      }
    }
  }

  return {
    title: 'Page Not Found | Anuadi Technologies',
    description: 'The requested page on Anuadi Technologies could not be found.',
    canonicalPath: normalized || '/',
    canonicalUrl: `${SITE_URL}${normalized || '/'}`,
    robots: 'noindex, nofollow',
  }
}
