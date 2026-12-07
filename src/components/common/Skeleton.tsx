import { cn } from "@/utils/cn";
import { Card } from "./Card";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-forest/10", className)} />;
}

/** Loading placeholder matching Card + image + text, for API-driven grids. */
export function SkeletonCard() {
  return (
    <Card>
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </Card>
  );
}

/** Grid of skeleton cards. `columns` holds the responsive column classes. */
export function SkeletonGrid({ count = 3, columns = "md:grid-cols-3", className }: { count?: number; columns?: string; className?: string }) {
  return (
    <ul aria-hidden className={cn("grid gap-6", columns, className)}>
      {Array.from({ length: count }, (_, i) => <li key={i}><SkeletonCard /></li>)}
    </ul>
  );
}

/** Square tiles for the photo gallery. */
export function SkeletonTiles({ count = 8 }: { count?: number }) {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => <li key={i}><Skeleton className="aspect-[4/3] rounded-2xl" /></li>)}
    </ul>
  );
}
