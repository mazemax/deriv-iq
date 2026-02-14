'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { MessageSquare, Sparkles, ArrowRight, X, Zap, TrendingUp, Brain } from 'lucide-react'
import { cn } from '@/lib/utils'

const TEASER_MESSAGES = [
  { text: "Ask me about any stock", icon: TrendingUp, delay: 0 },
  { text: "Get AI-powered trade ideas", icon: Zap, delay: 1 },
  { text: "Analyze your portfolio risk", icon: Brain, delay: 2 },
  { text: "Real-time market insights", icon: Sparkles, delay: 3 },
]

const TYPING_PROMPTS = [
  "What's the market outlook for tech stocks?",
  "Analyze NVDA options chain...",
  "What are the risks of my portfolio?",
  "Help me find a good swing trade...",
]

interface ChatTeaserProps {
  onStartChat: () => void
  activeTab: string
  className?: string
}

export function ChatTeaser({ onStartChat, activeTab, className }: ChatTeaserProps) {
  const [dismissed, setDismissed] = useState(false)
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(true)
  const [showTeaser, setShowTeaser] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  // Show teaser after 3 seconds if user hasn't opened chat
  useEffect(() => {
    if (activeTab === 'chat') {
      setShowTeaser(false)
      return
    }

    const hasInteracted = sessionStorage.getItem('deriviq-chat-interacted')
    if (hasInteracted) {
      setDismissed(true)
      return
    }

    const timer = setTimeout(() => {
      setShowTeaser(true)
    }, 5000)

    return () => clearTimeout(timer)
  }, [activeTab])

  // Typing animation effect
  useEffect(() => {
    if (!showTeaser || dismissed || prefersReducedMotion) return

    const prompt = TYPING_PROMPTS[currentPromptIndex]
    let charIndex = 0
    setDisplayedText('')
    setIsTyping(true)

    const typeInterval = setInterval(() => {
      if (charIndex <= prompt.length) {
        setDisplayedText(prompt.slice(0, charIndex))
        charIndex++
      } else {
        clearInterval(typeInterval)
        setIsTyping(false)
        // Wait then move to next prompt
        setTimeout(() => {
          setCurrentPromptIndex((prev) => (prev + 1) % TYPING_PROMPTS.length)
        }, 2500)
      }
    }, 50)

    return () => clearInterval(typeInterval)
  }, [showTeaser, dismissed, currentPromptIndex, prefersReducedMotion])

  const handleDismiss = useCallback(() => {
    setDismissed(true)
    setShowTeaser(false)
  }, [])

  const handleStartChat = useCallback(() => {
    sessionStorage.setItem('deriviq-chat-interacted', 'true')
    setDismissed(true)
    onStartChat()
  }, [onStartChat])

  if (dismissed || activeTab === 'chat') return null

  return (
    <AnimatePresence>
      {showTeaser && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={cn(
            "fixed bottom-20 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] md:bottom-6 md:right-6",
            className
          )}
        >
          <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-card/95 backdrop-blur-xl shadow-2xl shadow-primary/10">
            {/* Animated gradient border */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              <motion.div
                className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-secondary/30 to-primary/30"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                style={{ backgroundSize: '200% 200%' }}
              />
              <div className="absolute inset-[1px] rounded-2xl bg-card/98" />
            </div>

            {/* Dismiss button */}
            <button
              onClick={handleDismiss}
              className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-3 w-3" />
            </button>

            {/* Content */}
            <div className="relative z-[1] p-4">
              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <motion.div
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15"
                  animate={
                    prefersReducedMotion
                      ? {}
                      : { scale: [1, 1.1, 1] }
                  }
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-4 w-4 text-primary" />
                </motion.div>
                <div>
                  <p className="text-sm font-semibold text-foreground">AI Copilot is ready</p>
                  <p className="text-[10px] text-muted-foreground">Ask me anything about markets</p>
                </div>
                {/* Live indicator */}
                <span className="ml-auto flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                </span>
              </div>

              {/* Simulated chat input with typing effect */}
              <div className="mb-3 rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-xs text-muted-foreground truncate">
                    {displayedText}
                    {isTyping && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="inline-block w-[2px] h-3 bg-primary ml-0.5 align-middle"
                      />
                    )}
                  </span>
                </div>
              </div>

              {/* Feature pills */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {TEASER_MESSAGES.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/5 border border-primary/10 px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <Icon className="h-2.5 w-2.5 text-primary" />
                      {item.text}
                    </motion.span>
                  )
                })}
              </div>

              {/* CTA Button */}
              <motion.button
                onClick={handleStartChat}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <MessageSquare className="h-4 w-4" />
                Start a Conversation
                <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
