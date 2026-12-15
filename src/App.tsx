import { useCallback, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArchitecturalFrame } from './components/ArchitecturalFrame'
import { CustomCursor } from './components/CustomCursor'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { PaperGrain } from './components/PaperGrain'
import { Preloader } from './components/Preloader'
import { routes } from './data/site'
import { ExplorePage } from './pages/ExplorePage'
import { HousePage } from './pages/HousePage'
import { HomePage } from './pages/HomePage'
import { ReservePage } from './pages/ReservePage'
import { SuitesPage } from './pages/SuitesPage'

gsap.registerPlugin(ScrollTrigger)

function App() {
  const scope = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const [revealed, setRevealed] = useState(false)

  const handlePreloaderDone = useCallback(() => setRevealed(true), [])

  useGSAP(
    () => {
      if (!revealed) return

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
          gsap.from(element, {
            y: 30,
            autoAlpha: 0,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-image-reveal]').forEach((figure) => {
          const image = figure.querySelector('img')
          if (!image) return

          gsap.fromTo(
            image,
            { clipPath: 'inset(0 0 100% 0)', scale: 1.08 },
            {
              clipPath: 'inset(0 0 0% 0)',
              scale: 1,
              duration: 1.35,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: figure,
                start: 'top 85%',
                once: true,
              },
            },
          )
        })

        let cancelled = false
        document.fonts.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh()
        })

        return () => {
          cancelled = true
        }
      })

      return () => mm.revert()
    },
    { scope, dependencies: [revealed, location.pathname] },
  )

  return (
    <div
      ref={scope}
      aria-busy={!revealed}
      className="relative min-h-svh bg-limestone"
    >
      <Preloader onDone={handlePreloaderDone} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <CustomCursor />
      <ArchitecturalFrame />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20">
        <Routes>
          <Route path={routes.home} element={<HomePage start={revealed} />} />
          <Route path={routes.suites} element={<SuitesPage />} />
          <Route path={routes.explore} element={<ExplorePage />} />
          <Route path={routes.house} element={<HousePage />} />
          <Route
            path={routes.reserve}
            element={<ReservePage key={location.search} />}
          />
          <Route path="*" element={<Navigate to={routes.home} replace />} />
        </Routes>
      </main>
      <Footer />
      <PaperGrain />
    </div>
  )
}

export default App
