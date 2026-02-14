'use client'

import { Suspense, lazy, useState, useEffect } from 'react'
import { Particles } from '@/components/magicui/particles'
import { useReducedMotion } from 'framer-motion'

const Spline = lazy(() =>
  import('@splinetool/react-spline').then((mod) => ({ default: mod.default }))
)

const SPLINE_SCENE_URL = 'https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode'

export function DashboardParticles() {
  const prefersReducedMotion = useReducedMotion()
  const [splineLoaded, setSplineLoaded] = useState(false)
  const [splineError, setSplineError] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  if (prefersReducedMotion) return null

  return (
    <>
      {/* Particles layer - always visible */}
      <Particles
        className="fixed inset-0 z-0 opacity-40"
        quantity={isMobile ? 20 : 40}
        color="var(--primary)"
        size={1.0}
        speed={0.2}
        staticity={60}
        vy={-0.05}
      />

      {/* Spline 3D ambient layer - desktop only, loads lazily */}
      {!isMobile && !splineError && (
        <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
          <Suspense fallback={null}>
            <Spline
              scene={SPLINE_SCENE_URL}
              onLoad={() => setSplineLoaded(true)}
              onError={() => setSplineError(true)}
              style={{
                width: '100%',
                height: '100%',
                opacity: splineLoaded ? 1 : 0,
                transition: 'opacity 1.5s ease-in-out',
              }}
            />
          </Suspense>
        </div>
      )}

      {/* Ambient gradient orbs for depth */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
        <div
          className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 rounded-full opacity-[0.03] blur-3xl animate-float"
          style={{ background: 'var(--primary)' }}
        />
        <div
          className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 rounded-full opacity-[0.02] blur-3xl animate-float"
          style={{ background: 'var(--secondary)', animationDelay: '3s' }}
        />
      </div>
    </>
  )
}
