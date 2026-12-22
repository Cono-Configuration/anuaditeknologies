import { projects } from './projects'

export const SITE_URL = 'https://anuaditeknologies.vercel.app'
export const OG_IMAGE_URL = `${SITE_URL}/images/og-image.png`
export const SITE_NAME = 'Anuadi Teknologies'

const staticRouteMeta = {
  '/': {
    title: 'Anuadi Teknologies | Digital Locker Services in India',
    description:
      'Anuadi Teknologies deploys and manages card-access digital lockers for companies across India.',
    canonicalPath: '/',
  },
  '/about': {
    title: 'About Us | Anuadi Teknologies',
    description:
      'Learn about Anuadi Teknologies — deploying and managing card-access digital locker systems for companies across India and Southeast Asia.',
    canonicalPath: '/about',
  },
  '/services': {
    title: 'Digital Locker Services | Anuadi Teknologies',
    description:
      'End-to-end card-access digital locker deployment, smart access integration, and lifecycle management from Anuadi Teknologies.',
    canonicalPath: '/services',
  },
  '/projects': {
    title: 'Enterprise Projects | Anuadi Teknologies',
    description:
      'Explore Anuadi Teknologies digital locker deployments across Bangalore, Hyderabad, Chennai, Mumbai, Pune, Malaysia, and Indonesia.',
    canonicalPath: '/projects',
  },
  '/contact': {
    title: 'Contact Us | Anuadi Teknologies',
    description:
      'Contact Anuadi Teknologies to deploy and manage card-access digital lockers for your workplace across India and Southeast Asia.',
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
        title: `${project.company} — ${project.location} | Anuadi Teknologies`,
        description: `Enterprise card-access digital locker engagement for ${project.company} in ${project.location} by Anuadi Teknologies.`,
        canonicalPath: normalized,
        canonicalUrl: `${SITE_URL}${normalized}`,
      }
    }
  }

  return {
    title: 'Page Not Found | Anuadi Teknologies',
    description: 'The requested page on Anuadi Teknologies could not be found.',
    canonicalPath: normalized || '/',
    canonicalUrl: `${SITE_URL}${normalized || '/'}`,
    robots: 'noindex, nofollow',
  }
}
