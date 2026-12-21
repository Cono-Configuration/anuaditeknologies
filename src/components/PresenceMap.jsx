import { siteConfig } from '../data/siteConfig'

/**
 * Clean, map-free two-column layout presenting ANUADI TECHNOLOGIES LLP's
 * domestic and international presence.
 */
export function PresenceMap() {
  const { domestic, international } = siteConfig.locations

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
      {/* Domestic Presence — India */}
      <div className="flex h-full flex-col border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-white p-8 md:p-10">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#EAF0F6] pb-6">
          <div>
            <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-[#0056A6]">
              India
            </p>
            <h3 className="mt-2 font-display text-[1.45rem] font-extrabold leading-tight text-[#112233] sm:text-[1.6rem]">
              Domestic Presence — India
            </h3>
          </div>
          <span className="shrink-0 font-display text-[0.78rem] font-bold tracking-[0.06em] uppercase text-[#C99A2E]">
            05 Cities
          </span>
        </div>

        <ul className="mt-4 divide-y divide-[#EAF0F6]">
          {domestic.map((loc) => (
            <li
              key={loc.id}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <span className="font-display text-[1.06rem] font-bold text-[#112233]">
                {loc.city}
              </span>
              <span className="text-[0.95rem] font-medium text-[#3E5163] sm:text-right">
                {loc.projects.join(', ')}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* International Presence */}
      <div className="flex h-full flex-col border border-[#DCE5EE] border-t-4 border-t-[#C99A2E] bg-white p-8 md:p-10">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#EAF0F6] pb-6">
          <div>
            <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-[#C99A2E]">
              Southeast Asia
            </p>
            <h3 className="mt-2 font-display text-[1.45rem] font-extrabold leading-tight text-[#112233] sm:text-[1.6rem]">
              International Presence
            </h3>
          </div>
          <span className="shrink-0 font-display text-[0.78rem] font-bold tracking-[0.06em] uppercase text-[#0056A6]">
            02 Markets
          </span>
        </div>

        <ul className="mt-4 divide-y divide-[#EAF0F6]">
          {international.map((loc) => (
            <li
              key={loc.id}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <span className="font-display text-[1.06rem] font-bold text-[#112233]">
                {loc.city}
              </span>
              <span className="text-[0.95rem] font-medium text-[#3E5163] sm:text-right">
                {loc.projects.join(', ')}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <div className="border-t border-[#EAF0F6] pt-5">
            <p className="text-[0.875rem] leading-relaxed text-[#64748B]">
              Multi-region enterprise engagement footprint extending beyond India into Southeast
              Asia.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
