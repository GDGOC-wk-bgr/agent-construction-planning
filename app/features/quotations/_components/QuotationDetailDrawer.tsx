"use client";

import { Button, FormDrawer, FreshnessLabel, StatusBadge } from "../../../components";
import { formatDate, formatRupiah } from "../../../lib/format";
import type { QuotationRecord } from "../../../lib/quotations/types";

export interface QuotationDetailDrawerProps {
  quotation: QuotationRecord | null;
  onClose: () => void;
  onEdit: (quotation: QuotationRecord) => void;
}

export function QuotationDetailDrawer({
  quotation,
  onClose,
  onEdit,
}: QuotationDetailDrawerProps) {
  if (!quotation) return null;

  const subtotal = quotation.quantity * quotation.unitPrice;

  return (
    <FormDrawer
      open={Boolean(quotation)}
      onClose={onClose}
      title={`${quotation.quotationNumber} · ${quotation.supplierName}`}
      subtitle={`${quotation.materialName} (${quotation.quantity} ${quotation.unit})`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
          {quotation.status !== "withdrawn" && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onEdit(quotation);
                onClose();
              }}
            >
              Muat ke Form Review
            </Button>
          )}
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <StatusBadge
            label={
              quotation.status === "confirmed"
                ? "Terkonfirmasi"
                : quotation.status === "needs_confirmation"
                  ? "Perlu konfirmasi"
                  : "Ditarik"
            }
            tone={
              quotation.status === "confirmed"
                ? "success"
                : quotation.status === "needs_confirmation"
                  ? "warning"
                  : "neutral"
            }
          />
          <FreshnessLabel
            source={
              quotation.sourceMode === "ai_extraction"
                ? `Ekstraksi AI (${quotation.sourceFileName ?? "dokumen"})`
                : "Input manual pengguna"
            }
            updatedAt={quotation.updatedAt}
          />
        </div>

        <dl className="tm-meta-grid">
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Subtotal Material</dt>
            <dd className="tm-meta-value tm-tabular">{formatRupiah(subtotal)}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Biaya Pengiriman</dt>
            <dd className="tm-meta-value tm-tabular">{formatRupiah(quotation.shippingCost)}</dd>
          </div>
          <div className="tm-meta-item tm-meta-item-full">
            <dt className="tm-meta-label">Total Landed Cost</dt>
            <dd className="tm-meta-value tm-tabular" style={{ fontSize: 16, color: "var(--tm-brand-900)" }}>
              {formatRupiah(quotation.totalLandedCost)}
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Pajak (PPN)</dt>
            <dd className="tm-meta-value">{quotation.taxNote}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Termin Pembayaran</dt>
            <dd className="tm-meta-value">{quotation.paymentTerms}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Garansi</dt>
            <dd className="tm-meta-value">{quotation.warranty}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Estimasi Pengiriman</dt>
            <dd className="tm-meta-value">{quotation.deliveryEstimate}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Tanggal Penawaran</dt>
            <dd className="tm-meta-value tm-tabular">{formatDate(quotation.quotationDate)}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Berlaku Hingga</dt>
            <dd className="tm-meta-value tm-tabular">{formatDate(quotation.validUntil)}</dd>
          </div>
          {quotation.withdrawnReason && (
            <div className="tm-meta-item tm-meta-item-full">
              <dt className="tm-meta-label">Alasan Penarikan</dt>
              <dd className="tm-meta-value" style={{ color: "var(--tm-danger-text)" }}>
                {quotation.withdrawnReason}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </FormDrawer>
  );
}
