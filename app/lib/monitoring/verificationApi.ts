import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";
import type { AgentActionOut } from "./toolsApi";

export type VerificationOutcomeStatus =
  | "EXECUTED"
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "FAILED";

export const VERIFICATION_STATUS_META: Record<
  VerificationOutcomeStatus,
  { label: string; description: string; tone: BadgeTone }
> = {
  EXECUTED: {
    label: "Dijalankan",
    description: "Aksi sudah dieksekusi, namun belum masuk tahap verifikasi bukti.",
    tone: "info",
  },
  PENDING_VERIFICATION: {
    label: "Menunggu Bukti",
    description: "Bukti konfirmasi belum tersedia; risiko tidak boleh ditutup.",
    tone: "warning",
  },
  VERIFIED: {
    label: "Terverifikasi",
    description: "Hasil aktual cocok dengan bukti konfirmasi; risiko dapat ditutup.",
    tone: "success",
  },
  FAILED: {
    label: "Gagal",
    description: "Bukti tidak cocok atau verifikasi gagal; risiko tetap terbuka.",
    tone: "danger",
  },
};

export interface VerificationEvidence {
  expected?: string;
  observed?: string;
  evidence_ref?: string;
}

export interface AgentActionVerifyOut {
  action: AgentActionOut;
  verification_status: "PENDING_VERIFICATION" | "VERIFIED" | "MISMATCH";
  risk_resolved: boolean;
  message: string;
}

export interface VerificationActionRecord {
  id: string;
  agentRunId: string;
  actionType: string;
  actionClass: string;
  rawStatus: string;
  verificationStatus: VerificationOutcomeStatus;
  idempotencyKey: string;
  evidence: VerificationEvidence;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function deriveVerificationStatus(action: AgentActionOut): VerificationOutcomeStatus {
  if (action.status === "VERIFIED") return "VERIFIED";
  if (action.status === "FAILED") return "FAILED";
  const ev = (action.verification_evidence ?? {}) as VerificationEvidence;
  if (action.status === "EXECUTED" && (!ev.evidence_ref || !ev.observed)) {
    return "PENDING_VERIFICATION";
  }
  return "EXECUTED";
}

export function mapActionToVerificationRecord(
  action: AgentActionOut
): VerificationActionRecord {
  const ev = (action.verification_evidence ?? {}) as VerificationEvidence;
  return {
    id: action.id,
    agentRunId: action.agent_run_id,
    actionType: action.action_type,
    actionClass: action.action_class,
    rawStatus: action.status,
    verificationStatus: deriveVerificationStatus(action),
    idempotencyKey: action.idempotency_key,
    evidence: {
      expected: typeof ev.expected === "string" ? ev.expected : undefined,
      observed: typeof ev.observed === "string" ? ev.observed : undefined,
      evidence_ref: typeof ev.evidence_ref === "string" ? ev.evidence_ref : undefined,
    },
    verifiedAt: action.verified_at,
    createdAt: action.created_at,
    updatedAt: action.updated_at,
  };
}

export async function listVerificationActionsApi(
  projectId: string
): Promise<VerificationActionRecord[]> {
  const rows = await apiRequest<AgentActionOut[]>(`/projects/${projectId}/agent/actions`);
  return rows.map(mapActionToVerificationRecord);
}

export async function verifyAgentActionApi(
  projectId: string,
  actionId: string,
  payload: {
    expected_outcome: string;
    observed_outcome?: string | null;
    evidence_ref?: string | null;
    risk_alert_id?: string | null;
  }
): Promise<{
  record: VerificationActionRecord;
  verificationStatus: "PENDING_VERIFICATION" | "VERIFIED" | "MISMATCH";
  riskResolved: boolean;
  message: string;
}> {
  const res = await apiRequest<AgentActionVerifyOut>(
    `/projects/${projectId}/agent/actions/${actionId}/verify`,
    {
      method: "POST",
      body: {
        expected_outcome: payload.expected_outcome.trim(),
        observed_outcome: payload.observed_outcome?.trim() || null,
        evidence_ref: payload.evidence_ref?.trim() || null,
        risk_alert_id: payload.risk_alert_id || null,
      },
    }
  );
  return {
    record: mapActionToVerificationRecord(res.action),
    verificationStatus: res.verification_status,
    riskResolved: res.risk_resolved,
    message: res.message,
  };
}
