import { PageHeading } from "@/components/admin/PageHeading";
import { Skeleton } from "@/components/ui/skeleton";

function Field({ label, tall = false }: { label: string; tall?: boolean }) {
  return (
    <div className="space-y-[11px]">
      <p className="text-sm font-medium text-secondary-dark">{label}</p>
      <Skeleton className={tall ? "h-24" : "h-9"} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-primary-dark">{title}</h3>
      {children}
    </div>
  );
}

// Same heading and first sections as the form, so the page keeps its shape when the property arrives
export default function PropertyEditLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span role="status" className="sr-only">
        Loading property
      </span>
      <PageHeading title="Edit Property" subtitle="Update property information" />

      <div className="space-y-8 rounded-lg border border-gray-200 bg-pure-white p-6 shadow-md">
        <Section title="Basic Information">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Property Name *" />
            <Field label="Property Type" />
          </div>
          <Field label="Description *" tall />
        </Section>
        <Section title="Price Information">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr]">
            <Field label="Price *" />
            <Field label="Currency" />
          </div>
        </Section>
        <Section title="Location">
          <Field label="Address *" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="City *" />
            <Field label="Country *" />
            <Field label="Latitude *" />
            <Field label="Longitude *" />
          </div>
        </Section>
      </div>
    </div>
  );
}
