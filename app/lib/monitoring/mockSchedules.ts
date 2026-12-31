import type { MonitoringRunRecord, ScheduledMonitoringConfig } from "./types";

export const INITIAL_MONITORING_CONFIG: ScheduledMonitoringConfig = {
  enabled: true,
  cadence: "daily_twice",
  budgetWarningPct: 80,
  budgetCriticalPct: 100,
  quotationExpiryLeadDays: 3,
  checkDeliveryRisk: true,
  notifyInAppCritical: true,
  notifyOnRunFailure: true,
  aiPermissions: {
    allowAutoDraft: true,
    allowAutoAlternativeSearch: true,
    allowAutoInfoRequest: false,
  },
  lastRunAt: "2026-12-31T09:00:00+07:00",
  nextRunAt: "2026-12-31T15:00:00+07:00",
};

export const MOCK_MONITORING_RUNS: MonitoringRunRecord[] = [
  {
    id: "run-103",
    runAt: "2026-12-31T09:00:00+07:00",
    scope: "Masa berlaku penawaran & harga katalog (Proyek Aktif)",
    checkedCount: 6,
    findingsCount: 1,
    status: "succeeded",
  },
  {
    id: "run-102",
    runAt: "2026-12-30T15:00:00+07:00",
    scope: "Risiko keterlambatan pengiriman & sinkronisasi status supplier",
    checkedCount: 4,
    findingsCount: 0,
    status: "failed",
    errorReason: "Koneksi ke sumber pelacakan pengiriman eksternal timeout setelah 10 detik.",
    retryable: true,
  },
  {
    id: "run-101",
    runAt: "2026-12-30T09:00:00+07:00",
    scope: "Rekonsiliasi ambang batas anggaran (80% / 100%)",
    checkedCount: 5,
    findingsCount: 1,
    status: "succeeded",
  },
];
