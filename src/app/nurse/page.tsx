import { AuthGate } from "@/features/auth";
import { DashboardShell } from "@/features/dashboard";

export default function NurseDashboardPage() {
  return (
    <AuthGate allowedRoles={["nurse"]}>
      <DashboardShell />
    </AuthGate>
  );
}
