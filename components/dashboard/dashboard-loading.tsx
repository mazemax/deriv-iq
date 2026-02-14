'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

interface DashboardLoadingProps {
  message?: string
}

export function DashboardLoading({ message = 'Loading...' }: DashboardLoadingProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mx-auto w-32 h-32">
          <Lottie
            animationData={require('@/public/lottie/ai-processing.json')}
            loop
            autoplay
            style={{ width: 128, height: 128 }}
          />
        </div>
        <motion.p
          className="mt-2 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {message}
        </motion.p>
      </motion.div>
    </div>
  )
}
