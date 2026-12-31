"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import { compareSuppliersApi } from "../../../lib/comparison/api";
import {
  DEFAULT_COMPARISON_CONTEXT,
  type ComparisonCandidate,
} from "../../../lib/comparison/types";

export function useSupplierComparison() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [candidates, setCandidates] = useState<ComparisonCandidate[]>([]);
  const [recommendedId, setRecommendedId] = useState<string>("");
  const [evidenceTarget, setEvidenceTarget] = useState<ComparisonCandidate | null>(null);
  const [draftPlanOpen, setDraftPlanOpen] = useState(false);

  const loadComparisonFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rows = await compareSuppliersApi(activeProjectId, {
        description_query: "Semen",
        required_quantity: DEFAULT_COMPARISON_CONTEXT.quantity,
        required_unit: DEFAULT_COMPARISON_CONTEXT.unit,
      });
      setCandidates(rows);
      const firstEligible = rows.find((c) => c.eligible) ?? rows[0];
      setRecommendedId(firstEligible?.id ?? "");
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat perbandingan",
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
        setCandidates([]);
        setRecommendedId("");
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }
    compareSuppliersApi(activeProjectId, {
      description_query: "Semen",
      required_quantity: DEFAULT_COMPARISON_CONTEXT.quantity,
      required_unit: DEFAULT_COMPARISON_CONTEXT.unit,
    })
      .then((rows) => {
        if (cancelled) return;
        setCandidates(rows);
        const firstEligible = rows.find((c) => c.eligible) ?? rows[0];
        setRecommendedId(firstEligible?.id ?? "");
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat perbandingan",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);

  const recommended = useMemo(
    () => candidates.find((c) => c.id === recommendedId) ?? candidates[0],
    [candidates, recommendedId]
  );

  const baselineDiff = useMemo(() => {
    if (!recommended || recommended.totalLandedCost === null) return null;
    return recommended.totalLandedCost - DEFAULT_COMPARISON_CONTEXT.rabBaseline;
  }, [recommended]);

  const selectRecommendation = (candidate: ComparisonCandidate) => {
    if (!candidate.eligible) {
      showToast({
        tone: "error",
        title: "Tidak dapat direkomendasikan",
        message: `${candidate.supplierName} gagal pada syarat teknis kritis (BR-01).`,
      });
      return;
    }
    setRecommendedId(candidate.id);
    showToast({
      tone: "success",
      title: "Rekomendasi diperbarui",
      message: `${candidate.supplierName} dipilih sebagai kandidat utama perbandingan.`,
    });
  };

  const recalculateEvaluation = () => {
    if (canUseBackend) {
      void loadComparisonFromBackend().then(() => {
        showToast({
          tone: "info",
          title: "Evaluasi dihitung ulang",
          message: "Perbandingan Total Landed Cost diperbarui dari Backend.",
        });
      });
      return;
    }
    setViewState("loading");
    setTimeout(() => {
      setViewState("ready");
      showToast({
        tone: "info",
        title: "Evaluasi dihitung ulang",
        message:
          "Gate kelayakan teknis & Total Landed Cost diperiksa ulang terhadap baseline RAB (simulasi).",
      });
    }, 220);
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadComparisonFromBackend();
      return;
    }
    setViewState("ready");
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
    retryLoad,
    context: DEFAULT_COMPARISON_CONTEXT,
    candidates,
    recommended,
    recommendedId,
    baselineDiff,
    evidenceTarget,
    setEvidenceTarget,
    draftPlanOpen,
    setDraftPlanOpen,
    selectRecommendation,
    recalculateEvaluation,
    showToast,
  };
}
