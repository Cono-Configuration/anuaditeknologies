import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, ChevronDown, MapPin } from 'lucide-react'
import { Layout } from '../components/Layout'
import { SeoHead } from '../components/SeoHead'
import { BrandLogo } from '../components/BrandLogo'
import { EnterpriseLogoStrip } from '../components/EnterpriseLogoStrip'
import { projects } from '../data/projects'
import lockerPosterUrl from '../assets/locker-poster.webp'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
}

const HeroLocker3D = lazy(() =>
  import('../components/HeroLocker3D').then((m) => ({ default: m.HeroLocker3D }))
)

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

function LockerPoster({ fadingOut }) {
  return (
    <div
      data-locker-poster-wrap
      className={`pointer-events-none absolute bottom-[148px] left-1/2 z-[12] h-[56%] w-[min(84%,320px)] -translate-x-1/2 [container-type:size] transition-opacity duration-200 delay-100 ease-out md:bottom-0 md:h-[67%] md:w-[clamp(440px,36vw,520px)] ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <img
        data-locker-poster
        src={lockerPosterUrl}
        alt="Anuadi digital locker"
        width={750}
        height={600}
        decoding="sync"
        fetchPriority="high"
        className="pointer-events-none absolute bottom-[45%] left-1/2 h-auto max-w-none -translate-x-1/2 translate-y-1/2 select-none w-[calc(min(66cqw,68cqh*1.902/2.017)/0.66528)] md:bottom-[53%] md:w-[calc(min(66cqw,60cqh*1.902/2.017)/0.66528)]"
      />
    </div>
  )
}

const solutions = [
  {
    id: 'sol-1',
    title: 'Digital Locker Solutions',
    description:
      'Modular intelligent locker banks built for contemporary enterprise workplaces and daily operational reliability.',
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
  const stageRef = useRef(null)
  const heroLayerRef = useRef(null)
  const heroTextRef = useRef(null)
  const heroArchRef = useRef(null)
  const heroBtnsRef = useRef(null)
  const scrollArrowRef = useRef(null)
  const scrollTriggerRef = useRef(null)
  const section2Ref = useRef(null)
  const lockerRef = useRef(null)
  const [isClient, setIsClient] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)
  const [posterHidden, setPosterHidden] = useState(false)

  const handleWebGLFail = useCallback(() => {
    setCanvasReady(false)
    setPosterHidden(false)
    setWebglUnavailable(true)
  }, [])

  const handleFirstFrame = useCallback(() => {
    setCanvasReady(true)
  }, [])

  useEffect(() => {
    if (!canvasReady) return
    const timer = setTimeout(() => setPosterHidden(true), 320)
    return () => clearTimeout(timer)
  }, [canvasReady])

  useEffect(() => {
    setIsClient(true)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(motionQuery.matches)
    const onChange = (e) => setPrefersReducedMotion(e.matches)
    motionQuery.addEventListener?.('change', onChange)
    return () => motionQuery.removeEventListener?.('change', onChange)
  }, [])

  const isPinnedMode = !webglUnavailable && !prefersReducedMotion

  const handleScrollDown = useCallback(() => {
    const st = scrollTriggerRef.current
    const sec2El = section2Ref.current
    const targetY = st
      ? Math.round(st.end)
      : sec2El
        ? Math.round(sec2El.getBoundingClientRect().top + window.scrollY - 82)
        : window.innerHeight

    if (prefersReducedMotion) {
      window.scrollTo({ top: targetY, behavior: 'auto' })
      return
    }

    const lenis = window.lenis || document.lenis
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetY, {
        duration: 3,
        easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
      })
      return
    }

    const startY = window.scrollY
    const distance = targetY - startY
    if (Math.abs(distance) < 2) return

    const duration = 3000
    const startTime = performance.now()
    let rafId = null
    let cancelled = false

    const cancelAutoScroll = () => {
      cancelled = true
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      cleanupListeners()
    }

    const onKeyDown = (e) => {
      if (
        ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'Home', 'End'].includes(
          e.key
        )
      ) {
        cancelAutoScroll()
      }
    }

    const cleanupListeners = () => {
      window.removeEventListener('wheel', cancelAutoScroll)
      window.removeEventListener('touchstart', cancelAutoScroll)
      window.removeEventListener('touchmove', cancelAutoScroll)
      window.removeEventListener('pointerdown', cancelAutoScroll)
      window.removeEventListener('keydown', onKeyDown)
    }

    window.addEventListener('wheel', cancelAutoScroll, { passive: true })
    window.addEventListener('touchstart', cancelAutoScroll, { passive: true })
    window.addEventListener('touchmove', cancelAutoScroll, { passive: true })
    window.addEventListener('pointerdown', cancelAutoScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)

    const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

    const step = (now) => {
      if (cancelled) return
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      window.scrollTo({
        top: startY + distance * easeInOutQuad(progress),
        behavior: 'instant',
      })
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        cleanupListeners()
      }
    }

    rafId = requestAnimationFrame(step)
  }, [prefersReducedMotion])

  useEffect(() => {
    if (!isPinnedMode) return
    const stageEl = stageRef.current
    const heroLayerEl = heroLayerRef.current
    const textEl = heroTextRef.current
    const archEl = heroArchRef.current
    const btnsEl = heroBtnsRef.current
    const arrowEl = scrollArrowRef.current
    const sec2El = section2Ref.current
    if (!stageEl || !heroLayerEl || !textEl || !archEl || !btnsEl || !sec2El) return

    const headItems = sec2El.querySelectorAll('[data-sec2-head]')
    const cardItems = sec2El.querySelectorAll('[data-sec2-card]')
    const allSec2Items = sec2El.querySelectorAll('[data-sec2-head], [data-sec2-card]')

    const mm = gsap.matchMedia()

    // Desktop (>= 768px): single pinned stage containing BOTH Hero and Section 2
    mm.add('(min-width: 768px)', () => {
      gsap.set(heroLayerEl, { opacity: 1, pointerEvents: 'auto' })
      gsap.set(textEl, { opacity: 1, y: 0 })
      gsap.set(archEl, { opacity: 1 })
      gsap.set(btnsEl, { opacity: 1 })
      if (arrowEl) gsap.set(arrowEl, { opacity: 1, pointerEvents: 'auto' })
      gsap.set(allSec2Items, { opacity: 0, y: 24 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 82px',
          end: '+=180%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            lockerRef.current?.setScrollProgress(p)
            heroLayerEl.style.pointerEvents = p < 0.25 ? 'auto' : 'none'
            if (arrowEl) {
              arrowEl.style.pointerEvents = p < 0.03 ? 'auto' : 'none'
            }
          },
          onLeaveBack: () => {
            lockerRef.current?.setScrollProgress(0)
            heroLayerEl.style.pointerEvents = 'auto'
            if (arrowEl) {
              arrowEl.style.pointerEvents = 'auto'
            }
          },
        },
      })
      scrollTriggerRef.current = tl.scrollTrigger

      // Fade out scroll-down arrow as soon as scrolling starts; bring back at top
      if (arrowEl) {
        tl.to(
          arrowEl,
          { opacity: 0, ease: 'power1.out', duration: 0.06 },
          0
        )
      }

      // 0.00-0.24: fade out headline, navy arch, and both pill buttons before the door opens
      tl.to(
        textEl,
        { opacity: 0, y: -28, ease: 'power2.out', duration: 0.22 },
        0
      )
      tl.to(
        [archEl, btnsEl],
        { opacity: 0, ease: 'power2.out', duration: 0.2 },
        0
      )

      // 0.72-0.88: crossfade hero canvas straight into Section 2 (no blank white screen)
      tl.to(
        heroLayerEl,
        { opacity: 0, ease: 'power1.inOut', duration: 0.16 },
        0.72
      )

      // 0.70-0.86: heading & copy rise in so they are already clearly visible at ~80%
      tl.to(
        headItems,
        { opacity: 1, y: 0, ease: 'power2.out', duration: 0.12, stagger: 0.025 },
        0.7
      )

      // 0.80-1.00: partnership cards stagger in and finish right as the pin releases at 100%
      tl.to(
        cardItems,
        { opacity: 1, y: 0, ease: 'power2.out', duration: 0.14, stagger: 0.06 },
        0.8
      )

      tl.to({}, { duration: 0 }, 1)

      return () => {
        scrollTriggerRef.current = null
        tl.kill()
        lockerRef.current?.setScrollProgress(0)
        gsap.set(
          [heroLayerEl, textEl, archEl, btnsEl, arrowEl, allSec2Items].filter(Boolean),
          { clearProps: 'opacity,transform,pointerEvents' }
        )
      }
    })

    // Mobile (< 768px): 150vh pin — fade arch/buttons/headline/arrow, tap card, open door, zoom white & crossfade
    mm.add('(max-width: 767px)', () => {
      gsap.set(heroLayerEl, { opacity: 1, pointerEvents: 'auto' })
      gsap.set(textEl, { opacity: 1, y: 0 })
      gsap.set(archEl, { opacity: 1 })
      gsap.set(btnsEl, { opacity: 1 })
      if (arrowEl) gsap.set(arrowEl, { opacity: 1, pointerEvents: 'auto' })
      gsap.set(allSec2Items, { opacity: 0, y: 20 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageEl,
          start: 'top 82px',
          end: '+=150%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            lockerRef.current?.setScrollProgress(p)
            heroLayerEl.style.pointerEvents = p < 0.2 ? 'auto' : 'none'
            if (arrowEl) {
              arrowEl.style.pointerEvents = p < 0.03 ? 'auto' : 'none'
            }
          },
          onLeaveBack: () => {
            lockerRef.current?.setScrollProgress(0)
            heroLayerEl.style.pointerEvents = 'auto'
            if (arrowEl) {
              arrowEl.style.pointerEvents = 'auto'
            }
          },
        },
      })
      scrollTriggerRef.current = tl.scrollTrigger

      if (arrowEl) {
        tl.to(
          arrowEl,
          { opacity: 0, ease: 'power1.out', duration: 0.06 },
          0
        )
      }

      tl.to(
        textEl,
        { opacity: 0, y: -22, ease: 'power2.out', duration: 0.22 },
        0
      )
      tl.to(
        [archEl, btnsEl],
        { opacity: 0, ease: 'power2.out', duration: 0.18 },
        0
      )
      tl.to(
        heroLayerEl,
        { opacity: 0, ease: 'power1.inOut', duration: 0.22 },
        0.7
      )
      tl.to(
        headItems,
        { opacity: 1, y: 0, ease: 'power2.out', duration: 0.16, stagger: 0.03 },
        0.68
      )
      tl.to(
        cardItems,
        { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18, stagger: 0.05 },
        0.8
      )
      tl.to({}, { duration: 0 }, 1)

      return () => {
        scrollTriggerRef.current = null
        tl.kill()
        lockerRef.current?.setScrollProgress(0)
        gsap.set(
          [heroLayerEl, textEl, archEl, btnsEl, arrowEl, allSec2Items].filter(Boolean),
          { clearProps: 'opacity,transform,pointerEvents' }
        )
      }
    })

    ScrollTrigger.refresh()

    return () => {
      mm.revert()
    }
  }, [isPinnedMode])

  return (
    <Layout>
      <SeoHead
        title="Anuadi Teknologies | Digital Locker Services in India"
        description="Anuadi Teknologies deploys and manages card-access digital lockers for companies across India."
      />

      {/* PINNED STAGE: Section 2 sits directly behind Hero when pinned; stacks normally otherwise */}
      <div
        ref={stageRef}
        className={`relative overflow-x-clip overflow-hidden bg-[#FFFFFF] border-b border-[#DCE5EE] ${
          isPinnedMode ? 'min-h-[calc(100svh-82px)]' : 'flex flex-col-reverse'
        }`}
      >
        {/* 2. ABOUT ANUADI & OUR PARTNERSHIP (normal-flow base layer — no jump when pin releases) */}
        <section
          ref={section2Ref}
          className="relative z-10 flex min-h-[calc(100svh-82px)] items-start bg-[#FFFFFF] py-10 md:items-center md:py-14 lg:py-16"
        >
          <div className="site-container w-full">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-14">
              {/* Editorial Overview */}
              <div className="lg:col-span-6">
                <p data-sec2-head className="eyebrow">About Anuadi &amp; Our Partnership</p>
                <h2
                  data-sec2-head
                  className="mt-3 font-display text-[1.9rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#112233] sm:text-[2.25rem] lg:text-[2.4rem]"
                >
                  Enterprise Delivery Backed by Proven Technology
                  <span className="text-[#D4A42B]">.</span>
                </h2>
                <p data-sec2-head className="mt-4 text-[0.98rem] leading-[1.68] text-[#3E5163]">
                  <strong>ANUADI TECHNOLOGIES LLP</strong> deploys and manages card-access digital
                  lockers for companies across India and Southeast Asia, partnering with workplace
                  and facility teams for seamless daily operations.
                </p>
                <p data-sec2-head className="mt-3.5 text-[0.95rem] leading-[1.68] text-[#4A5B6B]">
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
                <div data-sec2-head className="mt-6">
                  <Link to="/about" className="brand-link">
                    <span>More About Us</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
                  </Link>
                </div>
              </div>

              {/* Distinct Partnership Role Panel */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
                  {/* ANUADI Role */}
                  <div
                    data-sec2-card
                    className="flex flex-col border border-[#DCE5EE] border-t-4 border-t-[#0056A6] bg-[#F5F8FB] p-6 lg:p-7"
                  >
                    <div className="flex h-11 items-center">
                      <BrandLogo className="h-10 w-auto" />
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#DCE5EE] flex-1">
                      <p className="font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#0056A6]">
                        ANUADI TECHNOLOGIES LLP
                      </p>
                      <h3 className="mt-2 font-display text-[1.1rem] font-bold leading-snug text-[#112233]">
                        Business and Implementation Partner
                      </h3>
                      <p className="mt-2 text-[0.875rem] leading-relaxed text-[#4A5B6B]">
                        Client engagement, deployment coordination, and workplace implementation
                        across enterprise sites.
                      </p>
                    </div>
                  </div>

                  {/* VECOS Role */}
                  <div
                    data-sec2-card
                    className="flex flex-col border border-[#DCE5EE] border-t-4 border-t-[#C99A2E] bg-white p-6 lg:p-7"
                  >
                    <a
                      href="https://www.vecos.com/en/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Visit official VECOS website"
                      className="flex h-11 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056A6]"
                    >
                      <img
                        src="/images/vecos-logo.svg"
                        alt="VECOS logo"
                        className="h-7 w-auto max-w-[148px] object-contain"
                      />
                    </a>
                    <div className="mt-5 pt-4 border-t border-[#DCE5EE] flex-1 flex flex-col">
                      <p className="font-display text-[0.72rem] font-bold tracking-[0.1em] uppercase text-[#C99A2E]">
                        VECOS
                      </p>
                      <h3 className="mt-2 font-display text-[1.1rem] font-bold leading-snug text-[#112233]">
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

        {/* 1. HERO SECTION */}
        <section
          ref={heroLayerRef}
          className={`flex flex-col items-center justify-between overflow-hidden bg-[#EAF4FC] ${
            isPinnedMode
              ? 'absolute top-0 inset-x-0 z-20 h-[calc(100svh-82px)]'
              : 'relative z-20 min-h-[calc(100svh-82px)]'
          }`}
        >
          {/* Single centered wrapper (left: 50%, translateX(-50%)) holding both arch and 3D canvas */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-full -translate-x-1/2">
            {/* Navy blue arch centered inside wrapper */}
            <div
              ref={heroArchRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[148px] left-1/2 z-0 h-[56%] w-[min(84%,320px)] -translate-x-1/2 rounded-t-full bg-[#102A4C] md:bottom-0 md:h-[67%] md:w-[clamp(440px,36vw,520px)]"
            />

            {/* Front-facing poster in initial HTML -> stays visible until WebGL Frame 1 is rendered */}
            {(!posterHidden || !isPinnedMode) && (
              <LockerPoster fadingOut={isPinnedMode && canvasReady} />
            )}

            {/* 3D Locker canvas in separate lazy chunk — fades in only after first frame */}
            {isClient && isPinnedMode && (
              <div
                data-locker-canvas-wrap
                className={`pointer-events-none absolute inset-0 z-[15] transition-opacity duration-200 ease-out ${
                  canvasReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <WebGLErrorBoundary onError={handleWebGLFail}>
                  <Suspense fallback={null}>
                    <HeroLocker3D
                      ref={lockerRef}
                      archRef={heroArchRef}
                      posterUrl={lockerPosterUrl}
                      onWebGLFail={handleWebGLFail}
                      onFirstFrame={handleFirstFrame}
                    />
                  </Suspense>
                </WebGLErrorBoundary>
              </div>
            )}
          </div>

          {/* Centered Headline at top */}
          <div
            ref={heroTextRef}
            className="relative z-20 w-full px-5 pt-5 text-center md:px-10 md:pt-12 lg:pt-14"
          >
            <h1 className="font-display text-[clamp(2rem,8.5vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#102A4C] md:text-[3rem] lg:text-[3.6rem]">
              Smart locker services
            </h1>
          </div>

          {/* Pill Buttons: equidistant from center; raised above scroll-down arrow on mobile */}
          <div
            ref={heroBtnsRef}
            className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-center gap-3 px-5 pb-[86px] md:my-auto md:grid md:grid-cols-[1fr_clamp(440px,36vw,520px)_1fr] md:items-center md:gap-0 md:px-10 md:pb-0 md:pt-16"
          >
            <div className="flex justify-center">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] w-[160px] items-center justify-center rounded-full bg-[#0056A6] px-6 py-3 font-display text-[0.9rem] font-bold text-white transition-colors duration-200 hover:bg-[#004382] md:w-[186px] md:px-8 md:py-3.5"
              >
                Get in Touch
              </Link>
            </div>

            <div aria-hidden="true" className="hidden md:block" />

            <div className="flex justify-center">
              <Link
                to="/projects"
                className="inline-flex min-h-[48px] w-[160px] items-center justify-center rounded-full bg-[#102A4C] px-6 py-3 font-display text-[0.9rem] font-bold text-white transition-colors duration-200 hover:bg-[#193A66] md:w-[186px] md:px-8 md:py-3.5"
              >
                View Projects
              </Link>
            </div>
          </div>

          {/* Small spacer on desktop so buttons sit vertically balanced flanking the locker */}
          <div aria-hidden="true" className="hidden md:block md:h-10" />

          {/* Scroll-down arrow button (bottom center, 24px above bottom edge, z-50 above arch & canvas) */}
          <div
            ref={scrollArrowRef}
            className="hero-scroll-btn-wrap pointer-events-auto absolute bottom-6 left-1/2 z-50 -translate-x-1/2"
          >
            <button
              type="button"
              onClick={handleScrollDown}
              aria-label="Scroll to next section"
              className="hero-scroll-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-[#102A4C] shadow-[0_8px_24px_rgba(16,42,76,0.22)] transition-shadow duration-200 hover:shadow-[0_10px_28px_rgba(16,42,76,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0056A6]"
            >
              <ChevronDown className="h-5 w-5 text-[#102A4C]" strokeWidth={2.5} />
            </button>
          </div>
        </section>
      </div>

      {/* CLIENT LOGO STRIP (directly below Section 2) */}
      <section className="bg-white border-b border-[#DCE5EE]">
        <div className="site-container py-12">
          <h2 className="mb-8 text-center font-display text-[1rem] font-bold tracking-[-0.01em] text-[#112233] sm:text-[1.125rem]">
            Companies we&apos;ve worked with
          </h2>
          <EnterpriseLogoStrip />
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
                    decoding="async"
                    fetchPriority="low"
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
              loading="lazy"
              decoding="async"
              fetchPriority="low"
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
            <div className="w-full px-6 py-12 sm:px-10 lg:pl-28 lg:pr-12 xl:pr-20 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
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
