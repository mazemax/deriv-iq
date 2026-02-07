'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { GraduationCap, Clock, Zap, TrendingUp, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FadeIn } from './motion'

export function TraderPathSection() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  const traderTypes = [
    {
      icon: GraduationCap,
      title: 'Beginner',
      description: 'New to trading? Start with guided tutorials, paper trading, and AI coaching.',
      features: ['Educational resources', 'Paper trading', 'AI guidance', 'Risk management basics'],
      color: 'primary',
      gradient: 'from-primary/20 via-primary/10 to-transparent',
    },
    {
      icon: Clock,
      title: 'Swing Trader',
      description: 'Hold positions for days or weeks with multi-day analysis and alerts.',
      features: ['Multi-day analytics', 'Position tracking', 'News alerts', 'Trend analysis'],
      color: 'secondary',
      gradient: 'from-secondary/20 via-secondary/10 to-transparent',
    },
    {
      icon: Zap,
      title: 'Day Trader',
      description: 'Execute fast trades with real-time data, instant signals, and live monitoring.',
      features: ['Real-time quotes', 'Instant signals', 'Technical indicators', 'Fast execution'],
      color: 'accent',
      gradient: 'from-accent/20 via-accent/10 to-transparent',
    },
    {
      icon: TrendingUp,
      title: 'Options Pro',
      description: 'Advanced strategies with options analytics, Greeks, and volatility insights.',
      features: ['Options analytics', 'Greeks tracking', 'Volatility charts', 'Strategy builder'],
      color: 'warning',
      gradient: 'from-warning/20 via-warning/10 to-transparent',
    },
  ]

  return (
    <section className="py-20 md:py-32">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            What Kind of Trader Are You?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            DerivIQ adapts to your trading style and experience level
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {traderTypes.map((type, index) => (
            <FadeIn key={type.title} direction="up" delay={index * 0.1}>
              <motion.div
                className="relative h-full"
                onHoverStart={() => setHoveredCard(index)}
                onHoverEnd={() => setHoveredCard(null)}
                whileHover={{ y: -12 }}
                transition={{ duration: 0.3 }}
              >
                {/* Card */}
                <div className="relative h-full bg-card border-2 border-border rounded-2xl p-6 overflow-hidden group cursor-pointer hover:border-primary/50 transition-all">
                  {/* Gradient Background */}
                  <div className={`absolute inset-0 bg-gradient-to-b ${type.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  {/* Parallax Background Effect */}
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-br ${type.gradient} opacity-0 group-hover:opacity-50`}
                    animate={hoveredCard === index ? { y: -20 } : { y: 0 }}
                    transition={{ duration: 0.6 }}
                  />

                  {/* Content */}
                  <div className="relative z-10 flex flex-col h-full">
                    {/* Icon */}
                    <motion.div
                      className={`mb-4 h-14 w-14 rounded-xl bg-gradient-to-br from-${type.color}/20 to-${type.color}/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                      whileHover={{ rotate: 5 }}
                    >
                      <type.icon className={`h-7 w-7 text-${type.color}`} />
                    </motion.div>

                    {/* Title */}
                    <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                      {type.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      {type.description}
                    </p>

                    {/* Features List */}
                    <ul className="space-y-2 mb-6 flex-grow">
                      {type.features.map((feature, i) => (
                        <motion.li
                          key={feature}
                          className="text-sm flex items-start gap-2"
                          initial={{ opacity: 0, x: -10 }}
                          animate={hoveredCard === index ? { opacity: 1, x: 0 } : { opacity: 0.7, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <span className={`mt-1 h-1.5 w-1.5 rounded-full bg-${type.color} flex-shrink-0`} />
                          <span>{feature}</span>
                        </motion.li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <motion.div
                      className="flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all"
                      animate={hoveredCard === index ? { x: 5 } : { x: 0 }}
                    >
                      Get started
                      <ArrowRight className="h-4 w-4" />
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>

        {/* Bottom CTA */}
        <FadeIn delay={0.6} className="text-center mt-12">
          <p className="text-muted-foreground mb-6">
            Not sure which path fits you? Take our quick quiz
          </p>
          <Button variant="outline" size="lg" asChild>
            <Link href="/auth/sign-up">
              Find Your Trading Style
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </FadeIn>
      </div>
    </section>
  )
}
