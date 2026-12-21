import { siteConfig } from '../data/siteConfig'

/**
 * Renders the exact uploaded ANUADI logo image without redesigning,
 * recreating, or distorting it. Original gold symbol and black typography preserved.
 */
export function BrandLogo({ className = 'h-10 sm:h-11 w-auto' }) {
  return (
    <img
      src={siteConfig.logoSrc}
      alt={siteConfig.logoAlt}
      className={`block object-contain select-none mix-blend-multiply ${className}`}
      draggable="false"
    />
  )
}
