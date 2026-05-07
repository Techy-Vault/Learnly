import { cn } from '../../utils/helpers';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-sage/20 rounded-lg',
        className
      )}
    />
  );
}

export function ChapterCardSkeleton() {
  return (
    <div className="bg-white p-5 rounded-2xl border border-border shadow-card h-full flex flex-col">
      <Skeleton className="w-12 h-12 rounded-xl mb-4" />
      <Skeleton className="h-6 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-4" />
      <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}

export default Skeleton;
