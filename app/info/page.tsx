'use client'

import { useState, useEffect, useCallback } from 'react'
import { InfoHero } from '@/components/info/info-hero'
import { InfoMarquee } from '@/components/info/info-marquee'
import { InfoGenerator } from '@/components/info/info-generator'
import { InfoResult } from '@/components/info/info-result'
import { InfoGallery } from '@/components/info/info-gallery'
import type { InfographicItem } from '@/lib/schemas/infographic'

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

  const fetchGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/info?limit=20')
      const data = await res.json()
      if (data.infographics && Array.isArray(data.infographics)) {
        const initialLoadingStates: Record<string, boolean> = {}
        const initialErrorStates: Record<string, boolean> = {}
        data.infographics.forEach((ig: InfographicItem) => {
          initialLoadingStates[ig.id] = true
          initialErrorStates[ig.id] = false
        })
        setImageLoadingStates(initialLoadingStates)
        setImageErrors(initialErrorStates)
        setGallery(data.infographics)
      }
    } catch (err) {
      console.error('[Gallery] Failed to fetch:', err)
    }
  }, [])

  useEffect(() => {
    fetchGallery()
  }, [fetchGallery])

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
        debug: data.debug,
      })
      fetchGallery()
    } catch {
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
    } catch {
      console.error('Download failed')
    }
  }

  const handleShareLinkedIn = (_imageUrl: string, _type: string) => {
    const url = encodeURIComponent(window.location.origin + '/info')
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'width=600,height=600')
  }

  const handleShareX = (_imageUrl: string, type: string) => {
    const text = encodeURIComponent(`Check out this ${type} infographic from Deriv IQ! ${window.location.origin}/info`)
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank', 'width=600,height=600')
  }

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url)
  }

  const handleImageLoad = (id: string) => {
    setImageLoadingStates((prev) => ({ ...prev, [id]: false }))
    setImageErrors((prev) => ({ ...prev, [id]: false }))
  }

  const handleImageError = (id: string, _url: string) => {
    setImageLoadingStates((prev) => ({ ...prev, [id]: false }))
    setImageErrors((prev) => ({ ...prev, [id]: true }))
  }

  const handleRetry = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: false }))
    setImageLoadingStates((prev) => ({ ...prev, [id]: true }))
  }

  const handleOpenImage = (url: string) => {
    window.open(url, '_blank')
  }

  return (
    <div className="min-h-screen bg-background">
      <InfoHero />
      <InfoMarquee />

      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8">
        <InfoGenerator
          query={query}
          setQuery={setQuery}
          selectedType={selectedType}
          setSelectedType={setSelectedType}
          generating={generating}
          onGenerate={handleGenerate}
          error={error}
        />

        {result && (
          <InfoResult
            result={result}
            selectedType={selectedType}
            onCopy={handleCopy}
            onDownload={handleDownload}
            onShareLinkedIn={handleShareLinkedIn}
            onShareX={handleShareX}
          />
        )}

        <InfoGallery
          gallery={gallery}
          imageLoadingStates={imageLoadingStates}
          imageErrors={imageErrors}
          onImageLoad={handleImageLoad}
          onImageError={handleImageError}
          onRetry={handleRetry}
          onDownload={handleDownload}
          onShareLinkedIn={handleShareLinkedIn}
          onShareX={handleShareX}
          onOpenImage={handleOpenImage}
        />
      </div>
    </div>
  )
}
