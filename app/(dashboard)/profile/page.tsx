// app/(dashboard)/profile/page.tsx
import type { Metadata } from "next";
import ProfilePage from "@/components/profile/ProfilePage";

export const metadata: Metadata = { title: "Mi Perfil — TurisAI" };

export default function Profile() {
  return <ProfilePage />;
}
