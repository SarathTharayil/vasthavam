import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonClaimCard() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-white p-5">
      <Skeleton className="h-5 w-24 rounded-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <div className="flex justify-between">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

export function SkeletonHeadlineCard() {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-white p-4">
      <Skeleton className="h-16 w-20 shrink-0 rounded" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
