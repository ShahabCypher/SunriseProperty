"use client";

import { use } from "react";
import { useProperty } from "@/queries/properties";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { PropertyNotFound } from "@/components/admin/PropertyNotFound";

export default function AdminPropertyEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: property, isPending, error, refetch } = useProperty(id);

  if (isPending) return <AdminLoadingState message="Loading property..." />;
  if (!property) return <PropertyNotFound error={error} retry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeading title="Edit Property" subtitle="Update property information" />
      {/* key: a refetched property starts the form fresh */}
      <PropertyForm key={property.updatedAt} property={property} />
    </div>
  );
}
