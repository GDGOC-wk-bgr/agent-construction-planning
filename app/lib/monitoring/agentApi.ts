import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";

export type AgentRunStatus =
  | "QUEUED"
  | "RUNNING"
  | "WAITING_APPROVAL"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED";

export const AGENT_RUN_STATUS_META: Record<
  AgentRunStatus,
  { label: string; tone: BadgeTone }
> = {
  QUEUED: { label: "Antrean", tone: "neutral" },
  RUNNING: { label: "Sedang Berjalan", tone: "info" },
  WAITING_APPROVAL: { label: "Menunggu Persetujuan", tone: "warning" },
  SUCCEEDED: { label: "Selesai", tone: "success" },
  FAILED: { label: "Gagal", tone: "danger" },
  CANCELLED: { label: "Dibatalkan", tone: "neutral" },
};

export interface AgentRunOut {
  id: string;
  project_id: string;
  trigger_type: string;
  event_id: string | null;
  status: AgentRunStatus;
  goal: string;
  context_refs: Record<string, unknown>;
  error_message: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}

export interface TimelineStep {
  id: string;
  stepTitle: string;
  statusLabel: string;
  statusTone: BadgeTone;
  timestamp: string | null;
  reference: string;
  outcome: string;
}

export interface AgentRunRecord {
  id: string;
  projectId: string;
  triggerType: string;
  eventId: string | null;
  status: AgentRunStatus;
  goal: string;
  sourceRef: string;
  quantity: number | null;
  oldUnitPrice: number | null;
  newUnitPrice: number | null;
  priceDeltaPerUnit: number | null;
  totalCostImpact: number | null;
  budgetImpactPct: number | null;
  assumptions: string[];
  uncertainties: string[];
  autoExecuted: boolean;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  timeline: TimelineStep[];
}

function toNum(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function mapBeRunToRecord(run: AgentRunOut): AgentRunRecord {
  const ctx = run.context_refs ?? {};
  const sourceRef =
    typeof ctx.source_ref === "string" && ctx.source_ref.trim()
      ? ctx.source_ref
      : "Investigasi manual / pemicu proyek";
  const quantity = toNum(ctx.quantity);
  const oldUnitPrice = toNum(ctx.old_unit_price);
  const newUnitPrice = toNum(ctx.new_unit_price);
  const priceDeltaPerUnit = toNum(ctx.price_delta_per_unit);
  const totalCostImpact = toNum(ctx.total_cost_impact);
  const budgetImpactPct = toNum(ctx.budget_impact_pct);
  const assumptions = toStringArray(ctx.assumptions);
  const uncertainties = toStringArray(ctx.uncertainties);
  const autoExecuted = Boolean(ctx.auto_executed);
  const isWaiting = run.status === "WAITING_APPROVAL";
  const isSucceeded = run.status === "SUCCEEDED";
  const isFailed = run.status === "FAILED";

  const timeline: TimelineStep[] = [
    {
      id: `${run.id}-step-1`,
      stepTitle: "1. Pemicu Terdeteksi",
      statusLabel: "Tercatat",
      statusTone: "info",
      timestamp: run.created_at,
      reference: run.event_id ? `Event ${run.event_id.slice(0, 8)}` : sourceRef,
      outcome: `Investigasi dimulai untuk: ${run.goal}.`,
    },
    {
      id: `${run.id}-step-2`,
      stepTitle: "2. Analisis Dampak Deterministik",
      statusLabel: isFailed ? "Gagal" : "Selesai",
      statusTone: isFailed ? "danger" : "success",
      timestamp: run.started_at ?? run.created_at,
      reference: `Run ${run.id.slice(0, 8)} · ${sourceRef}`,
      outcome:
        totalCostImpact !== null
          ? `Selisih Rp${(priceDeltaPerUnit ?? 0).toLocaleString("id-ID")}/unit · Total dampak Rp${totalCostImpact.toLocaleString("id-ID")}${budgetImpactPct !== null ? ` (${budgetImpactPct.toFixed(2)}% dari baseline)` : ""}.`
          : "Kalkulasi dampak biaya selesai di server Backend.",
    },
    {
      id: `${run.id}-step-3`,
      stepTitle: "3. Penyusunan Rencana & Opsi Alternatif",
      statusLabel: "Siap Ditinjau",
      statusTone: "info",
      timestamp: run.finished_at ?? run.created_at,
      reference: "Rencana Terbatas (Non-Komitmen)",
      outcome:
        "Menyiapkan draf penawaran ulang / opsi pemasok alternatif dari direktori internal tanpa eksekusi pembayaran otomatis.",
    },
    {
      id: `${run.id}-step-4`,
      stepTitle: "4. Gerbang Persetujuan Manusia (BR-10)",
      statusLabel: isWaiting
        ? "Menunggu Persetujuan"
        : isSucceeded
          ? "Disetujui"
          : AGENT_RUN_STATUS_META[run.status].label,
      statusTone: isWaiting ? "warning" : isSucceeded ? "success" : "neutral",
      timestamp: run.finished_at ?? run.created_at,
      reference: "Pusat Persetujuan (FR-18)",
      outcome: isWaiting
        ? "Tindakan komitmen eksternal ditahan sampai approver menyetujui payload & versi data."
        : isSucceeded
          ? "Persetujuan tercatat; rencana diteruskan ke eksekusi alat."
          : run.error_message || "Menunggu tindak lanjut.",
    },
    {
      id: `${run.id}-step-5`,
      stepTitle: "5. Verifikasi Hasil & Penutupan Risiko",
      statusLabel: isSucceeded ? "Menunggu Bukti" : "Belum Dimulai",
      statusTone: isSucceeded ? "warning" : "neutral",
      timestamp: isSucceeded ? run.finished_at : null,
      reference: "Verifikasi Aksi (FR-19)",
      outcome:
        "Risiko hanya dapat ditutup (RESOLVED) setelah bukti hasil terkonfirmasi.",
    },
  ];

  return {
    id: run.id,
    projectId: run.project_id,
    triggerType: run.trigger_type,
    eventId: run.event_id,
    status: run.status,
    goal: run.goal,
    sourceRef,
    quantity,
    oldUnitPrice,
    newUnitPrice,
    priceDeltaPerUnit,
    totalCostImpact,
    budgetImpactPct,
    assumptions,
    uncertainties,
    autoExecuted,
    errorMessage: run.error_message,
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    createdAt: run.created_at,
    timeline,
  };
}

export async function listAgentRunsApi(projectId: string): Promise<AgentRunRecord[]> {
  const rows = await apiRequest<AgentRunOut[]>(`/projects/${projectId}/agent/runs`);
  return rows.map(mapBeRunToRecord);
}

export async function investigateAndPlanApi(
  projectId: string,
  payload: {
    material_name: string;
    quantity: number;
    old_unit_price: number;
    new_unit_price: number;
    budget_baseline?: number | null;
    event_id?: string | null;
    source_ref: string;
  }
): Promise<AgentRunRecord> {
  const created = await apiRequest<AgentRunOut>(`/projects/${projectId}/agent/investigate`, {
    method: "POST",
    body: {
      material_name: payload.material_name.trim(),
      quantity: payload.quantity,
      old_unit_price: payload.old_unit_price,
      new_unit_price: payload.new_unit_price,
      budget_baseline: payload.budget_baseline ?? null,
      event_id: payload.event_id ?? null,
      source_ref: payload.source_ref.trim() || "Investigasi pengguna",
    },
  });
  return mapBeRunToRecord(created);
}
