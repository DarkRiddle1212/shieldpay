'use client';

import { Skeleton } from '@/components/ui/skeleton';

/**
 * SkeletonCard — loading placeholder that mirrors the DistributionCard shape.
 *
 * Layout matches DistributionCard:
 *   • Title row   : Skeleton h-5 w-1/3  (name) + Skeleton h-6 w-16 (status badge)
 *   • Subtitle row: Skeleton h-4 w-2/3  (truncated contract address)
 *   • Stats row   : two Skeleton h-6 w-16 (metric badges)
 *
 * animate-pulse is provided automatically by the Skeleton primitive.
 *
 * Validates: Requirements 15.1–15.3
 */
export function SkeletonCard() {
  return (
    <div className="glass-card rounded-xl p-5 space-y-4">
      {/* Title row: name skeleton + status badge skeleton */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-6 w-16" />
      </div>

      {/* Subtitle / contract address row */}
      <Skeleton className="h-4 w-2/3" />

      {/* Stats row: two metric badge skeletons */}
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
      </div>
    </div>
  );
}

export default SkeletonCard;
