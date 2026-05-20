// app/(dashboard)/generator/page.tsx
import type { Metadata } from "next";
import GeneratorPage from "@/components/generator/GeneratorPage";

export const metadata: Metadata = { title: "Generador IA — TurisAI" };

export default function Generator() {
  return <GeneratorPage />;
}
