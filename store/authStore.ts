// store/authStore.ts
// Estado global de autenticación con Zustand

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserWithSubscription } from "@/types";

interface AuthState {
  user: UserWithSubscription | null;
  token: string | null;
  isLoading: boolean;

  setUser: (user: UserWithSubscription, token: string) => void;
  updateUser: (updates: Partial<UserWithSubscription>) => void;
  updateCredits: (creditsUsed: number) => void;
  logout: () => void;
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      setUser: (user, token) => set({ user, token }),

      updateUser: (updates) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...updates } });
      },

      updateCredits: (creditsUsed: number) => {
        const current = get().user;
        if (!current?.subscription) return;
        set({
          user: {
            ...current,
            subscription: {
              ...current.subscription,
              creditsUsed: current.subscription.creditsUsed + creditsUsed,
              creditsRemaining: Math.max(
                0,
                current.subscription.creditsRemaining - creditsUsed
              ),
            },
          },
        });
      },

      logout: () => set({ user: null, token: null }),

      setLoading: (v) => set({ isLoading: v }),
    }),
    {
      name: "turisai-auth",
      // Solo persistir user y token, no estados de carga
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
