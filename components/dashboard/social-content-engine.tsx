'use client'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { PERSONAS, X_MAX_LENGTH, LINKEDIN_MAX_LENGTH } from '@/lib/social-content'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, Linkedin, Sparkles, Twitter } from 'lucide-react'
import { Suspense, useState } from 'react'
import dynamic from 'next/dynamic'
import confetti from 'canvas-confetti'
import { InputCanvas } from './input-canvas'
import { PersonaCard } from './persona-card'
import { PlatformPicker } from './platform-picker'
import { Particles } from '@/components/magicui/particles'
import { DotPattern } from '@/components/magicui/dot-pattern'
import { SparklesText } from '@/components/magicui/sparkles-text'
import { BlurFade } from '@/components/magicui/blur-fade'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import emptyStateData from '@/public/lottie/empty-state.json'
import aiProcessingData from '@/public/lottie/ai-processing.json'

const LottieLoader = dynamic(
  () => import('@/components/info/lottie-loader').then((mod) => mod.LottieLoader),
  { ssr: false }
)

const SplineScene = dynamic(
  () => import('@/components/info/spline-scene').then((mod) => mod.SplineScene),
  { ssr: false, loading: () => null }
)

const X_INTENT_URL = 'https://twitter.com/intent/tweet'
const LINKEDIN_FEED_SHARE_URL = 'https://www.linkedin.com/feed/'

const SAMPLE_MARKET_ANALYSIS = `SPY +1.2% today. VIX down 8%. Tech leading; financials lagging.
ECB left rates unchanged with dovish guidance. EUR/USD dipped then recovered.
Key level at 5,400 for SPX; above could extend into options expiry.`

type PersonaResponse = {
  personaId: string
  personaName: string
  platform: 'linkedin' | 'x'
  posts: string[]
}

type Platform = 'linkedin' | 'x'

export function SocialContentEngine() {
  const [sourceContent, setSourceContent] = useState('')
  const [selectedPersona, setSelectedPersona] = useState<string>(PERSONAS[0].id)
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['linkedin', 'x'])
  const [loading, setLoading] = useState(false)
  const [responses, setResponses] = useState<PersonaResponse[]>([])
  const [error, setError] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const prefersReducedMotion = useReducedMotion()

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setResponses([])
    try {
      const res = await fetch('/api/social-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          context: sourceContent.trim(),
          personaId: selectedPersona,
          platforms: selectedPlatforms
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error ?? `Request failed (${res.status})`)
        return
      }
      const newResponses = Array.isArray(data.responses) ? data.responses : []
      setResponses(newResponses)

      if (newResponses.length > 0 && !prefersReducedMotion) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#06b6d4', '#10b981'],
          disableForReducedMotion: true,
        })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch (_) {
      setError('Copy failed')
    }
  }

  const getShareUrl = () =>
    typeof window !== 'undefined'
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_APP_URL ?? 'https://deriviq.com')

  const shareToX = (text: string) => {
    const encodedText = encodeURIComponent(text)
    window.open(
      `${X_INTENT_URL}?text=${encodedText}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  const shareToLinkedIn = (text: string) => {
    const encodedText = encodeURIComponent(
      text || 'Check out my market analysis from DerivIQ.'
    )
    const encodedUrl = encodeURIComponent(getShareUrl())
    const shareFullUrl = `${LINKEDIN_FEED_SHARE_URL}?shareActive=true&text=${encodedText}&url=${encodedUrl}`
    const width = 600
    const height = 640
    const left = Math.round((window.screen.width - width) / 2)
    const top = Math.round((window.screen.height - height) / 2)
    const popup = window.open(
      shareFullUrl,
      'linkedin-share',
      `noopener,noreferrer,width=${width},height=${height},left=${left},top=${top},scrollbars=yes`
    )
    if (!popup) {
      window.open(shareFullUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const canGenerate = sourceContent.trim().length > 20 && selectedPersona && selectedPlatforms.length > 0

  return (
    <div className="relative flex-1 flex flex-col min-h-[calc(100vh-64px)] overflow-hidden">
      {/* === Background Layers === */}
      <Particles
        className="absolute inset-0 z-0"
        quantity={40}
        color="var(--primary)"
        size={0.8}
        speed={0.15}
        staticity={80}
      />
      <DotPattern className="opacity-[0.03] z-0" />

      {/* Gradient orbs - hidden on mobile */}
      <div className="hidden md:block absolute -top-32 -left-32 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float pointer-events-none" />
      <div
        className="hidden md:block absolute -bottom-32 -right-32 w-80 h-80 bg-secondary/5 rounded-full blur-3xl animate-float pointer-events-none"
        style={{ animationDelay: '3s' }}
      />

      {/* === Content === */}
      <div className="relative z-10 flex flex-col lg:flex-row gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full flex-1">
        {/* Left: Input Canvas + Results */}
        <div className="flex-1 flex flex-col gap-5 min-w-0">
          {/* Hero heading */}
          <div>
            <BlurFade delay={0.1}>
              <SparklesText
                text="Transform Your Market Analysis"
                className="text-2xl lg:text-3xl font-bold tracking-tight"
              />
            </BlurFade>
            <BlurFade delay={0.2}>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-md">
                Paste your market note and let AI craft platform-optimized posts in seconds.
              </p>
            </BlurFade>
          </div>

          <BlurFade delay={0.3}>
            <InputCanvas value={sourceContent} onChange={setSourceContent} />
          </BlurFade>

          {!sourceContent && (
            <BlurFade delay={0.4}>
              <button
                onClick={() => setSourceContent(SAMPLE_MARKET_ANALYSIS)}
                className="text-xs text-primary/70 hover:text-primary transition-colors self-start"
              >
                Try with sample market analysis
              </button>
            </BlurFade>
          )}

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2"
            >
              {error}
            </motion.p>
          )}

          {/* Loading skeletons */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-14 w-full" />
                    <div className="flex gap-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results display */}
          <AnimatePresence>
            {responses.length > 0 && !loading && (
              <motion.div
                className="flex-1 min-h-0 flex flex-col gap-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Sparkles className="h-4 w-4" />
                  AI-Generated Drafts
                </div>
                <ScrollArea className="flex-1 rounded-md">
                  <div className="space-y-3 pr-2">
                    {responses.map((r, index) => {
                      const maxLength = r.platform === 'linkedin' ? LINKEDIN_MAX_LENGTH : X_MAX_LENGTH
                      const platformLabel = r.platform === 'linkedin' ? 'LinkedIn' : 'X'
                      const PlatformIcon = r.platform === 'linkedin' ? Linkedin : Twitter
                      const platformColor = r.platform === 'linkedin' ? 'text-[#0077b5]' : 'text-foreground'
                      const platformBg = r.platform === 'linkedin' ? 'bg-[#0077b5]/10' : 'bg-foreground/10'
                      
                      return (
                      <BlurFade key={`${r.personaId}-${r.platform}`} delay={index * 0.12}>
                        <div className="rounded-lg border border-border overflow-hidden relative before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-br before:from-primary/5 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 before:pointer-events-none hover:before:opacity-100 hover:shadow-md hover:border-primary/20 transition-all duration-200">
                          <div className="px-3 py-2 border-b border-border bg-muted/50 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">{r.personaName}</span>
                            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${platformBg} ${platformColor}`}>
                              <PlatformIcon className="h-3 w-3" />
                              {platformLabel}
                            </div>
                          </div>
                          <div className="p-3 space-y-2">
                            {r.posts.map((post, i) => {
                              const charCount = post.length
                              const isNearLimit = charCount > maxLength * 0.9
                              const isOverLimit = charCount > maxLength
                              
                              return (
                              <div
                                key={i}
                                className="flex flex-col gap-2 rounded-md bg-background/80 p-2.5 text-sm"
                              >
                                <div className="flex items-start gap-2">
                                  <div className="flex-1 min-w-0 wrap-break-word whitespace-pre-wrap">
                                    {post}
                                  </div>
                                  <div className="flex shrink-0 items-center gap-0.5">
                                    {r.platform === 'x' && (
                                      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => shareToX(post)}
                                          aria-label="Share on X"
                                          title="Share on X (Twitter)"
                                        >
                                          <Twitter className="h-4 w-4" />
                                        </Button>
                                      </motion.div>
                                    )}
                                    {r.platform === 'linkedin' && (
                                      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => shareToLinkedIn(post)}
                                          aria-label="Share on LinkedIn"
                                          title="Share on LinkedIn"
                                        >
                                          <Linkedin className="h-4 w-4" />
                                        </Button>
                                      </motion.div>
                                    )}
                                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() =>
                                          copyToClipboard(post, `${r.personaId}-${r.platform}-${i}`)
                                        }
                                        aria-label="Copy"
                                      >
                                        <AnimatePresence mode="wait">
                                          {copiedKey === `${r.personaId}-${r.platform}-${i}` ? (
                                            <motion.div
                                              key="check"
                                              initial={{ scale: 0 }}
                                              animate={{ scale: 1 }}
                                              exit={{ scale: 0 }}
                                              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                                            >
                                              <Check className="h-4 w-4 text-green-500" />
                                            </motion.div>
                                          ) : (
                                            <motion.div
                                              key="copy"
                                              initial={{ scale: 0.8, opacity: 0 }}
                                              animate={{ scale: 1, opacity: 1 }}
                                              exit={{ scale: 0, opacity: 0 }}
                                            >
                                              <Copy className="h-4 w-4" />
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </Button>
                                    </motion.div>
                                  </div>
                                </div>
                                <div className={`text-xs ${isOverLimit ? 'text-destructive font-medium' : isNearLimit ? 'text-yellow-600 dark:text-yellow-500' : 'text-muted-foreground'}`}>
                                  {charCount} / {maxLength} characters
                                </div>
                              </div>
                            )})}
                          </div>
                        </div>
                      </BlurFade>
                    )})}
                  </div>
                </ScrollArea>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty state with Lottie */}
          {responses.length === 0 && !loading && !sourceContent && (
            <BlurFade delay={0.5}>
              <div className="flex flex-col items-center justify-center py-6 sm:py-10 text-center">
                <Suspense fallback={null}>
                  <LottieLoader
                    animationData={emptyStateData}
                    style={{ width: 140, height: 140 }}
                    loop
                  />
                </Suspense>
                <p className="text-sm text-muted-foreground mt-2">
                  Your AI-generated posts will appear here
                </p>
              </div>
            </BlurFade>
          )}
        </div>

        {/* Right: Persona Chooser + Platform + Generate */}
        <div className="lg:w-[380px] md:w-[320px] flex flex-col gap-5 relative">
          {/* Spline 3D accent - desktop only */}
          <div className="hidden lg:block absolute -top-4 -right-4 w-28 h-28 opacity-[0.12] pointer-events-none overflow-hidden rounded-full">
            <Suspense fallback={null}>
              <SplineScene
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="w-full h-full"
              />
            </Suspense>
          </div>

          <BlurFade delay={0.25}>
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-foreground">AI Persona</span>
              <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 snap-x snap-mandatory">
                {PERSONAS.map((persona) => (
                  <div key={persona.id} className="snap-start">
                    <PersonaCard
                      persona={persona}
                      isSelected={selectedPersona === persona.id}
                      onSelect={() => setSelectedPersona(persona.id)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </BlurFade>

          <BlurFade delay={0.35}>
            <PlatformPicker
              selected={selectedPlatforms}
              onChange={setSelectedPlatforms}
            />
          </BlurFade>

          <BlurFade delay={0.4}>
            <div className="sticky bottom-4 z-10 lg:static">
              <ShimmerButton
                onClick={handleGenerate}
                disabled={!canGenerate || loading}
                className="w-full gap-2 text-sm font-semibold h-12"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-4 h-4" />
                    </motion.div>
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Generate Drafts
                  </div>
                )}
              </ShimmerButton>
            </div>
          </BlurFade>

          {!canGenerate && sourceContent.trim().length > 0 && sourceContent.trim().length <= 20 && (
            <p className="text-xs text-muted-foreground text-center">
              Add more content for better results (min. ~20 characters)
            </p>
          )}

          {/* Lottie loading overlay */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-background/60 backdrop-blur-sm"
              >
                <Suspense fallback={null}>
                  <LottieLoader
                    animationData={aiProcessingData}
                    style={{ width: 120, height: 120 }}
                    loop
                  />
                </Suspense>
                <p className="text-sm text-muted-foreground mt-2 animate-pulse">
                  Crafting your posts...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
