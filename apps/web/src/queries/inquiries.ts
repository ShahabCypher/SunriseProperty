import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { InquiryStatus } from "@sunrise/shared";
import { getErrorMessage } from "@/lib/errors";
import { undoToast } from "@/lib/undo-toast";
import { inquiryService, type InquiryParams } from "@/services/inquiries";

export const useInquiries = (params: InquiryParams) =>
  useQuery({
    queryKey: ["inquiries", params],
    queryFn: () => inquiryService.list(params),
    placeholderData: keepPreviousData,
  });

export const useNewInquiryCount = () =>
  useInquiries({ status: "new", limit: 1 }).data?.newCount ?? 0;

export const useUpdateInquiryStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: InquiryStatus }) =>
      inquiryService.updateStatus(id, status),
    onSuccess: (_result, { id, status }) => {
      const refresh = () => queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      undoToast(status === "handled" ? "Marked as handled" : "Marked as new", async () => {
        await inquiryService.updateStatus(id, status === "handled" ? "new" : "handled");
        await refresh();
      });
      return refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Failed to update inquiry")),
  });
};
