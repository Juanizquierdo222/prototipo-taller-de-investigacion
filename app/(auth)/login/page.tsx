// app/(auth)/login/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/layout/Logo";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [form,  setForm]  = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const setField = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.email)    { setError("Ingresa tu email");       return; }
    if (!form.password) { setError("Ingresa tu contraseña");  return; }
    const { error: err } = await login(form);
    if (err) setError(err);
  };

  const demoLogin = async () => {
    setForm({ email: "demo@turisai.com", password: "demo1234" });
    setError("");
    const { error: err } = await login({ email: "demo@turisai.com", password: "demo1234" });
    if (err) setError(err);
  };

  return (
    <div className="animate-fadeUp">
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <Link href="/">
          <div style={{ display: "inline-flex" }}><Logo size={32} /></div>
        </Link>
      </div>

      {/* Card */}
      <div style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 22,
        padding: "36px 32px",
        backdropFilter: "blur(16px)",
      }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 26, letterSpacing: "-0.02em", marginBottom: 6 }}>
          Bienvenido de vuelta 👋
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15, marginBottom: 28 }}>
          Inicia sesión en tu cuenta de TurisAI
        </p>

        {/* Demo button */}
        <button
          type="button"
          className="btn-ghost"
          style={{ width: "100%", padding: "12px 0", fontSize: 14, marginBottom: 20 }}
          onClick={demoLogin}
          disabled={isLoading}
        >
          ⚡ Entrar con cuenta demo
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
          <span style={{ fontSize: 12, color: "rgba(232,240,255,0.3)" }}>o con tu cuenta</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }} />
        </div>

        <form onSubmit={submit} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Email
              </label>
              <input
                className="input"
                type="email"
                placeholder="tu@negocio.com"
                value={form.email}
                onChange={setField("email")}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)" }}>
                  Contraseña
                </label>
                <span style={{ fontSize: 12, color: "#FF7755", cursor: "pointer" }}>
                  ¿Olvidaste tu contraseña?
                </span>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  className="input"
                  type={showPwd ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={setField("password")}
                  autoComplete="current-password"
                  disabled={isLoading}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  style={{
                    position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    color: "rgba(232,240,255,0.4)", fontSize: 16,
                  }}
                >
                  {showPwd ? "🙈" : "👁"}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div style={{
              color: "#FF8877", fontSize: 13, marginTop: 14,
              background: "rgba(255,85,51,0.1)", padding: "10px 14px", borderRadius: 9,
            }}>
              {error}
            </div>
          )}

          <button
            className="btn-primary"
            type="submit"
            disabled={isLoading}
            style={{ width: "100%", padding: "14px 0", fontSize: 16, marginTop: 20 }}
          >
            {isLoading ? "Iniciando sesión..." : "Iniciar sesión →"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(232,240,255,0.45)" }}>
          ¿No tienes cuenta?{" "}
          <Link href="/register" style={{ color: "#FF7755", fontWeight: 600, textDecoration: "none" }}>
            Regístrate gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
