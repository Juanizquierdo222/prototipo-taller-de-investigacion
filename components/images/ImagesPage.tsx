// components/images/ImagesPage.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import type {
  ImageGenerationOptions,
  ImageGenerationResult,
  GeneratedImage,
  ImageSize,
  ImageQuality,
  SupportedImageModel,
} from "@/types";

// ─── CONSTANTS ────────────────────────────────────────────

const IMAGE_TEMPLATES = [
  { icon: "🌊", label: "Playa caribeña",       prompt: "playa paradisíaca en Cancún con agua turquesa cristalina, arena blanca y palmeras al atardecer" },
  { icon: "🤿", label: "Arrecife de coral",    prompt: "arrecife de coral colorido bajo el agua del Caribe con peces tropicales y luz solar filtrándose" },
  { icon: "🛥️", label: "Tour en catamarán",    prompt: "catamarán de lujo navegando en aguas turquesas del Caribe con turistas disfrutando bajo el sol" },
  { icon: "🍹", label: "Gastronomía marina",   prompt: "plato de ceviche y mariscos frescos elegantemente presentado con vista al mar de fondo en Cancún" },
  { icon: "🏨", label: "Suite de hotel",       prompt: "suite de hotel boutique de lujo con piscina privada y vista panorámica al mar Caribe al atardecer" },
  { icon: "🌅", label: "Atardecer caribeño",   prompt: "espectacular atardecer en la playa de Cancún con cielo naranja y rosa reflejado en el agua tranquila" },
  { icon: "🦜", label: "Selva tropical",       prompt: "exuberante selva tropical de la Riviera Maya con cenote de agua azul cristalina rodeado de vegetación" },
  { icon: "🎭", label: "Cultura mexicana",     prompt: "festival tradicional mexicano con trajes típicos coloridos y decoraciones artesanales vibrantes" },
  { icon: "✈️", label: "Agencia de viajes",    prompt: "agencia de viajes moderna en Cancún promocionando paquetes turísticos de lujo, turistas felices, playa caribeña, ambiente premium, estilo cinematográfico" },
];

const STYLE_OPTIONS = [
  { value: "fotorrealista",       label: "📷 Fotorrealista",       desc: "Como fotografía profesional" },
  { value: "ilustración digital", label: "🎨 Ilustración digital",  desc: "Colores vibrantes, estilo gráfico" },
  { value: "acuarela",            label: "🖌️ Acuarela",             desc: "Pinceladas suaves y artísticas" },
  { value: "minimalista",         label: "⬜ Minimalista",          desc: "Limpio y moderno" },
  { value: "vintage / retro",     label: "📼 Vintage / Retro",      desc: "Tono cálido y nostálgico" },
  { value: "editorial / magazine",label: "✨ Editorial",            desc: "Calidad de revista de lujo" },
];

const SIZE_OPTIONS: { value: ImageSize; label: string; icon: string; models: SupportedImageModel[] }[] = [
  { value: "1024x1024", label: "Cuadrada — 1:1",    icon: "⬜", models: ["dall-e-3", "gpt-image-1"] },
  { value: "1792x1024", label: "Horizontal — 16:9", icon: "▬",  models: ["dall-e-3"] },
  { value: "1024x1792", label: "Vertical — 9:16",   icon: "▮",  models: ["dall-e-3"] },
  { value: "1536x1024", label: "Horizontal — 3:2",  icon: "▬",  models: ["gpt-image-1"] },
  { value: "1024x1536", label: "Vertical — 2:3",    icon: "▮",  models: ["gpt-image-1"] },
];

const MODEL_OPTIONS: { value: SupportedImageModel; label: string; desc: string; badge?: string }[] = [
  { value: "dall-e-3",    label: "DALL-E 3",      desc: "Amplia disponibilidad — Recomendado", badge: "✓ Recomendado" },
  { value: "gpt-image-1", label: "GPT-Image-1",   desc: "Requiere acceso especial OpenAI" },
];

// ─── TYPES ────────────────────────────────────────────────

interface GenerationState {
  status: "idle" | "loading" | "success" | "error";
  result: ImageGenerationResult | null;
  error: string;
  loadingStep: number;
}

const LOADING_STEPS = [
  "Analizando tu descripción...",
  "Optimizando el prompt para mejor calidad...",
  "Enviando solicitud a OpenAI...",
  "Generando imagen con IA...",
  "Procesando resultado...",
];

// ─── HELPERS ─────────────────────────────────────────────

function getSizeAspectRatio(size: string): number {
  const map: Record<string, number> = {
    "1024x1024": 1,
    "1792x1024": 1792 / 1024,
    "1024x1792": 1024 / 1792,
    "1536x1024": 1536 / 1024,
    "1024x1536": 1024 / 1536,
  };
  return map[size] ?? 1;
}

function downloadDataUri(dataUri: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUri;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function formatBytes(b64Length: number): string {
  // base64 is ~4/3 the size of binary
  const bytes = Math.round((b64Length * 3) / 4);
  if (bytes > 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

// ─── COMPONENT ───────────────────────────────────────────

export default function ImagesPage() {
  const updateCredits = useAuthStore((s) => s.updateCredits);
  const user          = useAuthStore((s) => s.user);

  // ── Form state ──────────────────────────────────────────
  const [options, setOptions] = useState<ImageGenerationOptions>({
    prompt:  "",
    style:   "fotorrealista",
    size:    "1024x1024",
    quality: "standard",
    model:   "dall-e-3",
  });

  // ── Generation state ────────────────────────────────────
  const [genState, setGenState] = useState<GenerationState>({
    status: "idle", result: null, error: "", loadingStep: 0,
  });

  // ── Gallery state ───────────────────────────────────────
  const [gallery,       setGallery]       = useState<GeneratedImage[]>([]);
  const [galleryPage,   setGalleryPage]   = useState(1);
  const [galleryTotal,  setGalleryTotal]  = useState(0);
  const [galleryLoading,setGalleryLoading]= useState(false);
  const [selectedGallery,setSelectedGallery] = useState<GeneratedImage | null>(null);

  // ── UI state ────────────────────────────────────────────
  const [copied, setCopied] = useState<"prompt" | "revised" | null>(null);

  // Loading step animation
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Credit cost ─────────────────────────────────────────
  const creditCost = options.quality === "hd" ? 2 : 1;
  const creditsLeft = user?.subscription?.creditsRemaining ?? 0;
  const canGenerate = creditsLeft >= creditCost && genState.status !== "loading";

  // ── Fetch gallery ────────────────────────────────────────
  const fetchGallery = useCallback(async (page = 1, append = false) => {
    setGalleryLoading(true);
    try {
      const res  = await fetch(`/api/images?page=${page}&limit=9`);
      const json = await res.json();
      if (json.success) {
        setGallery((prev) => append ? [...prev, ...json.data.images] : json.data.images);
        setGalleryTotal(json.data.pagination.total);
        setGalleryPage(page);
      }
    } catch {/* silent */}
    finally { setGalleryLoading(false); }
  }, []);

  useEffect(() => { fetchGallery(1); }, [fetchGallery]);

  // ── Loading step ticker ───────────────────────────────────
  useEffect(() => {
    if (genState.status === "loading") {
      let step = 0;
      stepTimerRef.current = setInterval(() => {
        step = Math.min(step + 1, LOADING_STEPS.length - 1);
        setGenState((s) => ({ ...s, loadingStep: step }));
      }, 2800);
    } else {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    }
    return () => { if (stepTimerRef.current) clearInterval(stepTimerRef.current); };
  }, [genState.status]);

  // ── Set option helper ────────────────────────────────────
  const setOpt = <K extends keyof ImageGenerationOptions>(
    key: K,
    value: ImageGenerationOptions[K]
  ) => setOptions((o) => ({ ...o, [key]: value }));

  // When model changes, reset size if incompatible
  const handleModelChange = (model: SupportedImageModel) => {
    setOpt("model", model);
    const compatible = SIZE_OPTIONS.find(
      (s) => s.value === options.size && s.models.includes(model)
    );
    if (!compatible) setOpt("size", "1024x1024");
    // gpt-image-1 doesn't support hd in the same way
    if (model === "gpt-image-1" && options.quality === "hd") {
      setOpt("quality", "standard");
    }
  };

  // ── Generate ─────────────────────────────────────────────
  const generate = async () => {
    if (!options.prompt.trim()) {
      setGenState((s) => ({ ...s, status: "error", error: "Describe la imagen que necesitas" }));
      return;
    }

    setGenState({ status: "loading", result: null, error: "", loadingStep: 0 });

    try {
      const res  = await fetch("/api/images", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(options),
      });
      const json = await res.json();

      if (!res.ok) {
        setGenState({ status: "error", result: null, error: json.error ?? "Error al generar", loadingStep: 0 });
        return;
      }

      setGenState({ status: "success", result: json.data, error: "", loadingStep: 0 });
      updateCredits(json.data.creditsUsed);
      // Prepend to gallery without refetching
      fetchGallery(1);
    } catch {
      setGenState({ status: "error", result: null, error: "Error de conexión. Intenta de nuevo.", loadingStep: 0 });
    }
  };

  const handleDownload = (dataUri: string, prompt: string) => {
    const slug = prompt.slice(0, 30).replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
    downloadDataUri(dataUri, `turisai-${slug}-${Date.now()}.png`);
  };

  const handleCopy = async (text: string, key: "prompt" | "revised") => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  // ── Available sizes for selected model ───────────────────
  const availableSizes = SIZE_OPTIONS.filter((s) => s.models.includes(options.model));

  // ─── RENDER ───────────────────────────────────────────────
  return (
    <div style={{ animation: "fadeUp 0.4s ease both" }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", marginBottom: 4 }}>
          🖼 Generador de Imágenes IA
        </h1>
        <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 15 }}>
          Crea imágenes reales para tu negocio turístico con OpenAI DALL·E 3
        </p>
      </div>

      {/* Main 2-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: 24, marginBottom: 32 }}>

        {/* ── LEFT: Configuration panel ─────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Templates */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
              ⚡ Plantillas rápidas
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {IMAGE_TEMPLATES.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setOpt("prompt", t.prompt)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "9px 12px", borderRadius: 9, cursor: "pointer",
                    background: options.prompt === t.prompt
                      ? "rgba(255,85,51,0.12)"
                      : "rgba(255,255,255,0.04)",
                    border: options.prompt === t.prompt
                      ? "1px solid rgba(255,85,51,0.35)"
                      : "1px solid rgba(255,255,255,0.07)",
                    color: "#e8f0ff", fontSize: 12, fontWeight: 500,
                    textAlign: "left", transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 16, flexShrink: 0 }}>{t.icon}</span>
                  <span style={{ lineHeight: 1.3 }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 10 }}>
              ✍️ Descripción de la imagen *
            </label>
            <textarea
              className="input"
              style={{ minHeight: 110, marginBottom: 0 }}
              placeholder="Describe la imagen que quieres crear para tu negocio turístico..."
              value={options.prompt}
              onChange={(e) => setOpt("prompt", e.target.value)}
              maxLength={2000}
            />
            <div style={{ fontSize: 11, color: "rgba(232,240,255,0.25)", textAlign: "right", marginTop: 6 }}>
              {options.prompt.length}/2000
            </div>
          </div>

          {/* Style */}
          <div className="card" style={{ padding: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 12 }}>
              🎨 Estilo artístico
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {STYLE_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setOpt("style", s.value)}
                  style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 14px", borderRadius: 9, cursor: "pointer",
                    background: options.style === s.value
                      ? "rgba(255,85,51,0.1)"
                      : "rgba(255,255,255,0.03)",
                    border: options.style === s.value
                      ? "1px solid rgba(255,85,51,0.3)"
                      : "1px solid rgba(255,255,255,0.06)",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 500, color: options.style === s.value ? "#FF7755" : "#e8f0ff" }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: 11, color: "rgba(232,240,255,0.35)" }}>{s.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size + Quality + Model */}
          <div className="card" style={{ padding: 20 }}>
            {/* Size */}
            <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 10 }}>
              📐 Tamaño / Proporción
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 7, marginBottom: 18 }}>
              {availableSizes.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setOpt("size", s.value as ImageSize)}
                  style={{
                    padding: "10px 8px", borderRadius: 9, cursor: "pointer",
                    background: options.size === s.value
                      ? "rgba(255,85,51,0.12)"
                      : "rgba(255,255,255,0.03)",
                    border: options.size === s.value
                      ? "1px solid rgba(255,85,51,0.35)"
                      : "1px solid rgba(255,255,255,0.06)",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 18 }}>{s.icon}</span>
                  <span style={{ fontSize: 10, color: options.size === s.value ? "#FF7755" : "rgba(232,240,255,0.55)", lineHeight: 1.3, textAlign: "center" }}>
                    {s.label.split(" — ")[0]}
                  </span>
                  <span style={{ fontSize: 9, color: "rgba(232,240,255,0.3)" }}>
                    {s.label.split(" — ")[1]}
                  </span>
                </button>
              ))}
            </div>

            {/* Quality */}
            <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 10 }}>
              ✨ Calidad
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
              {(
                [
                  { value: "standard", label: "Estándar", cost: "1 crédito",  desc: "Rápida y eficiente" },
                  { value: "hd",       label: "HD",       cost: "2 créditos", desc: "Máximo detalle", disabled: options.model === "gpt-image-1" },
                ] as const
              ).map((q) => (
                <button
                  key={q.value}
                  onClick={() => !q.disabled && setOpt("quality", q.value as ImageQuality)}
                  disabled={q.disabled}
                  style={{
                    padding: "12px 10px", borderRadius: 9, cursor: q.disabled ? "not-allowed" : "pointer",
                    opacity: q.disabled ? 0.4 : 1,
                    background: options.quality === q.value
                      ? "rgba(255,85,51,0.1)"
                      : "rgba(255,255,255,0.03)",
                    border: options.quality === q.value
                      ? "1px solid rgba(255,85,51,0.35)"
                      : "1px solid rgba(255,255,255,0.06)",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 600, color: options.quality === q.value ? "#FF7755" : "#e8f0ff" }}>
                    {q.label}
                  </span>
                  <span style={{ fontSize: 11 }} className={options.quality === q.value ? "tag tag-coral" : ""}>
                    {q.cost}
                  </span>
                  <span style={{ fontSize: 10, color: "rgba(232,240,255,0.35)" }}>{q.desc}</span>
                </button>
              ))}
            </div>

            {/* Model */}
            <label style={{ fontSize: 13, fontWeight: 600, color: "rgba(232,240,255,0.7)", display: "block", marginBottom: 10 }}>
              🤖 Modelo IA
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {MODEL_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => handleModelChange(m.value)}
                  style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 14px", borderRadius: 9, cursor: "pointer",
                    background: options.model === m.value
                      ? "rgba(255,85,51,0.1)"
                      : "rgba(255,255,255,0.03)",
                    border: options.model === m.value
                      ? "1px solid rgba(255,85,51,0.3)"
                      : "1px solid rgba(255,255,255,0.06)",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: options.model === m.value ? "#FF7755" : "#e8f0ff" }}>
                      {m.label}
                    </div>
                    <div style={{ fontSize: 11, color: "rgba(232,240,255,0.35)", marginTop: 2 }}>{m.desc}</div>
                  </div>
                  {m.badge && (
                    <span className="tag tag-teal" style={{ fontSize: 10, whiteSpace: "nowrap" }}>{m.badge}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <div>
            {genState.status === "error" && (
              <div style={{
                background: "rgba(255,85,51,0.1)", border: "1px solid rgba(255,85,51,0.25)",
                borderRadius: 10, padding: "12px 16px", marginBottom: 12,
                fontSize: 13, color: "#FF8877", lineHeight: 1.5,
              }}>
                ⚠️ {genState.error}
              </div>
            )}

            <button
              className="btn-primary"
              style={{
                width: "100%", padding: "16px 0", fontSize: 16,
                opacity: canGenerate ? 1 : 0.5,
                cursor: canGenerate ? "pointer" : "not-allowed",
              }}
              onClick={generate}
              disabled={!canGenerate}
            >
              {genState.status === "loading"
                ? "⏳ Generando imagen..."
                : `✦ Generar imagen — ${creditCost} crédito${creditCost > 1 ? "s" : ""} →`}
            </button>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 12, color: "rgba(232,240,255,0.35)" }}>
              <span>⚡ Tienes {creditsLeft} crédito{creditsLeft !== 1 ? "s" : ""}</span>
              <span>~15–30 segundos</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Preview panel ──────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Loading state */}
          {genState.status === "loading" && (
            <div className="card" style={{ flex: 1, padding: 32, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 520 }}>
              <div style={{ position: "relative", marginBottom: 28 }}>
                {/* Outer ring */}
                <div style={{
                  width: 80, height: 80, borderRadius: "50%",
                  border: "3px solid rgba(255,85,51,0.15)",
                  borderTopColor: "#FF5533",
                  animation: "spin 1s linear infinite",
                }} />
                {/* Inner ring */}
                <div style={{
                  position: "absolute", top: 12, left: 12,
                  width: 56, height: 56, borderRadius: "50%",
                  border: "3px solid rgba(0,212,170,0.15)",
                  borderBottomColor: "#00D4AA",
                  animation: "spin 0.7s linear infinite reverse",
                }} />
                <div style={{
                  position: "absolute", top: "50%", left: "50%",
                  transform: "translate(-50%,-50%)",
                  fontSize: 22,
                }}>
                  🖼
                </div>
              </div>

              <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 8, textAlign: "center" }}>
                Creando tu imagen con IA
              </h3>

              <p style={{ color: "#FF7755", fontSize: 14, marginBottom: 28, textAlign: "center" }}>
                {LOADING_STEPS[genState.loadingStep]}
              </p>

              {/* Steps progress */}
              <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
                {LOADING_STEPS.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: i <= genState.loadingStep ? 20 : 8,
                      height: 8,
                      borderRadius: 4,
                      transition: "all 0.4s ease",
                      background: i < genState.loadingStep
                        ? "#00D4AA"
                        : i === genState.loadingStep
                          ? "#FF5533"
                          : "rgba(255,255,255,0.1)",
                    }}
                  />
                ))}
              </div>

              {/* Animated preview placeholder */}
              <div style={{
                width: "100%", maxWidth: 360,
                aspectRatio: String(getSizeAspectRatio(options.size)),
                borderRadius: 14,
                background: "linear-gradient(135deg, rgba(255,85,51,0.08), rgba(0,212,170,0.06))",
                border: "1px solid rgba(255,255,255,0.06)",
                overflow: "hidden",
                position: "relative",
              }}>
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s infinite",
                }} />
              </div>

              <p style={{ fontSize: 12, color: "rgba(232,240,255,0.25)", marginTop: 20, textAlign: "center" }}>
                Las imágenes de alta calidad pueden tardar hasta 30 segundos
              </p>
            </div>
          )}

          {/* Idle / empty state */}
          {genState.status === "idle" && (
            <div className="card" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 48, minHeight: 520, textAlign: "center" }}>
              <div style={{ fontSize: 64, marginBottom: 20, opacity: 0.3 }}>🖼</div>
              <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 10, color: "rgba(232,240,255,0.5)" }}>
                Tu imagen aparecerá aquí
              </h3>
              <p style={{ color: "rgba(232,240,255,0.3)", fontSize: 14, maxWidth: 280, lineHeight: 1.6 }}>
                Elige una plantilla o escribe una descripción y haz clic en Generar
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap", justifyContent: "center" }}>
                {["Fotorrealista", "HD disponible", "Persistencia en DB", "Descarga PNG"].map((f) => (
                  <span key={f} className="tag tag-teal" style={{ fontSize: 12 }}>✓ {f}</span>
                ))}
              </div>
            </div>
          )}

          {/* Success — Generated image */}
          {genState.status === "success" && genState.result && (() => {
            const r = genState.result;
            const b64Size = r.imageDataUri.length;
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* Image */}
                <div style={{
                  borderRadius: 16, overflow: "hidden",
                  border: "1px solid rgba(0,212,170,0.15)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                  position: "relative",
                  background: "#000",
                }}>
                  {/* Success badge */}
                  <div style={{
                    position: "absolute", top: 14, left: 14, zIndex: 2,
                    background: "rgba(0,212,170,0.9)", backdropFilter: "blur(8px)",
                    borderRadius: 20, padding: "5px 12px",
                    fontSize: 12, fontWeight: 600, color: "#fff",
                  }}>
                    ✓ Generada con {r.model}
                  </div>

                  {/* Image element */}
                  <img
                    src={r.imageDataUri}
                    alt={r.originalPrompt}
                    style={{
                      width: "100%",
                      display: "block",
                      maxHeight: "65vh",
                      objectFit: "contain",
                    }}
                  />
                </div>

                {/* Action buttons */}
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    className="btn-primary"
                    style={{ padding: "11px 22px", fontSize: 14, flex: "1 1 auto" }}
                    onClick={() => handleDownload(r.imageDataUri, r.originalPrompt)}
                  >
                    ⬇ Descargar PNG
                  </button>
                  <button
                    className="btn-ghost"
                    style={{ padding: "11px 18px", fontSize: 14 }}
                    onClick={() => handleCopy(r.revisedPrompt, "revised")}
                  >
                    {copied === "revised" ? "✓ Copiado" : "📋 Copiar prompt"}
                  </button>
                  <button
                    className="btn-ghost"
                    style={{ padding: "11px 18px", fontSize: 14 }}
                    onClick={generate}
                  >
                    ↺ Regenerar
                  </button>
                </div>

                {/* Metadata */}
                <div className="card" style={{ padding: 18 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(232,240,255,0.4)", marginBottom: 12, letterSpacing: "0.06em" }}>
                    DETALLES DE GENERACIÓN
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {[
                      { label: "Modelo",   value: r.model },
                      { label: "Tamaño",   value: r.size },
                      { label: "Calidad",  value: r.quality === "hd" ? "HD" : "Estándar" },
                      { label: "Archivo",  value: formatBytes(b64Size) },
                      { label: "Créditos", value: `${r.creditsUsed} usado${r.creditsUsed > 1 ? "s" : ""}` },
                      { label: "Restantes",value: `${r.creditsRemaining} créditos` },
                    ].map(({ label, value }) => (
                      <div key={label} style={{
                        background: "rgba(255,255,255,0.03)",
                        borderRadius: 8, padding: "8px 12px",
                      }}>
                        <div style={{ fontSize: 10, color: "rgba(232,240,255,0.3)", marginBottom: 3 }}>{label}</div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revised prompt */}
                {r.revisedPrompt && r.revisedPrompt !== r.originalPrompt && (
                  <div style={{
                    background: "rgba(0,212,170,0.05)",
                    border: "1px solid rgba(0,212,170,0.12)",
                    borderRadius: 12, padding: 16,
                  }}>
                    <div style={{ fontSize: 12, color: "#00D4AA", fontWeight: 600, marginBottom: 8 }}>
                      🔍 Prompt mejorado por DALL-E 3
                    </div>
                    <p style={{ fontSize: 12, color: "rgba(232,240,255,0.55)", lineHeight: 1.6, fontStyle: "italic" }}>
                      {r.revisedPrompt}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {/* ── Gallery ─────────────────────────────────────── */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 20 }}>
            📚 Mis imágenes generadas
            {galleryTotal > 0 && (
              <span style={{ fontSize: 14, fontWeight: 400, color: "rgba(232,240,255,0.4)", marginLeft: 10 }}>
                ({galleryTotal} total)
              </span>
            )}
          </h2>
          {gallery.length > 0 && (
            <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 13 }}
              onClick={() => fetchGallery(1)}>
              ↺ Actualizar
            </button>
          )}
        </div>

        {galleryLoading && gallery.length === 0 ? (
          /* Skeleton grid */
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{
                aspectRatio: "1", borderRadius: 12,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                overflow: "hidden", position: "relative",
              }}>
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s infinite",
                }} />
              </div>
            ))}
          </div>
        ) : gallery.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px 0",
            border: "1px dashed rgba(255,255,255,0.08)",
            borderRadius: 16,
          }}>
            <div style={{ fontSize: 48, marginBottom: 14, opacity: 0.3 }}>🖼</div>
            <p style={{ color: "rgba(232,240,255,0.35)", fontSize: 15 }}>
              Aún no has generado imágenes. ¡Crea la primera!
            </p>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14 }}>
              {gallery.map((img) => (
                <div
                  key={img.id}
                  onClick={() => setSelectedGallery(img)}
                  style={{
                    position: "relative", borderRadius: 12, overflow: "hidden",
                    cursor: "pointer", border: "1px solid rgba(255,255,255,0.08)",
                    transition: "all 0.2s",
                    aspectRatio: img.imageSize
                      ? String(parseInt(img.imageSize.split("x")[0]) / parseInt(img.imageSize.split("x")[1]))
                      : "1",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = "scale(1.02)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 30px rgba(0,0,0,0.5)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = "scale(1)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                  }}
                >
                  <img
                    src={img.imageUrl}
                    alt={img.negocio}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  {/* Hover overlay */}
                  <div style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(to top, rgba(5,9,26,0.85) 0%, transparent 55%)",
                    display: "flex", flexDirection: "column", justifyContent: "flex-end",
                    padding: 12, opacity: 0, transition: "opacity 0.2s",
                  }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "1")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.opacity = "0")}
                  >
                    <p style={{ fontSize: 11, color: "rgba(232,240,255,0.8)", lineHeight: 1.4 }}>
                      {img.negocio?.slice(0, 55)}{(img.negocio?.length ?? 0) > 55 ? "…" : ""}
                    </p>
                    <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                      <span className="tag tag-teal" style={{ fontSize: 10 }}>{img.imageModel}</span>
                      <span className="tag tag-coral" style={{ fontSize: 10 }}>{img.imageSize}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Load more */}
            {galleryTotal > gallery.length && (
              <div style={{ textAlign: "center", marginTop: 20 }}>
                <button
                  className="btn-ghost"
                  style={{ padding: "11px 28px", fontSize: 14 }}
                  disabled={galleryLoading}
                  onClick={() => fetchGallery(galleryPage + 1, true)}
                >
                  {galleryLoading ? "Cargando..." : `Cargar más (${galleryTotal - gallery.length} restantes)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Lightbox modal ──────────────────────────────── */}
      {selectedGallery && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(5,9,26,0.92)", backdropFilter: "blur(20px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setSelectedGallery(null)}
        >
          <div
            style={{
              maxWidth: "90vw", maxHeight: "90vh",
              display: "flex", gap: 20,
              animation: "fadeUp 0.2s ease both",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            <div style={{ flex: "0 0 auto", maxWidth: "65vw" }}>
              <img
                src={selectedGallery.imageUrl}
                alt={selectedGallery.negocio}
                style={{
                  maxWidth: "100%", maxHeight: "85vh",
                  borderRadius: 16, objectFit: "contain",
                  boxShadow: "0 40px 80px rgba(0,0,0,0.8)",
                }}
              />
            </div>

            {/* Info panel */}
            <div style={{
              width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 14,
              overflowY: "auto",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 16 }}>
                  Detalles
                </h3>
                <button
                  onClick={() => setSelectedGallery(null)}
                  style={{ background: "none", border: "none", color: "rgba(232,240,255,0.5)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}
                >
                  ×
                </button>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: "rgba(232,240,255,0.4)", marginBottom: 8 }}>PROMPT ORIGINAL</div>
                <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(232,240,255,0.75)" }}>
                  {selectedGallery.negocio}
                </p>
              </div>

              {selectedGallery.revisedPrompt && (
                <div className="card" style={{ padding: 16 }}>
                  <div style={{ fontSize: 12, color: "#00D4AA", marginBottom: 8 }}>PROMPT MEJORADO POR IA</div>
                  <p style={{ fontSize: 12, lineHeight: 1.6, color: "rgba(232,240,255,0.55)", fontStyle: "italic" }}>
                    {selectedGallery.revisedPrompt.slice(0, 220)}
                    {(selectedGallery.revisedPrompt.length ?? 0) > 220 ? "…" : ""}
                  </p>
                </div>
              )}

              <div className="card" style={{ padding: 16 }}>
                {[
                  { label: "Modelo",  value: selectedGallery.imageModel  ?? "—" },
                  { label: "Tamaño",  value: selectedGallery.imageSize   ?? "—" },
                  { label: "Calidad", value: selectedGallery.imageQuality === "hd" ? "HD" : "Estándar" },
                  { label: "Fecha",   value: new Date(selectedGallery.createdAt).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }) },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize: 12, color: "rgba(232,240,255,0.4)" }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{value}</span>
                  </div>
                ))}
              </div>

              <button
                className="btn-primary"
                style={{ width: "100%", padding: "13px 0", fontSize: 14 }}
                onClick={() => handleDownload(selectedGallery.imageUrl, selectedGallery.negocio)}
              >
                ⬇ Descargar PNG
              </button>
              <button
                className="btn-ghost"
                style={{ width: "100%", padding: "11px 0", fontSize: 13 }}
                onClick={() => {
                  setOpt("prompt", selectedGallery.negocio);
                  setSelectedGallery(null);
                }}
              >
                ↺ Usar este prompt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
