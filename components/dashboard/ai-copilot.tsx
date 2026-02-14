'use client'

import { useState, useRef, useEffect, Suspense, lazy } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Send, Bot, User, Sparkles, ThumbsUp, ThumbsDown, Maximize2, Minimize2, Copy, Check, ArrowDown, ChevronDown, ChevronUp, MessageSquare, Zap, TrendingUp, Brain } from 'lucide-react'
import { ChatMessage } from '@/types/trading'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import dynamic from 'next/dynamic'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

const Spline = lazy(() =>
  import('@splinetool/react-spline').then((mod) => ({ default: mod.default }))
)

const SPLINE_CHAT_SCENE = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode'

const EMPTY_STATE_FEATURES = [
  { icon: TrendingUp, label: 'Market Analysis', desc: 'Real-time insights' },
  { icon: Brain, label: 'AI Strategies', desc: 'Smart trade ideas' },
  { icon: Zap, label: 'Risk Assessment', desc: 'Portfolio health' },
]

const quickSuggestions = [
  { text: "What should I trade today?", emoji: "🎯" },
  { text: "Explain options trading", emoji: "📚" },
  { text: "Analyze my portfolio risk", emoji: "⚖️" },
  { text: "Market overview", emoji: "📊" },
]

const placeholderTexts = [
  "Ask about market analysis, trade ideas, risk management...",
  "Ask about AAPL stock analysis...",
  "Analyze my portfolio risk...",
  "What's the market outlook?...",
]

interface AICopilotProps {
  initialPrompt?: string | null
  onPromptUsed?: () => void
}

export function AICopilot({ initialPrompt, onPromptUsed }: AICopilotProps = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI trading assistant. I can help you analyze markets, find opportunities, assess risks, and answer questions about derivatives trading. How can I assist you today?',
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down' | null>>({})
  const [isExpanded, setIsExpanded] = useState(false)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedMessages, setExpandedMessages] = useState<Record<string, boolean>>({})
  const [collapsedSections, setCollapsedSections] = useState<Record<string, Set<number>>>({})
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [inputFocused, setInputFocused] = useState(false)
  const [splineLoaded, setSplineLoaded] = useState(false)
  const [splineError, setSplineError] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const scrollRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Handle initial prompt from quick actions
  useEffect(() => {
    if (initialPrompt && initialPrompt !== input) {
      setInput(initialPrompt)
      // Optionally auto-send after a brief delay
      const timer = setTimeout(() => {
        if (onPromptUsed) {
          onPromptUsed()
        }
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [initialPrompt, onPromptUsed])

  // Rotate placeholder text
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderTexts.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Auto-scroll function
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }

  // Check scroll position
  const handleScroll = () => {
    if (scrollAreaRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100
      setShowScrollButton(!isNearBottom && messages.length > 3)
    }
  }

  // Scroll on new messages or content updates
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (messageText?: string) => {
    const content = messageText || input
    if (!content.trim() || loading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    // Create assistant message placeholder for streaming
    const assistantMessageId = (Date.now() + 1).toString()
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, assistantMessage])

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }

      if (!response.body) {
        throw new Error('Response body is null')
      }

      // Read the streaming response
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let accumulatedContent = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          break
        }

        // Decode the chunk and append to accumulated content
        const chunk = decoder.decode(value, { stream: true })
        accumulatedContent += chunk

        // Update the assistant message with accumulated content
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: accumulatedContent }
              : msg
          )
        )
      }

      // If no content was received, show error
      if (!accumulatedContent) {
        throw new Error('No response from AI')
      }

    } catch (error) {
      console.error('[DerivIQ] Error sending message:', error)
      
      // Update the assistant message with error
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: 'I apologize, but I encountered an error. Please try again.',
              }
            : msg
        )
      )
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFeedback = (messageId: string, type: 'up' | 'down') => {
    setFeedback((prev) => ({
      ...prev,
      [messageId]: prev[messageId] === type ? null : type,
    }))
  }

  const handleCopy = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedId(messageId)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const toggleMessageExpansion = (messageId: string) => {
    setExpandedMessages((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }))
  }

  const toggleSection = (messageId: string, sectionIndex: number) => {
    setCollapsedSections((prev) => {
      const messageSections = new Set(prev[messageId] || [])
      if (messageSections.has(sectionIndex)) {
        messageSections.delete(sectionIndex)
      } else {
        messageSections.add(sectionIndex)
      }
      return { ...prev, [messageId]: messageSections }
    })
  }

  // Parse markdown into sections
  const parseMessageSections = (content: string) => {
    const sections = []
    const lines = content.split('\n')
    let currentSection = { title: '', content: '', level: 0 }
    let inSection = false

    for (const line of lines) {
      const headerMatch = line.match(/^(#{2,3})\s+(.+)$/)
      if (headerMatch && headerMatch[1] === '##') {
        // New top-level section
        if (currentSection.content) {
          sections.push({ ...currentSection })
        }
        currentSection = {
          title: headerMatch[2],
          content: '',
          level: headerMatch[1].length,
        }
        inSection = true
      } else if (inSection) {
        currentSection.content += line + '\n'
      } else {
        // Content before first section
        if (!currentSection.title) {
          currentSection.content += line + '\n'
        }
      }
    }

    if (currentSection.content) {
      sections.push(currentSection)
    }

    return sections.length > 0 ? sections : [{ title: '', content, level: 0 }]
  }

  // Render message content with collapsible sections
  const renderMessageContent = (message: ChatMessage, index: number) => {
    const sections = parseMessageSections(message.content)
    const hasMultipleSections = sections.length > 1 && sections.some(s => s.title)
    const messageCollapsed = collapsedSections[message.id] || new Set()

    if (hasMultipleSections) {
      return (
        <div className="space-y-2 min-w-0">
          {sections.map((section, idx) => {
            const isCollapsed = messageCollapsed.has(idx)
            const isFirstSection = idx === 0

            if (!section.title) {
              // Content before first header
              return (
                <div key={idx} className="prose prose-sm dark:prose-invert max-w-none [word-break:break-word] wrap-anywhere">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {section.content}
                  </ReactMarkdown>
                </div>
              )
            }

            // Detect action type for colored border
            let borderColor = 'border-muted'
            if (section.title.toLowerCase().includes('buy') || section.title.toLowerCase().includes('bullish')) {
              borderColor = 'border-success'
            } else if (section.title.toLowerCase().includes('sell') || section.title.toLowerCase().includes('bearish')) {
              borderColor = 'border-destructive'
            } else if (section.title.toLowerCase().includes('hold') || section.title.toLowerCase().includes('neutral')) {
              borderColor = 'border-warning'
            }

            return (
              <div key={idx} className={`border-l-4 ${borderColor} pl-3 py-1`}>
                <button
                  onClick={() => toggleSection(message.id, idx)}
                  className="flex items-center gap-2 w-full text-left font-semibold text-sm mb-1 hover:text-primary transition-colors [word-break:break-word]"
                >
                  {isCollapsed ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronUp className="h-4 w-4 shrink-0" />}
                  <span className="[word-break:break-word]">{section.title}</span>
                </button>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="prose prose-sm dark:prose-invert max-w-none [word-break:break-word] wrap-anywhere">
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                          {section.content}
                        </ReactMarkdown>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )
    }

    // Single section or no headers - check if content is too long
    const contentDiv = (
      <div className="prose prose-sm dark:prose-invert max-w-none wrap-break-word overflow-wrap-anywhere">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {message.content}
        </ReactMarkdown>
      </div>
    )

    return contentDiv
  }

  const markdownComponents = {
    p: ({ children }: any) => <p className="mb-2 last:mb-0 [word-break:break-word]">{children}</p>,
    ul: ({ children }: any) => <ul className="list-disc list-inside mb-2 space-y-1 [word-break:break-word]">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal list-inside mb-2 space-y-1 [word-break:break-word]">{children}</ol>,
    li: ({ children }: any) => <li className="ml-2 [word-break:break-word]">{children}</li>,
    code: ({ inline, children, ...props }: any) =>
      inline ? (
        <code className="bg-muted-foreground/20 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
          {children}
        </code>
      ) : (
        <code className="block bg-muted-foreground/20 p-2 rounded text-xs font-mono overflow-x-auto my-2" {...props}>
          {children}
        </code>
      ),
    pre: ({ children }: any) => <pre className="mb-2">{children}</pre>,
    strong: ({ children }: any) => <strong className="font-semibold">{children}</strong>,
    em: ({ children }: any) => <em className="italic">{children}</em>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-primary pl-3 italic my-2">{children}</blockquote>
    ),
    h1: ({ children }: any) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-base font-bold mb-2">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-sm font-bold mb-1">{children}</h3>,
    a: ({ children, href }: any) => (
      <a href={href} className="text-primary underline hover:text-primary/80" target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  }

  const chatContent = (
    <>
      <CardHeader className="relative overflow-hidden bg-linear-to-r from-primary/10 via-secondary/10 to-accent/10 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center relative"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles className="h-5 w-5 text-primary-foreground" />
              {/* Online status indicator */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
              </span>
            </motion.div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                AI Copilot
              </CardTitle>
              <CardDescription className="text-xs">Your intelligent trading assistant</CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className="hover:bg-primary/10"
          >
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-4 min-h-0 overflow-hidden">
        <div className="relative flex-1 min-h-0">
          <ScrollArea 
            ref={scrollRef} 
            className="h-full w-full pr-4 custom-scrollbar"
            onScrollCapture={handleScroll}
          >
            <div ref={scrollAreaRef} className="space-y-4">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, x: message.role === 'user' ? 20 : -20, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 200,
                    damping: 20,
                    delay: index * 0.05
                  }}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className="flex flex-col gap-1 max-w-[80%] min-w-0">
                    <div className="group relative min-w-0 overflow-hidden">
                      <motion.div
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className={`rounded-lg px-4 py-3 [word-break:break-word] wrap-anywhere overflow-x-hidden ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {message.role === 'assistant' ? (
                          renderMessageContent(message, index)
                        ) : (
                          <p className="text-sm whitespace-pre-wrap [word-break:break-word]">{message.content}</p>
                        )}
                      </motion.div>
                      {/* Copy button for assistant messages */}
                      {message.role === 'assistant' && index > 0 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute -right-2 top-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm"
                          onClick={() => handleCopy(message.id, message.content)}
                        >
                          {copiedId === message.id ? (
                            <Check className="h-3 w-3 text-success" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {message.role === 'assistant' && index > 0 && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`h-6 w-6 ${feedback[message.id] === 'up' ? 'text-accent' : ''}`}
                            onClick={() => handleFeedback(message.id, 'up')}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`h-6 w-6 ${feedback[message.id] === 'down' ? 'text-destructive' : ''}`}
                            onClick={() => handleFeedback(message.id, 'down')}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-secondary text-secondary-foreground">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </motion.div>
              ))}
              <AnimatePresence>
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex gap-3 justify-start"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg px-4 py-2 bg-muted flex items-center gap-2">
                      <div className="w-8 h-8">
                        <Lottie
                          animationData={require('@/public/lottie/ai-processing.json')}
                          loop
                          autoplay
                          style={{ width: 32, height: 32 }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground animate-content-reveal">Thinking...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Invisible element for scrolling to bottom */}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
          
          {/* Scroll to bottom button */}
          <AnimatePresence>
            {showScrollButton && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute bottom-2 left-1/2 -translate-x-1/2"
              >
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8 rounded-full shadow-lg hover:shadow-xl transition-shadow"
                  onClick={scrollToBottom}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Spline 3D Empty State + Quick Suggestions */}
        {messages.length === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-3 flex-1 min-h-0"
          >
            {/* Spline 3D Robot Scene */}
            <div className="relative w-full flex-1 min-h-[160px] max-h-[280px] flex items-center justify-center">
              {/* Ambient glow behind robot */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden>
                <motion.div
                  className="w-40 h-40 rounded-full bg-primary/10 blur-3xl"
                  animate={prefersReducedMotion ? {} : {
                    scale: [1, 1.3, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>

              {/* Spline 3D */}
              {!prefersReducedMotion && !splineError && (
                <div className="relative w-full h-full z-10">
                  <Suspense fallback={
                    <div className="flex items-center justify-center h-full">
                      <motion.div
                        className="flex flex-col items-center gap-2"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                          <Bot className="h-8 w-8 text-primary/50" />
                        </div>
                        <span className="text-[10px] text-muted-foreground">Loading 3D...</span>
                      </motion.div>
                    </div>
                  }>
                    <Spline
                      scene={SPLINE_CHAT_SCENE}
                      onLoad={() => setSplineLoaded(true)}
                      onError={() => setSplineError(true)}
                      style={{
                        width: '100%',
                        height: '100%',
                        opacity: splineLoaded ? 1 : 0,
                        transition: 'opacity 1s ease-in-out',
                        pointerEvents: 'auto',
                      }}
                    />
                  </Suspense>
                </div>
              )}

              {/* Fallback when Spline fails or reduced motion */}
              {(splineError || prefersReducedMotion) && (
                <motion.div
                  className="flex flex-col items-center gap-3 z-10"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                >
                  <div className="relative">
                    <motion.div
                      className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center border border-primary/10"
                      animate={prefersReducedMotion ? {} : { rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Sparkles className="h-10 w-10 text-primary" />
                    </motion.div>
                    <motion.span
                      className="absolute -top-1 -right-1 flex h-4 w-4"
                      animate={prefersReducedMotion ? {} : { scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 animate-ping" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-success" />
                    </motion.span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* CTA text */}
            <motion.div
              className="text-center px-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <p className="text-sm font-semibold text-foreground">
                Your AI assistant is ready
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Ask anything about markets, strategies, or risk
              </p>
            </motion.div>

            {/* Feature cards row */}
            <motion.div
              className="flex gap-2 w-full justify-center px-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              {EMPTY_STATE_FEATURES.map((feature, i) => {
                const Icon = feature.icon
                return (
                  <motion.div
                    key={i}
                    className="flex flex-col items-center gap-1 rounded-xl border border-border/50 bg-muted/30 px-3 py-2 flex-1 max-w-[120px]"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.1, type: 'spring' }}
                    whileHover={{ scale: 1.05, backgroundColor: 'var(--primary-5)' }}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-[10px] font-medium text-foreground leading-tight text-center">{feature.label}</span>
                    <span className="text-[9px] text-muted-foreground leading-tight">{feature.desc}</span>
                  </motion.div>
                )
              })}
            </motion.div>

            {/* Quick suggestions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="flex flex-wrap gap-2 justify-center"
            >
              {quickSuggestions.map((suggestion, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + index * 0.1, type: "spring" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSend(suggestion.text)}
                  disabled={loading}
                >
                  <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 transition-colors text-xs">
                    <span className="mr-1">{suggestion.emoji}</span>
                    {suggestion.text}
                  </Badge>
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="ai-copilot-input"
              placeholder={placeholderTexts[placeholderIndex]}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              disabled={loading}
              className={`transition-all duration-300 ${inputFocused ? 'ring-2 ring-primary/50 animate-glow-input' : ''}`}
            />
          </div>
          <motion.div
            whileTap={{ scale: 0.9, rotate: 15 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Button 
              onClick={() => handleSend()} 
              disabled={loading || !input.trim()} 
              size="icon"
              className="relative overflow-hidden"
            >
              <Send className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </CardContent>
    </>
  )

  if (isExpanded) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsExpanded(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl h-[90vh] gradient-border-rotate"
          >
            <Card className="flex flex-col h-full bg-background rounded-lg shadow-2xl glass-panel">
              {chatContent}
            </Card>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <div className="relative h-full gradient-border-rotate">
      <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300 glass-panel">
        {chatContent}
      </Card>
    </div>
  )
}
