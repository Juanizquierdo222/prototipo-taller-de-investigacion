// components/layout/Sidebar.tsx
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logo from "./Logo";
import { useAuth } from "@/hooks/useAuth";
import type { SidebarLink } from "@/types";

const LINKS: SidebarLink[] = [
  { id: "dashboard",  icon: "▦",  label: "Dashboard"   },
  { id: "generator",  icon: "✦",  label: "Generador IA",  badge: "IA" },
  { id: "images",     icon: "🖼",  label: "Imágenes IA" },
  { id: "history",    icon: "◷",  label: "Historial"   },
  { id: "profile",    icon: "◎",  label: "Mi Perfil"   },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const creditsRemaining = user?.subscription?.creditsRemaining ?? 0;
  const creditsTotal     = user?.subscription?.creditsTotal ?? 10;
  const creditsPct       = Math.min(100, (creditsRemaining / creditsTotal) * 100);

  const sidebarContent = (
    <div
      style={{
        width: 240,
        minHeight: "100vh",
        background: "rgba(255,255,255,0.02)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        flexDirection: "column",
        padding: "20px 12px",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 50,
        transition: "transform 0.25s ease",
      }}
    >
      <div style={{ padding: "4px 8px 24px" }}>
        <Logo size={26} />
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(232,240,255,0.25)", letterSpacing: "0.08em", padding: "0 14px", marginBottom: 6 }}>
          MENÚ
        </div>
        {LINKS.map((l) => {
          const active = pathname === `/${l.id}`;
          return (
            <Link
              key={l.id}
              href={`/${l.id}`}
              className={`sidebar-link ${active ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <span style={{ fontSize: 16 }}>{l.icon}</span>
              <span>{l.label}</span>
              {l.badge && (
                <span className="tag tag-coral" style={{ marginLeft: "auto", fontSize: 10, padding: "2px 7px" }}>
                  {l.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Credits widget */}
      <div
        style={{
          background: "rgba(255,85,51,0.08)",
          border: "1px solid rgba(255,85,51,0.15)",
          borderRadius: 14,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 12, color: "rgba(232,240,255,0.5)", marginBottom: 6 }}>
          ⚡ Créditos disponibles
        </div>
        <div style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 22, color: "#FF7755", marginBottom: 8 }}>
          {creditsRemaining}
          <span style={{ fontSize: 13, fontWeight: 500, color: "rgba(232,240,255,0.35)", marginLeft: 4 }}>
            / {creditsTotal}
          </span>
        </div>
        <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 10 }}>
          <div
            style={{
              height: "100%",
              width: `${creditsPct}%`,
              background: "linear-gradient(90deg,#FF5533,#FF8C42)",
              borderRadius: 4,
              transition: "width 0.3s ease",
            }}
          />
        </div>
        <Link href="/profile">
          <button className="btn-primary" style={{ width: "100%", padding: "8px 0", fontSize: 12 }}>
            Recargar créditos
          </button>
        </Link>
      </div>

      {/* User info + logout */}
      <button
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px",
          cursor: "pointer",
          background: "none",
          border: "none",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          width: "100%",
          textAlign: "left",
          transition: "opacity 0.2s",
        }}
        onClick={logout}
        title="Cerrar sesión"
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#FF5533,#FF8C42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "#fff",
            flexShrink: 0,
          }}
        >
          {user?.name?.slice(0, 2).toUpperCase() ?? "??"}
        </div>
        <div style={{ overflow: "hidden", flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: "#e8f0ff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.name ?? "Usuario"}
          </div>
          <div style={{ fontSize: 11, color: "rgba(232,240,255,0.4)" }}>
            {user?.empresa ?? ""}
          </div>
        </div>
        <span style={{ color: "rgba(232,240,255,0.3)", fontSize: 14 }}>↩</span>
      </button>
    </div>
  );

  return sidebarContent;
}
