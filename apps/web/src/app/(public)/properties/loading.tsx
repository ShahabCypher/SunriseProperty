import { Skeleton } from "@/components/ui/skeleton";

export default function PropertiesLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="min-h-screen bg-off-white">
      <div className="container mx-auto px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12">
        <div className="mb-5 sm:mb-6">
          <div className="flex items-center gap-2 md:hidden">
            <Skeleton className="h-11 flex-1 rounded-full" />
            <Skeleton className="h-11 w-24 rounded-full" />
          </div>
          <Skeleton className="hidden h-12 w-full rounded-full md:block" />

          <div className="mt-3 flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-24" />
            <div className="flex items-center gap-2 sm:gap-3">
              <Skeleton className="h-8 w-28 rounded-full" />
              <Skeleton className="hidden h-8 w-16 rounded-full sm:block" />
            </div>
          </div>
        </div>

        <div className="-mx-4 grid grid-cols-1 divide-y divide-gray-200 sm:mx-0 sm:grid-cols-2 sm:gap-6 sm:divide-y-0 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton
              key={i}
              className="h-[23rem] rounded-none sm:h-[21rem] sm:rounded-2xl md:h-96 xl:h-[26rem]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
