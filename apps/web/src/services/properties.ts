import type { ApiResponse, Pagination, Property, PropertyStats } from "@sunrise/shared";
import api from "@/lib/api";

export type PropertyList = { properties: Property[]; pagination: Pagination };
export type PropertyParams = Record<string, string | number | boolean | undefined>;
type One = ApiResponse<{ property: Property }>;

const one = async (request: Promise<{ data: One }>) => (await request).data.data.property;

export const propertyService = {
  async list(params: PropertyParams = {}) {
    const { data } = await api.get<ApiResponse<PropertyList>>("/properties", { params });
    return data.data;
  },
  get: (id: string) => one(api.get(`/properties/${id}`)),
  create: (body: object) => one(api.post("/properties", body)),
  update: (id: string, body: object) => one(api.put(`/properties/${id}`, body)),
  remove: (id: string) => api.delete(`/properties/${id}`),
  updateStatus: (id: string, status: Property["status"]) =>
    one(api.patch(`/properties/${id}/status`, { status })),
  toggleFeatured: (id: string) => one(api.patch(`/properties/${id}/toggle-featured`)),
  addImages: (id: string, imageUrls: string[]) =>
    one(api.post(`/properties/${id}/images`, { imageUrls })),
  removeImage: (id: string, imageId: string) =>
    one(api.delete(`/properties/${id}/images/${imageId}`)),
  setPrimaryImage: (id: string, imageId: string) =>
    one(api.patch(`/properties/${id}/images/${imageId}/primary`)),
  async stats() {
    const { data } = await api.get<ApiResponse<PropertyStats>>("/properties/admin/stats");
    return data.data;
  },
};
