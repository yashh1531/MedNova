import { AuthGate } from "@/features/auth";
import { AdminDashboardShell } from "@/features/admin";

export default function AdminPage() {
  return (
    <AuthGate
      allowedRoles={["admin"]}
      loginTitle="Hospital Admin Access"
      loginSubtitle="Monitor nurses, alerts, attendance, and operational performance."
    >
      <AdminDashboardShell />
    </AuthGate>
  );
}
