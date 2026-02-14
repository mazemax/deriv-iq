'use client'

import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

interface LottieLoaderProps {
  animationData: object
  loop?: boolean
  autoplay?: boolean
  className?: string
  style?: React.CSSProperties
}

export function LottieLoader({
  animationData,
  loop = true,
  autoplay = true,
  className,
  style,
}: LottieLoaderProps) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Lottie
        animationData={animationData}
        loop={loop}
        autoplay={autoplay}
        style={style ?? { width: 200, height: 200 }}
      />
    </div>
  )
}
