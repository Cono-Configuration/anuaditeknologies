import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { BrandLogo } from '../components/BrandLogo'
import { projects } from '../data/projects'

const solutions = [
  {
    id: 'sol-1',
    title: 'Digital Locker Solutions',
    description:
      'Modular intelligent locker banks designed for contemporary enterprise workplaces and daily operational reliability.',
    image: '/images/hero-locker.jpg',
    alt: 'Modular matte white smart digital locker bank installed in a bright corporate corridor',
  },
  {
    id: 'sol-2',
    title: 'Workplace Storage Systems',
    description:
      'Integrated employee storage hubs built cleanly into agile office environments and collaborative floor plans.',
    image: '/images/locker-lounge.jpg',
    alt: 'Spacious modern corporate workplace lounge featuring flush white and slate digital lockers',
  },
  {
    id: 'sol-3',
    title: 'Smart Access',
    description:
      'Streamlined kiosk and access workflows engineered to keep workplace storage efficient and intuitive.',
    image: '/images/cta-locker-closeup.jpg',
    alt: 'Close-up of smart digital locker doors alongside an embedded matte-black touchscreen kiosk',
  },
  {
    id: 'sol-4',
    title: 'Enterprise Locker Infrastructure',
    description:
      'Scalable locker infrastructure structured to support single-site offices and multi-city enterprise portfolios.',
    image: '/images/gallery-workplace-2.jpg',
    alt: 'Modern corporate workspace corridor with clean architectural lighting and glass partitions',
  },
]

export function HomePage() {
  return (
    <Layout>
      <SeoHead
        title=""
        description="ANUADI TECHNOLOGIES LLP — Smart Digital Locker Solutions for Modern Workplaces. Enterprise business and implementation partner collaborating with VECOS."
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-white">
        <div className="relative min-h-[460px] lg:h-[490px] xl:h-[520px] w-full flex flex-col lg:block">
          {/* Right-side smart digital locker photograph */}
          <div className="relative order-2 h-[290px] w-full sm:h-[340px] lg:order-none lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[60%] bg-[#E9EEF3]">
            <img
              src="/images/hero-locker.jpg"
              alt="Modern white smart digital locker bank with dark touchscreen console inside a bright corporate office corridor"
              className="h-full w-full object-cover object-right lg:object-[76%_center]"
            />
          </div>

          {/* Crisp diagonal gold edge backing (desktop only) */}
          <div
            aria-hidden="true"
            className="hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[55.6%] bg-[#C99A2E] hero-gold-edge z-10"
          />

          {/* Solid Deep Electric Blue left panel */}
          <div className="relative order-1 w-full bg-[#0056A6] lg:order-none lg:absolute lg:inset-y-0 lg:left-0 lg:w-[55%] hero-blue-panel z-20 flex items-center">
            <div className="w-full px-6 py-12 sm:px-10 md:py-16 lg:pl-[max(3rem,calc((100vw-1320px)/2+3rem))] lg:pr-20">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-[640px]"
              >
                <h1 className="font-display text-[2.2rem] font-extrabold leading-[1.1] tracking-[-0.025em] text-white sm:text-[2.7rem] lg:text-[2.85rem] xl:text-[3.15rem]">
                  Smart Digital
                  <br />
                  Locker Solutions
                  <br />
                  <span className="sm:whitespace-nowrap">
                    for Modern Workplaces<span className="text-[#D4A42B]">.</span>
                  </span>
                </h1>

                <p className="mt-5 max-w-[460px] text-[0.98rem] leading-[1.6] text-white/90 sm:text-[1.02rem]">
                  Designing, deploying and managing intelligent locker systems for enterprises
                  across India and beyond.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/projects"
                    className="inline-flex items-center justify-center gap-2 rounded-[3px] bg-white px-6 py-3 font-display text-[0.875rem] font-bold text-[#0056A6] transition-colors duration-200 hover:bg-[#EAF4FC]"
                  >
                    <span>Explore Our Projects</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center rounded-[3px] border border-white/80 bg-transparent px-6 py-3 font-display text-[0.875rem] font-semibold text-white transition-colors duration-200 hover:bg-white/10"
                  >
                    Get in Touch
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT ANUADI & OUR PARTNERSHIP */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-20 md:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            {/* Editorial Overview */}
            <div className="lg:col-span-6">
              <p className="eyebrow">About Anuadi &amp; Our Partnership</p>
              <h2 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#112233] sm:text-[2.4rem]">
                Enterprise Delivery Backed by Proven Technology
                <span className="text-[#D4A42B]">.</span>
              </h2>
              <p className="mt-5 text-[1rem] leading-[1.72] text-[#3E5163]">
                <strong>ANUADI TECHNOLOGIES LLP</strong> is an enterprise digital locker solutions
                and implementation partner serving corporate workplaces across India and Southeast
                Asia.
              </p>
              <p className="mt-4 text-[0.96rem] leading-[1.72] text-[#4A5B6B]">
                We work in collaboration with{' '}
                <a
                  href="https://www.vecos.com/en/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0056A6] underline decoration-[#C99A2E] underline-offset-4 transition-colors hover:text-[#004382]"
                >
                  VECOS
                </a>
                , which serves as the smart locker technology supplier for our enterprise
                engagements.
              </p>
              <div className="mt-7">
                <Link to="/about" className="brand-link">
                  <span>More About Us</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                </Link>
              </div>
            </div>

            {/* Distinct Partnership Role Panel */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* ANUADI Role */}
                <div className="flex flex-col border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-[#F5F8FB] p-7">
                  <div className="flex h-12 items-center">
                    <BrandLogo className="h-11 w-auto" />
                  </div>
                  <div className="mt-6 pt-5 border-t border-[#DCE5EE] flex-1">
                    <p className="font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#0056A6]">
                      ANUADI TECHNOLOGIES LLP
                    </p>
                    <h3 className="mt-2 font-display text-[1.12rem] font-bold leading-snug text-[#112233]">
                      Business and Implementation Partner
                    </h3>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-[#4A5B6B]">
                      Client engagement, deployment coordination, and workplace implementation
                      across enterprise sites.
                    </p>
                  </div>
                </div>

                {/* VECOS Role */}
                <div className="flex flex-col border border-[#DCE5EE] border-t-4 border-t-[#C99A2E] bg-white p-7">
                  <a
                    href="https://www.vecos.com/en/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit official VECOS website"
                    className="flex h-12 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056A6]"
                  >
                    <img
                      src="/images/vecos-logo.svg"
                      alt="VECOS logo"
                      className="h-7 w-auto max-w-[148px] object-contain"
                    />
                  </a>
                  <div className="mt-6 pt-5 border-t border-[#DCE5EE] flex-1 flex flex-col">
                    <p className="font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#C99A2E]">
                      VECOS
                    </p>
                    <h3 className="mt-2 font-display text-[1.12rem] font-bold leading-snug text-[#112233]">
                      Smart Locker Technology Supplier
                    </h3>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-[#4A5B6B] flex-1">
                      Supplies the smart locker technology platform supporting enterprise
                      installations.
                    </p>
                    <a
                      href="https://www.vecos.com/en/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.82rem] font-semibold text-[#0056A6] transition-colors hover:text-[#004382]"
                    >
                      <span>Visit vecos.com</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR SOLUTIONS */}
      <section className="bg-[#F5F8FB] border-b border-[#DCE5EE]">
        <div className="site-container py-20 md:py-24">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Our Solutions</p>
              <h2 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#112233] sm:text-[2.4rem]">
                Intelligent Workplace Storage
                <span className="text-[#D4A42B]">.</span>
              </h2>
            </div>
            <Link to="/services" className="brand-link self-start md:self-auto">
              <span>Explore Services</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
            {solutions.map((item) => (
              <article
                key={item.id}
                className="flex flex-col border border-[#DCE5EE] bg-white"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF4FC]">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-7 md:p-8">
                  <h3 className="font-display text-[1.35rem] font-bold text-[#112233]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[0.95rem] leading-[1.68] text-[#4A5B6B]">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED PROJECTS */}
      <section className="bg-[#EAF4FC]">
        <div className="site-container py-20 md:py-24">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Selected Projects</p>
              <h2 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#112233] sm:text-[2.4rem]">
                Trusted by Global Enterprises
                <span className="text-[#D4A42B]">.</span>
              </h2>
              <p className="mt-4 text-[0.96rem] leading-[1.68] text-[#3E5163]">
                These project engagements were carried out in collaboration with{' '}
                <a
                  href="https://www.vecos.com/en/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0056A6] underline decoration-[#C99A2E] underline-offset-4 transition-colors hover:text-[#004382]"
                >
                  VECOS
                </a>{' '}
                as the smart locker technology supplier.
              </p>
            </div>

            <Link to="/projects" className="brand-link self-start lg:self-auto">
              <span>View All Projects</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {projects.map((project) => (
              <Link
                key={project.slug}
                to={`/projects/${project.slug}`}
                className="group flex h-full flex-col border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-white p-6 transition-colors duration-200 hover:border-[#0056A6]"
              >
                <div className="flex-1">
                  {project.isOngoing && (
                    <span className="mb-3 inline-block bg-[#EAF4FC] px-2.5 py-0.5 font-display text-[0.68rem] font-bold tracking-[0.06em] uppercase text-[#0056A6]">
                      Ongoing
                    </span>
                  )}
                  <h3 className="font-display text-[1.18rem] font-bold leading-snug text-[#112233] group-hover:text-[#0056A6] transition-colors">
                    {project.company}
                  </h3>
                  <p className="mt-3 flex items-start gap-1.5 text-[0.84rem] leading-relaxed text-[#64748B]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C99A2E]" strokeWidth={2} />
                    <span>{project.location}</span>
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 pt-4 border-t border-[#EAF0F6] font-display text-[0.8rem] font-semibold text-[#0056A6]">
                  <span>View Project</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    strokeWidth={2.25}
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CONTACT CTA */}
      <section className="relative overflow-hidden bg-white">
        <div className="relative min-h-[250px] lg:h-[280px] w-full flex flex-col lg:block">
          {/* Left Smart Locker Close-up Photograph */}
          <div className="relative h-[200px] w-full sm:h-[230px] lg:absolute lg:inset-y-0 lg:left-0 lg:h-full lg:w-[46%] bg-[#E9EEF3]">
            <img
              src="/images/cta-locker-closeup.jpg"
              alt="Close-up view of sleek matte white smart digital locker bank and touchscreen kiosk"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Crisp Diagonal Gold Accent Edge */}
          <div
            aria-hidden="true"
            className="hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[61.4%] bg-[#C99A2E] cta-gold-edge z-10"
          />

          {/* Solid Deep Electric Blue CTA Panel */}
          <div className="relative w-full bg-[#0056A6] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[60.8%] cta-blue-panel z-20 flex items-center">
            <div className="w-full px-6 py-12 sm:px-10 lg:pl-28 lg:pr-[max(3rem,calc((100vw-1320px)/2+3rem))] flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-md">
                <h2 className="font-display text-[1.8rem] font-extrabold leading-[1.16] tracking-[-0.02em] text-white sm:text-[2.15rem]">
                  Let’s Build Smarter
                  <br />
                  Workplace Infrastructure<span className="text-[#D4A42B]">.</span>
                </h2>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-white/90">
                  Connect with ANUADI TECHNOLOGIES LLP to discuss smart digital locker solutions
                  for your enterprise workplace.
                </p>
              </div>
              <Link
                to="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] bg-white px-7 py-3.5 font-display text-[0.9rem] font-bold text-[#112233] transition-colors duration-200 hover:bg-[#EAF4FC]"
              >
                <span>Contact Us</span>
                <ArrowRight className="h-4 w-4 text-[#0056A6]" strokeWidth={2.25} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
