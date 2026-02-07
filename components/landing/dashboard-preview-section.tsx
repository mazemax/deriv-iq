'use client'

import { motion } from 'framer-motion'
import { Check, TrendingUp, Brain, BarChart3 } from 'lucide-react'
import { FadeIn } from './motion'

export function DashboardPreviewSection() {
  const features = [
    { icon: Brain, text: 'AI-Powered Insights' },
    { icon: BarChart3, text: 'Real-Time Analytics' },
    { icon: TrendingUp, text: 'Smart Predictions' },
  ]

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-muted/30 to-background overflow-hidden">
      <div className="container px-4 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
          {/* Left: Text Content */}
          <FadeIn direction="right">
            <div className="space-y-6">
              <div className="inline-block px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary">
                Live Dashboard Preview
              </div>

              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
                Your Command Center for Smart Trading
              </h2>

              <p className="text-lg text-muted-foreground leading-relaxed">
                Everything you need in one intuitive interface. Monitor markets, analyze trades,
                get AI recommendations, and execute with confidence—all in real-time.
              </p>

              <div className="space-y-4 pt-4">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.text}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">{feature.text}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-5 w-5 text-success" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-5 w-5 text-success" />
                  <span>Start in 2 minutes</span>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Right: Dashboard Preview */}
          <FadeIn direction="left" delay={0.2}>
            <motion.div
              className="relative"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.5 }}
            >
              {/* Floating Badges */}
              <motion.div
                className="absolute -top-4 -left-4 z-10 bg-success text-success-foreground px-4 py-2 rounded-full font-semibold text-sm shadow-lg"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                +$2,456 Today
              </motion.div>

              <motion.div
                className="absolute -top-4 -right-4 z-10 bg-card border-2 border-primary/20 px-4 py-2 rounded-full font-semibold text-sm shadow-lg backdrop-blur-sm"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              >
                <span className="text-primary">95%</span> Accuracy
              </motion.div>

              <motion.div
                className="absolute -bottom-4 -left-4 z-10 bg-card border-2 border-secondary/20 px-4 py-2 rounded-full font-semibold text-sm shadow-lg backdrop-blur-sm"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 2 }}
              >
                <span className="text-secondary">12</span> Active Trades
              </motion.div>

              {/* Dashboard Screenshot Container */}
              <div className="relative">
                {/* 3D Perspective Container */}
                <motion.div
                  className="relative bg-gradient-to-br from-card to-muted border-2 border-border rounded-2xl shadow-2xl overflow-hidden"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: 'perspective(1000px) rotateY(-5deg) rotateX(2deg)',
                  }}
                  whileHover={{
                    transform: 'perspective(1000px) rotateY(-2deg) rotateX(1deg)',
                  }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 opacity-50 blur-3xl" />

                  {/* Placeholder Dashboard Content */}
                  <div className="relative aspect-[16/10] p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/20" />
                        <div className="space-y-1">
                          <div className="h-3 w-24 bg-foreground/20 rounded" />
                          <div className="h-2 w-16 bg-foreground/10 rounded" />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="h-8 w-8 rounded bg-foreground/10" />
                        <div className="h-8 w-8 rounded bg-foreground/10" />
                      </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-3 gap-3">
                      {/* Left Column */}
                      <div className="col-span-2 space-y-3">
                        <div className="h-32 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20" />
                        <div className="h-24 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg border border-secondary/20" />
                      </div>

                      {/* Right Column */}
                      <div className="space-y-3">
                        <div className="h-20 bg-gradient-to-br from-accent/10 to-accent/5 rounded-lg border border-accent/20" />
                        <div className="h-20 bg-gradient-to-br from-muted to-muted/50 rounded-lg border border-border" />
                        <div className="h-16 bg-gradient-to-br from-success/10 to-success/5 rounded-lg border border-success/20" />
                      </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-4 gap-2">
                      <div className="h-12 bg-foreground/5 rounded border border-border" />
                      <div className="h-12 bg-foreground/5 rounded border border-border" />
                      <div className="h-12 bg-foreground/5 rounded border border-border" />
                      <div className="h-12 bg-foreground/5 rounded border border-border" />
                    </div>
                  </div>
                </motion.div>

                {/* Shadow */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 to-secondary/5 blur-3xl transform translate-y-8" />
              </div>
            </motion.div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
