// components/ui/Toast.tsx
"use client";

import type { ToastMessage } from "@/types";

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

const ICONS: Record<ToastMessage["type"], string> = {
  success: "✓",
  error: "✕",
  info: "ℹ",
};

const COLORS: Record<ToastMessage["type"], { bg: string; border: string; color: string }> = {
  success: { bg: "rgba(0,212,170,0.1)", border: "rgba(0,212,170,0.25)", color: "#00D4AA" },
  error: { bg: "rgba(255,85,51,0.1)", border: "rgba(255,85,51,0.25)", color: "#FF7755" },
  info: { bg: "rgba(100,150,255,0.1)", border: "rgba(100,150,255,0.25)", color: "#6496FF" },
};

export default function Toast({ toasts, onRemove }: ToastProps) {
  if (!toasts.length) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: 380,
      }}
    >
      {toasts.map((toast) => {
        const c = COLORS[toast.type];
        return (
          <div
            key={toast.id}
            className="animate-fadeUp"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 18px",
              background: c.bg,
              border: `1px solid ${c.border}`,
              borderRadius: 12,
              backdropFilter: "blur(12px)",
              cursor: "pointer",
            }}
            onClick={() => onRemove(toast.id)}
          >
            <span style={{ color: c.color, fontWeight: 700, fontSize: 16 }}>
              {ICONS[toast.type]}
            </span>
            <span style={{ fontSize: 14, color: "#e8f0ff", flex: 1, lineHeight: 1.4 }}>
              {toast.message}
            </span>
            <span style={{ color: "rgba(232,240,255,0.3)", fontSize: 18 }}>×</span>
          </div>
        );
      })}
    </div>
  );
}
