"use client";

import type { Dispatch, SetStateAction } from "react";
import { Button, Card, StatusBadge } from "../../../components";
import { formatRupiah, formatRupiahInput, parseRupiahInput } from "../../../lib/format";
import type {
  QuotationFormValues,
  QuotationInputMode,
  QuotationUncertainField,
} from "../../../lib/quotations/types";

export interface QuotationReviewFormProps {
  form: QuotationFormValues;
  setForm: Dispatch<SetStateAction<QuotationFormValues>>;
  sourceMode: QuotationInputMode;
  sourceFileName: string;
  extractionConfidence: number;
  uncertainFields: Partial<Record<QuotationUncertainField, number>>;
  uncertainCount: number;
  isEditing: boolean;
  error: string | null;
  liveLandedCost: number;
  onOpenComparison: () => void;
  onConfirmSave: () => void;
}

export function QuotationReviewForm({
  form,
  setForm,
  sourceMode,
  sourceFileName,
  extractionConfidence,
  uncertainFields,
  uncertainCount,
  isEditing,
  error,
  liveLandedCost,
  onOpenComparison,
  onConfirmSave,
}: QuotationReviewFormProps) {
  const shippingConfidence = uncertainFields.shippingCost;
  const validUntilConfidence = uncertainFields.validUntil;

  const headerTitle =
    sourceMode === "manual"
      ? isEditing
        ? `Edit Penawaran: ${form.quotationNumber || "Manual"}`
        : "Input Manual Penawaran Supplier"
      : `Hasil Ekstraksi AI: ${sourceFileName}`;

  const headerSubtitle =
    sourceMode === "manual"
      ? "Lengkapi rincian penawaran secara manual sebelum disimpan sebagai penawaran terkonfirmasi."
      : `Kepercayaan ekstraksi: ${extractionConfidence}% · ${
          uncertainCount > 0
            ? `${uncertainCount} field ditandai ragu untuk konfirmasi pengguna.`
            : "Seluruh field sudah ditinjau."
        }`;

  return (
    <Card focal style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div
        style={{
          borderBottom: "1px solid var(--tm-border)",
          paddingBottom: 14,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 className="tm-section-title">{headerTitle}</h2>
          <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)" }}>
            {headerSubtitle}
          </p>
        </div>

        <StatusBadge
          label={uncertainCount > 0 ? "Perlu konfirmasi" : "Siap disimpan"}
          tone={uncertainCount > 0 ? "warning" : "success"}
        />
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            borderRadius: 8,
            backgroundColor: "var(--tm-danger-bg)",
            border: "1px solid var(--tm-danger-border)",
            color: "var(--tm-danger-text)",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {/* Group 1: Identitas Penawaran */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">1. Identitas Penawaran</h3>
        <div className="tm-form-grid-3">
          <div className="tm-field">
            <label htmlFor="qt-supplier" className="tm-label">
              Supplier
            </label>
            <input
              id="qt-supplier"
              className="tm-input"
              value={form.supplierName}
              onChange={(e) => setForm((f) => ({ ...f, supplierName: e.target.value }))}
              placeholder="Nama supplier"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-number" className="tm-label">
              Nomor Penawaran
            </label>
            <input
              id="qt-number"
              className="tm-input tm-tabular"
              value={form.quotationNumber}
              onChange={(e) => setForm((f) => ({ ...f, quotationNumber: e.target.value }))}
              placeholder="Nomor dokumen penawaran"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-date" className="tm-label">
              Tanggal Penawaran
            </label>
            <input
              id="qt-date"
              type="date"
              className="tm-input tm-tabular"
              value={form.quotationDate}
              onChange={(e) => setForm((f) => ({ ...f, quotationDate: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Group 2: Material & Rincian Biaya */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">2. Material &amp; Rincian Biaya</h3>
        <div className="tm-form-grid-3">
          <div className="tm-field">
            <label htmlFor="qt-material" className="tm-label">
              Item Material
            </label>
            <input
              id="qt-material"
              className="tm-input"
              value={form.materialName}
              onChange={(e) => setForm((f) => ({ ...f, materialName: e.target.value }))}
              placeholder="Nama & spesifikasi material"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-qty" className="tm-label">
              Jumlah ({form.unit || "unit"})
            </label>
            <input
              id="qt-qty"
              type="number"
              min={1}
              className="tm-input tm-tabular"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-price" className="tm-label">
              Harga Satuan (Rp)
            </label>
            <div className="tm-currency-wrap">
              <span className="tm-currency-prefix" aria-hidden="true">
                Rp
              </span>
              <input
                id="qt-price"
                type="text"
                inputMode="numeric"
                className="tm-input tm-tabular tm-currency-input"
                value={formatRupiahInput(form.unitPrice)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unitPrice: parseRupiahInput(e.target.value) }))
                }
              />
            </div>
          </div>

          <div className="tm-field">
            <label
              htmlFor="qt-shipping"
              className="tm-label"
              style={{
                color: shippingConfidence ? "var(--tm-warning-text)" : undefined,
              }}
            >
              {shippingConfidence
                ? `Biaya Pengiriman (Rp · ${shippingConfidence}% yakin)`
                : "Biaya Pengiriman (Rp)"}
            </label>
            <div className="tm-currency-wrap">
              <span className="tm-currency-prefix" aria-hidden="true">
                Rp
              </span>
              <input
                id="qt-shipping"
                type="text"
                inputMode="numeric"
                className={`tm-input tm-tabular tm-currency-input ${shippingConfidence ? "tm-input-uncertain" : ""}`}
                value={formatRupiahInput(form.shippingCost)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, shippingCost: parseRupiahInput(e.target.value) }))
                }
              />
            </div>
          </div>

          <div className="tm-field">
            <label htmlFor="qt-tax" className="tm-label">
              Pajak (PPN)
            </label>
            <input
              id="qt-tax"
              className="tm-input"
              value={form.taxNote}
              onChange={(e) => setForm((f) => ({ ...f, taxNote: e.target.value }))}
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-terms" className="tm-label">
              Termin Pembayaran
            </label>
            <input
              id="qt-terms"
              className="tm-input"
              value={form.paymentTerms}
              onChange={(e) => setForm((f) => ({ ...f, paymentTerms: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Group 3: Pengiriman, Garansi & Masa Berlaku */}
      <div className="tm-form-section">
        <h3 className="tm-form-section-title">3. Pengiriman, Garansi &amp; Masa Berlaku</h3>
        <div className="tm-form-grid-3">
          <div className="tm-field">
            <label htmlFor="qt-warranty" className="tm-label">
              Garansi
            </label>
            <input
              id="qt-warranty"
              className="tm-input"
              value={form.warranty}
              onChange={(e) => setForm((f) => ({ ...f, warranty: e.target.value }))}
            />
          </div>

          <div className="tm-field">
            <label htmlFor="qt-delivery" className="tm-label">
              Estimasi Pengiriman
            </label>
            <input
              id="qt-delivery"
              className="tm-input"
              value={form.deliveryEstimate}
              onChange={(e) => setForm((f) => ({ ...f, deliveryEstimate: e.target.value }))}
            />
          </div>

          <div className="tm-field">
            <label
              htmlFor="qt-valid"
              className="tm-label"
              style={{
                color: validUntilConfidence ? "var(--tm-warning-text)" : undefined,
              }}
            >
              {validUntilConfidence
                ? `Berlaku Hingga (${validUntilConfidence}% yakin)`
                : "Berlaku Hingga"}
            </label>
            <input
              id="qt-valid"
              type="date"
              className={`tm-input tm-tabular ${validUntilConfidence ? "tm-input-uncertain" : ""}`}
              value={form.validUntil}
              onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--tm-border)",
          paddingTop: 16,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ fontSize: 13.5, color: "var(--tm-text-secondary)" }}>
          Estimasi Total Landed Cost:{" "}
          <strong className="tm-tabular" style={{ color: "var(--tm-brand-900)", fontSize: 16 }}>
            {formatRupiah(liveLandedCost)}
          </strong>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Button variant="secondary" size="md" onClick={onOpenComparison}>
            Buka Perbandingan
          </Button>
          <Button variant="primary" size="md" onClick={onConfirmSave}>
            Konfirmasi &amp; Simpan Penawaran
          </Button>
        </div>
      </div>
    </Card>
  );
}
