import type { DashboardStat, PatientMonitor } from "@/features/dashboard/types";

export const mockPatients: PatientMonitor[] = [
  {
    id: "monitor-001",
    name: "Aarav Mehta",
    patientId: "PT-2041",
    bedNumber: "ICU-03",
    ward: "Critical Care",
    salineLevelPercent: 78,
    salineStatus: "normal",
    flowStatus: "normal",
    flowRateMlPerMinute: 62,
    deviceStatus: "online",
    alertSeverity: "none",
    alertTypes: [],
    condition: "stable",
    lastUpdated: "Just now"
  },
  {
    id: "monitor-002",
    name: "Nisha Rao",
    patientId: "PT-2042",
    bedNumber: "WARD-A12",
    ward: "General Ward",
    salineLevelPercent: 18,
    salineStatus: "low",
    flowStatus: "slow",
    flowRateMlPerMinute: 28,
    deviceStatus: "online",
    alertSeverity: "warning",
    alertTypes: ["low_saline", "slow_flow"],
    condition: "warning",
    lastUpdated: "42 sec ago"
  },
  {
    id: "monitor-003",
    name: "Kabir Shah",
    patientId: "PT-2043",
    bedNumber: "ER-07",
    ward: "Emergency",
    salineLevelPercent: 4,
    salineStatus: "empty",
    flowStatus: "interrupted",
    flowRateMlPerMinute: 0,
    deviceStatus: "online",
    alertSeverity: "emergency",
    alertTypes: ["empty_saline", "flow_interrupted"],
    condition: "emergency",
    lastUpdated: "9 sec ago"
  },
  {
    id: "monitor-004",
    name: "Anika Iyer",
    patientId: "PT-2044",
    bedNumber: "PED-02",
    ward: "Pediatrics",
    salineLevelPercent: 54,
    salineStatus: "normal",
    flowStatus: "normal",
    flowRateMlPerMinute: 51,
    deviceStatus: "unstable",
    alertSeverity: "warning",
    alertTypes: ["device_offline"],
    condition: "warning",
    lastUpdated: "2 min ago"
  },
  {
    id: "monitor-005",
    name: "Rohan Verma",
    patientId: "PT-2045",
    bedNumber: "WARD-B08",
    ward: "Recovery",
    salineLevelPercent: 91,
    salineStatus: "normal",
    flowStatus: "normal",
    flowRateMlPerMinute: 57,
    deviceStatus: "online",
    alertSeverity: "none",
    alertTypes: [],
    condition: "stable",
    lastUpdated: "18 sec ago"
  },
  {
    id: "monitor-006",
    name: "Meera Kapoor",
    patientId: "PT-2046",
    bedNumber: "SUR-11",
    ward: "Post Surgery",
    salineLevelPercent: 31,
    salineStatus: "normal",
    flowStatus: "blocked",
    flowRateMlPerMinute: 12,
    deviceStatus: "online",
    alertSeverity: "emergency",
    alertTypes: ["possible_blockage"],
    condition: "emergency",
    lastUpdated: "24 sec ago"
  }
];

export const dashboardStats: DashboardStat[] = [
  {
    label: "Patients Online",
    value: "24",
    detail: "6 active IV monitors",
    tone: "primary"
  },
  {
    label: "Stable",
    value: "18",
    detail: "No immediate action",
    tone: "success"
  },
  {
    label: "Warnings",
    value: "4",
    detail: "Low saline or unstable link",
    tone: "warning"
  },
  {
    label: "Emergencies",
    value: "2",
    detail: "Immediate nurse response",
    tone: "danger"
  }
];
