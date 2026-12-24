import type {
  ApiResponse,
  Inquiry,
  InquiryInput,
  InquiryStatus,
  Pagination,
} from "@sunrise/shared";
import api from "@/lib/api";

export type InquiryList = { inquiries: Inquiry[]; newCount: number; pagination: Pagination };

export type InquiryParams = { status?: string; search?: string; page?: number; limit?: number };

export const inquiryService = {
  submit: (body: InquiryInput) => api.post("/inquiries", body),
  async list(params: InquiryParams = {}) {
    const { data } = await api.get<ApiResponse<InquiryList>>("/inquiries", { params });
    return data.data;
  },
  updateStatus: (id: string, status: InquiryStatus) =>
    api.patch(`/inquiries/${id}/status`, { status }),
};
