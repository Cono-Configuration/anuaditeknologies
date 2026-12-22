import { useState } from 'react'
import { motion } from 'framer-motion'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { ProjectCard } from '../components/ProjectCard'
import { EnterpriseLogoStrip } from '../components/EnterpriseLogoStrip'
import { projects } from '../data/projects'
import { siteConfig } from '../data/siteConfig'

const filters = [
  { id: 'all', label: 'All Engagements' },
  { id: 'india', label: 'India' },
  { id: 'international', label: 'Multi-Region / International' },
  { id: 'ongoing', label: 'Ongoing' },
]

export function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState('all')

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'india') return project.regionType === 'india'
    if (activeFilter === 'international') return project.regionType === 'international'
    if (activeFilter === 'ongoing') return project.isOngoing
    return true
  })

  return (
    <Layout>
      <SeoHead
        title="Enterprise Projects | Anuadi Teknologies"
        description="Explore Anuadi Teknologies digital locker deployments across Bangalore, Hyderabad, Chennai, Mumbai, Pune, Malaysia, and Indonesia."
      />

      {/* Deep Blue Header */}
      <section className="bg-[#0056A6] border-b-4 border-[#C99A2E]">
        <div className="site-container py-16 md:py-20">
          <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-white/80">
            Our Projects
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[2.3rem] font-extrabold leading-[1.1] text-white sm:text-[3rem]">
            Enterprise Project Portfolio<span className="text-[#D4A42B]">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[1rem] leading-[1.68] text-white/90">
            Corporate engagements spanning five Indian business hubs and international operations in
            Malaysia and Indonesia.
          </p>
        </div>
      </section>

      {/* Moving Client Logo Strip (Original colours on white) */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-8 md:py-9">
          <EnterpriseLogoStrip />
        </div>
      </section>

      {/* Filter Bar + Grid */}
      <section className="bg-[#F5F8FB]">
        <div className="site-container py-12 md:py-20">
          <div className="mb-10 flex flex-wrap items-center gap-6 border-b border-[#DCE5EE]">
            {filters.map((filter) => {
              const isActive = activeFilter === filter.id
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`relative pb-3.5 font-display text-[0.875rem] font-semibold transition-colors ${
                    isActive ? 'text-[#0056A6]' : 'text-[#64748B] hover:text-[#112233]'
                  }`}
                >
                  <span>{filter.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="projects-filter-bar"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0056A6]"
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>

          <p className="mt-12 border-t border-[#DCE5EE] pt-6 max-w-3xl text-[0.78rem] leading-relaxed text-[#64748B]">
            {siteConfig.disclaimer}
          </p>
        </div>
      </section>
    </Layout>
  )
}
