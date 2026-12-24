import { Skeleton } from "@/components/ui/skeleton";

// The dark hero and the first row of cards, so the page keeps its shape when it arrives
export default function HomeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="-mt-16 h-svh max-h-[520px] min-h-[440px] bg-footer-dark sm:-mt-20 sm:max-h-[640px] lg:max-h-[800px]" />
      <div className="container mx-auto grid grid-cols-1 gap-6 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2 lg:px-8 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-96 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
