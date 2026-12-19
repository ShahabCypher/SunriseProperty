"use client";

import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { useDeleteProperty } from "@/queries/properties";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeletePropertyButton({
  id,
  name,
  onDeleted,
}: {
  id: string;
  name: string;
  onDeleted?: () => void;
}) {
  const remove = useDeleteProperty();
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={(next) => !remove.isPending && setOpen(next)}>
      <AlertDialogTrigger
        title="Delete Property"
        aria-label={`Delete ${name}`}
        className="rounded-lg bg-red-100 p-2 text-red-600 transition-colors hover:bg-red-200"
      >
        <FiTrash2 className="h-4 w-4" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this property?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{name}&rdquo; will be removed from the public listings and the admin list.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={remove.isPending}
            onClick={(event) => {
              // Stay open until the delete finishes, so a failure isn't silently hidden
              event.preventDefault();
              remove.mutate(id, {
                onSuccess: () => {
                  setOpen(false);
                  onDeleted?.();
                },
              });
            }}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {remove.isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
