"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  investigateAndPlanApi,
  listAgentRunsApi,
  type AgentRunRecord,
} from "../../../lib/monitoring/agentApi";

export function useAgentInvestigations() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [runs, setRuns] = useState<AgentRunRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rows = await listAgentRunsApi(activeProjectId);
      setRuns(rows);
      setSelectedId((prev) => (rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? ""));
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat investigasi agen",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [activeProjectId, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setRuns([]);
        setSelectedId("");
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    listAgentRunsApi(activeProjectId)
      .then((rows) => {
        if (cancelled) return;
        setRuns(rows);
        setSelectedId((prev) => (rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? ""));
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat investigasi agen",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const activeRun = useMemo(() => {
    if (runs.length === 0) return null;
    return runs.find((r) => r.id === selectedId) ?? runs[0];
  }, [runs, selectedId]);

  const runInvestigation = async (input: {
    materialName: string;
    quantity: number;
    oldUnitPrice: number;
    newUnitPrice: number;
    budgetBaseline: number | null;
    sourceRef: string;
  }) => {
    if (!canUseBackend || !activeProjectId) {
      setFormError("Backend atau proyek aktif belum terhubung.");
      return false;
    }
    if (
      !input.materialName.trim() ||
      input.quantity <= 0 ||
      input.oldUnitPrice < 0 ||
      input.newUnitPrice < 0
    ) {
      setFormError("Nama material, jumlah (> 0), dan harga lama/baru wajib valid.");
      return false;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const created = await investigateAndPlanApi(activeProjectId, {
        material_name: input.materialName,
        quantity: input.quantity,
        old_unit_price: input.oldUnitPrice,
        new_unit_price: input.newUnitPrice,
        budget_baseline: input.budgetBaseline,
        source_ref: input.sourceRef,
      });
      setRuns((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setModalOpen(false);
      showToast({
        tone: "success",
        title: "Investigasi & rencana dibuat",
        message: `${created.goal} selesai dianalisis dan menunggu persetujuan.`,
      });
      return true;
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.detail : "Gagal menjalankan investigasi di Backend."
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadFromBackend();
    } else {
      setViewState("ready");
    }
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    retryLoad,
    runs,
    activeRun,
    selectedId,
    setSelectedId,
    modalOpen,
    setModalOpen,
    submitting,
    formError,
    setFormError,
    runInvestigation,
  };
}
