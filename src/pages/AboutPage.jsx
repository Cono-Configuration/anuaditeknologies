import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { Reveal } from '../components/Reveal'
import { PresenceMap } from '../components/PresenceMap'
import { siteConfig } from '../data/siteConfig'

const values = [
  {
    number: '01',
    title: 'Security First',
    description:
      'Disciplined hardware standards and reliable access integrity built for demanding corporate workplaces.',
  },
  {
    number: '02',
    title: 'Clarity & Precision',
    description:
      'Structured planning, factual documentation, and dependable coordination from initial setup through handover.',
  },
  {
    number: '03',
    title: 'Scalability',
    description:
      'Modular systems and repeatable deployment processes supporting single offices and multi-city portfolios.',
  },
  {
    number: '04',
    title: 'Accountability',
    description:
      'Consistent, responsive support fostering long-term trust with enterprise workplace and facility teams.',
  },
]

const approach = [
  {
    step: '01',
    title: 'Assess & Plan',
    description:
      'Align locker capacity, spatial layout, and access requirements with verified workplace objectives.',
  },
  {
    step: '02',
    title: 'Deploy & Commission',
    description:
      'Execute structured installations across corporate hubs with clear scheduling and minimal operational disruption.',
  },
  {
    step: '03',
    title: 'Manage & Support',
    description:
      'Maintain operational continuity through dedicated lifecycle support adaptable to evolving office needs.',
  },
]

export function AboutPage() {
  return (
    <Layout>
      <SeoHead
        title="About Us | Anuadi Technologies"
        description="Learn about Anuadi Technologies LLP — deploying and managing card-access digital locker systems for companies across India and Southeast Asia."
      />

      {/* Deep Blue Page Header */}
      <section className="bg-[#0056A6] border-b-4 border-[#C99A2E]">
        <div className="site-container py-16 md:py-20">
          <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-white/80">
            About Us
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[2.3rem] font-extrabold leading-[1.1] text-white sm:text-[3rem]">
            Smart Infrastructure, Built for Modern Workplaces<span className="text-[#D4A42B]">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[1rem] leading-[1.68] text-white/90">
            {siteConfig.name} focuses on deploying and managing intelligent digital locker systems
            for corporate environments across India and Southeast Asia.
          </p>
        </div>
      </section>

      {/* Editorial Image + Overview */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-6">
              <div className="overflow-hidden border border-[#DCE5EE] bg-[#F5F8FB]">
                <img
                  src="/images/locker-lounge.jpg"
                  alt="Modern corporate workplace locker lounge featuring matte white and slate smart digital lockers"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-6">
              <p className="eyebrow">Company Overview</p>
              <h2 className="mt-3 font-display text-[1.9rem] font-extrabold leading-tight text-[#112233] sm:text-[2.2rem]">
                Structured Enterprise Delivery Across Regions
              </h2>
              <p className="mt-5 text-[0.96rem] leading-[1.75] text-[#3E5163]">
                Our project references span five major Indian business centres—Bangalore, Hyderabad,
                Chennai, Mumbai, and Pune—as well as international operations in Malaysia and
                Indonesia.
              </p>
              <p className="mt-4 text-[0.95rem] leading-[1.75] text-[#4A5B6B]">
                We work alongside workplace, facilities, and enterprise teams to deliver dependable
                smart digital locker solutions engineered for modern offices and multi-location
                portfolios.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-[#EAF4FC] border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-22">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Reveal className="bg-white border border-[#DCE5EE] p-8 md:p-10">
              <p className="eyebrow">Mission</p>
              <h3 className="mt-3 font-display text-[1.45rem] font-bold text-[#112233]">
                Enabling Seamless Workplace Storage
              </h3>
              <p className="mt-3 text-[0.95rem] leading-[1.7] text-[#4A5B6B]">
                To deploy and manage secure, reliable digital locker infrastructure that supports
                modern workplace operations with clarity and precision.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="bg-white border border-[#DCE5EE] p-8 md:p-10">
              <p className="eyebrow">Vision</p>
              <h3 className="mt-3 font-display text-[1.45rem] font-bold text-[#112233]">
                Setting the Standard for Enterprise Lockers
              </h3>
              <p className="mt-3 text-[0.95rem] leading-[1.7] text-[#4A5B6B]">
                To be a trusted partner for organisations seeking scalable, future-ready smart
                locker solutions across India and international markets.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-24">
          <Reveal className="mb-12">
            <p className="eyebrow">Core Values</p>
            <h2 className="mt-3 font-display text-[1.95rem] font-extrabold text-[#112233] sm:text-[2.25rem]">
              Principles Behind Every Installation
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((val, idx) => (
              <Reveal
                key={val.number}
                delay={idx * 0.04}
                className="border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-white p-7"
              >
                <span className="font-display text-[0.75rem] font-bold tracking-[0.12em] text-[#C99A2E]">
                  {val.number}
                </span>
                <h3 className="mt-3 font-display text-[1.2rem] font-bold text-[#112233]">
                  {val.title}
                </h3>
                <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[#4A5B6B]">
                  {val.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Approach */}
      <section className="bg-[#F5F8FB] border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-24">
          <Reveal className="mb-10 max-w-2xl">
            <p className="eyebrow">Corporate Approach</p>
            <h2 className="mt-3 font-display text-[1.95rem] font-extrabold text-[#112233] sm:text-[2.25rem]">
              Structured From Planning to Support
            </h2>
          </Reveal>

          <div className="divide-y divide-[#DCE5EE] border-y border-[#DCE5EE]">
            {approach.map((item, idx) => (
              <Reveal
                key={item.step}
                delay={idx * 0.04}
                className="grid grid-cols-1 gap-3 py-7 md:grid-cols-12 md:items-baseline"
              >
                <span className="md:col-span-2 font-display text-[0.78rem] font-bold tracking-[0.1em] uppercase text-[#0056A6]">
                  Step {item.step}
                </span>
                <h3 className="md:col-span-4 font-display text-[1.35rem] font-bold text-[#112233]">
                  {item.title}
                </h3>
                <p className="md:col-span-6 text-[0.95rem] leading-relaxed text-[#3E5163]">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Geographical Presence */}
      <section className="bg-white">
        <div className="site-container py-16 md:py-24">
          <Reveal className="mb-10 max-w-2xl">
            <p className="eyebrow">Geographical Presence</p>
            <h2 className="mt-3 font-display text-[1.95rem] font-extrabold text-[#112233] sm:text-[2.25rem]">
              Domestic & International Footprint
            </h2>
          </Reveal>
          <PresenceMap />

          <div className="mt-14 flex flex-wrap items-center gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-[3px] bg-[#0056A6] px-7 py-3.5 font-display text-[0.875rem] font-bold text-white transition-colors hover:bg-[#004382]"
            >
              <span>Explore Our Projects</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-[3px] border border-[#0056A6] bg-white px-7 py-3.5 font-display text-[0.875rem] font-semibold text-[#0056A6] transition-colors hover:bg-[#EAF4FC]"
            >
              <span>Get in Touch</span>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}
