'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ShimmerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  className?: string
}

export function ShimmerButton({ children, className, disabled, ...props }: ShimmerButtonProps) {
  return (
    <Button
      className={cn(
        'relative overflow-hidden',
        !disabled && 'before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:animate-shimmer',
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </Button>
  )
}
