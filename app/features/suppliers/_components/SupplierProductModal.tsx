"use client";

import type { Dispatch, SetStateAction } from "react";
import { Button, CurrencyInput, CustomSelect, Modal, type TrustState } from "../../../components";
import type { ProductFormState } from "../_hooks/useSuppliersDirectory";

export interface SupplierProductModalProps {
  open: boolean;
  supplierName: string;
  form: ProductFormState;
  setForm: Dispatch<SetStateAction<ProductFormState>>;
  error: string | null;
  onClose: () => void;
  onSave: () => void;
}

export function SupplierProductModal({
  open,
  supplierName,
  form,
  setForm,
  error,
  onClose,
  onSave,
}: SupplierProductModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Produk ke Katalog Supplier"
      description={`Tambahkan penawaran referensi untuk ${supplierName}.`}
      maxWidth={480}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" size="sm" onClick={onSave}>
            Simpan Produk
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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

        <div className="tm-field">
          <label htmlFor="prod-name" className="tm-label">
            Nama Produk <span style={{ color: "var(--tm-danger-text)" }}>*</span>
          </label>
          <input
            id="prod-name"
            className="tm-input"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Contoh: Semen Tiga Roda PCC 50 kg"
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
          <div className="tm-field">
            <label htmlFor="prod-price" className="tm-label">
              Harga Referensi (Rp) <span style={{ color: "var(--tm-danger-text)" }}>*</span>
            </label>
            <CurrencyInput
              id="prod-price"
              value={form.unitPrice}
              onChange={(raw) => setForm((f) => ({ ...f, unitPrice: raw }))}
              placeholder="59.500"
            />
          </div>

          <div className="tm-field">
            <label htmlFor="prod-unit" className="tm-label">
              Satuan <span style={{ color: "var(--tm-danger-text)" }}>*</span>
            </label>
            <input
              id="prod-unit"
              className="tm-input"
              value={form.unit}
              onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
              placeholder="sak"
            />
          </div>
        </div>

        <div className="tm-field">
          <label htmlFor="prod-evidence" className="tm-label">
            Referensi Bukti / Standar
          </label>
          <input
            id="prod-evidence"
            className="tm-input"
            value={form.evidence}
            onChange={(e) => setForm((f) => ({ ...f, evidence: e.target.value }))}
            placeholder="Contoh: SNI 7064 atau Katalog resmi"
          />
        </div>

        <div className="tm-field">
          <label htmlFor="prod-trust" className="tm-label">
            Status Sumber Data
          </label>
          <CustomSelect
            id="prod-trust"
            value={form.evidenceTrust}
            onChange={(val) => setForm((f) => ({ ...f, evidenceTrust: val as TrustState }))}
            options={[
              { value: "user_provided", label: "Data dari Pengguna" },
              { value: "supplier_claim", label: "Klaim Supplier" },
              { value: "verified", label: "Terverifikasi" },
              { value: "estimated", label: "Estimasi Sistem" },
              { value: "unknown", label: "Belum Tersedia" },
            ]}
          />
        </div>
      </div>
    </Modal>
  );
}
