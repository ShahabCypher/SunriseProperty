import { Skeleton } from "@/components/ui/skeleton";

// Same blocks as the property page, so nothing jumps when it arrives
export default function PropertyLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <Skeleton className="mb-6 h-5 w-32" />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 space-y-3">
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-10 w-3/4 max-w-md" />
          <Skeleton className="h-5 w-1/2 max-w-xs" />
        </div>
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28 rounded-lg" />
            ))}
          </div>
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
