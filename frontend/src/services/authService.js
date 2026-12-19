import api, { TokenManager } from "config/api";
import { getErrorMessage } from "utils/errors";

class AuthService {
  async login(email, password) {
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { data } = response.data;

      // Store access token in cookie (refresh token is managed via httpOnly cookie)
      if (data.accessToken) {
        TokenManager.setTokens(data.accessToken);
      }

      return response.data;
    } catch (error) {
      // Handle Axios errors
      throw new Error(getErrorMessage(error, "Login failed"));
    }
  }

  async register(name, email, password) {
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      const { data } = response.data;

      // Store access token in cookie (refresh token is managed via httpOnly cookie)
      if (data.accessToken) {
        TokenManager.setTokens(data.accessToken);
      }

      return response.data;
    } catch (error) {
      // Handle Axios errors
      throw new Error(getErrorMessage(error, "Registration failed"));
    }
  }

  async logout() {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error);
      // Continue with local cleanup even if request fails
    } finally {
      // Always clear tokens locally
      TokenManager.clearTokens();
    }
  }

  async getMe() {
    try {
      const response = await api.get("/auth/me");
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "Failed to get user info"));
    }
  }

  async refreshToken() {
    try {
      const response = await api.post("/auth/refresh-token");

      const { data } = response.data;

      if (data.accessToken) {
        TokenManager.setTokens(data.accessToken);
      }

      return response.data;
    } catch (error) {
      // If refresh fails, clear all tokens
      TokenManager.clearTokens();
      throw new Error(getErrorMessage(error, "Token refresh failed"));
    }
  }

  getAccessToken() {
    return TokenManager.getAccessToken();
  }

  isAuthenticated() {
    return TokenManager.isAuthenticated();
  }
}

export default new AuthService();
