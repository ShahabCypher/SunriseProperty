import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { InquiryStatus } from "@sunrise/shared";
import { getErrorMessage } from "@/lib/errors";
import { inquiryService } from "@/services/inquiries";

export const useInquiries = (params: { status?: string; page?: number; limit?: number }) =>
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inquiries"] }),
    onError: (error) => toast.error(getErrorMessage(error, "Failed to update inquiry")),
  });
};
