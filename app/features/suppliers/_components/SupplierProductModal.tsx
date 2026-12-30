"use client";

import type { Dispatch, SetStateAction } from "react";
import { Button, Modal, type TrustState } from "../../../components";
import { formatRupiahInput, parseRupiahInput } from "../../../lib/format";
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

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="prod-name" style={{ fontSize: 13, fontWeight: 500 }}>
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
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label htmlFor="prod-price" style={{ fontSize: 13, fontWeight: 500 }}>
              Harga Referensi (Rp) <span style={{ color: "var(--tm-danger-text)" }}>*</span>
            </label>
            <div className="tm-currency-wrap">
              <span className="tm-currency-prefix" aria-hidden="true">
                Rp
              </span>
              <input
                id="prod-price"
                type="text"
                inputMode="numeric"
                className="tm-input tm-tabular tm-currency-input"
                value={formatRupiahInput(form.unitPrice)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unitPrice: parseRupiahInput(e.target.value) }))
                }
                placeholder="59.500"
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label htmlFor="prod-unit" style={{ fontSize: 13, fontWeight: 500 }}>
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

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="prod-evidence" style={{ fontSize: 13, fontWeight: 500 }}>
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

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="prod-trust" style={{ fontSize: 13, fontWeight: 500 }}>
            Status Sumber Data
          </label>
          <select
            id="prod-trust"
            className="tm-select"
            value={form.evidenceTrust}
            onChange={(e) => setForm((f) => ({ ...f, evidenceTrust: e.target.value as TrustState }))}
          >
            <option value="user_provided">Data dari Pengguna</option>
            <option value="supplier_claim">Klaim Supplier</option>
            <option value="verified">Terverifikasi</option>
            <option value="estimated">Estimasi Sistem</option>
            <option value="unknown">Belum Tersedia</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
