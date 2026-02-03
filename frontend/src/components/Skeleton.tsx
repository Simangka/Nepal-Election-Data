import { cn } from '../utils';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'skeleton rounded-md',
        className
      )}
    />
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('bg-white rounded-lg shadow-md overflow-hidden border border-gray-200', className)}>
      {/* Header skeleton */}
      <div className="h-2 skeleton" />
      
      <div className="p-4">
        <div className="flex items-start space-x-4">
          {/* Photo skeleton */}
          <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />
          
          <div className="flex-1 space-y-3">
            {/* Name skeleton */}
            <Skeleton className="h-5 w-3/4" />
            
            {/* Party tag skeleton */}
            <Skeleton className="h-6 w-24 rounded-md" />
            
            {/* Info line skeleton */}
            <div className="flex items-center space-x-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </div>
        
        {/* Voting buttons skeleton */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-9 w-20 rounded-full" />
              <Skeleton className="h-9 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
          
          {/* Progress bar skeleton */}
          <Skeleton className="h-2 w-full mt-3 rounded-full" />
          <div className="flex justify-between mt-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 12, className }: SkeletonProps & { className?: string }) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonList({ count = 6 }: SkeletonProps) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <Skeleton className="w-8 h-8 mb-3 rounded" />
            <Skeleton className="h-8 w-20 mb-2" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Title skeleton */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <Skeleton className="w-8 h-8 rounded-lg skeleton-dark" />
              <Skeleton className="h-4 w-32 skeleton-dark" />
            </div>
            <Skeleton className="h-10 w-64 skeleton-dark" />
            <Skeleton className="h-5 w-96 skeleton-dark" />
          </div>
          
          {/* Stats skeleton */}
          <div className="flex items-center gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="text-center">
                <Skeleton className="h-8 w-16 mb-1 skeleton-dark" />
                <Skeleton className="h-3 w-20 skeleton-dark" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonFilterBar() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Search skeleton */}
        <Skeleton className="h-10 w-full lg:flex-1 rounded-lg" />
        
        {/* Controls skeleton */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-32 rounded-lg" />
          <Skeleton className="h-10 w-32 rounded-lg hidden md:block" />
          <Skeleton className="h-10 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
