'use client'

import { Brain, BarChart3, Bell, Zap, Shield, TrendingUp, Share2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { FadeIn } from './motion'

export function FeaturesSection() {
  const features = [
    {
      icon: Brain,
      title: 'AI Copilot',
      description: 'Get intelligent insights and trade recommendations powered by GPT-4 and advanced market analysis.',
      color: 'primary',
      gradient: 'from-primary/20 to-primary/5',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Analytics',
      description: 'Access live market data, technical indicators, and sentiment analysis for informed decisions.',
      color: 'secondary',
      gradient: 'from-secondary/20 to-secondary/5',
    },
    {
      icon: Bell,
      title: 'Smart Alerts',
      description: 'Never miss opportunities with AI-powered alerts for price movements, volatility, and news.',
      color: 'accent',
      gradient: 'from-accent/20 to-accent/5',
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Execute trades instantly with our optimized infrastructure and real-time data feeds.',
      color: 'warning',
      gradient: 'from-warning/20 to-warning/5',
    },
    {
      icon: Shield,
      title: 'Risk Management',
      description: 'Advanced risk assessment tools and behavioral insights to protect your portfolio.',
      color: 'success',
      gradient: 'from-success/20 to-success/5',
    },
    {
      icon: TrendingUp,
      title: 'Portfolio Tracking',
      description: 'Monitor your performance with comprehensive analytics and detailed trade history.',
      color: 'primary',
      gradient: 'from-primary/20 to-primary/5',
    },
    {
      icon: Share2,
      title: 'AI Social Content Engine',
      description: 'Transform market explanations into X-optimized posts. Three distinct personas: The Calm Analyst (professional, educational), The Data Nerd (numbers-driven, witty threads), The Trading Coach (psychology and habits). Market explainers, summaries, educational threads, behavioral insights, pattern alerts—brand-safe content for X.',
      color: 'accent',
      gradient: 'from-accent/20 to-accent/5',
    },
  ]

  return (
    <section id="features" className="py-20 md:py-32 scroll-mt-16">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Everything You Need to Trade Smart
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful tools designed for traders of all levels, from beginners to professionals
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <FadeIn key={feature.title} direction="up" delay={index * 0.1} className="h-full">
              <motion.div
                className="h-full"
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300 group relative overflow-hidden">
                  {/* Gradient Background on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  
                  <CardContent className="p-8 space-y-4 relative z-10">
                    {/* Icon Container */}
                    <motion.div
                      className={`h-14 w-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                      whileHover={{ rotate: 5 }}
                    >
                      <feature.icon className={`h-7 w-7 text-${feature.color}`} />
                    </motion.div>

                    {/* Title */}
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>

                    {/* Learn More Link */}
                    <motion.div
                      className="pt-2 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                      initial={{ x: -10 }}
                      whileHover={{ x: 0 }}
                    >
                      Learn more →
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
