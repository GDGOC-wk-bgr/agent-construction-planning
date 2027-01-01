"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import { listAgentRunsApi, type AgentRunRecord } from "../../../lib/monitoring/agentApi";
import {
  AGENT_TOOL_OPTIONS,
  executeAgentToolApi,
  listAgentActionsApi,
  type AgentActionRecord,
} from "../../../lib/monitoring/toolsApi";

export function useAgentTools() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [actions, setActions] = useState<AgentActionRecord[]>([]);
  const [runs, setRuns] = useState<AgentRunRecord[]>([]);
  const [previewAction, setPreviewAction] = useState<AgentActionRecord | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toolError, setToolError] = useState<string | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const [actionRows, runRows] = await Promise.all([
        listAgentActionsApi(activeProjectId),
        listAgentRunsApi(activeProjectId),
      ]);
      setActions(actionRows);
      setRuns(runRows);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat draf & alat agen",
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
        setActions([]);
        setRuns([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    Promise.all([listAgentActionsApi(activeProjectId), listAgentRunsApi(activeProjectId)])
      .then(([actionRows, runRows]) => {
        if (cancelled) return;
        setActions(actionRows);
        setRuns(runRows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat draf & alat agen",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const executeTool = async (input: {
    toolName: string;
    agentRunId: string;
    idempotencyKey: string;
    supplierName: string;
    materialName: string;
    quantity: number;
    totalEstimate: number;
    notes: string;
  }) => {
    if (!canUseBackend || !activeProjectId) {
      setToolError("Backend atau proyek aktif belum terhubung.");
      return false;
    }
    if (!input.agentRunId || !input.idempotencyKey.trim()) {
      setToolError("Pilih investigasi agen dan isi kunci idempotensi (BR-08).");
      return false;
    }

    setToolError(null);
    setSubmitting(true);
    const payload = {
      supplier_name: input.supplierName.trim(),
      material_name: input.materialName.trim(),
      quantity: input.quantity,
      total_estimate: input.totalEstimate,
      notes: input.notes.trim(),
      is_draft_only: true,
    };

    try {
      const created = await executeAgentToolApi(activeProjectId, {
        tool_name: input.toolName,
        agent_run_id: input.agentRunId,
        idempotency_key: input.idempotencyKey.trim(),
        payload,
      });
      setActions((prev) => {
        const exists = prev.some((a) => a.id === created.id);
        return exists ? prev : [created, ...prev];
      });
      setModalOpen(false);
      setPreviewAction(created);
      showToast({
        tone: "success",
        title: "Alat agen berhasil dijalankan",
        message: `${created.actionType} menghasilkan draf / keluaran (${created.status}).`,
      });
      return true;
    } catch (err) {
      const detail =
        err instanceof ApiError ? err.detail : "Gagal menjalankan alat agen di Backend.";
      setToolError(detail);
      const toolMeta = AGENT_TOOL_OPTIONS.find((t) => t.value === input.toolName);
      const failedRecord: AgentActionRecord = {
        id: `failed-${Date.now()}`,
        agentRunId: input.agentRunId,
        projectId: activeProjectId,
        actionType: input.toolName,
        actionLabel: toolMeta?.label ?? input.toolName,
        draftKind: toolMeta?.draftKind ?? "Terlarang",
        actionClass: "EXTERNAL_COMMITMENT",
        status: "FAILED",
        payload,
        dataVersion: 1,
        idempotencyKey: input.idempotencyKey.trim(),
        errorMessage: detail,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setActions((prev) => [failedRecord, ...prev]);
      showToast({
        tone: "error",
        title: "Eksekusi alat gagal",
        message: detail,
      });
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
    actions,
    runs,
    previewAction,
    setPreviewAction,
    modalOpen,
    setModalOpen,
    submitting,
    toolError,
    setToolError,
    executeTool,
  };
}
