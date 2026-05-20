// components/history/HistoryPage.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { CONTENT_TYPES } from "@/lib/constants";
import type { Generation } from "@/types";

interface HistoryData {
  generations: Generation[];
  pagination: { page: number; total: number; totalPages: number; hasMore: boolean };
}

function getTypeInfo(contentType?: string | null) {
  const found = CONTENT_TYPES.find(
    (t) => t.id.toUpperCase().replace(/-/g, "_") === contentType
  );
  return found ?? { icon: "✦", label: "Generación", color: "coral" as const };
}

export default function HistoryPage() {
  const [data,    setData]    = useState<HistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [filter,  setFilter]  = useState<"" | "CONTENT" | "IMAGE_PROMPT">("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (filter) params.set("type", filter);
      const res = await fetch(`/api/history?${params}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const deleteOne = async (id: string) => {
    setDeleting(id);
    try {
      const res = await fetch(`/api/history?id=${id}`, { method: "DELETE" });
      if (res.ok) fetchHistory();
    } catch { /* silent */ }
    finally { setDeleting(null); }
  };

  const deleteAll = async () => {
    if (!confirm("¿Eliminar todo el historial?")) return;
    try {
      await fetch("/api/history?all=true", { method: "DELETE" });
      fetchHistory();
    } catch { /* silent */ }
  };

  if (loading && !data) {
    return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 32 }}>
          ◷ Historial
        </h1>
        <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(232,240,255,0.4)" }}>Cargando...</div>
      </div>
    );
  }

  const generations = data?.generations ?? [];
  const pagination  = data?.pagination;

  if (!loading && generations.length === 0 && page === 1 && !filter) {
    return (
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 32 }}>
          ◷ Historial
        </h1>
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.4 }}>📭</div>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 22, marginBottom: 10, color: "rgba(232,240,255,0.6)" }}>
            Sin generaciones aún
          </h2>
          <p style={{ color: "rgba(232,240,255,0.35)", fontSize: 15 }}>
            Usa el Generador IA para crear tu primer contenido
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 4 }}>
            ◷ Historial
          </h1>
          <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15 }}>
            {pagination?.total ?? 0} generaciones en total
          </p>
        </div>
        <button className="btn-ghost" style={{ padding: "10px 18px", fontSize: 13 }} onClick={deleteAll}>
          🗑 Limpiar todo
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {([["", "Todo"], ["CONTENT", "Textos"], ["IMAGE_PROMPT", "Imágenes IA"]] as [typeof filter, string][]).map(([val, label]) => (
          <button key={val} onClick={() => { setFilter(val); setPage(1); }}
            style={{
              padding: "8px 16px", borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: "pointer", border: "none",
              background: filter === val ? "rgba(255,85,51,0.2)" : "rgba(255,255,255,0.06)",
              color: filter === val ? "#FF7755" : "rgba(232,240,255,0.6)",
              transition: "all 0.2s",
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(232,240,255,0.4)" }}>Cargando...</div>
        ) : generations.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(232,240,255,0.4)" }}>
            No hay generaciones con este filtro
          </div>
        ) : (
          generations.map((h) => {
            const info = getTypeInfo(h.contentType);
            const isExpanded = expanded === h.id;
            return (
              <div key={h.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: isExpanded ? 14 : 0 }}>
                  <span style={{ fontSize: 22 }}>{info.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>
                      {h.type === "IMAGE_PROMPT" ? "🖼 Prompt de imagen" : info.label}
                    </div>
                    <div style={{ fontSize: 12, color: "rgba(232,240,255,0.4)" }}>
                      {h.negocio?.slice(0, 40)} · {new Date(h.createdAt).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-ghost" style={{ padding: "7px 14px", fontSize: 12 }}
                      onClick={() => setExpanded(isExpanded ? null : h.id)}>
                      {isExpanded ? "Ocultar" : "Ver"}
                    </button>
                    <button className="btn-ghost" style={{ padding: "7px 14px", fontSize: 12 }}
                      onClick={() => navigator.clipboard.writeText(h.result)}>
                      📋
                    </button>
                    <button
                      onClick={() => deleteOne(h.id)}
                      disabled={deleting === h.id}
                      style={{
                        padding: "7px 14px", fontSize: 12, cursor: "pointer", border: "none",
                        background: "rgba(255,85,51,0.1)", color: "#FF8877", borderRadius: 8, transition: "all 0.2s",
                      }}>
                      {deleting === h.id ? "..." : "🗑"}
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div style={{
                    background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: 16,
                    fontSize: 14, lineHeight: 1.65, color: "rgba(232,240,255,0.75)",
                    whiteSpace: "pre-wrap", marginTop: 4,
                  }}>
                    {h.result}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 24 }}>
          <button className="btn-ghost" style={{ padding: "9px 18px", fontSize: 13 }}
            disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Anterior
          </button>
          <div style={{ display: "flex", alignItems: "center", padding: "9px 16px", fontSize: 13, color: "rgba(232,240,255,0.5)" }}>
            Página {page} de {pagination.totalPages}
          </div>
          <button className="btn-ghost" style={{ padding: "9px 18px", fontSize: 13 }}
            disabled={!pagination.hasMore} onClick={() => setPage((p) => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
