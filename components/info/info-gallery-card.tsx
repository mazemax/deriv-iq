'use client'

import { motion } from 'framer-motion'
import { Download, Linkedin, Twitter, ExternalLink, RotateCw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'
import type { InfographicItem } from '@/lib/schemas/infographic'

const TYPE_COLORS: Record<string, string> = {
  'market-move': 'bg-blue-500',
  'risk-analysis': 'bg-orange-500',
  'weekly-summary': 'bg-green-500',
  'pattern-spotlight': 'bg-purple-500',
  'behavioural-insight': 'bg-pink-500',
}

interface InfoGalleryCardProps {
  infographic: InfographicItem
  isLoading: boolean
  hasError: boolean
  onLoad: (id: string) => void
  onError: (id: string, url: string) => void
  onRetry: (id: string) => void
  onDownload: (url: string, type: string) => void
  onShareLinkedIn: (url: string, type: string) => void
  onShareX: (url: string, type: string) => void
  onOpen: (url: string) => void
  index: number
}

export function InfoGalleryCard({
  infographic: ig,
  isLoading,
  hasError,
  onLoad,
  onError,
  onRetry,
  onDownload,
  onShareLinkedIn,
  onShareX,
  onOpen,
  index,
}: InfoGalleryCardProps) {
  const dotColor = TYPE_COLORS[ig.type] || 'bg-primary'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{
        rotateX: -3,
        rotateY: 3,
        scale: 1.02,
        transition: { duration: 0.3 },
      }}
      style={{ transformPerspective: 1000 }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-xl border bg-card shadow-lg">
        {/* Image container */}
        <div className="relative w-full aspect-[4/3] bg-muted overflow-hidden">
          {isLoading && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Skeleton className="absolute inset-0" />
              <div className="relative z-10 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse" />
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" />
                <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" />
              </div>
            </div>
          )}
          {hasError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-destructive/5">
              <div className="text-center p-4">
                <p className="text-sm text-muted-foreground">Failed to load</p>
                <button
                  onClick={() => onRetry(ig.id)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-card border hover:bg-muted transition-colors"
                >
                  <RotateCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            </div>
          ) : (
            <img
              key={`img-${ig.id}`}
              src={ig.image_url}
              alt={`${ig.type} infographic`}
              className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                isLoading ? 'opacity-0' : 'opacity-100'
              }`}
              loading={index < 3 ? 'eager' : 'lazy'}
              onLoad={() => onLoad(ig.id)}
              onError={() => onError(ig.id, ig.image_url)}
              referrerPolicy="no-referrer"
            />
          )}

          {/* Hover overlay with actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-3 left-3 right-3 flex gap-1.5">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => onOpen(ig.image_url)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-white bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                Open
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => onDownload(ig.image_url, ig.type)}
                className="inline-flex items-center justify-center p-1.5 text-white bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => onShareLinkedIn(ig.image_url, ig.type)}
                className="inline-flex items-center justify-center p-1.5 text-white bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
              >
                <Linkedin className="h-3.5 w-3.5" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => onShareX(ig.image_url, ig.type)}
                className="inline-flex items-center justify-center p-1.5 text-white bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
              >
                <Twitter className="h-3.5 w-3.5" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Card footer */}
        <div className="p-3">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${dotColor}`} />
            <span className="text-xs font-medium">{ig.type}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            {formatDistanceToNow(new Date(ig.created_at), { addSuffix: true })}
          </p>
        </div>
      </div>
    </motion.div>
  )
}
