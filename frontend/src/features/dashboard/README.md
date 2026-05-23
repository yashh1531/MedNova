# Dashboard Feature

Owns nurse station dashboard composition.

This feature coordinates patient summaries, alert panels, ward-level metrics, and realtime monitoring views.

## Files

- `components/DashboardShell.tsx` composes the dashboard layout.
- `components/Sidebar.tsx` owns desktop navigation.
- `components/TopHeader.tsx` owns the signed-in nurse header controls.
- `components/StatsCard.tsx` renders monitoring metrics.
- `components/EmergencyAlertPanel.tsx` renders the urgent response queue.
- `mock-data.ts` provides mock telemetry until Firebase realtime listeners are added.
