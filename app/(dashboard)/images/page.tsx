// app/(dashboard)/images/page.tsx
import type { Metadata } from "next";
import ImagesPage from "@/components/images/ImagesPage";

export const metadata: Metadata = { title: "Imágenes IA — TurisAI" };

export default function Images() {
  return <ImagesPage />;
}
