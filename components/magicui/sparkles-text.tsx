'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SparklesTextProps {
  text: string
  className?: string
}

export function SparklesText({ text, className }: SparklesTextProps) {
  return (
    <motion.h1
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'relative bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent',
        className
      )}
    >
      {text}
      <motion.span
        className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-primary"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [1, 0.5, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.h1>
  )
}
