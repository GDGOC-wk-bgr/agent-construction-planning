import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";

export type AgentActionClass =
  | "READ_ANALYZE"
  | "INTERNAL_DRAFT"
  | "NOTIFY_REQUEST"
  | "EXTERNAL_COMMITMENT"
  | "FINANCIAL_EXECUTION";

export type AgentActionStatus =
  | "DRAFT"
  | "READY"
  | "EXECUTING"
  | "EXECUTED"
  | "FAILED"
  | "VERIFIED"
  | "ROLLED_BACK";

export const ACTION_CLASS_META: Record<
  AgentActionClass,
  { label: string; isCommitment: boolean; tone: BadgeTone }
> = {
  READ_ANALYZE: { label: "Baca & Analisis", isCommitment: false, tone: "info" },
  INTERNAL_DRAFT: { label: "Draf Internal (Belum Komitmen)", isCommitment: false, tone: "warning" },
  NOTIFY_REQUEST: { label: "Permintaan / Notifikasi", isCommitment: false, tone: "info" },
  EXTERNAL_COMMITMENT: { label: "Komitmen Eksternal (Wajib Approval)", isCommitment: true, tone: "danger" },
  FINANCIAL_EXECUTION: { label: "Eksekusi Finansial (Diblokir MVP)", isCommitment: true, tone: "danger" },
};

export const ACTION_STATUS_META: Record<
  AgentActionStatus,
  { label: string; tone: BadgeTone }
> = {
  DRAFT: { label: "Draf", tone: "warning" },
  READY: { label: "Siap", tone: "info" },
  EXECUTING: { label: "Sedang Dijalankan", tone: "info" },
  EXECUTED: { label: "Dijalankan (Belum Verifikasi)", tone: "warning" },
  FAILED: { label: "Gagal", tone: "danger" },
  VERIFIED: { label: "Terverifikasi", tone: "success" },
  ROLLED_BACK: { label: "Dibatalkan", tone: "neutral" },
};

export interface ToolOptionMeta {
  value: string;
  label: string;
  draftKind: "RFQ" | "PO" | "Laporan" | "Analisis" | "Notifikasi" | "Terlarang";
}

export const AGENT_TOOL_OPTIONS: ToolOptionMeta[] = [
  { value: "create_draft_rfq", label: "create_draft_rfq — Buat Draf RFQ", draftKind: "RFQ" },
  { value: "create_draft_po", label: "create_draft_po — Buat Draf PO", draftKind: "PO" },
  {
    value: "create_comparison_report",
    label: "create_comparison_report — Buat Draf Laporan Perbandingan",
    draftKind: "Laporan",
  },
  {
    value: "calculate_price_impact",
    label: "calculate_price_impact — Hitung Dampak Harga",
    draftKind: "Analisis",
  },
  {
    value: "send_in_app_notification",
    label: "send_in_app_notification — Kirim Notifikasi Aplikasi",
    draftKind: "Notifikasi",
  },
  {
    value: "execute_payment",
    label: "execute_payment — Uji Tolak Alat Non-Allowlist (403)",
    draftKind: "Terlarang",
  },
];

export interface AgentActionOut {
  id: string;
  agent_run_id: string;
  project_id: string;
  action_type: string;
  action_class: AgentActionClass;
  status: AgentActionStatus;
  payload: Record<string, unknown>;
  data_version: number;
  idempotency_key: string;
  verification_evidence: Record<string, unknown>;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentActionRecord {
  id: string;
  agentRunId: string;
  projectId: string;
  actionType: string;
  actionLabel: string;
  draftKind: ToolOptionMeta["draftKind"];
  actionClass: AgentActionClass;
  status: AgentActionStatus;
  payload: Record<string, unknown>;
  dataVersion: number;
  idempotencyKey: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export function mapBeActionToRecord(action: AgentActionOut): AgentActionRecord {
  const toolMeta = AGENT_TOOL_OPTIONS.find((t) => t.value === action.action_type);
  return {
    id: action.id,
    agentRunId: action.agent_run_id,
    projectId: action.project_id,
    actionType: action.action_type,
    actionLabel: toolMeta?.label ?? action.action_type,
    draftKind: toolMeta?.draftKind ?? "Analisis",
    actionClass: action.action_class,
    status: action.status,
    payload: action.payload ?? {},
    dataVersion: action.data_version,
    idempotencyKey: action.idempotency_key,
    createdAt: action.created_at,
    updatedAt: action.updated_at,
  };
}

export async function listAgentActionsApi(projectId: string): Promise<AgentActionRecord[]> {
  const rows = await apiRequest<AgentActionOut[]>(`/projects/${projectId}/agent/actions`);
  return rows.map(mapBeActionToRecord);
}

export async function executeAgentToolApi(
  projectId: string,
  payload: {
    tool_name: string;
    agent_run_id: string;
    idempotency_key: string;
    payload: Record<string, unknown>;
  }
): Promise<AgentActionRecord> {
  const res = await apiRequest<AgentActionOut>(`/projects/${projectId}/agent/tools/execute`, {
    method: "POST",
    body: payload,
  });
  return mapBeActionToRecord(res);
}
