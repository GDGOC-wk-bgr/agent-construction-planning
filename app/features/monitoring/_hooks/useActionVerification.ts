"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import { listRiskAlertsApi, type RiskAlertRecord } from "../../../lib/monitoring/alertsApi";
import {
  listVerificationActionsApi,
  verifyAgentActionApi,
  type VerificationActionRecord,
  type VerificationOutcomeStatus,
} from "../../../lib/monitoring/verificationApi";

export function useActionVerification() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId, projects } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const projectNameMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])),
    [projects]
  );

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [actions, setActions] = useState<VerificationActionRecord[]>([]);
  const [alerts, setAlerts] = useState<RiskAlertRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationOutcomeStatus>("all");
  const [detailTarget, setDetailTarget] = useState<VerificationActionRecord | null>(null);
  const [verifyTarget, setVerifyTarget] = useState<VerificationActionRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const [actionRows, alertRows] = await Promise.all([
        listVerificationActionsApi(activeProjectId),
        listRiskAlertsApi(activeProjectId, projectNameMap),
      ]);
      setActions(actionRows);
      setAlerts(alertRows);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat verifikasi hasil",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [activeProjectId, projectNameMap, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setActions([]);
        setAlerts([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }

    Promise.all([
      listVerificationActionsApi(activeProjectId),
      listRiskAlertsApi(activeProjectId, projectNameMap),
    ])
      .then(([actionRows, alertRows]) => {
        if (cancelled) return;
        setActions(actionRows);
        setAlerts(alertRows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat verifikasi hasil",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, projectNameMap, showToast]);

  const counts = useMemo(
    () => ({
      EXECUTED: actions.filter((a) => a.verificationStatus === "EXECUTED").length,
      PENDING_VERIFICATION: actions.filter(
        (a) => a.verificationStatus === "PENDING_VERIFICATION"
      ).length,
      VERIFIED: actions.filter((a) => a.verificationStatus === "VERIFIED").length,
      FAILED: actions.filter((a) => a.verificationStatus === "FAILED").length,
    }),
    [actions]
  );

  const filteredActions = useMemo(() => {
    if (statusFilter === "all") return actions;
    return actions.filter((a) => a.verificationStatus === statusFilter);
  }, [actions, statusFilter]);

  const openAlerts = useMemo(
    () => alerts.filter((a) => a.status !== "RESOLVED" && a.status !== "DISMISSED"),
    [alerts]
  );

  const submitVerification = async (input: {
    actionId: string;
    expectedOutcome: string;
    observedOutcome: string;
    evidenceRef: string;
    riskAlertId: string;
  }) => {
    if (!canUseBackend || !activeProjectId) {
      setVerifyError("Backend atau proyek aktif belum terhubung.");
      return false;
    }
    if (!input.expectedOutcome.trim()) {
      setVerifyError("Hasil yang diharapkan wajib diisi.");
      return false;
    }

    setVerifyError(null);
    setSubmitting(true);
    try {
      const res = await verifyAgentActionApi(activeProjectId, input.actionId, {
        expected_outcome: input.expectedOutcome,
        observed_outcome: input.observedOutcome || null,
        evidence_ref: input.evidenceRef || null,
        risk_alert_id: input.riskAlertId || null,
      });

      setActions((prev) => prev.map((a) => (a.id === res.record.id ? res.record : a)));
      if (detailTarget?.id === res.record.id) setDetailTarget(res.record);
      if (res.riskResolved && input.riskAlertId) {
        setAlerts((prev) =>
          prev.map((al) => (al.id === input.riskAlertId ? { ...al, status: "RESOLVED" } : al))
        );
      }

      setVerifyTarget(null);
      showToast({
        tone:
          res.verificationStatus === "VERIFIED"
            ? "success"
            : res.verificationStatus === "MISMATCH"
              ? "error"
              : "warning",
        title:
          res.verificationStatus === "VERIFIED"
            ? "Hasil terverifikasi"
            : res.verificationStatus === "MISMATCH"
              ? "Verifikasi gagal (tidak cocok)"
              : "Menunggu bukti konfirmasi",
        message: res.message,
      });
      return true;
    } catch (err) {
      setVerifyError(
        err instanceof ApiError ? err.detail : "Gagal memverifikasi tindakan di Backend."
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
    actions,
    filteredActions,
    counts,
    openAlerts,
    statusFilter,
    setStatusFilter,
    detailTarget,
    setDetailTarget,
    verifyTarget,
    setVerifyTarget,
    submitting,
    verifyError,
    setVerifyError,
    submitVerification,
  };
}
