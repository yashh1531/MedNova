import { AuthGate } from "@/features/auth";
import { DashboardShell } from "@/features/dashboard";

export default function HomePage() {
  return (
    <AuthGate>
      <DashboardShell />
    </AuthGate>
  );
}
