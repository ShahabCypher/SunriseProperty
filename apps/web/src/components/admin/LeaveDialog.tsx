"use client";

import { useLeaveGuard } from "@/stores/leave-guard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function LeaveDialog() {
  const leave = useLeaveGuard((s) => s.leave);

  return (
    <AlertDialog
      open={!!leave}
      onOpenChange={(open) => {
        if (!open) useLeaveGuard.setState({ leave: null });
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
          <AlertDialogDescription>
            The edits you made here haven&apos;t been saved and will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              useLeaveGuard.setState({ dirty: false, leave: null });
              leave?.();
            }}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Discard
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
