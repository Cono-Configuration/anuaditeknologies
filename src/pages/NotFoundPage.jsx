import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'

export function NotFoundPage() {
  return (
    <Layout>
      <SeoHead
        title="Page Not Found | Anuadi Technologies"
        description="The requested page on Anuadi Technologies could not be found."
      />
      <section className="site-container py-28 md:py-36">
        <p className="eyebrow">404 — Page Not Found</p>
        <h1 className="mt-4 max-w-2xl font-display text-[2.3rem] font-extrabold leading-tight text-[#112233] sm:text-[2.8rem]">
          The page you are looking for could not be located<span className="text-[#D4A42B]">.</span>
        </h1>
        <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-[#64748B]">
          Please return to the homepage or browse our services and enterprise engagements from the
          navigation bar.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-[3px] bg-[#0056A6] px-7 py-3.5 font-display text-[0.875rem] font-bold text-white transition-colors hover:bg-[#004382]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          <span>Return Home</span>
        </Link>
      </section>
    </Layout>
  )
}
