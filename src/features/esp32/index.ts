export {
  buildEsp32RealtimeUpdates,
  classifyEsp32Alert,
  ingestEsp32TelemetryPayload,
  writeEsp32TelemetryPayload
} from "@/features/esp32/telemetry-service";
export {
  createMockEsp32Payload,
  sendMockEsp32Telemetry,
  startMockEsp32Simulator
} from "@/features/esp32/simulator";
export { validateEsp32TelemetryPayload } from "@/features/esp32/validation";
export type {
  Esp32AlertClassification,
  Esp32IngestionResult,
  Esp32SimulatorOptions,
  Esp32TelemetryPayload,
  Esp32ValidationResult,
  NormalizedEsp32TelemetryPayload
} from "@/features/esp32/types";
