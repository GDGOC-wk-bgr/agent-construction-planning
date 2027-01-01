import { apiRequest } from "../api/client";
import type { BadgeTone } from "../../components";

export type RfqSendStatus =
  | "SENT_CONFIRMED"
  | "SENT_UNCONFIRMED"
  | "DRAFT_ONLY"
  | "BLOCKED_NO_APPROVAL";

export const RFQ_STATUS_META: Record<
  RfqSendStatus,
  { label: string; tone: BadgeTone }
> = {
  SENT_CONFIRMED: { label: "Terkirim & Terkonfirmasi", tone: "success" },
  SENT_UNCONFIRMED: { label: "Terkirim Tanpa Bukti ID", tone: "warning" },
  DRAFT_ONLY: { label: "Draf Saja (Kanal Nonaktif)", tone: "info" },
  BLOCKED_NO_APPROVAL: { label: "Diblokir (Belum Disetujui)", tone: "danger" },
};

export interface RfqSendOut {
  status: RfqSendStatus;
  provider_message_id: string | null;
  downloadable_draft: string | null;
  detail: string;
}

export interface RfqSendResultRecord {
  id: string;
  supplierName: string;
  recipientEmail: string;
  subject: string;
  status: RfqSendStatus;
  providerMessageId: string | null;
  downloadableDraft: string | null;
  detail: string;
  sentAt: string;
}

export async function sendRfqApi(
  projectId: string,
  payload: {
    supplier_id: string;
    recipient_email: string;
    subject: string;
    body: string;
    approved: boolean;
    channel_enabled: boolean;
    simulate_missing_receipt: boolean;
  }
): Promise<RfqSendOut> {
  return apiRequest<RfqSendOut>(`/projects/${projectId}/rfq/send`, {
    method: "POST",
    body: payload,
  });
}

export function downloadDraftTextFile(fileName: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
