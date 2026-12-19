import api from "config/api";

class PropertyService {
  async getAllProperties(params = {}) {
    const response = await api.get("/properties", { params });
    return response.data;
  }

  async getProperty(id) {
    const response = await api.get(`/properties/${id}`);
    return response.data;
  }

  async createProperty(data) {
    const response = await api.post("/properties", data);
    return response.data;
  }

  async updateProperty(id, data) {
    const response = await api.put(`/properties/${id}`, data);
    return response.data;
  }

  async deleteProperty(id) {
    const response = await api.delete(`/properties/${id}`);
    return response.data;
  }

  async permanentDeleteProperty(id) {
    const response = await api.delete(`/properties/${id}/permanent`);
    return response.data;
  }

  async updatePropertyStatus(id, status) {
    const response = await api.patch(`/properties/${id}/status`, { status });
    return response.data;
  }

  async toggleFeaturedStatus(id) {
    const response = await api.patch(`/properties/${id}/toggle-featured`);
    return response.data;
  }

  async bulkUpdateProperties(propertyIds, updateData) {
    const response = await api.patch("/properties/bulk/update", {
      propertyIds,
      updateData,
    });
    return response.data;
  }

  async getPropertyStats() {
    const response = await api.get("/properties/admin/stats");
    return response.data;
  }

  async addPropertyImages(id, imageUrls) {
    const response = await api.post(`/properties/${id}/images`, { imageUrls });
    return response.data;
  }

  async removePropertyImage(id, imageId) {
    const response = await api.delete(`/properties/${id}/images/${imageId}`);
    return response.data;
  }

  async setPrimaryImage(id, imageId) {
    const response = await api.patch(`/properties/${id}/images/${imageId}/primary`);
    return response.data;
  }
}

export default new PropertyService();
