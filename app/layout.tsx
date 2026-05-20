// app/layout.tsx
import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TurisAI — Contenido IA para tu negocio turístico",
  description:
    "La plataforma de IA diseñada para hoteles, tours, restaurantes y experiencias turísticas de la Riviera Maya. Crea posts, anuncios y contenido que vende.",
  keywords: "IA turismo, marketing turístico, Cancún, Riviera Maya, contenido IA",
  openGraph: {
    title: "TurisAI",
    description: "Genera contenido publicitario para tu negocio turístico en segundos",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${syne.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
