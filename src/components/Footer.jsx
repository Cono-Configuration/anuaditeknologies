import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import { projects } from '../data/projects'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-[#DCE5EE] bg-white">
      <div className="site-container py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link to="/" aria-label="ANUADI TECHNOLOGIES LLP Home" className="inline-block">
              <BrandLogo className="h-12 w-auto" />
            </Link>
            <p className="mt-4 text-[0.8125rem] font-semibold tracking-[0.06em] uppercase text-[#112233]">
              {siteConfig.name}
            </p>
            <p className="mt-2.5 max-w-xs text-[0.875rem] leading-relaxed text-[#64748B]">
              {siteConfig.subtitle}
            </p>
            <div className="mt-5">
              <Link to="/contact" className="brand-link">
                <span>Contact our team</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <p className="eyebrow">Navigation</p>
            <ul className="mt-4 space-y-2.5">
              {siteConfig.navLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[0.875rem] font-medium text-[#3E5163] transition-colors hover:text-[#0056A6]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Enterprise Projects */}
          <div className="md:col-span-3">
            <p className="eyebrow">Enterprise Projects</p>
            <ul className="mt-4 space-y-2.5">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-baseline gap-2 text-[0.875rem] font-medium text-[#3E5163] transition-colors hover:text-[#0056A6]"
                  >
                    <span>{project.company}</span>
                    {project.isOngoing && (
                      <span className="text-[0.7rem] font-semibold text-[#0056A6]">
                        Ongoing
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Presence */}
          <div className="md:col-span-3">
            <p className="eyebrow">Presence</p>
            <div className="mt-4 space-y-3.5 text-[0.875rem] leading-relaxed text-[#3E5163]">
              <div>
                <p className="font-semibold text-[#112233]">India</p>
                <p className="text-[#64748B]">
                  Bangalore · Hyderabad · Chennai · Mumbai · Pune
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#112233]">International</p>
                <p className="text-[#64748B]">Malaysia · Indonesia</p>
              </div>
              <div>
                <p className="font-semibold text-[#112233]">Registered Office</p>
                <address className="not-italic text-[0.8125rem] leading-relaxed text-[#64748B]">
                  {siteConfig.contact.addressLine1}, {siteConfig.contact.addressLine2},{' '}
                  {siteConfig.contact.addressCountry}
                </address>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#DCE5EE] pt-7 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-[0.78rem] text-[#64748B]">
            © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
          </p>
          <p className="max-w-xl text-[0.75rem] leading-relaxed text-[#64748B] md:text-right">
            {siteConfig.disclaimer}
          </p>
        </div>
      </div>
    </footer>
  )
}
