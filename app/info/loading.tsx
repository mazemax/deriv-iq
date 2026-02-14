import { Skeleton } from '@/components/ui/skeleton'

export default function InfoLoading() {
  return (
    <div className="min-h-screen p-6">
      <Skeleton className="h-10 w-64 mb-4" />
      <Skeleton className="h-48 w-full mb-8 rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-lg" />
        ))}
      </div>
    </div>
  )
}
