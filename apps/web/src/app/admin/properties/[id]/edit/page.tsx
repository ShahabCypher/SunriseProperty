"use client";

import { use } from "react";
import { canEditProperty } from "@/lib/permissions";
import { useProperty } from "@/queries/properties";
import { useAuth } from "@/stores/auth";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { PropertyNotFound } from "@/components/admin/PropertyNotFound";
import PropertyEditLoading from "./loading";

export default function AdminPropertyEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useAuth((s) => s.user);
  const { data: property, isPending, isPlaceholderData, error, refetch } = useProperty(id);

  // The list's copy can be out of date, and saving it would undo newer changes, so the form waits
  if (isPending || isPlaceholderData) return <PropertyEditLoading />;
  if (!property) return <PropertyNotFound error={error} retry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeading title="Edit Property" subtitle={property.name} />
      {canEditProperty(user, property) ? (
        // key: a refetched property starts the form fresh
        <PropertyForm key={property.updatedAt} property={property} />
      ) : (
        <p className="surface p-6 text-medium-gray">
          Only an admin, the owner or the assigned agent can edit this property.
        </p>
      )}
    </div>
  );
}
