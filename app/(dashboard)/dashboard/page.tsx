// app/(dashboard)/dashboard/page.tsx
import type { Metadata } from "next";
import DashboardPage from "@/components/dashboard/DashboardPage";

export const metadata: Metadata = { title: "Dashboard — TurisAI" };

export default function Dashboard() {
  return <DashboardPage />;
}
