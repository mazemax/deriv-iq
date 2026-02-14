'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, Download, Linkedin, Twitter } from 'lucide-react'
import { MagicCard } from '@/components/magicui/magic-card'
import { Meteors } from '@/components/magicui/meteors'
import { LottieLoader } from '@/components/info/lottie-loader'
import successCheckData from '@/public/lottie/success-check.json'

interface InfoResultProps {
  result: {
    imageUrl: string
    analysis: string
    prompt?: string
    debug?: any
  }
  selectedType: string
  onCopy: (url: string) => void
  onDownload: (url: string, type: string) => void
  onShareLinkedIn: (url: string, type: string) => void
  onShareX: (url: string, type: string) => void
}

export function InfoResult({
  result,
  selectedType,
  onCopy,
  onDownload,
  onShareLinkedIn,
  onShareX,
}: InfoResultProps) {
  const [copied, setCopied] = useState(false)
  const [showSuccess, setShowSuccess] = useState(true)

  const handleCopy = () => {
    onCopy(result.imageUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', bounce: 0.3, duration: 0.7 }}
    >
      <MagicCard className="p-6 relative overflow-hidden">
        {/* One-shot meteors on render */}
        <Meteors number={12} />

        {/* Success Lottie */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-4 right-4 z-10"
              onAnimationComplete={() => setTimeout(() => setShowSuccess(false), 2000)}
            >
              <LottieLoader
                animationData={successCheckData}
                loop={false}
                style={{ width: 60, height: 60 }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <h3 className="font-semibold mb-3 text-lg">Generated Infographic</h3>

        {/* Image with glow */}
        <div className="relative w-full max-w-2xl">
          <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 blur-lg opacity-50" />
          <div className="relative">
            {/* Type badge overlay */}
            <span className="absolute top-3 right-3 z-10 px-2.5 py-1 text-xs font-medium rounded-lg bg-background/80 backdrop-blur-sm border border-border/50 text-primary">
              {selectedType}
            </span>
            <img
              src={result.imageUrl}
              alt="Generated infographic"
              className="relative w-full rounded-xl shadow-lg"
              loading="eager"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                const errorDiv = target.nextElementSibling as HTMLElement
                if (errorDiv) errorDiv.style.display = 'flex'
              }}
            />
            <div className="hidden w-full h-64 bg-muted rounded-xl items-center justify-center text-muted-foreground">
              <div className="text-center p-4">
                <p className="text-sm">Failed to load generated image</p>
                <p className="text-xs mt-1 break-all">{result.imageUrl}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis */}
        <div className="mt-4 p-4 rounded-xl bg-card/50 border border-border/50 backdrop-blur-sm">
          <h4 className="font-medium text-sm mb-2">Analysis</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">{result.analysis}</p>
        </div>

        {/* Debug in dev only */}
        {process.env.NODE_ENV === 'development' && result.prompt && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
              Show FLUX Prompt (Debug)
            </summary>
            <pre className="mt-2 p-3 bg-muted rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
              {result.prompt}
            </pre>
          </details>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mt-4">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-card text-sm hover:bg-primary/5 transition-colors"
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Check className="h-4 w-4 text-green-500" />
                </motion.div>
              ) : (
                <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Copy className="h-4 w-4" />
                </motion.div>
              )}
            </AnimatePresence>
            {copied ? 'Copied!' : 'Copy'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onDownload(result.imageUrl, selectedType)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-card text-sm hover:bg-primary/5 transition-colors"
          >
            <Download className="h-4 w-4" />
            Download
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onShareLinkedIn(result.imageUrl, selectedType)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-card text-sm hover:bg-blue-500/10 transition-colors"
          >
            <Linkedin className="h-4 w-4" />
            LinkedIn
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onShareX(result.imageUrl, selectedType)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-card text-sm hover:bg-foreground/5 transition-colors"
          >
            <Twitter className="h-4 w-4" />
            Share
          </motion.button>
        </div>
      </MagicCard>
    </motion.div>
  )
}
