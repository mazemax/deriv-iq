'use client'

import { Particles } from '@/components/magicui/particles'

export function DashboardParticles() {
  return (
    <Particles
      className="fixed inset-0 z-0 opacity-40"
      quantity={40}
      color="var(--primary)"
      size={1.0}
      speed={0.2}
      staticity={60}
      vy={-0.05}
    />
  )
}
