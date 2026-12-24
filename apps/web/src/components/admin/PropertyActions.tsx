"use client";

import Link from "next/link";
import { FiEdit, FiEye, FiStar } from "react-icons/fi";
import { PROPERTY_STATUSES, type Property, type PropertyStatus } from "@sunrise/shared";
import { cn } from "cn";
import { statusLabel } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { useToggleFeatured, useUpdatePropertyStatus } from "@/queries/properties";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeletePropertyButton } from "./DeletePropertyButton";

const iconButton = "p-2 rounded-lg transition-colors";

// Status picker plus feature/view/edit/delete, shared by the card and the table row
export function PropertyActions({
  property,
  onDeleted,
}: {
  property: Property;
  onDeleted?: () => void;
}) {
  const isAdmin = useAuth((s) => s.user?.role === "admin");
  const updateStatus = useUpdatePropertyStatus();
  const toggleFeatured = useToggleFeatured();
  const busy = updateStatus.isPending || toggleFeatured.isPending;
  // Show the new value while it saves; a failed save falls back to the old one
  const status = updateStatus.isPending ? updateStatus.variables.status : property.status;
  const isFeatured = toggleFeatured.isPending ? !property.isFeatured : property.isFeatured;

  return (
    <div className="flex items-center justify-between gap-2">
      <Select
        value={status}
        disabled={busy}
        onValueChange={(next) =>
          updateStatus.mutate({
            id: property._id,
            status: next as PropertyStatus,
            previous: property.status,
          })
        }
      >
        <SelectTrigger size="sm" aria-label="Status" className="w-32 text-xs disabled:opacity-100">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PROPERTY_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {statusLabel(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={() => toggleFeatured.mutate(property._id)}
            disabled={busy}
            title={isFeatured ? "Remove from featured" : "Mark as featured"}
            aria-label={isFeatured ? "Remove from featured" : "Mark as featured"}
            aria-pressed={isFeatured}
            className={cn(
              iconButton,
              isFeatured
                ? "bg-main-gold text-primary-dark"
                : "bg-gray-100 text-medium-gray hover:bg-gray-200",
            )}
          >
            <FiStar className="h-4 w-4" />
          </button>
        )}
        <Link
          href={`/admin/properties/${property._id}/view`}
          title="View Details"
          aria-label={`View ${property.name}`}
          className={cn(iconButton, "bg-gray-100 text-medium-gray hover:bg-gray-200")}
        >
          <FiEye className="h-4 w-4" />
        </Link>
        <Link
          href={`/admin/properties/${property._id}/edit`}
          title="Edit Property"
          aria-label={`Edit ${property.name}`}
          className={cn(iconButton, "bg-blue-100 text-blue-600 hover:bg-blue-200")}
        >
          <FiEdit className="h-4 w-4" />
        </Link>
        <DeletePropertyButton id={property._id} name={property.name} onDeleted={onDeleted} />
      </div>
    </div>
  );
}
