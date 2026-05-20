// components/generator/GeneratorPage.tsx
"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { CONTENT_TYPES, TONES } from "@/lib/constants";
import Spinner from "@/components/ui/Spinner";
import type { ContentTypeId, GenerationForm } from "@/types";

const INITIAL_FORM: GenerationForm = {
  negocio: "", servicio: "", publico: "", tono: "Profesional", extras: "",
};

export default function GeneratorPage() {
  const updateCredits = useAuthStore((s) => s.updateCredits);

  const [step,         setStep]         = useState<1 | 2 | 3>(1);
  const [selectedType, setSelectedType] = useState<ContentTypeId | null>(null);
  const [form,         setForm]         = useState<GenerationForm>(INITIAL_FORM);
  const [loading,      setLoading]      = useState(false);
  const [result,       setResult]       = useState("");
  const [copied,       setCopied]       = useState(false);
  const [error,        setError]        = useState("");

  const selectedTypeInfo = CONTENT_TYPES.find((t) => t.id === selectedType);

  const generate = async () => {
    if (!selectedType) { setError("Selecciona un tipo de contenido"); return; }
    if (!form.negocio.trim()) { setError("Describe tu negocio turístico"); return; }

    setError(""); setLoading(true); setResult(""); setStep(3);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: selectedType,
          typeLabel: selectedTypeInfo?.label ?? selectedType,
          ...form,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Error al generar contenido");
        setStep(2);
        return;
      }

      setResult(json.data.result);
      updateCredits(1);
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setStep(1); setSelectedType(null); setResult("");
    setError(""); setForm(INITIAL_FORM);
  };

  const setField = (key: keyof GenerationForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 4 }}>
          ✦ Generador de Contenido IA
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15 }}>
          Crea contenido publicitario profesional en segundos
        </p>
      </div>

      {/* Progress steps */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 36 }}>
        {([ ["1","Tipo"], ["2","Datos"], ["3","Resultado"] ] as [string,string][]).map(([n, l], i) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700,
              background: step > i + 1 ? "#00D4AA" : step === i + 1 ? "linear-gradient(135deg,#FF5533,#FF8C42)" : "rgba(255,255,255,0.06)",
              color: step >= i + 1 ? "#fff" : "rgba(232,240,255,0.35)",
              border: step === i + 1 ? "none" : "1px solid rgba(255,255,255,0.1)",
            }}>
              {step > i + 1 ? "✓" : n}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: step >= i + 1 ? "#e8f0ff" : "rgba(232,240,255,0.35)" }}>{l}</span>
            {i < 2 && <div style={{ width: 32, height: 1, background: step > i + 1 ? "#00D4AA" : "rgba(255,255,255,0.1)" }} />}
          </div>
        ))}
      </div>

      {/* STEP 1 — Type */}
      {step === 1 && (
        <div>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 20 }}>
            ¿Qué tipo de contenido necesitas?
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 14 }}>
            {CONTENT_TYPES.map((t, i) => (
              <div key={t.id} className="card" style={{
                padding: 20, cursor: "pointer",
                border: selectedType === t.id ? "1px solid rgba(255,85,51,0.5)" : "1px solid rgba(255,255,255,0.08)",
                background: selectedType === t.id ? "rgba(255,85,51,0.08)" : "rgba(255,255,255,0.04)",
                animation: `fadeUp 0.3s ease ${i * 0.04}s both`,
              }} onClick={() => setSelectedType(t.id)}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{t.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{t.label}</div>
                <div style={{ fontSize: 12, color: "rgba(232,240,255,0.4)" }}>{t.desc}</div>
                {selectedType === t.id && (
                  <div className="tag tag-coral" style={{ marginTop: 10, fontSize: 11 }}>✓ Seleccionado</div>
                )}
              </div>
            ))}
          </div>
          {error && <div style={{ color: "#FF8877", fontSize: 13, marginTop: 12 }}>{error}</div>}
          <button className="btn-primary" style={{ marginTop: 24, padding: "13px 32px", fontSize: 15 }}
            onClick={() => { if (!selectedType) { setError("Selecciona un tipo"); return; } setError(""); setStep(2); }}>
            Siguiente →
          </button>
        </div>
      )}

      {/* STEP 2 — Form */}
      {step === 2 && (
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 20 }}>
            Cuéntanos sobre tu negocio
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 8 }}>
                🏢 Nombre y tipo de negocio *
              </label>
              <input className="input" placeholder="Ej: Hotel Coral Dreams — hotel boutique frente al mar en Cancún"
                value={form.negocio} onChange={setField("negocio")} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 8 }}>
                🎯 Servicio o producto a promocionar
              </label>
              <input className="input" placeholder="Ej: Tour en catamarán con snorkel y comida incluida"
                value={form.servicio} onChange={setField("servicio")} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 8 }}>
                👥 Público objetivo
              </label>
              <input className="input" placeholder="Ej: Familias con niños, parejas en luna de miel, turistas millennials"
                value={form.publico} onChange={setField("publico")} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 8 }}>
                🎭 Tono del contenido
              </label>
              <select className="input" value={form.tono} onChange={setField("tono")}>
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 8 }}>
                ✨ Información adicional (opcional)
              </label>
              <textarea className="input" placeholder="Ej: Oferta especial de temporada, descuento del 20%, incluye transporte desde hotel..."
                value={form.extras} onChange={setField("extras")} />
            </div>
          </div>
          {error && (
            <div style={{ color: "#FF8877", fontSize: 13, marginTop: 12, background: "rgba(255,85,51,0.1)", padding: "10px 14px", borderRadius: 9 }}>
              {error}
            </div>
          )}
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button className="btn-ghost" style={{ padding: "13px 24px", fontSize: 15 }} onClick={() => setStep(1)}>← Atrás</button>
            <button className="btn-primary" style={{ padding: "13px 32px", fontSize: 15 }} onClick={generate}>
              ✦ Generar con IA →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Result */}
      {step === 3 && (
        <div style={{ maxWidth: 740 }}>
          {loading ? (
            <div className="card" style={{ padding: 40, textAlign: "center" }}>
              <Spinner label="La IA está creando el contenido perfecto para tu negocio..." />
            </div>
          ) : result ? (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div className="tag tag-teal" style={{ fontSize: 13, padding: "6px 14px" }}>✓ Contenido generado</div>
                {selectedTypeInfo && (
                  <div className="tag tag-coral" style={{ fontSize: 12 }}>
                    {selectedTypeInfo.icon} {selectedTypeInfo.label}
                  </div>
                )}
              </div>
              <div className="result-box" style={{ marginBottom: 20 }}>
                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, fontSize: 15, color: "rgba(232,240,255,0.88)" }}>
                  {result}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="btn-primary" style={{ padding: "12px 24px", fontSize: 14 }} onClick={copy}>
                  {copied ? "✓ Copiado!" : "📋 Copiar texto"}
                </button>
                <button className="btn-ghost" style={{ padding: "12px 20px", fontSize: 14 }} onClick={generate}>
                  ↺ Regenerar
                </button>
                <button className="btn-ghost" style={{ padding: "12px 20px", fontSize: 14 }} onClick={reset}>
                  ✦ Nuevo contenido
                </button>
              </div>
              {error && <div style={{ color: "#FF8877", fontSize: 13, marginTop: 12 }}>{error}</div>}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
