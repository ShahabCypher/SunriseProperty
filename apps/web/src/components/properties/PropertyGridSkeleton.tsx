import { Skeleton } from "@/components/ui/skeleton";

// Same grid as the listing, so cards land where their placeholders were
export function PropertyGridSkeleton() {
  return (
    <div className="-mx-4 grid grid-cols-1 divide-y divide-gray-200 sm:mx-0 sm:grid-cols-2 sm:gap-6 sm:divide-y-0 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton
          key={i}
          className="h-[23rem] rounded-none sm:h-[21rem] sm:rounded-2xl md:h-96 xl:h-[26rem]"
        />
      ))}
    </div>
  );
}
