'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Check, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FadeIn } from './motion'

export function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')

    // Simulate API call
    setTimeout(() => {
      setStatus('success')
      setEmail('')
      setTimeout(() => setStatus('idle'), 3000)
    }, 1500)
  }

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-muted/30 to-background">
      <div className="container px-4 max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <div className="relative overflow-hidden rounded-3xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-card to-secondary/5 p-8 md:p-12">
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 -mt-20 -mr-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
              <div className="absolute bottom-0 left-0 -mb-20 -ml-20 h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />

              {/* Content */}
              <div className="relative z-10 text-center space-y-6">
                {/* Icon */}
                <motion.div
                  className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary"
                  animate={{ rotate: [0, 5, 0, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity }}
                >
                  <Mail className="h-10 w-10 text-primary-foreground" />
                </motion.div>

                {/* Heading */}
                <div className="space-y-3">
                  <h2 className="text-3xl md:text-4xl font-bold">
                    Get Weekly AI Market Insights
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Join 10,000+ traders receiving exclusive market analysis, trading strategies,
                    and AI-powered predictions every week.
                  </p>
                </div>

                {/* Form */}
                {status !== 'success' ? (
                  <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={status === 'submitting'}
                          className="h-12 px-4 bg-background border-2 border-border focus:border-primary"
                        />
                      </div>
                      <Button
                        type="submit"
                        size="lg"
                        disabled={status === 'submitting'}
                        className="h-12 px-6 group"
                      >
                        {status === 'submitting' ? (
                          'Subscribing...'
                        ) : (
                          <>
                            Subscribe
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">
                      No spam, unsubscribe anytime. We respect your privacy.
                    </p>
                  </form>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center gap-4 py-8"
                  >
                    <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
                      <Check className="h-8 w-8 text-success" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-xl font-semibold mb-2">You're subscribed!</h3>
                      <p className="text-muted-foreground">
                        Check your inbox for a confirmation email.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Social Proof */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-4">
                  <div className="flex -space-x-2">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="h-8 w-8 rounded-full border-2 border-background bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-xs font-semibold"
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
                  <span>Trusted by 10,000+ traders</span>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
