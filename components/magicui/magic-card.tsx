'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface MagicCardProps {
  children: React.ReactNode
  className?: string
}

export function MagicCard({ children, className }: MagicCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'relative overflow-hidden rounded-xl border bg-card p-6 shadow-lg',
        'before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-br before:from-primary/10 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 before:pointer-events-none hover:before:opacity-100',
        className
      )}
    >
      {children}
    </motion.div>
  )
}
