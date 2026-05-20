// components/landing/LandingPage.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/layout/Logo";
import Orb from "@/components/layout/Orb";

const FEATURES = [
  { icon: "🤖", title: "IA Generativa",  desc: "Powered por Claude AI — el modelo más avanzado para contenido turístico en español." },
  { icon: "📱", title: "Redes Sociales", desc: "Instagram, Facebook, TikTok, WhatsApp. El tono correcto para cada plataforma." },
  { icon: "⚡", title: "En segundos",    desc: "De 0 a contenido listo en menos de 10 segundos. Sin redactores, sin agencias." },
  { icon: "🎯", title: "Optimizado",     desc: "Textos con hooks, CTAs y hashtags que generan engagement y conversiones reales." },
  { icon: "🏖️", title: "Para Cancún",    desc: "Entrenado con el lenguaje turístico de la Riviera Maya y la identidad caribeña." },
  { icon: "📊", title: "Analítica",      desc: "Mide el rendimiento de tu contenido y aprende qué funciona para tu negocio." },
];

const TESTIMONIALS = [
  { name: "Laura Méndez",  role: "Hotel Boutique, Cancún",          text: "Antes tardaba 2 horas en escribir un post. Ahora con TurisAI lo tengo en segundos y funciona mejor.", avatar: "LM" },
  { name: "Carlos Vega",   role: "Tour Operador, Playa del Carmen", text: "Mis reservas aumentaron 40% desde que empecé a usar el contenido generado con TurisAI.", avatar: "CV" },
  { name: "Ana Torres",    role: "Restaurante Frente al Mar",       text: "El contenido suena exactamente como mi marca. No parece IA — parece escrito por un experto.", avatar: "AT" },
];

const PLANS = [
  {
    name: "Starter", price: "$299", period: "/mes", credits: "50 generaciones",
    features: ["Instagram & Facebook", "3 tipos de contenido", "Historial 30 días"],
    color: "rgba(255,255,255,0.05)", featured: false,
  },
  {
    name: "Pro", price: "$699", period: "/mes", credits: "200 generaciones",
    features: ["Todas las redes", "8 tipos de contenido", "Historial ilimitado", "Exportar PDF", "Soporte prioritario"],
    color: "rgba(255,85,51,0.08)", featured: true,
  },
  {
    name: "Business", price: "$1,499", period: "/mes", credits: "Ilimitado",
    features: ["Todo en Pro", "API Access", "Multi-usuario", "Panel admin", "Onboarding dedicado"],
    color: "rgba(255,255,255,0.05)", featured: false,
  },
];

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  return (
    <div style={{ minHeight: "100vh", background: "#05091a", overflow: "hidden", position: "relative" }}>
      {/* Background orbs */}
      <Orb style={{ width: 600, height: 600, background: "rgba(255,85,51,0.08)", top: -200, left: -200 }} />
      <Orb style={{ width: 500, height: 500, background: "rgba(0,212,170,0.06)", top: 200, right: -100 }} />
      <Orb style={{ width: 400, height: 400, background: "rgba(100,150,255,0.05)", bottom: 0, left: "30%" }} />

      {/* Navbar */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(5,9,26,0.8)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "0 5%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64,
      }}>
        <Logo size={30} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {["Características", "Precios", "Casos de Éxito"].map((l) => (
            <button key={l} style={{
              background: "none", border: "none", color: "rgba(232,240,255,0.6)",
              padding: "8px 14px", fontSize: 14, fontWeight: 500, cursor: "pointer",
              fontFamily: "var(--font-jakarta)", transition: "color 0.2s",
            }}
              onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.color = "#e8f0ff")}
              onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.color = "rgba(232,240,255,0.6)")}
            >{l}</button>
          ))}
          <Link href="/login">
            <button className="btn-ghost" style={{ padding: "9px 20px", fontSize: 14, marginLeft: 8 }}>
              Iniciar sesión
            </button>
          </Link>
          <Link href="/register">
            <button className="btn-primary" style={{ padding: "9px 20px", fontSize: 14 }}>
              Comenzar gratis →
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: "100px 5% 80px", textAlign: "center", position: "relative", zIndex: 1 }}>
        <div className="tag tag-coral" style={{ display: "inline-flex", marginBottom: 20, animation: "fadeUp 0.5s ease both" }}>
          ✦ Inteligencia Artificial para PYMES Turísticas · Cancún 2026
        </div>
        <h1 style={{
          fontFamily: "var(--font-syne),sans-serif", fontWeight: 800,
          fontSize: "clamp(42px,6vw,76px)", lineHeight: 1.05, letterSpacing: "-0.03em",
          marginBottom: 24, animation: "fadeUp 0.5s ease 0.1s both",
          background: "linear-gradient(135deg,#ffffff 30%,rgba(255,255,255,0.55))",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          Genera contenido publicitario<br />
          <span style={{ background: "linear-gradient(135deg,#FF5533,#FF8C42,#FFB347)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            para tu negocio turístico
          </span><br />
          en segundos ✦
        </h1>
        <p style={{
          fontSize: "clamp(16px,2vw,20px)", color: "rgba(232,240,255,0.6)", maxWidth: 640,
          margin: "0 auto 40px", lineHeight: 1.6, animation: "fadeUp 0.5s ease 0.2s both",
        }}>
          La plataforma de IA diseñada para hoteles, tours, restaurantes y experiencias turísticas de la Riviera Maya.
          Crea posts, anuncios y contenido que vende — sin ser experto en marketing.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", animation: "fadeUp 0.5s ease 0.3s both" }}>
          <Link href="/register">
            <button className="btn-primary" style={{ padding: "15px 32px", fontSize: 16 }}>
              Empezar gratis — es rápido ✦
            </button>
          </Link>
          <Link href="/login">
            <button className="btn-ghost" style={{ padding: "15px 28px", fontSize: 16 }}>
              Ver demo →
            </button>
          </Link>
        </div>
        <p style={{ marginTop: 20, fontSize: 13, color: "rgba(232,240,255,0.35)", animation: "fadeUp 0.5s ease 0.4s both" }}>
          Sin tarjeta de crédito · 10 generaciones gratuitas · Cancela cuando quieras
        </p>

        {/* Floating demo card */}
        <div className="animate-float" style={{
          maxWidth: 680, margin: "64px auto 0",
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 20, padding: 24, animation: "fadeUp 0.6s ease 0.5s both",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF5533" }} />
            <span style={{ fontSize: 13, color: "rgba(232,240,255,0.5)" }}>TurisAI · Generación de contenido</span>
            <div className="tag tag-teal" style={{ marginLeft: "auto" }}>✓ Listo</div>
          </div>
          <div style={{ textAlign: "left", background: "rgba(0,212,170,0.04)", border: "1px solid rgba(0,212,170,0.12)", borderRadius: 14, padding: 20 }}>
            <div style={{ fontSize: 13, color: "#00D4AA", marginBottom: 8, fontWeight: 600 }}>📸 Post para Instagram · Tour en Catamarán</div>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: "rgba(232,240,255,0.85)" }}>
              🌊 <strong style={{ color: "#fff" }}>¿Listo para la aventura del Caribe?</strong><br /><br />
              Navega por las aguas turquesas de Cancún en nuestro catamarán de lujo. Snorkel en arrecifes vírgenes,
              cócktails al atardecer y memorias que duran toda la vida. ☀️<br /><br />
              <span style={{ color: "#00D4AA" }}>#Cancún #CatamarānTour #RivieraMaya #TurismoMéxico</span>
            </p>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{
        background: "rgba(255,255,255,0.03)", borderTop: "1px solid rgba(255,255,255,0.06)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "28px 5%", display: "flex", justifyContent: "center", gap: "5%", flexWrap: "wrap", position: "relative", zIndex: 1,
      }}>
        {[["2,847+","Contenidos generados"],["184","PYMES activas"],["4.9/5","Calificación promedio"],["< 10s","Tiempo de generación"]].map(([v, l]) => (
          <div key={l} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-syne),sans-serif", fontSize: 28, fontWeight: 800, color: "#fff" }}>{v}</div>
            <div style={{ fontSize: 13, color: "rgba(232,240,255,0.45)", marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <section style={{ padding: "100px 5%", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div className="tag tag-teal" style={{ display: "inline-flex", marginBottom: 16 }}>Características</div>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: "clamp(32px,4vw,48px)", letterSpacing: "-0.02em" }}>
            Todo lo que necesita tu negocio
          </h2>
          <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 17, marginTop: 12 }}>
            Sin curva de aprendizaje. Sin agencias. Solo resultados.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20, maxWidth: 1100, margin: "0 auto" }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{
              padding: 28, cursor: "default",
              transform: hoveredFeature === i ? "translateY(-4px)" : "none",
              boxShadow: hoveredFeature === i ? "0 16px 40px rgba(0,0,0,0.3)" : "none",
              animation: `fadeUp 0.5s ease ${i * 0.07}s both`,
            }}
              onMouseEnter={() => setHoveredFeature(i)}
              onMouseLeave={() => setHoveredFeature(null)}
            >
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: "rgba(232,240,255,0.55)", fontSize: 15, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "80px 5%", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="tag tag-gold" style={{ display: "inline-flex", marginBottom: 16 }}>Casos de Éxito</div>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: "clamp(28px,3.5vw,42px)", letterSpacing: "-0.02em" }}>
            Lo que dicen nuestros clientes
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20, maxWidth: 1000, margin: "0 auto" }}>
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="card" style={{ padding: 28, animation: `fadeUp 0.5s ease ${i * 0.1}s both` }}>
              <p style={{ color: "rgba(232,240,255,0.75)", fontSize: 15, lineHeight: 1.7, marginBottom: 20, fontStyle: "italic" }}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "linear-gradient(135deg,#FF5533,#FF8C42)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 700, color: "#fff",
                }}>{t.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: "rgba(232,240,255,0.4)" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="precios" style={{ padding: "80px 5%", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="tag tag-blue" style={{ display: "inline-flex", marginBottom: 16 }}>Precios</div>
          <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: "clamp(28px,3.5vw,42px)", letterSpacing: "-0.02em" }}>
            Planes para cada negocio
          </h2>
          <p style={{ color: "rgba(232,240,255,0.5)", fontSize: 17, marginTop: 12 }}>Precios en pesos mexicanos · Sin contratos</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20, maxWidth: 960, margin: "0 auto" }}>
          {PLANS.map((p, i) => (
            <div key={i} style={{
              background: p.color, border: p.featured ? "1px solid rgba(255,85,51,0.4)" : "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, padding: 32, position: "relative",
              animation: `fadeUp 0.5s ease ${i * 0.1}s both`,
            }}>
              {p.featured && (
                <div className="tag tag-coral" style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
                  ⭐ Más popular
                </div>
              )}
              <h3 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 22, marginBottom: 8 }}>{p.name}</h3>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 6 }}>
                <span style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: 36 }}>{p.price}</span>
                <span style={{ color: "rgba(232,240,255,0.5)", fontSize: 14 }}>{p.period}</span>
              </div>
              <div className="tag tag-teal" style={{ marginBottom: 24, fontSize: 12 }}>{p.credits}</div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "rgba(232,240,255,0.7)" }}>
                    <span style={{ color: "#00D4AA", fontWeight: 700 }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <button className={p.featured ? "btn-primary" : "btn-ghost"} style={{ width: "100%", padding: "13px 0", fontSize: 15 }}>
                  {p.featured ? "Comenzar ahora →" : "Seleccionar plan"}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        margin: "0 5% 80px", borderRadius: 24, padding: "64px 5%", textAlign: "center", position: "relative", zIndex: 1,
        background: "linear-gradient(135deg,rgba(255,85,51,0.12),rgba(0,212,170,0.08))",
        border: "1px solid rgba(255,85,51,0.2)",
      }}>
        <h2 style={{ fontFamily: "var(--font-syne),sans-serif", fontWeight: 800, fontSize: "clamp(28px,4vw,46px)", letterSpacing: "-0.02em", marginBottom: 16 }}>
          Tu negocio turístico merece<br />contenido que convierte ✦
        </h2>
        <p style={{ color: "rgba(232,240,255,0.6)", fontSize: 17, marginBottom: 32 }}>
          Únete a las 184+ PYMES de Cancún que ya generan contenido con IA
        </p>
        <Link href="/register">
          <button className="btn-primary" style={{ padding: "16px 40px", fontSize: 17 }}>
            Comenzar gratis hoy →
          </button>
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        padding: "28px 5%", borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12, position: "relative", zIndex: 1,
      }}>
        <Logo size={24} />
        <div style={{ fontSize: 13, color: "rgba(232,240,255,0.3)" }}>
          © 2026 TurisAI · Cancún, Quintana Roo, México · Tesis Universitaria
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacidad", "Términos", "Contacto"].map((l) => (
            <span key={l} style={{ fontSize: 13, color: "rgba(232,240,255,0.4)", cursor: "pointer" }}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}
