import { useRef, useState } from 'react'
import { Mail, Phone, MapPin, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { Reveal } from '../components/Reveal'
import { siteConfig } from '../data/siteConfig'

const initialForm = {
  name: '',
  company: '',
  email: '',
  phone: '',
  region: 'India',
  message: '',
  website: '', // Honeypot field for spam bots
}

export function ContactPage() {
  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'submitting' | 'success' | 'error'
  const [feedback, setFeedback] = useState('')
  const startedAtRef = useRef(0)

  const markStarted = () => {
    if (startedAtRef.current === 0) {
      startedAtRef.current = Date.now()
    }
  }

  const handleChange = (e) => {
    markStarted()
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (status === 'success' || status === 'error') {
      setStatus('idle')
      setFeedback('')
    }
  }

  const validateClient = () => {
    const nextErrors = {}
    const name = formData.name.trim()
    const email = formData.email.trim()
    const phone = formData.phone.trim()
    const message = formData.message.trim()
    const digitCount = phone.replace(/\D/g, '').length

    if (name.length < 2) nextErrors.name = 'Please enter your full name.'
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!phone || !/^[+\d\s\-()]+$/.test(phone) || digitCount < 7) {
      nextErrors.phone = 'Please enter a valid phone number.'
    }
    if (message.length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.'
    }
    return nextErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validateClient()

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus('error')
      setFeedback('Please review the highlighted fields and try again.')
      return
    }

    setErrors({})
    setStatus('submitting')
    setFeedback('')

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          company: formData.company.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          region: formData.region,
          message: formData.message.trim(),
          website: formData.website,
          startedAt: startedAtRef.current || Date.now() - 5000,
        }),
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok || !data?.ok) {
        if (data?.errors && typeof data.errors === 'object') {
          setErrors(data.errors)
        }
        setStatus('error')
        setFeedback(
          data?.error ||
            'Unable to send your enquiry right now. Please try again or contact us directly.'
        )
        return
      }

      setStatus('success')
      setFeedback(
        data.message ||
          'Thank you for your enquiry. Our team has received your message and will respond shortly.'
      )
      setFormData(initialForm)
      startedAtRef.current = 0
    } catch {
      setStatus('error')
      setFeedback(
        'A network error occurred while submitting your enquiry. Please try again shortly.'
      )
    }
  }

  const isSubmitting = status === 'submitting'

  return (
    <Layout>
      <SeoHead
        title="Contact Us | Anuadi Technologies"
        description="Contact Anuadi Technologies LLP to deploy and manage card-access digital lockers for your workplace across India and Southeast Asia."
      />

      {/* Deep Blue Header */}
      <section className="bg-[#0056A6] border-b-4 border-[#C99A2E]">
        <div className="site-container py-16 md:py-20">
          <p className="font-display text-[0.72rem] font-bold tracking-[0.12em] uppercase text-white/80">
            Contact Us
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[2.3rem] font-extrabold leading-[1.1] text-white sm:text-[3rem]">
            Let’s Build Smarter Workplace Infrastructure<span className="text-[#D4A42B]">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[1rem] leading-[1.68] text-white/90">
            Connect with {siteConfig.name} regarding smart digital locker deployments, regional
            coordination, or official capability documentation.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-[#F5F8FB]">
        <div className="site-container py-16 md:py-22">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Direct Info */}
            <Reveal className="lg:col-span-5">
              <div className="border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-white p-8">
                <p className="eyebrow">Direct Information</p>
                <p className="mt-2.5 text-[0.875rem] leading-relaxed text-[#64748B]">
                  Reach out directly using the corporate contact details below.
                </p>

                <div className="mt-8 space-y-6 divide-y divide-[#EAF0F6]">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#EAF4FC] text-[#0056A6]">
                      <Mail className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-display text-[0.75rem] font-bold tracking-[0.08em] uppercase text-[#64748B]">
                        Email
                      </p>
                      <p className="mt-1 font-display text-[0.95rem] font-bold text-[#112233]">
                        {siteConfig.contact.email}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#EAF4FC] text-[#0056A6]">
                      <Phone className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-display text-[0.75rem] font-bold tracking-[0.08em] uppercase text-[#64748B]">
                        Telephone
                      </p>
                      <p className="mt-1 font-display text-[0.95rem] font-bold text-[#112233]">
                        {siteConfig.contact.phone}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#EAF4FC] text-[#0056A6]">
                      <MapPin className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-display text-[0.75rem] font-bold tracking-[0.08em] uppercase text-[#64748B]">
                        Registered Office
                      </p>
                      <p className="mt-1 text-[0.9rem] leading-relaxed font-semibold text-[#112233]">
                        {siteConfig.contact.addressLine1}
                        <br />
                        {siteConfig.contact.addressLine2}
                        <br />
                        {siteConfig.contact.addressCountry}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F5F8FB] text-[#0056A6]">
                      <Clock className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-display text-[0.75rem] font-bold tracking-[0.08em] uppercase text-[#64748B]">
                        Business Hours
                      </p>
                      <p className="mt-1 text-[0.9rem] text-[#3E5163]">
                        {siteConfig.contact.hours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Enquiry Form */}
            <Reveal delay={0.06} className="lg:col-span-7">
              <div className="border border-[#DCE5EE] border-t-4 border-t-[#C99A2E] bg-white p-8 md:p-10">
                <p className="eyebrow">Enquiry Form</p>
                <h2 className="mt-2 font-display text-[1.75rem] font-extrabold text-[#112233]">
                  Send an Enquiry
                </h2>

                {status === 'success' && (
                  <div
                    role="status"
                    className="mt-6 flex items-start gap-3 border border-[#0056A6] bg-[#EAF4FC] p-4"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0056A6]"
                      strokeWidth={2}
                    />
                    <p className="text-[0.875rem] leading-relaxed text-[#112233]">{feedback}</p>
                  </div>
                )}

                {status === 'error' && feedback && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 border border-[#C99A2E] bg-[#FDF8EC] p-4"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7116]"
                      strokeWidth={2}
                    />
                    <p className="text-[0.875rem] leading-relaxed text-[#112233]">{feedback}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                  {/* Hidden honeypot field for basic spam protection */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        disabled={isSubmitting}
                        value={formData.name}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.name)}
                        placeholder="Your full name"
                        className={`mt-2 w-full border bg-white px-4 py-3 text-[0.92rem] text-[#112233] placeholder:text-[#94A3B8] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB] ${
                          errors.name ? 'border-[#C99A2E]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-[0.78rem] font-medium text-[#9A7116]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="company"
                        className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                      >
                        Company / Organisation
                      </label>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        disabled={isSubmitting}
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Organisation name"
                        className="mt-2 w-full border border-[#CBD5E1] bg-white px-4 py-3 text-[0.92rem] text-[#112233] placeholder:text-[#94A3B8] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="email"
                        className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                      >
                        Work Email *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        disabled={isSubmitting}
                        value={formData.email}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="name@company.com"
                        className={`mt-2 w-full border bg-white px-4 py-3 text-[0.92rem] text-[#112233] placeholder:text-[#94A3B8] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB] ${
                          errors.email ? 'border-[#C99A2E]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-[0.78rem] font-medium text-[#9A7116]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        disabled={isSubmitting}
                        value={formData.phone}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="+91 98765 43210"
                        className={`mt-2 w-full border bg-white px-4 py-3 text-[0.92rem] text-[#112233] placeholder:text-[#94A3B8] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB] ${
                          errors.phone ? 'border-[#C99A2E]' : 'border-[#CBD5E1]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-[0.78rem] font-medium text-[#9A7116]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="region"
                      className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                    >
                      Region of Interest
                    </label>
                    <select
                      id="region"
                      name="region"
                      disabled={isSubmitting}
                      value={formData.region}
                      onChange={handleChange}
                      className="mt-2 w-full border border-[#CBD5E1] bg-white px-4 py-3 text-[0.92rem] text-[#112233] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB]"
                    >
                      <option value="India">India (Domestic)</option>
                      <option value="Malaysia">Malaysia</option>
                      <option value="Indonesia">Indonesia</option>
                      <option value="Multi-Region">Multi-Region / General</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block font-display text-[0.75rem] font-bold tracking-[0.06em] uppercase text-[#3E5163]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      disabled={isSubmitting}
                      value={formData.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.message)}
                      placeholder="Briefly describe your enquiry..."
                      className={`mt-2 w-full border bg-white px-4 py-3 text-[0.92rem] text-[#112233] placeholder:text-[#94A3B8] transition-colors focus:border-[#0056A6] focus:outline-none disabled:bg-[#F5F8FB] resize-y ${
                        errors.message ? 'border-[#C99A2E]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-[0.78rem] font-medium text-[#9A7116]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 rounded-[3px] bg-[#0056A6] px-8 py-3.5 font-display text-[0.875rem] font-bold text-white transition-colors hover:bg-[#004382] disabled:cursor-not-allowed disabled:opacity-75"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.25} />}
                      <span>{isSubmitting ? 'Sending Enquiry...' : 'Send Enquiry'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </Layout>
  )
}
