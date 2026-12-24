import { PageHeading } from "@/components/admin/PageHeading";
import { Skeleton } from "@/components/ui/skeleton";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-pure-white p-6 shadow-md">
      <h3 className="mb-4 text-lg font-semibold text-primary-dark">{title}</h3>
      {children}
    </div>
  );
}

function Rows({ labels }: { labels: string[] }) {
  return (
    <div className="space-y-3">
      {labels.map((label) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <span className="text-medium-gray">{label}</span>
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

// Same cards as the page, so the page keeps its shape when the property arrives
export default function PropertyViewLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span role="status" className="sr-only">
        Loading property
      </span>
      <PageHeading title={<Skeleton className="h-8 w-40 sm:w-72" />} subtitle="Property Details" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Images">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-32 rounded-lg" />
              ))}
            </div>
          </Card>
          <Card title="Description">
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </Card>
          <Card title="Map">
            <Skeleton className="h-56 rounded-lg sm:h-72 md:h-80" />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Property Info">
            <Rows labels={["Price", "Type", "Views"]} />
            <div className="mt-4 border-t border-gray-200 pt-4">
              <Skeleton className="h-8 w-full" />
            </div>
          </Card>
          <Card title="Location">
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </Card>
          <Card title="Details">
            <Rows labels={["Bedrooms", "Bathrooms", "Area", "Build Year"]} />
          </Card>
          <Card title="Timeline">
            <Rows labels={["Listed", "Created"]} />
          </Card>
        </div>
      </div>
    </div>
  );
}
