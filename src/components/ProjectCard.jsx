import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { Reveal } from './Reveal'

export function ProjectCard({ project, index = 0 }) {
  return (
    <Reveal delay={Math.min(index * 0.05, 0.2)} className="h-full">
      <article className="group flex h-full flex-col border border-[#DCE5EE] bg-white transition-colors duration-200 hover:border-[#0056A6]">
        {/* Crisp rectangular image area */}
        <Link
          to={`/projects/${project.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F5F8FB]"
        >
          <img
            src={project.coverImage}
            alt={project.coverAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          {project.isOngoing && (
            <span className="absolute top-3 left-3 bg-[#0056A6] px-2.5 py-1 font-display text-[0.68rem] font-bold tracking-[0.06em] uppercase text-white">
              Currently Ongoing
            </span>
          )}
        </Link>

        {/* Details */}
        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-center gap-1.5 text-[0.78rem] font-medium text-[#64748B]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0056A6]" strokeWidth={2} />
            <span>{project.location}</span>
          </div>

          <h3 className="mt-3 font-display text-[1.35rem] font-bold leading-snug text-[#112233]">
            <Link
              to={`/projects/${project.slug}`}
              className="transition-colors hover:text-[#0056A6]"
            >
              {project.company}
            </Link>
          </h3>

          <p className="mt-2.5 flex-1 text-[0.9rem] leading-relaxed text-[#4A5B6B]">
            {project.shortDescription}
          </p>

          <div className="mt-5 pt-4 border-t border-[#EAF0F6] flex items-center justify-between">
            <span className="font-display text-[0.72rem] font-bold tracking-[0.08em] uppercase text-[#64748B]">
              {project.id}
            </span>
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 font-display text-[0.84rem] font-semibold text-[#0056A6] transition-colors group-hover:text-[#004382]"
            >
              <span>View Project</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  )
}
