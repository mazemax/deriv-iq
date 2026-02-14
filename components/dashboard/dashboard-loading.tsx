'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { Particles } from '@/components/magicui/particles'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

interface DashboardLoadingProps {
  message?: string
}

export function DashboardLoading({ message = 'Loading...' }: DashboardLoadingProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Subtle particle background */}
      <Particles
        className="absolute inset-0 z-0 opacity-30"
        quantity={25}
        color="var(--primary)"
        size={0.8}
        speed={0.15}
        staticity={70}
        vy={-0.03}
      />

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/5 blur-3xl animate-pulse-glow" />
      </div>

      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Lottie animation */}
        <div className="mx-auto w-32 h-32">
          <Lottie
            animationData={require('@/public/lottie/ai-processing.json')}
            loop
            autoplay
            style={{ width: 128, height: 128 }}
          />
        </div>

        {/* Loading text */}
        <motion.p
          className="mt-2 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {message}
        </motion.p>

        {/* Animated progress bar */}
        <motion.div
          className="mt-4 mx-auto h-1 w-48 overflow-hidden rounded-full bg-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-primary"
            style={{ backgroundSize: '200% 100%' }}
            animate={{
              x: ['-100%', '100%'],
              backgroundPosition: ['0% 50%', '100% 50%'],
            }}
            transition={{
              x: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
              backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' },
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}
