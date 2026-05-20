// components/layout/Logo.tsx
"use client";

interface LogoProps {
  size?: number;
}

export default function Logo({ size = 32 }: LogoProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg,#FF5533,#FF8C42)",
          borderRadius: size * 0.3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.5,
          boxShadow: "0 4px 16px rgba(255,85,51,0.4)",
          flexShrink: 0,
        }}
      >
        ✦
      </div>
      <span
        style={{
          fontFamily: "var(--font-syne), sans-serif",
          fontWeight: 800,
          fontSize: size * 0.75,
          letterSpacing: "-0.02em",
          background: "linear-gradient(135deg,#fff,rgba(255,255,255,0.7))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        TurisAI
      </span>
    </div>
  );
}
