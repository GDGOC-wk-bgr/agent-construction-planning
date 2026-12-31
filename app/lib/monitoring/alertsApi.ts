import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";

export type RiskSeverity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type RiskAlertStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "INVESTIGATING"
  | "ACTION_PENDING"
  | "RESOLVED"
  | "DISMISSED";

export const RISK_SEVERITY_META: Record<
  RiskSeverity,
  { label: string; tone: BadgeTone; definition: string }
> = {
  INFO: {
    label: "Informasi",
    tone: "info",
    definition: "Perubahan perlu dicatat, tanpa dampak langsung.",
  },
  LOW: {
    label: "Rendah",
    tone: "neutral",
    definition: "Potensi isu dengan dampak waktu/biaya rendah.",
  },
  MEDIUM: {
    label: "Sedang",
    tone: "warning",
    definition: "Berdampak pada biaya, pengiriman, atau ketersediaan.",
  },
  HIGH: {
    label: "Tinggi",
    tone: "danger",
    definition: "Pelanggaran ambang kritis / keterlambatan besar.",
  },
  CRITICAL: {
    label: "Kritis",
    tone: "danger",
    definition: "Berpotensi memblokir proyek; dilarang eksekusi otonom.",
  },
};

export const RISK_ALERT_STATUS_META: Record<
  RiskAlertStatus,
  { label: string; tone: BadgeTone }
> = {
  OPEN: { label: "Terbuka", tone: "danger" },
  ACKNOWLEDGED: { label: "Diketahui", tone: "warning" },
  INVESTIGATING: { label: "Diinvestigasi", tone: "info" },
  ACTION_PENDING: { label: "Menunggu Tindakan", tone: "warning" },
  RESOLVED: { label: "Selesai", tone: "success" },
  DISMISSED: { label: "Ditutup / Dibisukan", tone: "neutral" },
};

export type RiskAlertKind =
  | "Harga"
  | "Anggaran"
  | "Pengiriman"
  | "Penawaran"
  | "Kebutuhan"
  | "Lainnya";

export interface RiskAlertOut {
  id: string;
  project_id: string;
  event_id: string | null;
  severity: RiskSeverity;
  status: RiskAlertStatus;
  title: string;
  impact_summary: string;
  dismiss_reason: string | null;
  dedupe_key: string;
  created_at: string;
  updated_at: string;
}

export interface RiskAlertRecord {
  id: string;
  projectId: string;
  projectName: string;
  eventId: string | null;
  severity: RiskSeverity;
  status: RiskAlertStatus;
  kind: RiskAlertKind;
  title: string;
  impactSummary: string;
  dismissReason: string | null;
  dedupeKey: string;
  createdAt: string;
  updatedAt: string;
}

function inferKind(dedupeKey: string, title: string): RiskAlertKind {
  const key = `${dedupeKey} ${title}`.toLowerCase();
  if (key.includes("price") || key.includes("harga")) return "Harga";
  if (key.includes("budget") || key.includes("anggaran")) return "Anggaran";
  if (key.includes("delivery") || key.includes("kirim")) return "Pengiriman";
  if (key.includes("quotation") || key.includes("expir") || key.includes("penawaran")) {
    return "Penawaran";
  }
  if (key.includes("requirement") || key.includes("rab") || key.includes("kebutuhan")) {
    return "Kebutuhan";
  }
  return "Lainnya";
}

export function mapBeAlertToRecord(
  alert: RiskAlertOut,
  projectNameMap: Map<string, string>
): RiskAlertRecord {
  return {
    id: alert.id,
    projectId: alert.project_id,
    projectName: projectNameMap.get(alert.project_id) ?? `Proyek ${alert.project_id.slice(0, 8)}`,
    eventId: alert.event_id,
    severity: alert.severity,
    status: alert.status,
    kind: inferKind(alert.dedupe_key, alert.title),
    title: alert.title,
    impactSummary: alert.impact_summary,
    dismissReason: alert.dismiss_reason,
    dedupeKey: alert.dedupe_key,
    createdAt: alert.created_at,
    updatedAt: alert.updated_at,
  };
}

export async function listRiskAlertsApi(
  projectId: string,
  projectNameMap: Map<string, string>
): Promise<RiskAlertRecord[]> {
  const rows = await apiRequest<RiskAlertOut[]>(`/projects/${projectId}/risk-alerts`);
  return rows.map((a) => mapBeAlertToRecord(a, projectNameMap));
}

export async function acknowledgeRiskAlertApi(
  projectId: string,
  alertId: string,
  projectNameMap: Map<string, string>
): Promise<RiskAlertRecord> {
  const updated = await apiRequest<RiskAlertOut>(
    `/projects/${projectId}/risk-alerts/${alertId}/acknowledge`,
    { method: "POST" }
  );
  return mapBeAlertToRecord(updated, projectNameMap);
}

export async function dismissRiskAlertApi(
  projectId: string,
  alertId: string,
  reason: string,
  projectNameMap: Map<string, string>
): Promise<RiskAlertRecord> {
  const updated = await apiRequest<RiskAlertOut>(
    `/projects/${projectId}/risk-alerts/${alertId}/dismiss`,
    {
      method: "POST",
      body: { reason: reason.trim() },
    }
  );
  return mapBeAlertToRecord(updated, projectNameMap);
}
