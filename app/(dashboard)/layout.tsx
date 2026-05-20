// app/(dashboard)/layout.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import { useAuthStore } from "@/store/authStore";
import Orb from "@/components/layout/Orb";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  // Client-side auth guard (middleware handles server-side)
  useEffect(() => {
    if (user === null) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", background: "#05091a",
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: "50%",
          border: "3px solid rgba(255,85,51,0.2)",
          borderTopColor: "#FF5533",
          animation: "spin 0.8s linear infinite",
        }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#05091a", display: "flex" }}>
      {/* Background ambiance */}
      <Orb style={{ width: 500, height: 500, background: "rgba(255,85,51,0.04)", top: 0, left: 0 }} />
      <Orb style={{ width: 400, height: 400, background: "rgba(0,212,170,0.03)", bottom: 0, right: 0 }} />

      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main
        style={{
          flex: 1,
          marginLeft: 240,
          padding: "32px 36px",
          maxWidth: "100%",
          overflow: "hidden",
          position: "relative",
          zIndex: 1,
        }}
      >
        {children}
      </main>
    </div>
  );
}
