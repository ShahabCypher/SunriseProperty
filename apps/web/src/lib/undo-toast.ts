import { toast } from "sonner";
import { getErrorMessage } from "./errors";

// Confirms a change and offers a way back. It outlives the row it came from, which may have left the list
export const undoToast = (message: string, undo: () => Promise<unknown>) =>
  toast.success(message, {
    duration: 8000,
    action: {
      label: "Undo",
      onClick: () =>
        undo().then(
          () => toast.success("Change undone"),
          (error) => toast.error(getErrorMessage(error, "Couldn't undo that. Please try again.")),
        ),
    },
  });
