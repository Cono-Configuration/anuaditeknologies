import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MapPin, X } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { Reveal, ImageReveal } from '../components/Reveal'
import { ProjectCard } from '../components/ProjectCard'
import { projects, getProjectBySlug, getRelatedProjects } from '../data/projects'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const project = getProjectBySlug(slug)
  const [lightboxImage, setLightboxImage] = useState(null)

  if (!project) {
    return (
      <Layout>
        <SeoHead title="Project Not Found" description="Requested project could not be found." />
        <section className="site-container py-28">
          <p className="eyebrow">404 — Not Found</p>
          <h1 className="mt-3 font-display text-[2.2rem] font-extrabold text-[#112233]">
            The requested project page does not exist.
          </h1>
          <Link
            to="/projects"
            className="mt-7 inline-flex items-center gap-2 rounded-[3px] bg-[#0056A6] px-6 py-3 font-display text-[0.875rem] font-bold text-white hover:bg-[#004382]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>Back to All Projects</span>
          </Link>
        </section>
      </Layout>
    )
  }

  const related = getRelatedProjects(project.slug, 3)
  const currentIndex = projects.findIndex((p) => p.slug === project.slug)
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length]
  const nextProject = projects[(currentIndex + 1) % projects.length]

  return (
    <Layout>
      <SeoHead
        title={`${project.company} — ${project.location} | Anuadi Technologies`}
        description={`Enterprise card-access digital locker engagement for ${project.company} in ${project.location} by Anuadi Technologies LLP.`}
      />

      {/* Deep Blue Project Header */}
      <section className="bg-[#0056A6] border-b-4 border-[#C99A2E]">
        <div className="site-container py-12 md:py-16">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 font-display text-[0.84rem] font-semibold text-white/85 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>Back to All Projects</span>
          </Link>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-[0.75rem] font-bold tracking-[0.1em] uppercase text-[#D4A42B]">
                  {project.id}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-white/90">
                  <MapPin className="h-4 w-4 text-white/80" strokeWidth={1.9} />
                  {project.location}
                </span>
                {project.isOngoing && (
                  <span className="bg-white px-2.5 py-0.5 font-display text-[0.7rem] font-bold tracking-[0.06em] uppercase text-[#0056A6]">
                    Currently Ongoing
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-[2.4rem] font-extrabold leading-[1.1] text-white sm:text-[3.2rem]">
                {project.company}
                <span className="text-[#D4A42B]">.</span>
              </h1>
            </div>

            <p className="max-w-md text-[0.95rem] leading-relaxed text-white/90">
              {project.shortDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Cover Photograph */}
      <section className="bg-[#EAF4FC] border-b border-[#DCE5EE]">
        <div className="site-container py-10 md:py-12">
          <div className="overflow-hidden border border-[#DCE5EE] bg-white">
            <img
              src={project.coverImage}
              alt={project.coverAlt}
              className="aspect-[16/9] max-h-[540px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Main Details + Summary Sidebar */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-22">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-12">
              <Reveal>
                <p className="eyebrow">01 / Project Overview</p>
                <p className="mt-4 text-[1rem] leading-[1.8] text-[#3E5163]">
                  {project.overview}
                </p>
              </Reveal>

              <Reveal className="border-t border-[#DCE5EE] pt-10">
                <p className="eyebrow">02 / Project Background</p>
                <p className="mt-4 text-[0.96rem] leading-[1.8] text-[#3E5163]">
                  {project.background}
                </p>
              </Reveal>

              <Reveal className="border-t border-[#DCE5EE] pt-10">
                <p className="eyebrow">03 / Scope of Engagement</p>
                <ul className="mt-5 divide-y divide-[#EAF0F6] border-y border-[#DCE5EE]">
                  {project.scopeOfEngagement.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-4 py-4 text-[0.95rem] leading-relaxed text-[#3E5163]"
                    >
                      <span className="mt-0.5 font-display text-[0.75rem] font-bold text-[#0056A6]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal className="border-t border-[#DCE5EE] pt-10">
                <p className="eyebrow">04 / Execution Details</p>
                <p className="mt-4 text-[0.96rem] leading-[1.8] text-[#3E5163]">
                  {project.executionDetails}
                </p>
              </Reveal>
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-[#F5F8FB] p-7 lg:sticky lg:top-24">
                <p className="eyebrow">Engagement Summary</p>

                <dl className="mt-5 divide-y divide-[#DCE5EE] border-y border-[#DCE5EE] text-[0.875rem]">
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#64748B]">Client</dt>
                    <dd className="font-semibold text-[#112233] text-right">
                      {project.summaryMeta.client}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#64748B]">Location</dt>
                    <dd className="font-semibold text-[#112233] text-right">
                      {project.summaryMeta.locations}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#64748B]">Status</dt>
                    <dd className="font-semibold text-[#0056A6] text-right">
                      {project.summaryMeta.status}
                    </dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#64748B]">Timeline</dt>
                    <dd className="text-[#3E5163] text-right">{project.summaryMeta.timeline}</dd>
                  </div>
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-[#64748B]">Delivery Model</dt>
                    <dd className="text-[#3E5163] text-right">
                      {project.summaryMeta.deliveryModel}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-[0.76rem] leading-relaxed text-[#64748B]">
                  Fields marked as placeholder or “To Be Added” remain intentionally unpopulated
                  until verified details are confirmed for release.
                </p>

                <Link
                  to="/contact"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#0056A6] px-5 py-3 font-display text-[0.875rem] font-bold text-white transition-colors hover:bg-[#004382]"
                >
                  <span>Enquire About This Reference</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Supporting Gallery */}
      <section className="bg-[#EAF4FC] border-b border-[#DCE5EE]">
        <div className="site-container py-16 md:py-20">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Supporting Gallery</p>
              <h2 className="mt-2 font-display text-[1.75rem] font-extrabold text-[#112233]">
                Environment & Architecture Context
              </h2>
            </div>
            <p className="text-[0.8rem] text-[#64748B]">Click any image to view larger</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {project.gallery.map((item, idx) => (
              <figure key={idx} className="group border border-[#DCE5EE] bg-white">
                <button
                  type="button"
                  onClick={() => setLightboxImage(item)}
                  className="block w-full overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056A6]"
                >
                  <ImageReveal
                    src={item.src}
                    alt={item.alt}
                    className="aspect-[16/10] w-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption className="px-4 py-3 text-[0.78rem] font-medium text-[#64748B]">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <section className="border-b border-[#DCE5EE] bg-white">
        <div className="site-container grid grid-cols-1 divide-y divide-[#DCE5EE] sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
          <Link
            to={`/projects/${prevProject.slug}`}
            className="group flex flex-col py-8 sm:pr-8 transition-colors hover:bg-[#F5F8FB] sm:-ml-6 sm:pl-6"
          >
            <span className="inline-flex items-center gap-2 font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#0056A6]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Previous Project
            </span>
            <span className="mt-2 font-display text-[1.35rem] font-bold text-[#112233]">
              {prevProject.company}
            </span>
            <span className="text-[0.82rem] text-[#64748B]">{prevProject.location}</span>
          </Link>

          <Link
            to={`/projects/${nextProject.slug}`}
            className="group flex flex-col sm:items-end py-8 sm:pl-8 transition-colors hover:bg-[#F5F8FB] sm:-mr-6 sm:pr-6"
          >
            <span className="inline-flex items-center gap-2 font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#0056A6]">
              Next Project
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="mt-2 font-display text-[1.35rem] font-bold text-[#112233]">
              {nextProject.company}
            </span>
            <span className="text-[0.82rem] text-[#64748B]">{nextProject.location}</span>
          </Link>
        </div>
      </section>

      {/* Related Projects */}
      <section className="bg-white">
        <div className="site-container py-16 md:py-20">
          <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Related Projects</p>
              <h2 className="mt-2 font-display text-[1.75rem] font-extrabold text-[#112233]">
                More Enterprise Engagements
              </h2>
            </div>
            <Link to="/projects" className="brand-link self-start sm:self-auto">
              <span>All Projects</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item, idx) => (
              <ProjectCard key={item.slug} project={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#112233]/90 p-6"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.caption}
          >
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-white p-2.5"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close image preview"
                className="absolute -top-11 right-0 inline-flex h-9 w-9 items-center justify-center bg-white text-[#112233] hover:bg-[#EAF4FC]"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
              <img
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                className="max-h-[76vh] w-full object-contain bg-[#F5F8FB]"
              />
              <p className="mt-2.5 px-1 text-[0.8rem] font-medium text-[#64748B]">
                {lightboxImage.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  )
}
