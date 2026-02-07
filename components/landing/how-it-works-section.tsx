'use client'

import { UserPlus, BookOpen, Rocket, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { FadeIn, StaggerChildren } from './motion'

const colorClasses = {
  primary: {
    badge: 'bg-primary',
    iconBg: 'bg-gradient-to-br from-primary/20 to-primary/5',
    iconText: 'text-primary',
    line: 'from-primary',
  },
  secondary: {
    badge: 'bg-secondary',
    iconBg: 'bg-gradient-to-br from-secondary/20 to-secondary/5',
    iconText: 'text-secondary',
    line: 'from-secondary',
  },
  accent: {
    badge: 'bg-accent',
    iconBg: 'bg-gradient-to-br from-accent/20 to-accent/5',
    iconText: 'text-accent',
    line: 'from-accent',
  },
} as const

export function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      icon: UserPlus,
      title: 'Sign Up Free',
      description: 'Create your account in under 2 minutes. No credit card required to start exploring.',
      color: 'primary' as const,
    },
    {
      number: '02',
      icon: BookOpen,
      title: 'Connect & Learn',
      description: 'Link your trading account and let our AI analyze your trading patterns and preferences.',
      color: 'secondary' as const,
    },
    {
      number: '03',
      icon: Rocket,
      title: 'Trade with AI',
      description: 'Get real-time insights, smart alerts, and personalized coaching to maximize your success.',
      color: 'accent' as const,
    },
  ]

  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-muted/30 scroll-mt-16">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Get Started in 3 Easy Steps
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From setup to your first AI-powered trade in minutes
          </p>
        </FadeIn>

        {/* Desktop: Horizontal Timeline */}
        <div className="hidden md:block max-w-6xl mx-auto">
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute top-16 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent transform -translate-y-1/2" />

            <StaggerChildren className="grid grid-cols-3 gap-8">
              {steps.map((step, index) => {
                const colors = colorClasses[step.color]
                return (
                  <div key={step.number} className="relative">
                    <motion.div
                      whileHover={{ y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="bg-card border-2 border-border rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all relative z-10"
                    >
                      {/* Step Number Badge */}
                      <div className={`absolute -top-6 left-8 w-12 h-12 rounded-full ${colors.badge} flex items-center justify-center font-bold text-lg text-primary-foreground shadow-lg`}>
                        {step.number}
                      </div>

                      {/* Icon */}
                      <div className={`mt-4 mb-6 h-16 w-16 rounded-xl ${colors.iconBg} flex items-center justify-center`}>
                        <step.icon className={`h-8 w-8 ${colors.iconText}`} />
                      </div>

                      {/* Content */}
                      <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>

                      {/* Arrow Indicator */}
                      {index < steps.length - 1 && (
                        <div className="absolute -right-6 top-1/2 -translate-y-1/2 hidden lg:block">
                          <ArrowRight className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </motion.div>
                  </div>
                )
              })}
            </StaggerChildren>
          </div>
        </div>

        {/* Mobile: Vertical Timeline */}
        <div className="md:hidden space-y-8 max-w-md mx-auto">
          {steps.map((step, index) => {
            const colors = colorClasses[step.color]
            return (
              <FadeIn key={step.number} direction="up" delay={index * 0.2}>
                <div className="relative pl-16">
                  {/* Connecting Line */}
                  {index < steps.length - 1 && (
                    <div className={`absolute left-6 top-16 bottom-0 w-1 bg-gradient-to-b ${colors.line} to-transparent`} />
                  )}

                  {/* Step Number Badge */}
                  <div className={`absolute left-0 top-0 w-12 h-12 rounded-full ${colors.badge} flex items-center justify-center font-bold text-lg text-primary-foreground shadow-lg`}>
                    {step.number}
                  </div>

                  {/* Card */}
                  <div className="bg-card border-2 border-border rounded-2xl p-6 shadow-lg">
                    {/* Icon */}
                    <div className={`mb-4 h-14 w-14 rounded-xl ${colors.iconBg} flex items-center justify-center`}>
                      <step.icon className={`h-7 w-7 ${colors.iconText}`} />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </FadeIn>
            )
          })}
        </div>
      </div>
    </section>
  )
}
