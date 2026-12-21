import { Link } from 'react-router-dom'

/**
 * Clean sharp rectangular enterprise showcase tiles matching the reference band.
 * Uses crisp, balanced typographic marks linking straight to each project route.
 */
const enterpriseTiles = [
  {
    slug: 'jpmorgan-chase',
    label: 'JPMorgan Chase & Co.',
    render: () => (
      <span
        className="text-[1.2rem] sm:text-[1.32rem] tracking-[-0.015em] text-[#1D1D1B]"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 500 }}
      >
        J.P.Morgan
      </span>
    ),
  },
  {
    slug: 'nvidia',
    label: 'NVIDIA',
    render: () => (
      <span className="font-display text-[1.18rem] sm:text-[1.28rem] font-extrabold tracking-[0.04em] text-[#112233]">
        NVIDIA
      </span>
    ),
  },
  {
    slug: 'american-express',
    label: 'American Express',
    render: () => (
      <span className="font-display text-[0.88rem] sm:text-[0.94rem] font-extrabold leading-[1.08] tracking-[0.04em] text-[#006FCF] text-center uppercase">
        AMERICAN
        <br />
        EXPRESS
      </span>
    ),
  },
  {
    slug: 'capital',
    label: 'Capital',
    render: () => (
      <span className="font-display text-[1.3rem] sm:text-[1.42rem] font-extrabold italic tracking-[-0.02em] text-[#0F3557]">
        Capital
      </span>
    ),
  },
  {
    slug: 'cisco',
    label: 'Cisco',
    render: () => (
      <span className="font-display text-[1.22rem] sm:text-[1.32rem] font-extrabold tracking-[0.1em] text-[#0076CE] uppercase">
        CISCO
      </span>
    ),
  },
]

export function EnterpriseLogoStrip() {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {enterpriseTiles.map((tile) => (
        <Link
          key={tile.slug}
          to={`/projects/${tile.slug}`}
          aria-label={`View ${tile.label} project details`}
          className="group flex h-[86px] items-center justify-center border border-transparent bg-white px-4 transition-colors duration-200 hover:border-[#0056A6]"
        >
          {tile.render()}
        </Link>
      ))}
    </div>
  )
}
