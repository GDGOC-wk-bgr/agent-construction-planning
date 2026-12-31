import { apiRequest } from "../api/client";

export type MonitoringEventType =
  | "QUOTATION_RECEIVED"
  | "PRICE_UPDATED"
  | "PURCHASE_RECORDED"
  | "REQUIREMENT_CHANGED"
  | "DELIVERY_STATUS_CHANGED"
  | "BUDGET_THRESHOLD_REACHED"
  | "GEO_PROFILE_UPDATED"
  | "QUOTATION_EXPIRING";

export const EVENT_TYPE_META: Record<
  MonitoringEventType,
  { code: string; label: string; ruleName: string }
> = {
  QUOTATION_RECEIVED: {
    code: "EV-01",
    label: "Penawaran Masuk",
    ruleName: "rule.quotation_intake_compare",
  },
  PRICE_UPDATED: {
    code: "EV-02",
    label: "Perubahan Harga",
    ruleName: "rule.price_impact_check",
  },
  PURCHASE_RECORDED: {
    code: "EV-03",
    label: "Pembelian Tercatat",
    ruleName: "rule.budget_reconciliation",
  },
  REQUIREMENT_CHANGED: {
    code: "EV-04",
    label: "Perubahan Kebutuhan RAB",
    ruleName: "rule.requirement_reevaluation",
  },
  DELIVERY_STATUS_CHANGED: {
    code: "EV-05",
    label: "Perubahan Status Pengiriman",
    ruleName: "rule.delivery_delay_check",
  },
  BUDGET_THRESHOLD_REACHED: {
    code: "EV-06",
    label: "Ambang Anggaran Tercapai",
    ruleName: "rule.budget_threshold_alert",
  },
  GEO_PROFILE_UPDATED: {
    code: "EV-07",
    label: "Profil Geografis Diperbarui",
    ruleName: "rule.geo_material_reevaluation",
  },
  QUOTATION_EXPIRING: {
    code: "EV-08",
    label: "Penawaran Mendekati Kedaluwarsa",
    ruleName: "rule.quotation_freshness_reminder",
  },
};

export interface EventOut {
  id: string;
  project_id: string;
  event_type: MonitoringEventType;
  external_event_id: string;
  payload: Record<string, unknown>;
  status: string;
  received_at: string;
  processed_at: string | null;
}

export interface EventIngestOut {
  event: EventOut;
  duplicate: boolean;
  matched_rule: string;
  triggered_alert_id: string | null;
  message: string;
}

export interface MonitoringEventRecord {
  id: string;
  projectId: string;
  eventType: MonitoringEventType;
  eventCode: string;
  eventLabel: string;
  matchedRule: string;
  externalEventId: string;
  source: string;
  changedObject: string;
  payload: Record<string, unknown>;
  status: string;
  receivedAt: string;
  processedAt: string | null;
}

export function mapBeEventToRecord(ev: EventOut): MonitoringEventRecord {
  const meta = EVENT_TYPE_META[ev.event_type] ?? {
    code: "EV",
    label: ev.event_type,
    ruleName: "rule.monitoring",
  };
  const payload = ev.payload ?? {};
  const source =
    typeof payload.source === "string" && payload.source.trim()
      ? payload.source
      : typeof payload.supplier === "string" && payload.supplier.trim()
        ? payload.supplier
        : "Sistem Pemantauan TenderMate";
  const changedObject =
    typeof payload.item === "string" && payload.item.trim()
      ? payload.item
      : typeof payload.object === "string" && payload.object.trim()
        ? payload.object
        : meta.label;

  return {
    id: ev.id,
    projectId: ev.project_id,
    eventType: ev.event_type,
    eventCode: meta.code,
    eventLabel: meta.label,
    matchedRule: meta.ruleName,
    externalEventId: ev.external_event_id,
    source,
    changedObject,
    payload,
    status: ev.status,
    receivedAt: ev.received_at,
    processedAt: ev.processed_at,
  };
}

export async function listEventsApi(projectId: string): Promise<MonitoringEventRecord[]> {
  const rows = await apiRequest<EventOut[]>(`/projects/${projectId}/events`);
  return rows.map(mapBeEventToRecord);
}

export async function ingestEventApi(
  projectId: string,
  payload: {
    event_type: MonitoringEventType;
    external_event_id: string;
    payload: Record<string, unknown>;
  }
): Promise<{
  record: MonitoringEventRecord;
  duplicate: boolean;
  triggeredAlertId: string | null;
  message: string;
}> {
  const res = await apiRequest<EventIngestOut>(`/projects/${projectId}/events`, {
    method: "POST",
    body: payload,
  });
  return {
    record: mapBeEventToRecord(res.event),
    duplicate: res.duplicate,
    triggeredAlertId: res.triggered_alert_id,
    message: res.message,
  };
}
