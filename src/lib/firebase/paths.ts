export const firebasePaths = {
  users: "users",
  hospitals: "hospitals",
  nurses: "nurses",
  patients: "patients",
  telemetry: "telemetry",
  alerts: "alerts",
  devices: "devices",
  attendance: "attendance",
  performanceLogs: "performance_logs",
  assignments: "assignments",
  responseLogs: "response_logs",
  alertHistory: "alertHistory"
} as const;

export function userPath(uid: string) {
  return `${firebasePaths.users}/${uid}`;
}

export function hospitalPath(hospitalId: string) {
  return `${firebasePaths.hospitals}/${hospitalId}`;
}

export function nursePath(nurseId: string) {
  return `${firebasePaths.nurses}/${nurseId}`;
}

export function patientPath(patientId: string) {
  return `${firebasePaths.patients}/${patientId}`;
}

export function telemetryPath(patientId: string) {
  return `${firebasePaths.telemetry}/${patientId}`;
}

export function devicePath(deviceId: string) {
  return `${firebasePaths.devices}/${deviceId}`;
}

export function alertsPath(patientId: string) {
  return `${firebasePaths.alerts}/${patientId}`;
}

export function attendancePath(nurseId: string, sessionId: string) {
  return `${firebasePaths.attendance}/${nurseId}/${sessionId}`;
}

export function performanceLogPath(nurseId: string, logId: string) {
  return `${firebasePaths.performanceLogs}/${nurseId}/${logId}`;
}

export function responseLogPath(nurseId: string, logId: string) {
  return `${firebasePaths.responseLogs}/${nurseId}/${logId}`;
}
