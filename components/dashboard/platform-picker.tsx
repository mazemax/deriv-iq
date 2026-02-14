'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

type Platform = 'linkedin' | 'x'

interface PlatformPickerProps {
  selected: Platform[]
  onChange: (platforms: Platform[]) => void
}

export function PlatformPicker({ selected, onChange }: PlatformPickerProps) {
  const toggle = (platform: Platform) => {
    if (selected.includes(platform)) {
      // Require at least one platform selected
      if (selected.length > 1) {
        onChange(selected.filter((p) => p !== platform))
      }
    } else {
      onChange([...selected, platform])
    }
  }

  const isLinkedIn = selected.includes('linkedin')
  const isX = selected.includes('x')

  const getHelperText = () => {
    if (isLinkedIn && isX) {
      return 'Generating optimized content for both platforms'
    } else if (isLinkedIn) {
      return 'Professional, detailed posts (up to 3,000 characters)'
    } else if (isX) {
      return 'Concise threads (280 characters per tweet)'
    }
    return ''
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-foreground">Platforms</span>
      <div className="flex items-center gap-2">
        <motion.button
          onClick={() => toggle('linkedin')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200',
            isLinkedIn
              ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/20'
              : 'border-border bg-card text-muted-foreground hover:border-muted-foreground/40 hover:bg-muted/30'
          )}
          aria-pressed={isLinkedIn}
        >
          <motion.svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            animate={isLinkedIn ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </motion.svg>
          LinkedIn
        </motion.button>
        <motion.button
          onClick={() => toggle('x')}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200',
            isX
              ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/20'
              : 'border-border bg-card text-muted-foreground hover:border-muted-foreground/40 hover:bg-muted/30'
          )}
          aria-pressed={isX}
        >
          <motion.svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            animate={isX ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </motion.svg>
          X (Twitter)
        </motion.button>
      </div>
      {selected.length > 0 && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-muted-foreground"
        >
          {getHelperText()}
        </motion.p>
      )}
    </div>
  )
}
