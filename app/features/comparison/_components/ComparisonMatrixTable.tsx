"use client";

import { Calculator, FileText } from "lucide-react";
import { Button, Card, StatusBadge, TrustLabel } from "../../../components";
import { formatRupiah } from "../../../lib/format";
import type { ComparisonCandidate } from "../../../lib/comparison/types";

export interface ComparisonMatrixTableProps {
  candidates: ComparisonCandidate[];
  recommendedId: string;
  weightsLabel: string;
  onSelectRecommendation: (candidate: ComparisonCandidate) => void;
  onViewEvidence: (candidate: ComparisonCandidate) => void;
}

export function ComparisonMatrixTable({
  candidates,
  recommendedId,
  weightsLabel,
  onSelectRecommendation,
  onViewEvidence,
}: ComparisonMatrixTableProps) {
  const cellBg = (id: string) =>
    id === recommendedId ? "var(--tm-primary-50)" : "transparent";

  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--tm-border)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 className="tm-section-title">
            Matriks Perbandingan Supplier ({candidates.length} kandidat)
          </h2>
          <span style={{ fontSize: 13, color: "var(--tm-text-secondary)" }}>{weightsLabel}</span>
        </div>

        <StatusBadge
          label="Dihitung otomatis oleh sistem"
          tone="neutral"
          icon={<Calculator size={13} aria-hidden="true" />}
        />
      </div>

      <div className="tm-table-wrap tm-scroll-pane" style={{ border: "none", borderRadius: 0 }}>
        <table className="tm-table" style={{ minWidth: 820 }}>
          <thead>
            <tr>
              <th style={{ minWidth: 210, verticalAlign: "middle" }}>Kriteria Perbandingan</th>
              {candidates.map((cand) => {
                const isRecommended = cand.id === recommendedId;
                return (
                  <th
                    key={cand.id}
                    style={{
                      minWidth: 220,
                      backgroundColor: isRecommended ? "var(--tm-primary-50)" : "var(--tm-surface-muted)",
                      verticalAlign: "top",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--tm-brand-900)" }}>
                        {cand.supplierName}
                      </span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                        {isRecommended ? (
                          <StatusBadge label="Direkomendasikan" tone="info" />
                        ) : !cand.eligible ? (
                          <StatusBadge label="Tidak Eligible" tone="danger" />
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onSelectRecommendation(cand)}
                          >
                            Pilih Rekomendasi
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<FileText size={13} aria-hidden="true" />}
                          onClick={() => onViewEvidence(cand)}
                        >
                          Lihat Bukti
                        </Button>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            <tr>
              <td style={{ fontWeight: 500 }}>Status Kelayakan Teknis</td>
              {candidates.map((cand) => (
                <td key={cand.id} style={{ backgroundColor: cellBg(cand.id) }}>
                  <StatusBadge
                    label={cand.eligibilityLabel}
                    tone={cand.eligible ? "success" : "danger"}
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Skor Evaluasi (Estimasi sistem)</td>
              {candidates.map((cand) => (
                <td
                  key={cand.id}
                  className="tm-tabular"
                  style={{
                    backgroundColor: cellBg(cand.id),
                    fontWeight: 600,
                    color: !cand.eligible
                      ? "var(--tm-danger-text)"
                      : cand.id === recommendedId
                        ? "var(--tm-teal-700)"
                        : "var(--tm-brand-900)",
                  }}
                >
                  {cand.systemScore}/100
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Harga Satuan (per sak)</td>
              {candidates.map((cand) => (
                <td
                  key={cand.id}
                  className="tm-tabular"
                  style={{ backgroundColor: cellBg(cand.id), fontWeight: 500 }}
                >
                  <span>{formatRupiah(cand.unitPrice)}</span>
                  {cand.unitPriceNote && (
                    <span style={{ color: "var(--tm-text-secondary)", fontWeight: 400, marginLeft: 6 }}>
                      ({cand.unitPriceNote})
                    </span>
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Subtotal Material (200 sak)</td>
              {candidates.map((cand) => (
                <td
                  key={cand.id}
                  className="tm-tabular"
                  style={{ backgroundColor: cellBg(cand.id) }}
                >
                  {formatRupiah(cand.materialSubtotal)}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Biaya Pengiriman</td>
              {candidates.map((cand) => (
                <td
                  key={cand.id}
                  className="tm-tabular"
                  style={{
                    backgroundColor: cellBg(cand.id),
                    color: cand.shippingCost === null ? "var(--tm-warning-text)" : undefined,
                  }}
                >
                  {cand.shippingCost !== null
                    ? formatRupiah(cand.shippingCost)
                    : cand.shippingNote ?? "Belum termasuk"}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 600, color: "var(--tm-brand-900)" }}>Total Landed Cost</td>
              {candidates.map((cand) => (
                <td
                  key={cand.id}
                  className="tm-tabular"
                  style={{
                    backgroundColor: cellBg(cand.id),
                    fontWeight: cand.totalLandedCost !== null ? 600 : 400,
                    color:
                      cand.totalLandedCost !== null
                        ? "var(--tm-brand-900)"
                        : "var(--tm-text-secondary)",
                  }}
                >
                  {cand.totalLandedCost !== null
                    ? formatRupiah(cand.totalLandedCost)
                    : "Tidak dapat dibandingkan"}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Estimasi Kirim &amp; Garansi</td>
              {candidates.map((cand) => (
                <td key={cand.id} style={{ backgroundColor: cellBg(cand.id) }}>
                  {cand.deliveryAndWarranty}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 500 }}>Status Bukti</td>
              {candidates.map((cand) => (
                <td key={cand.id} style={{ backgroundColor: cellBg(cand.id) }}>
                  <TrustLabel status={cand.evidenceTrust} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
