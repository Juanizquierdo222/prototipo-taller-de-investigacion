// components/profile/ProfilePage.tsx
"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { GIROS } from "@/lib/constants";
import type { PlanType } from "@/types";

// Re-export PLAN_LIMITS from constants to avoid types/index circular
const PLANS_META: Record<PlanType, { credits: number; label: string; price: string }> = {
  FREE:     { credits: 10,    label: "Gratis",   price: "$0"     },
  STARTER:  { credits: 50,    label: "Starter",  price: "$299"   },
  PRO:      { credits: 200,   label: "Pro",       price: "$699"   },
  BUSINESS: { credits: 99999, label: "Business", price: "$1,499" },
};

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [form, setForm] = useState({
    name:    user?.name    ?? "",
    empresa: user?.empresa ?? "",
    giro:    user?.giro    ?? "Otro",
    ciudad:  user?.ciudad  ?? "Cancún, Q. Roo",
  });

  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");

  const sub     = user?.subscription;
  const plan    = (sub?.plan ?? "FREE") as PlanType;
  const meta    = PLANS_META[plan];
  const usedPct = Math.min(100, ((sub?.creditsUsed ?? 0) / (sub?.creditsTotal ?? 10)) * 100);

  const setField = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    if (!form.name.trim()) { setError("El nombre es requerido"); return; }
    setError(""); setSaving(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "Error al guardar"); return; }
      updateUser(json.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Error de conexión");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease both", maxWidth: 860 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 4 }}>
          ◎ Mi Perfil
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15 }}>
          Gestiona tu información y suscripción
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* ─── Edit form ─────────────────────────────────────── */}
        <div className="card" style={{ padding: 28 }}>
          {/* Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "linear-gradient(135deg,#FF5533,#FF8C42)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 700, color: "#fff",
              boxShadow: "0 6px 20px rgba(255,85,51,0.35)",
            }}>
              {form.name.slice(0, 2).toUpperCase() || "??"}
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 18 }}>
                {form.name || "Tu nombre"}
              </div>
              <div style={{ fontSize: 13, color: "rgba(232,240,255,0.45)" }}>
                {user?.email}
              </div>
            </div>
          </div>

          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 18 }}>
            Información del negocio
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Nombre completo
              </label>
              <input className="input" value={form.name} onChange={setField("name")}
                placeholder="Tu nombre" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Nombre del negocio / empresa
              </label>
              <input className="input" value={form.empresa} onChange={setField("empresa")}
                placeholder="Ej: Hotel Coral Dreams" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Giro turístico
              </label>
              <select className="input" value={form.giro} onChange={setField("giro")}>
                {GIROS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.6)", display: "block", marginBottom: 8 }}>
                Ciudad / Destino
              </label>
              <input className="input" value={form.ciudad} onChange={setField("ciudad")}
                placeholder="Ej: Cancún, Q. Roo" />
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

          {saved && (
            <div style={{
              color: "#00D4AA", fontSize: 13, marginTop: 14,
              background: "rgba(0,212,170,0.1)", padding: "10px 14px", borderRadius: 9,
            }}>
              ✓ Perfil actualizado correctamente
            </div>
          )}

          <button
            className="btn-primary"
            style={{ marginTop: 20, padding: "13px 28px", fontSize: 15, width: "100%" }}
            onClick={save}
            disabled={saving}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>

        {/* ─── Plan / Credits ─────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Current plan */}
          <div style={{
            background: "linear-gradient(135deg,rgba(255,85,51,0.1),rgba(255,140,66,0.06))",
            border: "1px solid rgba(255,85,51,0.2)", borderRadius: 18, padding: 24,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 12, color: "rgba(232,240,255,0.45)", marginBottom: 4 }}>
                  PLAN ACTUAL
                </div>
                <div style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 24 }}>
                  {meta.label}
                </div>
              </div>
              <div className="tag tag-coral">{meta.price}/mes</div>
            </div>

            <div style={{ fontSize: 13, color: "rgba(232,240,255,0.5)", marginBottom: 6 }}>
              Créditos del ciclo
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20 }}>
                {sub?.creditsRemaining ?? 0}
                <span style={{ fontSize: 13, fontWeight: 400, color: "rgba(232,240,255,0.35)", marginLeft: 4 }}>
                  / {sub?.creditsTotal ?? 10}
                </span>
              </span>
              <span style={{ fontSize: 13, color: "rgba(232,240,255,0.45)" }}>
                {Math.round(usedPct)}% usado
              </span>
            </div>
            <div style={{ height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 18 }}>
              <div style={{
                height: "100%", borderRadius: 4, transition: "width 0.4s ease",
                width: `${usedPct}%`,
                background: usedPct > 80
                  ? "linear-gradient(90deg,#FF5533,#ff3333)"
                  : "linear-gradient(90deg,#FF5533,#FF8C42)",
              }} />
            </div>

            {sub?.cycleEndDate && (
              <div style={{ fontSize: 12, color: "rgba(232,240,255,0.35)", marginBottom: 14 }}>
                Ciclo termina: {new Date(sub.cycleEndDate).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}
              </div>
            )}

            <button className="btn-primary" style={{ width: "100%", padding: "12px 0", fontSize: 14 }}>
              Mejorar a Pro →
            </button>
          </div>

          {/* Stats summary */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 18 }}>
              Resumen de cuenta
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { label: "Email",       value: user?.email ?? "—" },
                { label: "Miembro desde", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("es-MX", { month: "long", year: "numeric" }) : "—" },
                { label: "Plan",        value: meta.label },
                { label: "Créditos usados", value: String(sub?.creditsUsed ?? 0) },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <span style={{ fontSize: 13, color: "rgba(232,240,255,0.45)" }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Danger zone */}
          <div style={{ border: "1px solid rgba(255,85,51,0.15)", borderRadius: 14, padding: 20 }}>
            <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 14, color: "#FF8877", marginBottom: 12 }}>
              Zona de peligro
            </h3>
            <p style={{ fontSize: 13, color: "rgba(232,240,255,0.4)", marginBottom: 14, lineHeight: 1.5 }}>
              Las siguientes acciones son irreversibles. Procede con cuidado.
            </p>
            <button className="btn-ghost" style={{
              padding: "9px 18px", fontSize: 13,
              borderColor: "rgba(255,85,51,0.25)", color: "#FF8877",
            }}>
              Eliminar mi cuenta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
