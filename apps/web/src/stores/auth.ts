import { create } from "zustand";
import type { User } from "@sunrise/shared";
import { TokenManager } from "@/lib/api";
import { authService } from "@/services/auth";

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  initialized: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

const signedOut = { user: null, isAuthenticated: false };

export const useAuth = create<AuthState>()((set, get) => {
  // login and register share the same state changes
  const signIn = async (request: Promise<{ user: User }>) => {
    set({ loading: true });
    try {
      const { user } = await request;
      set({ user, isAuthenticated: true });
      return user;
    } catch (error) {
      set(signedOut);
      throw error;
    } finally {
      set({ loading: false });
    }
  };

  return {
    ...signedOut,
    loading: false,
    initialized: false,

    // Restores the session from the access token cookie on first load
    async initialize() {
      if (get().initialized || get().loading) return;
      if (!TokenManager.getAccessToken()) {
        set({ initialized: true });
        return;
      }
      set({ loading: true });
      try {
        const user = await authService.getMe();
        set({ user, isAuthenticated: true });
      } catch {
        set(signedOut);
      } finally {
        set({ loading: false, initialized: true });
      }
    },

    login: (email, password) => signIn(authService.login(email, password)),
    register: (name, email, password) => signIn(authService.register(name, email, password)),

    async logout() {
      await authService.logout();
      set(signedOut);
    },
  };
});

export const isStaff = (user: User | null) => user?.role === "admin" || user?.role === "agent";
