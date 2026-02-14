'use client'

import { cn } from '@/lib/utils'

interface MarqueeProps {
  children: React.ReactNode
  pauseOnHover?: boolean
  reverse?: boolean
  speed?: number
  className?: string
}

export function Marquee({
  children,
  pauseOnHover = false,
  reverse = false,
  speed = 40,
  className,
}: MarqueeProps) {
  return (
    <div
      className={cn(
        'group flex gap-4 overflow-hidden [--gap:1rem]',
        pauseOnHover && '[&:hover>div]:animation-play-state-paused',
        className,
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center gap-4',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{ animationDuration: `${speed}s` }}
      >
        {children}
      </div>
      <div
        className={cn(
          'flex shrink-0 items-center gap-4',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{ animationDuration: `${speed}s` }}
        aria-hidden
      >
        {children}
      </div>
    </div>
  )
}
