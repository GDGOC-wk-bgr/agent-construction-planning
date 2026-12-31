import { Card, StatusBadge } from "../../../components";
import { formatRupiah } from "../../../lib/format";
import type { ComparisonCandidate } from "../../../lib/comparison/types";

export interface ComparisonSummaryCardProps {
  recommended: ComparisonCandidate;
  rabBaseline: number;
  baselineDiff: number | null;
}

export function ComparisonSummaryCard({
  recommended,
  rabBaseline,
  baselineDiff,
}: ComparisonSummaryCardProps) {
  const diffLabel =
    baselineDiff === null
      ? "Tidak dapat dihitung"
      : `${baselineDiff >= 0 ? "+" : "-"}${formatRupiah(Math.abs(baselineDiff))} vs Baseline`;

  const withinTolerance = baselineDiff !== null && baselineDiff <= rabBaseline * 0.1;

  return (
    <Card focal>
      <div className="tm-summary-grid-3">
        <div className="tm-summary-cell">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
              Supplier Direkomendasikan
            </span>
            <StatusBadge label="Evaluasi Agent" tone="info" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "var(--tm-brand-900)" }}>
            {recommended.supplierName}
          </div>
          <div style={{ fontSize: 13, color: "var(--tm-success-text)" }}>
            Memenuhi syarat teknis ({recommended.eligibilityLabel}) · Status bukti:{" "}
            {recommended.evidenceTrust === "verified" ? "Terverifikasi" : "Klaim Supplier"}.
          </div>
        </div>

        <div className="tm-summary-cell">
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
            Alasan &amp; Trade-off
          </span>
          <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: "var(--tm-text-body)" }}>
            Total landed cost{" "}
            <strong className="tm-tabular">
              {recommended.totalLandedCost !== null
                ? formatRupiah(recommended.totalLandedCost)
                : "Tidak tersedia"}
            </strong>{" "}
            ({recommended.deliveryAndWarranty}). Skor estimasi sistem{" "}
            <strong className="tm-tabular">{recommended.systemScore}/100</strong>.
          </p>
        </div>

        <div className="tm-summary-cell">
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
            Perbandingan Anggaran RAB
          </span>
          <div
            className="tm-tabular"
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: withinTolerance ? "var(--tm-teal-700)" : "var(--tm-danger-text)",
            }}
          >
            {diffLabel}
          </div>
          <div className="tm-tabular" style={{ fontSize: 13, color: "var(--tm-text-secondary)" }}>
            Baseline RAB {formatRupiah(rabBaseline)} ·{" "}
            {withinTolerance ? "Masih dalam toleransi." : "Melebihi toleransi anggaran."}
          </div>
        </div>
      </div>
    </Card>
  );
}
