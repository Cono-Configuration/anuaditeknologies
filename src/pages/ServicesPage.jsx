import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Zap, LayoutGrid, Handshake, Settings } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { Reveal } from '../components/Reveal'
import { services } from '../data/services'
import { siteConfig } from '../data/siteConfig'

const iconMap = {
  ShieldCheck,
  Zap,
  LayoutGrid,
  Handshake,
  Settings,
}

export function ServicesPage() {
  return (
    <Layout>
      <SeoHead
        title="Digital Locker Services | Anuadi Technologies"
        description="End-to-end card-access digital locker deployment, smart access integration, and lifecycle management from Anuadi Technologies LLP."
      />

      {/* Deep Blue Page Header */}
      <section className="bg-[#0056A6] border-b-4 border-[#C99A2E]">
        <div className="site-container py-16 md:py-20">
          <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-white/80">
            Services
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[2.3rem] font-extrabold leading-[1.1] text-white sm:text-[3rem]">
            End-to-End Smart Locker Capabilities<span className="text-[#D4A42B]">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[1rem] leading-[1.68] text-white/90">
            Deploying and managing intelligent locker systems tailored for modern enterprise
            workplaces.
          </p>
        </div>
      </section>

      {/* Core Highlights Strip */}
      <section className="border-b border-[#DCE5EE] bg-white">
        <div className="site-container py-9">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {siteConfig.capabilities.map((cap) => {
              const Icon = iconMap[cap.icon] || ShieldCheck
              return (
                <div key={cap.id} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#0056A6]" strokeWidth={1.7} />
                  <div>
                    <p className="font-display text-[0.92rem] font-bold text-[#112233]">
                      {cap.title}
                    </p>
                    <p className="text-[0.76rem] text-[#64748B]">{cap.subtitle}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Two-Column Service Directory */}
      <section className="bg-[#F5F8FB] border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-22">
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {services.map((service, idx) => {
              const Icon = iconMap[service.icon] || LayoutGrid
              return (
                <Reveal
                  key={service.id}
                  delay={idx * 0.05}
                  className="flex flex-col border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-white p-8 md:p-9"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#EAF0F6] pb-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#EAF4FC] text-[#0056A6]">
                        <Icon className="h-6 w-6" strokeWidth={1.75} />
                      </div>
                      <div>
                        <span className="font-display text-[0.7rem] font-bold tracking-[0.12em] uppercase text-[#C99A2E]">
                          {service.id}
                        </span>
                        <h2 className="mt-0.5 font-display text-[1.35rem] font-bold text-[#112233]">
                          {service.title}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-[0.95rem] leading-[1.7] text-[#3E5163]">
                    {service.shortDescription}
                  </p>
                  <p className="mt-3 text-[0.875rem] leading-[1.7] text-[#64748B] flex-1">
                    {service.detailDescription}
                  </p>

                  <div className="mt-6 border-t border-[#EAF0F6] pt-5">
                    <p className="eyebrow">Scope Details</p>
                    <ul className="mt-3 space-y-2">
                      {service.scopeNotes.map((note, noteIdx) => (
                        <li
                          key={noteIdx}
                          className="flex items-start gap-2.5 text-[0.85rem] leading-relaxed text-[#4A5B6B]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#0056A6]" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#0056A6]">
        <div className="site-container py-14 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[1.7rem] font-extrabold text-white sm:text-[2rem]">
              Need verified service specifications<span className="text-[#D4A42B]">?</span>
            </h2>
            <p className="mt-2 text-[0.95rem] text-white/85">
              Connect with our team for official capabilities and enterprise deployment enquiries.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] bg-white px-7 py-3.5 font-display text-[0.9rem] font-bold text-[#0056A6] transition-colors hover:bg-[#EAF4FC]"
          >
            <span>Contact Us</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
          </Link>
        </div>
      </section>
    </Layout>
  )
}
