import { Skeleton } from '@/components/ui/skeleton'
import { DotPattern } from '@/components/magicui/dot-pattern'

export default function InfoLoading() {
  return (
    <div className="min-h-screen relative">
      <DotPattern
        width={20}
        height={20}
        cr={1}
        className="[mask-image:radial-gradient(ellipse_at_center,white_30%,transparent_80%)] opacity-30"
      />

      {/* Hero skeleton */}
      <div className="relative min-h-[60vh] flex items-center">
        <div className="container max-w-7xl mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Skeleton className="h-8 w-48 rounded-full" />
              <Skeleton className="h-16 w-full max-w-md" />
              <Skeleton className="h-6 w-full max-w-lg" />
              <Skeleton className="h-6 w-3/4" />
              <div className="grid grid-cols-4 gap-3 pt-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
              </div>
            </div>
            <Skeleton className="hidden lg:block h-[400px] rounded-2xl" />
          </div>
        </div>
      </div>

      {/* Generator skeleton */}
      <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-64 w-full rounded-xl" />
        <div className="flex gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex-1 space-y-6">
              {[...Array(2)].map((_, j) => (
                <Skeleton key={j} className="h-48 rounded-xl" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
