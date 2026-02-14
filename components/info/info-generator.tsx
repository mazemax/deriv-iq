'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart3, Flame, Calendar, Search, Brain, Sparkles, Wand2 } from 'lucide-react'
import { MagicCard } from '@/components/magicui/magic-card'
import { BorderBeam } from '@/components/magicui/border-beam'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import { Progress } from '@/components/ui/progress'
import { LottieLoader } from '@/components/info/lottie-loader'
import aiProcessingData from '@/public/lottie/ai-processing.json'

const INFOGRAPHIC_TYPES = [
  { value: 'market-move', label: 'Market Move', description: 'Explain a price movement', icon: BarChart3 },
  { value: 'risk-analysis', label: 'Risk Analysis', description: 'Portfolio risk heat map', icon: Flame },
  { value: 'weekly-summary', label: 'Weekly Summary', description: "Week's notable moves", icon: Calendar },
  { value: 'pattern-spotlight', label: 'Pattern Spotlight', description: 'Technical pattern viz', icon: Search },
  { value: 'behavioural-insight', label: 'Behavioural Insight', description: 'Trading habits', icon: Brain },
] as const

const GENERATION_STEPS = [
  'Fetching market data...',
  'Analyzing with AI...',
  'Generating infographic...',
]

interface InfoGeneratorProps {
  query: string
  setQuery: (query: string) => void
  selectedType: string
  setSelectedType: (type: string) => void
  generating: boolean
  onGenerate: () => void
  error: string | null
}

export function InfoGenerator({
  query,
  setQuery,
  selectedType,
  setSelectedType,
  generating,
  onGenerate,
  error,
}: InfoGeneratorProps) {
  const [generationStep, setGenerationStep] = useState(0)
  const [progress, setProgress] = useState(0)

  // Simulated progress during generation
  useEffect(() => {
    if (!generating) {
      setGenerationStep(0)
      setProgress(0)
      return
    }

    setProgress(5)
    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => {
        if (prev < GENERATION_STEPS.length - 1) return prev + 1
        return prev
      })
    }, 8000)

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        return prev + Math.random() * 3
      })
    }, 500)

    return () => {
      clearInterval(stepInterval)
      clearInterval(progressInterval)
    }
  }, [generating])

  return (
    <MagicCard className="p-6 relative">
      <BorderBeam />

      {/* Loading overlay */}
      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-background/80 backdrop-blur-sm"
          >
            <LottieLoader
              animationData={aiProcessingData}
              style={{ width: 150, height: 150 }}
            />
            <div className="mt-4 w-64 space-y-3">
              <Progress value={progress} className="h-1.5" />
              <div className="flex flex-col items-center gap-1">
                {GENERATION_STEPS.map((step, i) => (
                  <motion.p
                    key={step}
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: i <= generationStep ? 1 : 0.3,
                    }}
                    className={`text-xs ${
                      i === generationStep
                        ? 'text-primary font-medium'
                        : i < generationStep
                          ? 'text-muted-foreground line-through'
                          : 'text-muted-foreground'
                    }`}
                  >
                    {step}
                  </motion.p>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <h2 className="text-xl font-semibold mb-4">Create Infographic</h2>

      {/* Type selector - grid of cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-5">
        {INFOGRAPHIC_TYPES.map((t) => {
          const Icon = t.icon
          const isSelected = selectedType === t.value

          return (
            <motion.button
              key={t.value}
              onClick={() => setSelectedType(t.value)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-colors ${
                isSelected
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border/50 bg-card hover:border-primary/30'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="type-indicator"
                  className="absolute inset-0 rounded-xl border-2 border-primary"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                />
              )}
              <Icon className={`h-5 w-5 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="text-xs font-medium leading-tight">{t.label}</span>
              <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">
                {t.description}
              </span>
            </motion.button>
          )
        })}
      </div>

      {/* Enhanced input area */}
      <div className="flex gap-3">
        <div className="relative flex-1 group">
          <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Show me EUR/USD movement after NFP release..."
            className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
            onKeyDown={(e) => e.key === 'Enter' && onGenerate()}
            disabled={generating}
          />
        </div>
        <ShimmerButton
          onClick={onGenerate}
          disabled={generating || !query.trim()}
          className="px-6 py-3 gap-2"
        >
          <Wand2 className="h-4 w-4" />
          <span>{generating ? 'Generating...' : 'Generate'}</span>
        </ShimmerButton>
      </div>

      {/* Error display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-3 bg-destructive/10 text-destructive rounded-xl text-sm"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </MagicCard>
  )
}
