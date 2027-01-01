import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";
import type { RiskSeverity } from "./alertsApi";

export type NotificationCategory = "critical_risk" | "approval" | "failure" | "completion";

export interface NotificationPreferences {
  critical_risk: boolean;
  approval: boolean;
  failure: boolean;
  completion: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  critical_risk: true,
  approval: true,
  failure: true,
  completion: true,
};

export const NOTIFICATION_PREFS_KEY = "tm_notification_prefs";

export const NOTIFICATION_CATEGORY_META: Record<
  NotificationCategory,
  { label: string; description: string; targetHref: string; targetLabel: string; tone: BadgeTone }
> = {
  critical_risk: {
    label: "Risiko Kritis",
    description: "Peringatan tingkat tinggi atau kritis yang berdampak pada proyek.",
    targetHref: "#/monitoring/alerts",
    targetLabel: "Buka Peringatan Risiko",
    tone: "danger",
  },
  approval: {
    label: "Persetujuan",
    description: "Investigasi atau rencana agen yang menunggu persetujuan manusia.",
    targetHref: "#/monitoring/investigations",
    targetLabel: "Buka Investigasi & Persetujuan",
    tone: "warning",
  },
  failure: {
    label: "Kegagalan",
    description: "Eksekusi alat atau pengiriman notifikasi yang gagal diproses.",
    targetHref: "#/monitoring/tools",
    targetLabel: "Buka Draf & Alat Agen",
    tone: "danger",
  },
  completion: {
    label: "Penyelesaian",
    description: "Tindakan atau verifikasi bukti yang telah selesai dikonfirmasi.",
    targetHref: "#/monitoring/verification",
    targetLabel: "Buka Verifikasi Hasil",
    tone: "success",
  },
};

export interface AuditLogOut {
  id: string;
  project_id: string | null;
  actor_id: string | null;
  actor_type: string;
  trigger: string;
  entity_type: string;
  entity_id: string;
  action: string;
  outcome: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface NotificationDispatchResultOut {
  audit_log_id: string;
  recipient_user_id: string;
  status: "SENT" | "FAILED" | "BLOCKED_UNAUTHORIZED";
  detail: string;
}

export interface NotificationRecord {
  id: string;
  recipientUserId: string;
  title: string;
  message: string;
  severity: RiskSeverity;
  category: NotificationCategory;
  status: "SENT" | "FAILED" | "BLOCKED_UNAUTHORIZED";
  detail: string;
  targetHref: string;
  targetLabel: string;
  createdAt: string;
}

function inferCategory(title: string, message: string, outcome: string, severity: string): NotificationCategory {
  if (outcome === "FAILED" || outcome === "BLOCKED_UNAUTHORIZED") return "failure";
  const text = `${title} ${message}`.toLowerCase();
  if (text.includes("setuju") || text.includes("approval") || text.includes("persetujuan")) {
    return "approval";
  }
  if (text.includes("selesai") || text.includes("verifikasi") || text.includes("verified")) {
    return "completion";
  }
  if (severity === "CRITICAL" || severity === "HIGH" || text.includes("risiko") || text.includes("kritis")) {
    return "critical_risk";
  }
  return "completion";
}

export function mapAuditLogToNotification(log: AuditLogOut): NotificationRecord {
  const details = log.details ?? {};
  const title = typeof details.title === "string" ? details.title : "Notifikasi TenderMate";
  const message = typeof details.message === "string" ? details.message : "";
  const severityRaw = typeof details.severity === "string" ? details.severity.toUpperCase() : "INFO";
  const severity: RiskSeverity =
    severityRaw === "CRITICAL" ||
    severityRaw === "HIGH" ||
    severityRaw === "MEDIUM" ||
    severityRaw === "LOW" ||
    severityRaw === "INFO"
      ? severityRaw
      : "INFO";
  const status: NotificationRecord["status"] =
    log.outcome === "FAILED" || log.outcome === "BLOCKED_UNAUTHORIZED" ? log.outcome : "SENT";
  const category = inferCategory(title, message, status, severity);
  const meta = NOTIFICATION_CATEGORY_META[category];

  return {
    id: log.id,
    recipientUserId: log.entity_id,
    title,
    message,
    severity,
    category,
    status,
    detail: typeof details.detail === "string" ? details.detail : "",
    targetHref: meta.targetHref,
    targetLabel: meta.targetLabel,
    createdAt: log.created_at,
  };
}

export async function listNotificationsApi(projectId: string): Promise<NotificationRecord[]> {
  const logs = await apiRequest<AuditLogOut[]>(`/projects/${projectId}/audit-logs?limit=100`);
  return logs
    .filter((l) => l.entity_type === "notification" || l.action === "SEND_IN_APP_NOTIFICATION")
    .map(mapAuditLogToNotification);
}

export async function dispatchNotificationApi(
  projectId: string,
  payload: {
    recipient_user_ids: string[];
    title: string;
    message: string;
    severity: RiskSeverity;
    simulate_failure_user_ids?: string[];
  }
): Promise<NotificationDispatchResultOut[]> {
  return apiRequest<NotificationDispatchResultOut[]>(
    `/projects/${projectId}/notifications/dispatch`,
    {
      method: "POST",
      body: {
        recipient_user_ids: payload.recipient_user_ids,
        title: payload.title.trim(),
        message: payload.message.trim(),
        severity: payload.severity,
        simulate_failure_user_ids: payload.simulate_failure_user_ids ?? [],
      },
    }
  );
}

export function readNotificationPreferences(): NotificationPreferences {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATION_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(NOTIFICATION_PREFS_KEY);
    if (!raw) return DEFAULT_NOTIFICATION_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return {
      critical_risk: parsed.critical_risk ?? true,
      approval: parsed.approval ?? true,
      failure: parsed.failure ?? true,
      completion: parsed.completion ?? true,
    };
  } catch {
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }
}

export function saveNotificationPreferences(prefs: NotificationPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
