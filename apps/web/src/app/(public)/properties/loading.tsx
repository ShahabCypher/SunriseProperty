import { FilterBarSkeleton } from "@/components/properties/filters";
import { PropertyGridSkeleton } from "@/components/properties/PropertyGridSkeleton";

export default function PropertiesLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="min-h-screen bg-off-white">
      <div className="container mx-auto px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
        <div className="mb-5 sm:mb-6">
          <FilterBarSkeleton />
        </div>
        <PropertyGridSkeleton />
      </div>
    </div>
  );
}
