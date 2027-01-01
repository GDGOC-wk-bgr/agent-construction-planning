"use client";

import { useEffect, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import { listSuppliersApi } from "../../../lib/suppliers/api";
import type { SupplierRecord } from "../../../lib/suppliers/types";
import {
  downloadDraftTextFile,
  RFQ_STATUS_META,
  sendRfqApi,
  type RfqSendResultRecord,
} from "../../../lib/monitoring/rfqApi";

export function useRfqSender() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [history, setHistory] = useState<RfqSendResultRecord[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setSuppliers([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    listSuppliersApi()
      .then((rows) => {
        if (cancelled) return;
        setSuppliers(rows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat daftar supplier",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, showToast]);

  const sendRfq = async (input: {
    supplierId: string;
    recipientEmail: string;
    subject: string;
    body: string;
    approved: boolean;
    channelEnabled: boolean;
    simulateMissingReceipt: boolean;
  }) => {
    if (!canUseBackend || !activeProjectId) {
      setFormError("Backend atau proyek aktif belum terhubung.");
      return null;
    }
    if (!input.supplierId || !input.recipientEmail.trim() || !input.subject.trim() || !input.body.trim()) {
      setFormError("Penerima, email, subjek, dan isi RFQ wajib diisi.");
      return null;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const res = await sendRfqApi(activeProjectId, {
        supplier_id: input.supplierId,
        recipient_email: input.recipientEmail.trim(),
        subject: input.subject.trim(),
        body: input.body.trim(),
        approved: input.approved,
        channel_enabled: input.channelEnabled,
        simulate_missing_receipt: input.simulateMissingReceipt,
      });
      const supName =
        suppliers.find((s) => s.id === input.supplierId)?.name ?? "Supplier";
      const record: RfqSendResultRecord = {
        id: `rfq-${Date.now()}`,
        supplierName: supName,
        recipientEmail: input.recipientEmail.trim(),
        subject: input.subject.trim(),
        status: res.status,
        providerMessageId: res.provider_message_id,
        downloadableDraft: res.downloadable_draft,
        detail: res.detail,
        sentAt: new Date().toISOString(),
      };
      setHistory((prev) => [record, ...prev]);
      const meta = RFQ_STATUS_META[res.status];
      showToast({
        tone:
          res.status === "SENT_CONFIRMED"
            ? "success"
            : res.status === "BLOCKED_NO_APPROVAL"
              ? "error"
              : "warning",
        title: meta.label,
        message: res.detail,
      });
      return record;
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.detail : "Gagal memproses pengiriman RFQ di Backend."
      );
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const downloadDraft = (record: RfqSendResultRecord) => {
    if (!record.downloadableDraft) return;
    const safeName = record.supplierName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadDraftTextFile(`draf-rfq-${safeName}.txt`, record.downloadableDraft);
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    suppliers,
    history,
    submitting,
    formError,
    sendRfq,
    downloadDraft,
  };
}
