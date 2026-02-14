'use client'

import { X } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { BorderBeam } from '@/components/magicui/border-beam'
import { cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

interface InputCanvasProps {
  value: string
  onChange: (value: string) => void
}

export function InputCanvas({ value, onChange }: InputCanvasProps) {
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="flex flex-col gap-3 flex-1">
      <div className="flex items-center justify-between min-h-[24px]">
        {/* Label moves into floating position inside the textarea container */}
        <span className="text-sm font-medium text-foreground sr-only">Source Content</span>

        {value && (
          <div className="flex items-center gap-3 ml-auto">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={wordCount}
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-xs text-muted-foreground tabular-nums"
              >
                {wordCount} words
              </motion.span>
            </AnimatePresence>
            <button
              onClick={() => onChange('')}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              aria-label="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div
        className={cn(
          'relative flex-1 rounded-xl border-2 transition-all duration-300 overflow-hidden',
          'glass-panel',
          isFocused
            ? 'border-primary/60 shadow-lg shadow-primary/10 animate-glow-input'
            : 'border-border hover:border-muted-foreground/40'
        )}
      >
        {/* BorderBeam on focus */}
        {isFocused && <BorderBeam />}

        {/* Floating label */}
        <label
          htmlFor="source-input"
          className={cn(
            'absolute left-4 z-10 transition-all duration-200 pointer-events-none',
            value || isFocused
              ? 'top-2.5 text-xs text-primary font-medium'
              : 'top-4 text-sm text-muted-foreground'
          )}
        >
          Source Content
        </label>

        <Textarea
          id="source-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="min-h-[280px] h-full resize-none border-0 bg-transparent pt-8 pb-3 px-4 text-sm leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0"
          placeholder={isFocused || value ? '' : 'Paste your daily market note, analysis, or trading insights...'}
        />
      </div>
    </div>
  )
}
