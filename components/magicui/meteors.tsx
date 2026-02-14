'use client'

import { cn } from '@/lib/utils'

interface MeteorsProps {
  number?: number
  className?: string
}

export function Meteors({ number = 20, className }: MeteorsProps) {
  const meteors = Array.from({ length: number }, (_, i) => i)

  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      {meteors.map((i) => {
        const left = `${Math.random() * 100}%`
        const animationDelay = `${Math.random() * 4}s`
        const animationDuration = `${Math.random() * 3 + 2}s`
        const size = Math.random() * 1 + 0.5

        return (
          <span
            key={i}
            className="animate-meteor absolute top-0 rounded-full bg-foreground/20"
            style={{
              left,
              animationDelay,
              animationDuration,
              width: `${size}px`,
              height: `${size * 80}px`,
              boxShadow: `0 0 0 1px rgba(255,255,255,0.05), 0 0 ${size * 2}px rgba(255,255,255,0.1)`,
            }}
          />
        )
      })}
    </div>
  )
}
