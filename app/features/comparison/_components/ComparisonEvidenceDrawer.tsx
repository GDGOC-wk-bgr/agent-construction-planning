"use client";

import { Button, FormDrawer, FreshnessLabel, StatusBadge, TrustLabel } from "../../../components";
import { formatRupiah } from "../../../lib/format";
import type { ComparisonCandidate } from "../../../lib/comparison/types";

export interface ComparisonEvidenceDrawerProps {
  candidate: ComparisonCandidate | null;
  onClose: () => void;
}

export function ComparisonEvidenceDrawer({
  candidate,
  onClose,
}: ComparisonEvidenceDrawerProps) {
  if (!candidate) return null;

  return (
    <FormDrawer
      open={Boolean(candidate)}
      onClose={onClose}
      title={`Bukti & Asumsi · ${candidate.supplierName}`}
      subtitle={candidate.evidenceSummary}
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <StatusBadge
            label={candidate.eligibilityLabel}
            tone={candidate.eligible ? "success" : "danger"}
          />
          <TrustLabel status={candidate.evidenceTrust} />
        </div>

        <FreshnessLabel source="Evaluasi penawaran proyek" updatedAt={candidate.updatedAt} />

        <dl className="tm-meta-grid">
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Total Landed Cost</dt>
            <dd className="tm-meta-value tm-tabular">
              {candidate.totalLandedCost !== null
                ? formatRupiah(candidate.totalLandedCost)
                : "Tidak dapat dibandingkan"}
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Termin Pembayaran</dt>
            <dd className="tm-meta-value">{candidate.paymentTerms}</dd>
          </div>
        </dl>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <strong style={{ fontSize: 13, color: "var(--tm-brand-900)" }}>Asumsi Evaluasi</strong>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--tm-text-body)" }}>
            {candidate.assumptions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        {candidate.nonComparableFields.length > 0 && (
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              backgroundColor: "var(--tm-warning-bg)",
              border: "1px solid var(--tm-warning-border)",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <strong style={{ fontSize: 13, color: "var(--tm-warning-text)" }}>
              Data Tak Sebanding / Perlu Perhatian (BR-03)
            </strong>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--tm-text-body)" }}>
              {candidate.nonComparableFields.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </FormDrawer>
  );
}
