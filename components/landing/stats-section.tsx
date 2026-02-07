'use client'

import { Users, TrendingUp, Target, Award } from 'lucide-react'
import { FadeIn, CountUp } from './motion'

export function StatsSection() {
  const stats = [
    {
      icon: TrendingUp,
      value: 50000,
      suffix: '+',
      label: 'Trades Analyzed',
      description: 'AI-powered insights delivered',
    },
    {
      icon: Target,
      value: 95,
      suffix: '%',
      label: 'Signal Accuracy',
      description: 'Validated trade recommendations',
    },
    {
      icon: Users,
      value: 10000,
      suffix: '+',
      label: 'Active Traders',
      description: 'Growing community worldwide',
    },
    {
      icon: Award,
      value: 4.9,
      suffix: '/5',
      decimals: 1,
      label: 'User Rating',
      description: 'Based on 2,500+ reviews',
    },
  ]

  return (
    <section className="py-20 md:py-32 bg-gradient-to-b from-background to-muted/20">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Trusted by Thousands of Traders
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join a growing community of traders who have transformed their trading with AI intelligence
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {stats.map((stat, index) => (
            <FadeIn
              key={stat.label}
              direction="up"
              delay={index * 0.1}
              className="text-center"
            >
              <div className="relative group">
                {/* Icon Background */}
                <div className="mx-auto mb-6 w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-10 w-10 text-primary" />
                </div>

                {/* Stat Value */}
                <div className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  <CountUp 
                    end={stat.value} 
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </div>

                {/* Label */}
                <h3 className="text-xl font-semibold mb-2">{stat.label}</h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Avatar Pile */}
        <FadeIn delay={0.6} className="flex justify-center mt-16">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-12 h-12 rounded-full border-2 border-background bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-sm font-semibold"
                  style={{ zIndex: 5 - i }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="font-semibold">Join 10,000+ traders</p>
              <p>transforming their trading journey</p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
