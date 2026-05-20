// app/(auth)/register/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/layout/Logo";
import { useAuth } from "@/hooks/useAuth";

export default function RegisterPage() {
  const { register, isLoading } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", empresa: "", password: "", confirm: "",
  });
  const [error,   setError]   = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const setField = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const pwdStrength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8)  s++;
    if (/[A-Z]/.test(p)) s++;
    if (/\d/.test(p))   s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim())    { setError("Ingresa tu nombre");                    return; }
    if (!form.email)          { setError("Ingresa tu email");                     return; }
    if (form.password.length < 8) { setError("La contraseña debe tener al menos 8 caracteres"); return; }
    if (form.password !== form.confirm) { setError("Las contraseñas no coinciden"); return; }
    const { error: err } = await register({
      name: form.name, email: form.email,
      password: form.password, empresa: form.empresa,
    });
    if (err) setError(err);
  };

  const strengthColors = ["", "#FF5533", "#FF8C42", "#FFB347", "#00D4AA"];
  const strengthLabels = ["", "Muy débil", "Débil", "Buena", "Fuerte"];

  return (
    <div className="animate-fadeUp">
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <Link href="/"><div style={{ display: "inline-flex" }}><Logo size={32} /></div></Link>
      </div>

      <div style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 22,
        padding: "36px 32px",
        backdropFilter: "blur(16px)",
      }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 26, letterSpacing: "-0.02em", marginBottom: 4 }}>
          Crea tu cuenta ✦
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 14, marginBottom: 28 }}>
          10 generaciones gratuitas · Sin tarjeta de crédito
        </p>

        <form onSubmit={submit} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                  Nombre completo *
                </label>
                <input className="input" placeholder="Tu nombre" value={form.name}
                  onChange={setField("name")} autoComplete="name" disabled={isLoading} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                  Nombre del negocio
                </label>
                <input className="input" placeholder="Hotel / Tour..." value={form.empresa}
                  onChange={setField("empresa")} disabled={isLoading} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Email *
              </label>
              <input className="input" type="email" placeholder="tu@negocio.com"
                value={form.email} onChange={setField("email")}
                autoComplete="email" disabled={isLoading} />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Contraseña *
              </label>
              <div style={{ position: "relative" }}>
                <input className="input" type={showPwd ? "text" : "password"} placeholder="Mínimo 8 caracteres"
                  value={form.password} onChange={setField("password")}
                  autoComplete="new-password" disabled={isLoading} style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPwd((v) => !v)}
                  style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "rgba(232,240,255,0.4)", fontSize: 16 }}>
                  {showPwd ? "🙈" : "👁"}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} style={{
                        flex: 1, height: 3, borderRadius: 2, transition: "background 0.3s",
                        background: pwdStrength >= n ? strengthColors[pwdStrength] : "rgba(255,255,255,0.1)",
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strengthColors[pwdStrength] }}>
                    {strengthLabels[pwdStrength]}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Confirmar contraseña *
              </label>
              <input className="input" type={showPwd ? "text" : "password"} placeholder="Repite tu contraseña"
                value={form.confirm} onChange={setField("confirm")}
                autoComplete="new-password" disabled={isLoading} />
            </div>
          </div>

          {error && (
            <div style={{ color: "#FF8877", fontSize: 13, marginTop: 14, background: "rgba(255,85,51,0.1)", padding: "10px 14px", borderRadius: 9 }}>
              {error}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={isLoading}
            style={{ width: "100%", padding: "14px 0", fontSize: 16, marginTop: 20 }}>
            {isLoading ? "Creando cuenta..." : "Crear cuenta gratis →"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "rgba(232,240,255,0.3)", lineHeight: 1.5 }}>
          Al registrarte, aceptas los{" "}
          <span style={{ color: "#FF7755", cursor: "pointer" }}>Términos de Servicio</span>{" "}
          y la{" "}
          <span style={{ color: "#FF7755", cursor: "pointer" }}>Política de Privacidad</span>
        </p>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "rgba(232,240,255,0.45)" }}>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" style={{ color: "#FF7755", fontWeight: 600, textDecoration: "none" }}>
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
