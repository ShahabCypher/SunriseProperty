import type { ApiResponse, User } from "@sunrise/shared";
import api, { TokenManager } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";

type AuthPayload = { user: User; accessToken: string };

const authenticate = async (path: string, body: object, fallback: string) => {
  try {
    const { data } = await api.post<ApiResponse<AuthPayload>>(path, body);
    // Refresh token arrives as an httpOnly cookie; the access token is ours to keep
    if (data.data.accessToken) TokenManager.setTokens(data.data.accessToken);
    return data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, fallback));
  }
};

export const authService = {
  login: (email: string, password: string) =>
    authenticate("/auth/login", { email, password }, "Login failed"),

  register: (name: string, email: string, password: string) =>
    authenticate("/auth/register", { name, email, password }, "Registration failed"),

  async logout() {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Continue with local cleanup even if request fails
      console.error("Logout request failed:", error);
    } finally {
      TokenManager.clearTokens();
    }
  },

  async getMe() {
    const { data } = await api.get<ApiResponse<{ user: User }>>("/auth/me");
    return data.data.user;
  },
};
