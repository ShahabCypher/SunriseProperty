"use client";

import { use } from "react";
import { useProperty } from "@/queries/properties";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { PropertyNotFound } from "@/components/admin/PropertyNotFound";
import PropertyEditLoading from "./loading";

export default function AdminPropertyEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: property, isPending, isPlaceholderData, error, refetch } = useProperty(id);

  // The list's copy can be out of date, and saving it would undo newer changes, so the form waits
  if (isPending || isPlaceholderData) return <PropertyEditLoading />;
  if (!property) return <PropertyNotFound error={error} retry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeading title="Edit Property" subtitle="Update property information" />
      {/* key: a refetched property starts the form fresh */}
      <PropertyForm key={property.updatedAt} property={property} />
    </div>
  );
}
