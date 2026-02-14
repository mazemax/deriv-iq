'use client'

import { Shield, BarChart2, Heart, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'

interface PersonaCardProps {
  persona: {
    id: string
    name: string
    description: string
    sampleQuote: string
    formality: number
    data: number
    warmth: number
  }
  isSelected: boolean
  onSelect: () => void
}

const iconMap: Record<string, any> = {
  calm_analyst: Shield,
  data_nerd: BarChart2,
  trading_coach: Heart,
}

const colorMap: Record<string, string> = {
  calm_analyst: 'hsl(var(--primary))',
  data_nerd: 'hsl(var(--secondary))',
  trading_coach: 'hsl(var(--accent))',
}

export function PersonaCard({ persona, isSelected, onSelect }: PersonaCardProps) {
  const Icon = iconMap[persona.id] ?? Shield

  const attributes = [
    { label: 'Formality', value: persona.formality },
    { label: 'Data', value: persona.data },
    { label: 'Warmth', value: persona.warmth },
  ]

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'group relative flex flex-col gap-3 p-5 rounded-xl border text-left transition-all duration-200 cursor-pointer overflow-hidden',
        'before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-br before:from-primary/10 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 before:pointer-events-none hover:before:opacity-100',
        'hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/5',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'min-w-[260px] md:min-w-0',
        isSelected
          ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
          : 'border-border bg-card hover:border-muted-foreground/30'
      )}
      aria-pressed={isSelected}
      aria-describedby={`persona-desc-${persona.id}`}
    >
      {/* Selected sparkle pulse */}
      {isSelected && (
        <motion.div
          className="absolute top-4 left-4 w-1.5 h-1.5 rounded-full bg-primary"
          animate={{ scale: [1, 1.8, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="flex items-start justify-between">
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
            isSelected ? 'bg-primary/20' : 'bg-secondary'
          )}
          style={{ color: colorMap[persona.id] || 'hsl(var(--primary))' }}
        >
          <Icon className="w-5 h-5" />
        </div>
        <button
          className={cn(
            'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full transition-colors',
            'border border-border hover:border-primary/40 hover:text-primary',
            'text-muted-foreground'
          )}
          onClick={(e) => {
            e.stopPropagation()
          }}
          aria-label={`Hear voice sample for ${persona.name}`}
        >
          <Volume2 className="w-3 h-3" />
          <span>Sample</span>
        </button>
      </div>

      <div>
        <h3 className="font-semibold text-foreground text-sm">{persona.name}</h3>
        <p
          id={`persona-desc-${persona.id}`}
          className="text-xs text-muted-foreground mt-0.5"
        >
          {persona.description}
        </p>
      </div>

      <div className="text-xs text-muted-foreground/80 leading-relaxed italic border-l-2 border-border pl-3">
        &quot;{persona.sampleQuote.slice(0, 100)}...&quot;
      </div>

      {/* Animated attribute bars */}
      <div className="flex flex-col gap-1.5 mt-1">
        {attributes.map((attr) => (
          <div key={attr.label} className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider w-16 shrink-0">
              {attr.label}
            </span>
            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary/60 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${attr.value}%` }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground tabular-nums w-8 text-right shrink-0">
              {attr.value}%
            </span>
          </div>
        ))}
      </div>

      {/* Animated checkmark badge */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="absolute -top-px -right-px w-6 h-6 rounded-bl-lg rounded-tr-xl bg-primary flex items-center justify-center"
          >
            <svg
              className="w-3 h-3 text-primary-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
