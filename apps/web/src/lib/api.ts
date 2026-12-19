import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

// token management functions
export const TokenManager = {
  setTokens: (accessToken: string) => {
    // Lives as long as the refresh token: an expired access token still tells the
    // interceptor a session exists, so it refreshes instead of logging the user out
    Cookies.set("accessToken", accessToken, {
      expires: 7,
      secure: window.location.protocol === "https:",
      sameSite: "lax",
    });
  },

  getAccessToken: () => Cookies.get("accessToken"),

  clearTokens: () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
  },

  isAuthenticated: () => !!Cookies.get("accessToken"),
};

// api instance (browser only: it reads the access token cookie)
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

// request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = Cookies.get("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// Store for retry logic
let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: unknown) => void }[] = [];
let isRedirecting = false;

const redirectToLogin = () => {
  if (isRedirecting) return;
  TokenManager.clearTokens();
  const { pathname, search } = window.location;
  if (!pathname.startsWith("/admin")) return;
  isRedirecting = true;
  // A full reload on purpose: this runs inside an axios interceptor, outside React's router
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = `/auth/signin?from=${encodeURIComponent(pathname + search)}`;
};

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error || !token) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// handle token expiration with automatic refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;
    const url = originalRequest?.url || "";
    const status = error.response?.status;

    // A wrong password is not an expired session: never refresh for these
    if (!originalRequest || /\/auth\/(login|register)/.test(url)) {
      return Promise.reject(error);
    }

    if ((status === 401 || status === 400) && url.includes("/auth/refresh-token")) {
      redirectToLogin();
      return Promise.reject(error);
    }

    if (status === 401 && !originalRequest._retry) {
      if (!Cookies.get("accessToken")) {
        redirectToLogin();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If we're already refreshing, queue this request
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await api.post("/auth/refresh-token");
        const newAccessToken: string = response.data.data.accessToken;

        TokenManager.setTokens(newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
