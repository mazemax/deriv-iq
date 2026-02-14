'use client'

import { motion } from 'framer-motion'
import { Sparkles, BarChart3, Zap, Clock, ShieldCheck } from 'lucide-react'
import { DotPattern } from '@/components/magicui/dot-pattern'
import { Particles } from '@/components/magicui/particles'
import { NumberTicker } from '@/components/magicui/number-ticker'
import { SplineScene } from '@/components/info/spline-scene'
import { FadeIn } from '@/components/landing/motion'

// Swap this URL for a custom Spline scene anytime
const SPLINE_SCENE_URL = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode'

const stats = [
  { icon: BarChart3, value: 50000, suffix: '+', label: 'Insights', delay: 0 },
  { icon: Zap, value: 5, suffix: '', label: 'Visual Types', delay: 0.1 },
  { icon: Clock, value: 30, suffix: 's', prefix: '<', label: 'Avg Time', delay: 0.2 },
  { icon: ShieldCheck, value: 100, suffix: '%', label: 'Explanatory', delay: 0.3 },
]

export function InfoHero() {
  return (
    <section className="relative min-h-[60vh] flex items-center overflow-hidden">
      {/* Dot pattern background */}
      <DotPattern
        width={20}
        height={20}
        cr={1}
        className="[mask-image:radial-gradient(ellipse_at_center,white_30%,transparent_80%)]"
      />

      {/* Particle overlay */}
      <Particles
        quantity={80}
        color="var(--primary)"
        size={1.2}
        speed={0.3}
        vy={-0.1}
      />

      {/* Floating gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
          animate={{
            y: [0, 30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
          animate={{
            y: [0, -40, 0],
            x: [0, -30, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Main content */}
      <div className="container max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text content */}
          <div className="space-y-6">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-primary animate-pulse-glow" />
                <span className="text-sm font-medium text-primary">AI-Powered Infographics</span>
              </div>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
            >
              Transform Market Data into{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Visual Stories
              </span>
            </motion.h1>

            {/* Subtitle */}
            <FadeIn delay={0.4}>
              <p className="text-lg text-muted-foreground max-w-xl">
                Generate stunning infographics powered by AI analysis. Explains market movements,
                never predicts — turning complex data into clear, shareable insights.
              </p>
            </FadeIn>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4"
            >
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50"
                >
                  <stat.icon className="h-4 w-4 text-primary mb-1" />
                  <NumberTicker
                    value={stat.value}
                    delay={stat.delay}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    className="text-xl font-bold"
                  />
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Spline 3D scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:block"
          >
            <SplineScene
              scene={SPLINE_SCENE_URL}
              className="w-full h-[400px] rounded-2xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
