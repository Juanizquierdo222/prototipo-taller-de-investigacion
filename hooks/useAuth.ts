// hooks/useAuth.ts
"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import type { LoginInput, RegisterInput } from "@/types";

export function useAuth() {
  const router = useRouter();
  const { user, token, isLoading, setUser, logout: storeLogout, setLoading } = useAuthStore();

  const login = async (input: LoginInput): Promise<{ error?: string }> => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error ?? "Error al iniciar sesión" };
      setUser(json.data.user, json.data.token);
      router.push("/dashboard");
      return {};
    } catch {
      return { error: "Error de conexión. Intenta de nuevo." };
    } finally {
      setLoading(false);
    }
  };

  const register = async (input: RegisterInput): Promise<{ error?: string }> => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error ?? "Error al registrarse" };
      setUser(json.data.user, json.data.token);
      router.push("/dashboard");
      return {};
    } catch {
      return { error: "Error de conexión. Intenta de nuevo." };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignorar errores de red al cerrar sesión
    }
    storeLogout();
    router.push("/");
  };

  return { user, token, isLoading, login, register, logout, isAuthenticated: !!user };
}
