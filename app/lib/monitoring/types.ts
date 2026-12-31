export type MonitoringCadence = "daily_twice" | "daily_once" | "every_6h" | "weekly";

export const MONITORING_CADENCE_LABELS: Record<MonitoringCadence, string> = {
  daily_twice: "Harian (09:00 & 15:00 WIB)",
  daily_once: "Harian (09:00 WIB)",
  every_6h: "Setiap 6 jam",
  weekly: "Mingguan (Senin 09:00 WIB)",
};

export interface AgentAutoPermissions {
  allowAutoDraft: boolean;
  allowAutoAlternativeSearch: boolean;
  allowAutoInfoRequest: boolean;
}

export interface ScheduledMonitoringConfig {
  enabled: boolean;
  cadence: MonitoringCadence;
  budgetWarningPct: number;
  budgetCriticalPct: number;
  quotationExpiryLeadDays: number;
  checkDeliveryRisk: boolean;
  notifyInAppCritical: boolean;
  notifyOnRunFailure: boolean;
  aiPermissions: AgentAutoPermissions;
  lastRunAt: string;
  nextRunAt: string;
}

export type MonitoringRunStatus = "succeeded" | "failed";

export interface MonitoringRunRecord {
  id: string;
  runAt: string;
  scope: string;
  checkedCount: number;
  findingsCount: number;
  status: MonitoringRunStatus;
  errorReason?: string;
  retryable?: boolean;
}

export const DEFAULT_MONITORING_CONFIG: ScheduledMonitoringConfig = {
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
  lastRunAt: "",
  nextRunAt: "",
};
