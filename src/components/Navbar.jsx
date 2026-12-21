import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import { BrandLogo } from './BrandLogo'

export function Navbar() {
  const [menuPath, setMenuPath] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const mobileOpen = menuPath === pathname

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white transition-colors duration-200 ${
        scrolled ? 'border-b border-[#DCE5EE]' : 'border-b border-transparent'
      }`}
    >
      <div className="site-container flex h-[82px] items-center justify-between gap-6">
        {/* Official Uploaded ANUADI Logo */}
        <Link
          to="/"
          aria-label="ANUADI TECHNOLOGIES LLP Home"
          className="inline-flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056A6]"
        >
          <BrandLogo className="h-11 sm:h-[54px] w-auto" />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {siteConfig.navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1.5 font-display text-[0.875rem] font-semibold transition-colors duration-200 ${
                  isActive ? 'text-[#0056A6]' : 'text-[#1E2E3E] hover:text-[#0056A6]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-bar"
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0056A6]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          <Link
            to="/contact"
            className="ml-1 inline-flex items-center justify-center rounded-[3px] bg-[#0056A6] px-5 py-2.5 font-display text-[0.875rem] font-semibold text-white transition-colors duration-200 hover:bg-[#004382]"
          >
            Get in Touch
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuPath((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#DCE5EE] bg-white text-[#112233] transition-colors hover:bg-[#EAF4FC] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.9} /> : <Menu className="h-5 w-5" strokeWidth={1.9} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-[#DCE5EE] bg-white lg:hidden"
          >
            <div className="site-container flex flex-col py-5">
              {siteConfig.navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `border-b border-[#EAF0F6] py-3.5 font-display text-[0.95rem] font-semibold transition-colors ${
                      isActive ? 'text-[#0056A6]' : 'text-[#1E2E3E] hover:text-[#0056A6]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/contact"
                className="mt-5 inline-flex w-full items-center justify-center rounded-[3px] bg-[#0056A6] px-5 py-3 font-display text-[0.9rem] font-semibold text-white transition-colors hover:bg-[#004382]"
              >
                Get in Touch
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
