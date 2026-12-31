"use client";

import { useMemo, useState } from "react";
import { useToast } from "../../../components";
import {
  MOCK_COMPARISON_CANDIDATES,
  MOCK_COMPARISON_CONTEXT,
} from "../../../lib/comparison/mockComparison";
import type { ComparisonCandidate } from "../../../lib/comparison/types";

export function useSupplierComparison() {
  const { showToast } = useToast();

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("ready");
  const [candidates] = useState<ComparisonCandidate[]>(MOCK_COMPARISON_CANDIDATES);
  const [recommendedId, setRecommendedId] = useState<string>("cand-karya");
  const [evidenceTarget, setEvidenceTarget] = useState<ComparisonCandidate | null>(null);
  const [draftPlanOpen, setDraftPlanOpen] = useState(false);

  const recommended = useMemo(
    () => candidates.find((c) => c.id === recommendedId) ?? candidates[0],
    [candidates, recommendedId]
  );

  const baselineDiff = useMemo(() => {
    if (!recommended || recommended.totalLandedCost === null) return null;
    return recommended.totalLandedCost - MOCK_COMPARISON_CONTEXT.rabBaseline;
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
    setViewState("ready");
  };

  return {
    viewState,
    retryLoad,
    context: MOCK_COMPARISON_CONTEXT,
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
