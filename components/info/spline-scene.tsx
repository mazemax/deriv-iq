'use client'

import dynamic from 'next/dynamic'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

const Spline = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Skeleton className="h-full w-full rounded-2xl" />
    </div>
  ),
})

interface SplineSceneProps {
  scene: string
  className?: string
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  return (
    <div className={cn('relative', className)}>
      <Spline scene={scene} />
    </div>
  )
}
