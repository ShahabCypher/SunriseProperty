"use client";

import { useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiEdit, FiExternalLink, FiEye, FiStar, FiTrash2 } from "react-icons/fi";
import { PROPERTY_STATUSES, type Property, type PropertyStatus } from "@sunrise/shared";
import { statusLabel } from "@/lib/format";
import { canDeleteProperty, canEditProperty } from "@/lib/permissions";
import { useAuth } from "@/stores/auth";
import { useToggleFeatured, useUpdatePropertyStatus } from "@/queries/properties";
import { StatusBadge } from "@/components/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeletePropertyDialog } from "./DeletePropertyDialog";

// Status picker, Edit and a menu with the rest, shared by the card, the table row and the view page.
// People only see the controls the API would accept from them
export function PropertyActions({
  property,
  onDeleted,
  onViewPage = false,
}: {
  property: Property;
  onDeleted?: () => void;
  // The view page has its own View on site and Edit buttons
  onViewPage?: boolean;
}) {
  const user = useAuth((s) => s.user);
  const isAdmin = user?.role === "admin";
  const canEdit = canEditProperty(user, property);
  const canDelete = canDeleteProperty(user, property);
  const updateStatus = useUpdatePropertyStatus();
  const toggleFeatured = useToggleFeatured();
  const [deleting, setDeleting] = useState(false);
  const busy = updateStatus.isPending || toggleFeatured.isPending;
  // Show the new value while it saves; a failed save falls back to the old one
  const status = updateStatus.isPending ? updateStatus.variables.status : property.status;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {canEdit ? (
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
          <SelectTrigger
            size="sm"
            aria-label={`Status of ${property.name}`}
            className="w-32 text-xs disabled:opacity-100"
          >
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
      ) : (
        <StatusBadge status={property.status} />
      )}

      <div className="flex gap-2">
        {canEdit && !onViewPage && (
          <Link
            href={`/admin/properties/${property._id}/edit`}
            aria-label={`Edit ${property.name}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <FiEdit /> Edit
          </Link>
        )}
        {(!onViewPage || isAdmin || canDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" aria-label={`More actions for ${property.name}`}>
                More <FiChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {!onViewPage && (
                <DropdownMenuItem asChild>
                  <Link href={`/admin/properties/${property._id}/view`}>
                    <FiEye /> View details
                  </Link>
                </DropdownMenuItem>
              )}
              {!onViewPage && property.status !== "off-market" && (
                <DropdownMenuItem asChild>
                  <Link href={`/properties/${property._id}`} target="_blank">
                    <FiExternalLink /> View on site
                  </Link>
                </DropdownMenuItem>
              )}
              {isAdmin && (
                <DropdownMenuItem
                  disabled={busy}
                  onSelect={() => toggleFeatured.mutate(property._id)}
                >
                  <FiStar />
                  {property.isFeatured ? "Remove from featured" : "Mark as featured"}
                </DropdownMenuItem>
              )}
              {canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                    <FiTrash2 /> Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <DeletePropertyDialog
        id={property._id}
        name={property.name}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={onDeleted}
      />
    </div>
  );
}
