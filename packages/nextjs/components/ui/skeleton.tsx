import { cn } from "@/lib/utils"

/**
 * Skeleton component for loading states
 * Critical for Gateway decryption loading (1-3s delays)
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted",
        className
      )}
      {...props}
    />
  )
}

/**
 * Shimmer effect for more advanced loading states
 */
function SkeletonShimmer({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted rounded-md",
        className
      )}
      {...props}
    >
      <div className="skeleton absolute inset-0" />
      {children}
    </div>
  )
}

export { Skeleton, SkeletonShimmer }