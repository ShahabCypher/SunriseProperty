import { create } from "zustand";

type LeaveGuard = {
  // A form on the page has edits that aren't saved
  dirty: boolean;
  // What the person tried to do, waiting for them to confirm in LeaveDialog
  leave: (() => void) | null;
};

export const useLeaveGuard = create<LeaveGuard>(() => ({ dirty: false, leave: null }));

// Runs the action, first asking if it would throw away unsaved edits
export const confirmLeave = (action: () => void) => {
  if (useLeaveGuard.getState().dirty) useLeaveGuard.setState({ leave: action });
  else action();
};
