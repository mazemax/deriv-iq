'use client'

import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useTransform, motion, animate } from 'framer-motion'
import { cn } from '@/lib/utils'

interface NumberTickerProps {
  value: number
  delay?: number
  decimals?: number
  direction?: 'up' | 'down'
  className?: string
  prefix?: string
  suffix?: string
}

export function NumberTicker({
  value,
  delay = 0,
  decimals = 0,
  direction = 'up',
  className,
  prefix = '',
  suffix = '',
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const motionValue = useMotionValue(direction === 'down' ? value : 0)
  const rounded = useTransform(motionValue, (latest) =>
    Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(latest.toFixed(decimals))),
  )

  useEffect(() => {
    if (!isInView) return
    const timer = setTimeout(() => {
      animate(motionValue, direction === 'down' ? 0 : value, {
        duration: 2,
        ease: [0.16, 1, 0.3, 1],
      })
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [motionValue, isInView, delay, value, direction])

  return (
    <span ref={ref} className={cn('inline-flex items-baseline tabular-nums', className)}>
      {prefix && <span>{prefix}</span>}
      <motion.span>{rounded}</motion.span>
      {suffix && <span>{suffix}</span>}
    </span>
  )
}
