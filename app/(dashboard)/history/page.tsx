// app/(dashboard)/history/page.tsx
import type { Metadata } from "next";
import HistoryPage from "@/components/history/HistoryPage";

export const metadata: Metadata = { title: "Historial — TurisAI" };

export default function History() {
  return <HistoryPage />;
}
