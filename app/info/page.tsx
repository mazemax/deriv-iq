'use client'

import { useState, useEffect } from 'react'
import { MagicCard } from '@/components/magicui/magic-card'
import { ShimmerButton } from '@/components/magicui/shimmer-button'
import { BlurFade } from '@/components/magicui/blur-fade'
import { SparklesText } from '@/components/magicui/sparkles-text'
import { BorderBeam } from '@/components/magicui/border-beam'
import { Skeleton } from '@/components/ui/skeleton'
import type { InfographicItem } from '@/lib/schemas/infographic'

const INFOGRAPHIC_TYPES = [
  { value: 'market-move', label: '📊 Market Move', description: 'Explain a price movement' },
  { value: 'risk-analysis', label: '🔥 Risk Analysis', description: 'Portfolio risk heat map' },
  { value: 'weekly-summary', label: '📅 Weekly Summary', description: "Week's notable moves" },
  { value: 'pattern-spotlight', label: '🔍 Pattern Spotlight', description: 'Technical pattern viz' },
  { value: 'behavioural-insight', label: '🧠 Behavioural Insight', description: 'Trading habits' },
] as const

export default function InfoPage() {
  const [query, setQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('market-move')
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<{
    imageUrl: string
    analysis: string
    prompt?: string
    debug?: any
  } | null>(null)
  const [gallery, setGallery] = useState<InfographicItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<string, boolean>>({})
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

  // Fetch existing infographics on mount
  useEffect(() => {
    fetchGallery()
  }, [])

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/info?limit=20')
      const data = await res.json()
      if (data.infographics && Array.isArray(data.infographics)) {
        console.log('[Gallery] Fetched infographics:', data.infographics.length)
        
        // Initialize loading states immediately
        const initialLoadingStates: Record<string, boolean> = {}
        const initialErrorStates: Record<string, boolean> = {}
        
        data.infographics.forEach((ig: InfographicItem, idx: number) => {
          initialLoadingStates[ig.id] = true
          initialErrorStates[ig.id] = false
          
          console.log(`[Gallery] Image ${idx}:`, {
            id: ig.id,
            type: ig.type,
            url: ig.image_url,
            urlValid: ig.image_url?.startsWith('http'),
            isSupabase: ig.image_url?.includes('supabase.co'),
            isReplicate: ig.image_url?.includes('replicate.delivery')
          })
        })
        
        setImageLoadingStates(initialLoadingStates)
        setImageErrors(initialErrorStates)
        setGallery(data.infographics)
      }
    } catch (err) {
      console.error('[Gallery] Failed to fetch gallery:', err)
    }
  }

  const handleGenerate = async () => {
    if (!query.trim()) return

    setGenerating(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, type: selectedType }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        return
      }

      setResult({ 
        imageUrl: data.imageUrl, 
        analysis: data.analysis,
        prompt: data.prompt,
        debug: data.debug
      })
      fetchGallery() // Refresh gallery
    } catch (err) {
      setError('Failed to generate infographic. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async (imageUrl: string, type: string) => {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${type}-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Download failed:', err)
      alert('Failed to download image')
    }
  }

  const handleShareLinkedIn = (imageUrl: string, type: string) => {
    const text = `Check out this ${type} infographic from Deriv IQ!`
    const url = encodeURIComponent(window.location.origin + '/info')
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
    window.open(shareUrl, '_blank', 'width=600,height=600')
  }

  const handleShareX = (imageUrl: string, type: string) => {
    const text = encodeURIComponent(`Check out this ${type} infographic from Deriv IQ! ${window.location.origin}/info`)
    const shareUrl = `https://twitter.com/intent/tweet?text=${text}`
    window.open(shareUrl, '_blank', 'width=600,height=600')
  }

  const handleImageLoad = (imageId: string) => {
    console.log(`[Gallery] Image loaded successfully: ${imageId}`)
    setImageLoadingStates(prev => ({ ...prev, [imageId]: false }))
    setImageErrors(prev => ({ ...prev, [imageId]: false }))
  }

  const handleImageError = (imageId: string, url: string) => {
    console.error(`[Gallery] Image failed to load: ${imageId}`, url)
    setImageLoadingStates(prev => ({ ...prev, [imageId]: false }))
    setImageErrors(prev => ({ ...prev, [imageId]: true }))
  }

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <header className="mb-8">
        <SparklesText text="AI Infographics" className="text-3xl font-bold" />
        <p className="text-muted-foreground mt-2">
          Generate visual market insights powered by AI — explains, never predicts.
        </p>
      </header>

      {/* Generator Panel */}
      <MagicCard className="p-6 mb-8 relative">
        <BorderBeam />
        <h2 className="text-xl font-semibold mb-4">Create Infographic</h2>

        {/* Infographic Type Selector */}
        <div className="flex flex-wrap gap-2 mb-4">
          {INFOGRAPHIC_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setSelectedType(t.value)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                selectedType === t.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Query Input */}
        <div className="flex gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Show me EUR/USD movement after NFP release..."
            className="flex-1 rounded-lg border bg-background p-3 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            disabled={generating}
          />
          <ShimmerButton onClick={handleGenerate} disabled={generating || !query.trim()}>
            {generating ? 'Generating...' : 'Generate'}
          </ShimmerButton>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-3 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
            {error}
          </div>
        )}
      </MagicCard>

      {/* Generated Result */}
      {result && (
        <BlurFade>
          <MagicCard className="p-6 mb-8">
            <h3 className="font-semibold mb-3">Generated Infographic</h3>
            <div className="relative w-full max-w-2xl">
              <img
                src={result.imageUrl}
                alt="Generated infographic"
                className="w-full rounded-lg mb-4"
                loading="eager"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  const errorDiv = target.nextElementSibling as HTMLElement
                  if (errorDiv) errorDiv.style.display = 'flex'
                }}
              />
              <div 
                className="hidden w-full h-64 bg-muted rounded-lg items-center justify-center text-muted-foreground"
              >
                <div className="text-center p-4">
                  <p className="text-sm">Failed to load generated image</p>
                  <p className="text-xs mt-1">URL: {result.imageUrl}</p>
                </div>
              </div>
            </div>
            <div className="prose prose-sm max-w-none">
              <h4 className="font-medium">Analysis</h4>
              <p className="text-muted-foreground">{result.analysis}</p>
            </div>
            
            {/* Debug: Show generated prompt */}
            {result.prompt && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  Show FLUX Prompt (Debug)
                </summary>
                <pre className="mt-2 p-3 bg-muted rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                  {result.prompt}
                </pre>
              </details>
            )}
            
            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => navigator.clipboard.writeText(result.imageUrl)}
                className="px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/80"
              >
                📋 Copy
              </button>
              <button 
                onClick={() => handleDownload(result.imageUrl, selectedType)}
                className="px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/80"
              >
                💾 Download
              </button>
              <button 
                onClick={() => handleShareLinkedIn(result.imageUrl, selectedType)}
                className="px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/80"
              >
                🔗 Share to LinkedIn
              </button>
              <button 
                onClick={() => handleShareX(result.imageUrl, selectedType)}
                className="px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/80"
              >
                🐦 Share to X
              </button>
            </div>
          </MagicCard>
        </BlurFade>
      )}

      {/* Gallery */}
      <section>
        <h2 className="text-xl font-semibold mb-4">
          Recent Infographics
          {gallery.length > 0 && (
            <span className="ml-2 text-sm text-muted-foreground">({gallery.length})</span>
          )}
        </h2>
        
        {/* Debug Info */}
        {gallery.length > 0 && (
          <details className="mb-4 text-xs text-muted-foreground">
            <summary className="cursor-pointer hover:text-foreground">Debug Info</summary>
            <pre className="mt-2 p-2 bg-muted rounded overflow-x-auto">
              {JSON.stringify(
                gallery.map(ig => ({
                  id: ig.id,
                  type: ig.type,
                  url: ig.image_url,
                  loading: imageLoadingStates[ig.id],
                  error: imageErrors[ig.id]
                })),
                null,
                2
              )}
            </pre>
          </details>
        )}
        
        {gallery.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No infographics yet. Generate your first one above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((ig, i) => {
              // Safety check
              if (!ig || !ig.id || !ig.image_url) {
                console.warn('[Gallery] Invalid infographic data:', ig)
                return null
              }

              return (
                <BlurFade key={ig.id} delay={i * 0.1}>
                  <MagicCard className="overflow-hidden">
                    <div className="relative w-full aspect-video bg-muted">
                      {imageLoadingStates[ig.id] && !imageErrors[ig.id] && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Skeleton className="absolute inset-0" />
                          <span className="relative z-10 text-xs text-muted-foreground">Loading...</span>
                        </div>
                      )}
                      {imageErrors[ig.id] ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-destructive/10 text-destructive">
                          <div className="text-center p-4">
                            <p className="text-sm font-medium">Failed to load image</p>
                            <p className="text-xs mt-1">{ig.type}</p>
                            <details className="text-xs mt-2">
                              <summary className="cursor-pointer">Show URL</summary>
                              <p className="mt-1 break-all">{ig.image_url}</p>
                            </details>
                            <button
                              onClick={() => {
                                setImageErrors(prev => ({ ...prev, [ig.id]: false }))
                                setImageLoadingStates(prev => ({ ...prev, [ig.id]: true }))
                              }}
                              className="text-xs mt-2 px-2 py-1 bg-destructive/20 rounded hover:bg-destructive/30"
                            >
                              Retry
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <img
                            key={`img-${ig.id}-${Date.now()}`}
                            src={ig.image_url}
                            alt={`${ig.type} infographic`}
                            className={`w-full h-full object-cover transition-opacity duration-300 ${
                              imageLoadingStates[ig.id] ? 'opacity-0' : 'opacity-100'
                            }`}
                            loading="eager"
                            onLoad={() => handleImageLoad(ig.id)}
                            onError={() => handleImageError(ig.id, ig.image_url)}
                            referrerPolicy="no-referrer"
                          />
                        </>
                      )}
                    </div>
                    <div className="p-4">
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {ig.type}
                      </span>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(ig.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 truncate" title={ig.image_url}>
                        URL: {ig.image_url?.includes('supabase.co') ? 'Supabase' : 'Replicate'}
                      </p>
                      <div className="flex gap-2 mt-3 flex-wrap">
                        <button 
                          onClick={() => window.open(ig.image_url, '_blank')}
                          className="text-xs px-3 py-1 bg-primary/10 text-primary rounded hover:bg-primary/20"
                        >
                          Open Image
                        </button>
                        <button 
                          onClick={() => handleDownload(ig.image_url, ig.type)}
                          className="text-xs px-3 py-1 bg-muted rounded hover:bg-muted/80"
                        >
                          Download
                        </button>
                        <button 
                          onClick={() => handleShareLinkedIn(ig.image_url, ig.type)}
                          className="text-xs px-3 py-1 bg-muted rounded hover:bg-muted/80"
                        >
                          LinkedIn
                        </button>
                        <button 
                          onClick={() => handleShareX(ig.image_url, ig.type)}
                          className="text-xs px-3 py-1 bg-muted rounded hover:bg-muted/80"
                        >
                          X
                        </button>
                      </div>
                    </div>
                  </MagicCard>
                </BlurFade>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
