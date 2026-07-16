import { AdminGate } from "@/components/admin/AdminGate";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin · Kalkulator BEP",
  description: "Kelola parameter skenario harga, HPP, dan biaya operasional",
};

export default function AdminPage() {
  return <AdminGate />;
}
