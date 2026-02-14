'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NumberTicker } from '@/components/magicui/number-ticker'
import { FadeIn } from '@/components/landing/motion'
import { InfoGalleryCard } from '@/components/info/info-gallery-card'
import { LottieLoader } from '@/components/info/lottie-loader'
import emptyStateData from '@/public/lottie/empty-state.json'
import type { InfographicItem } from '@/lib/schemas/infographic'

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'market-move', label: 'Market Move' },
  { value: 'risk-analysis', label: 'Risk Analysis' },
  { value: 'weekly-summary', label: 'Weekly Summary' },
  { value: 'pattern-spotlight', label: 'Pattern Spotlight' },
  { value: 'behavioural-insight', label: 'Behavioural Insight' },
] as const

interface InfoGalleryProps {
  gallery: InfographicItem[]
  imageLoadingStates: Record<string, boolean>
  imageErrors: Record<string, boolean>
  onImageLoad: (id: string) => void
  onImageError: (id: string, url: string) => void
  onRetry: (id: string) => void
  onDownload: (url: string, type: string) => void
  onShareLinkedIn: (url: string, type: string) => void
  onShareX: (url: string, type: string) => void
  onOpenImage: (url: string) => void
}

export function InfoGallery({
  gallery,
  imageLoadingStates,
  imageErrors,
  onImageLoad,
  onImageError,
  onRetry,
  onDownload,
  onShareLinkedIn,
  onShareX,
  onOpenImage,
}: InfoGalleryProps) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [columns, setColumns] = useState(3)

  // Responsive columns
  useEffect(() => {
    const updateColumns = () => {
      if (window.innerWidth < 640) setColumns(1)
      else if (window.innerWidth < 1024) setColumns(2)
      else setColumns(3)
    }
    updateColumns()
    window.addEventListener('resize', updateColumns)
    return () => window.removeEventListener('resize', updateColumns)
  }, [])

  const filteredGallery = useMemo(() => {
    if (activeFilter === 'all') return gallery
    return gallery.filter((ig) => ig.type === activeFilter)
  }, [gallery, activeFilter])

  // Distribute items into columns for masonry
  const columnItems = useMemo(() => {
    const cols: InfographicItem[][] = Array.from({ length: columns }, () => [])
    filteredGallery.forEach((item, i) => {
      cols[i % columns].push(item)
    })
    return cols
  }, [filteredGallery, columns])

  return (
    <section>
      {/* Section header */}
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Recent Infographics
              {gallery.length > 0 && (
                <span className="text-base font-normal text-muted-foreground">
                  (<NumberTicker value={gallery.length} />)
                </span>
              )}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Your AI-generated visual insights
            </p>
          </div>
        </div>
      </FadeIn>

      {/* Filter pills */}
      {gallery.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTER_OPTIONS.map((filter) => {
            const isActive = activeFilter === filter.value
            return (
              <motion.button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                whileTap={{ scale: 0.95 }}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="gallery-filter"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{filter.label}</span>
              </motion.button>
            )
          })}
        </div>
      )}

      {/* Gallery content */}
      {filteredGallery.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center py-16"
        >
          <LottieLoader
            animationData={emptyStateData}
            style={{ width: 180, height: 180 }}
          />
          <p className="text-muted-foreground mt-4">
            {gallery.length === 0
              ? 'No infographics yet.'
              : 'No results for this filter.'}
          </p>
          {gallery.length === 0 && (
            <p className="mt-1 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-medium">
              Create your first one above
            </p>
          )}
        </motion.div>
      ) : (
        <div className="flex gap-6">
          <AnimatePresence mode="popLayout">
            {columnItems.map((col, colIndex) => (
              <div key={colIndex} className="flex-1 flex flex-col gap-6">
                {col.map((ig, itemIndex) => {
                  if (!ig || !ig.id || !ig.image_url) return null
                  const globalIndex = itemIndex * columns + colIndex

                  return (
                    <InfoGalleryCard
                      key={ig.id}
                      infographic={ig}
                      isLoading={imageLoadingStates[ig.id] ?? false}
                      hasError={imageErrors[ig.id] ?? false}
                      onLoad={onImageLoad}
                      onError={onImageError}
                      onRetry={onRetry}
                      onDownload={onDownload}
                      onShareLinkedIn={onShareLinkedIn}
                      onShareX={onShareX}
                      onOpen={onOpenImage}
                      index={globalIndex}
                    />
                  )
                })}
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  )
}
