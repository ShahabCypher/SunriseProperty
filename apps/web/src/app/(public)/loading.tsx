import { Skeleton } from "@/components/ui/skeleton";

// Shown while a public page fetches on the server, so links never feel dead
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="min-h-screen">
      <div className="bg-primary-dark py-16 sm:py-20">
        <Skeleton className="mx-auto h-10 w-2/3 max-w-xl bg-white/10" />
        <Skeleton className="mx-auto mt-4 h-5 w-1/2 max-w-md bg-white/10" />
      </div>
      <div className="container mx-auto grid grid-cols-1 gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-80 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
