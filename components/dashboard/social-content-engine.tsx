'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PERSONAS, X_MAX_LENGTH } from '@/lib/social-content'
import { motion } from 'framer-motion'
import { Check, Copy, FileText, Linkedin, Share2, Sparkles, Twitter } from 'lucide-react'
import { useState } from 'react'

const X_INTENT_URL = 'https://twitter.com/intent/tweet'
const LINKEDIN_FEED_SHARE_URL = 'https://www.linkedin.com/feed/'

const SAMPLE_MARKET_ANALYSIS = `SPY +1.2% today. VIX down 8%. Tech leading; financials lagging.
ECB left rates unchanged with dovish guidance. EUR/USD dipped then recovered.
Key level at 5,400 for SPX; above could extend into options expiry.`

type PersonaResponse = {
  personaId: string
  personaName: string
  posts: string[]
}

export function SocialContentEngine() {
  const [sourceContent, setSourceContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [responses, setResponses] = useState<PersonaResponse[]>([])
  const [error, setError] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setResponses([])
    try {
      const res = await fetch('/api/social-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: sourceContent.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error ?? `Request failed (${res.status})`)
        return
      }
      setResponses(Array.isArray(data.responses) ? data.responses : [])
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

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Share2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-lg">Transform Your Market Analysis</CardTitle>
            <CardDescription>
              Paste your market note and let AI craft platform-optimized posts in seconds.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-4 min-h-0">
        {/* Source Content */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-muted-foreground">
            Source Content
          </label>
          <div className="rounded-lg border border-input min-h-[100px]">
            <textarea
              className="w-full min-h-[96px] rounded-lg bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-0 border-0 resize-none"
              placeholder="Paste your market analysis"
              value={sourceContent}
              onChange={(e) => setSourceContent(e.target.value)}
              disabled={loading}
            />
            <div className="flex items-center gap-2 px-3 pb-2 flex-wrap">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={() => setSourceContent(SAMPLE_MARKET_ANALYSIS)}
              >
                <FileText className="h-3.5 w-3.5" />
                Try with sample market analysis
              </Button>
            </div>
          </div>
        </div>

        {/* AI Persona - sample cards */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            AI Persona
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PERSONAS.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-border bg-card p-3 text-left"
              >
                <Badge variant="secondary" className="text-[10px] mb-2">
                  Sample
                </Badge>
                <h4 className="font-semibold text-sm text-foreground">{p.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                <p className="text-xs text-muted-foreground mt-2 italic line-clamp-2">
                  &ldquo;{p.sampleQuote}&rdquo;
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[10px] text-muted-foreground">
                  <span>Formality {p.formality}%</span>
                  <span>Data {p.data}%</span>
                  <span>Warmth {p.warmth}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Share links - X uses source content, LinkedIn opens site */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            Share links
          </label>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 rounded-lg border-border"
              onClick={() =>
                shareToX(
                  sourceContent.trim() || 'Check out my market analysis from DerivIQ.'
                )
              }
              aria-label="Share on X (Twitter)"
            >
              <Twitter className="h-4 w-4" />
              X (Twitter)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 rounded-lg border-border"
              onClick={() =>
                shareToLinkedIn(
                  sourceContent.trim() ||
                    'Check out my market analysis from DerivIQ.'
                )
              }
              aria-label="Share on LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </Button>
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={loading || !sourceContent.trim()}
          className="w-full gap-2"
        >
          {loading ? (
            'Generating…'
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Drafts
            </>
          )}
        </Button>

        {error && (
          <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {responses.length > 0 && (
          <motion.div
            className="flex-1 min-h-0 flex flex-col gap-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Twitter className="h-4 w-4" />
              Drafts (max {X_MAX_LENGTH} chars per tweet)
            </div>
            <ScrollArea className="flex-1 rounded-md">
              <div className="space-y-3 pr-2">
                {responses.map((r) => (
                  <div
                    key={r.personaId}
                    className="rounded-lg border border-border bg-muted/30 overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-border bg-muted/50 text-sm font-medium text-foreground">
                      {r.personaName}
                    </div>
                    <div className="p-3 space-y-2">
                      {r.posts.map((post, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 rounded-md bg-background/80 p-2.5 text-sm"
                        >
                          <div className="flex-1 min-w-0 break-words whitespace-pre-wrap">
                            {post}
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5">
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
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                copyToClipboard(post, `${r.personaId}-${i}`)
                              }
                              aria-label="Copy"
                            >
                              {copiedKey === `${r.personaId}-${i}` ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}
