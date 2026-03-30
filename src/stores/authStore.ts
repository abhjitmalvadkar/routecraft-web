import { create } from "zustand";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  initialize: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  login: (token: string, user: User) => {
    localStorage.setItem("routecraft-token", token);
    localStorage.setItem("routecraft-user", JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem("routecraft-token");
    localStorage.removeItem("routecraft-user");
    set({ token: null, user: null, isAuthenticated: false });
    window.location.href = "/login";
  },

  initialize: () => {
    const token = localStorage.getItem("routecraft-token");
    const userStr = localStorage.getItem("routecraft-user");
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        set({ token, user, isAuthenticated: true });
      } catch {
        get().logout();
      }
    }
  },

  updateUser: (updates: Partial<User>) => {
    const current = get().user;
    if (current) {
      const updated = { ...current, ...updates };
      localStorage.setItem("routecraft-user", JSON.stringify(updated));
      set({ user: updated });
    }
  },
}));
