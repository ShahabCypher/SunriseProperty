import type { Metadata } from "next";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyForm } from "@/components/admin/PropertyForm";

export const metadata: Metadata = { title: "Add property" };

export default function AdminPropertyCreate() {
  return (
    <div className="space-y-6">
      <PageHeading title="Add New Property" subtitle="Create a new property listing" />
      <PropertyForm />
    </div>
  );
}
