import api from "config/api";

class InquiryService {
  async submit(data) {
    const response = await api.post("/inquiries", data);
    return response.data;
  }

  async getInquiries(params = {}) {
    const response = await api.get("/inquiries", { params });
    return response.data;
  }

  async updateStatus(id, status) {
    const response = await api.patch(`/inquiries/${id}/status`, { status });
    return response.data;
  }
}

export default new InquiryService();
