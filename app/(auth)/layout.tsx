// app/(auth)/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TurisAI — Acceso",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#05091a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background orbs */}
      <div className="orb" style={{ width: 500, height: 500, background: "rgba(255,85,51,0.07)", top: -150, left: -150 }} />
      <div className="orb" style={{ width: 400, height: 400, background: "rgba(0,212,170,0.05)", bottom: -100, right: -100 }} />
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 460 }}>
        {children}
      </div>
    </div>
  );
}
