// components/dashboard/DashboardPage.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { CONTENT_TYPES } from "@/lib/constants";
import type { Generation } from "@/types";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [recent, setRecent] = useState<Generation[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await fetch("/api/history?limit=4");
        const json = await res.json();
        if (json.success) setRecent(json.data.generations);
      } catch { /* silent */ }
      finally { setLoadingHistory(false); }
    };
    fetchRecent();
  }, []);

  const sub = user?.subscription;
  const creditsUsed      = sub?.creditsUsed ?? 0;
  const creditsTotal     = sub?.creditsTotal ?? 10;
  const creditsRemaining = sub?.creditsRemaining ?? 0;
  const usedPct          = Math.min(100, (creditsUsed / creditsTotal) * 100);

  const STATS = [
    { label: "Créditos restantes", value: String(creditsRemaining), delta: `${creditsTotal} totales`, icon: "⚡" },
    { label: "Créditos usados",    value: String(creditsUsed),      delta: `${Math.round(usedPct)}% del plan`, icon: "✨" },
    { label: "Plan activo",        value: sub?.plan ?? "FREE",      delta: "Activo",   icon: "🏢" },
    { label: "Generaciones",       value: String(recent.length > 0 ? recent.length : "—"), delta: "recientes", icon: "◷" },
  ];

  // Icon map para history items
  const getTypeIcon = (contentType?: string | null) => {
    const found = CONTENT_TYPES.find(
      (t) => t.id.toUpperCase() === contentType?.replace(/_/g, "_")
    );
    return found?.icon ?? "✦";
  };

  const getTypeLabel = (contentType?: string | null) => {
    const found = CONTENT_TYPES.find(
      (t) => t.id.toUpperCase().replace(/_/g, "_") === contentType
    );
    return found?.label ?? "Generación";
  };

  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 32, letterSpacing: "-0.02em", marginBottom: 4 }}>
          Hola, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15 }}>
          Bienvenido a TurisAI — Tu asistente de contenido para{" "}
          <strong style={{ color: "rgba(232,240,255,0.8)" }}>{user?.empresa || "tu negocio"}</strong>
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 32 }}>
        {STATS.map((s, i) => (
          <div key={i} className="stat-card" style={{ animation: `fadeUp 0.4s ease ${i * 0.07}s both` }}>
            <div style={{ fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 4 }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, color: "rgba(232,240,255,0.45)" }}>{s.label}</div>
            <div className="tag tag-teal" style={{ marginTop: 10, fontSize: 11 }}>{s.delta}</div>
          </div>
        ))}
      </div>

      {/* Credit progress bar */}
      <div className="card" style={{ padding: "20px 24px", marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>⚡ Uso de créditos del ciclo</span>
          <span className="tag tag-coral" style={{ fontSize: 12 }}>Plan {sub?.plan ?? "FREE"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(232,240,255,0.5)", marginBottom: 8 }}>
          <span>{creditsUsed} usados</span>
          <span>{creditsRemaining} restantes de {creditsTotal}</span>
        </div>
        <div style={{ height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 4 }}>
          <div style={{
            height: "100%", borderRadius: 4, transition: "width 0.5s ease",
            width: `${usedPct}%`,
            background: usedPct > 80
              ? "linear-gradient(90deg,#FF5533,#ff3333)"
              : "linear-gradient(90deg,#FF5533,#FF8C42)",
          }} />
        </div>
      </div>

      {/* Quick Generate */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 16 }}>
          ✦ Generación rápida
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12 }}>
          {CONTENT_TYPES.slice(0, 4).map((t, i) => (
            <Link key={t.id} href="/generator">
              <div className="card" style={{
                padding: 18, cursor: "pointer",
                animation: `fadeUp 0.4s ease ${i * 0.05}s both`,
              }}>
                <div style={{ fontSize: 26, marginBottom: 10 }}>{t.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{t.label}</div>
                <div style={{ fontSize: 12, color: "rgba(232,240,255,0.4)" }}>{t.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* CTA + Recent history */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{
          background: "linear-gradient(135deg,rgba(255,85,51,0.12),rgba(255,140,66,0.08))",
          border: "1px solid rgba(255,85,51,0.2)", borderRadius: 18, padding: 28,
        }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>✦</div>
          <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 8 }}>
            Genera tu primer contenido
          </h3>
          <p style={{ color: "rgba(232,240,255,0.55)", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
            Describe tu negocio y deja que la IA cree el contenido perfecto para tus redes sociales.
          </p>
          <Link href="/generator">
            <button className="btn-primary" style={{ padding: "11px 24px", fontSize: 14 }}>
              Ir al generador →
            </button>
          </Link>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>
            Generaciones recientes
          </h3>
          {loadingHistory ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: "rgba(232,240,255,0.3)", fontSize: 13 }}>
              Cargando...
            </div>
          ) : recent.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 0", color: "rgba(232,240,255,0.3)", fontSize: 14 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
              Aún no has generado contenido
            </div>
          ) : (
            recent.map((h, i) => (
              <div key={h.id} style={{
                display: "flex", gap: 12, alignItems: "center",
                padding: "10px 0",
                borderBottom: i < recent.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
              }}>
                <div style={{ fontSize: 20 }}>{getTypeIcon(h.contentType)}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{getTypeLabel(h.contentType)}</div>
                  <div style={{ fontSize: 11, color: "rgba(232,240,255,0.35)" }}>
                    {h.negocio?.slice(0, 30)} · {new Date(h.createdAt).toLocaleDateString("es-MX")}
                  </div>
                </div>
                <div className="tag tag-teal" style={{ marginLeft: "auto", fontSize: 11 }}>✓</div>
              </div>
            ))
          )}
          {recent.length > 0 && (
            <Link href="/history">
              <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: "#FF7755", cursor: "pointer", fontWeight: 600 }}>
                Ver todo el historial →
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
