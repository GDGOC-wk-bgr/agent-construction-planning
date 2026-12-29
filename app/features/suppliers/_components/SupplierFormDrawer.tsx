"use client";

import type { Dispatch, SetStateAction } from "react";
import { Button, FormDrawer } from "../../../components";
import type { SupplierFormState } from "../_hooks/useSuppliersDirectory";

export interface SupplierFormDrawerProps {
  open: boolean;
  isEditing: boolean;
  form: SupplierFormState;
  setForm: Dispatch<SetStateAction<SupplierFormState>>;
  error: string | null;
  onClose: () => void;
  onSave: () => void;
}

export function SupplierFormDrawer({
  open,
  isEditing,
  form,
  setForm,
  error,
  onClose,
  onSave,
}: SupplierFormDrawerProps) {
  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Supplier" : "Tambah Supplier Manual"}
      subtitle="Data yang dimasukkan pengguna ditandai sebagai Data dari Pengguna hingga dokumen terverifikasi."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" size="sm" onClick={onSave}>
            Simpan Supplier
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
          <label htmlFor="sup-name" style={{ fontSize: 13, fontWeight: 500 }}>
            Nama Supplier <span style={{ color: "var(--tm-danger-text)" }}>*</span>
          </label>
          <input
            id="sup-name"
            className="tm-input"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Contoh: PT Karya Bangunan"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-tagline" style={{ fontSize: 13, fontWeight: 500 }}>
            Deskripsi Singkat
          </label>
          <input
            id="sup-tagline"
            className="tm-input"
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
            placeholder="Contoh: Distributor material konstruksi"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-areas" style={{ fontSize: 13, fontWeight: 500 }}>
            Area Layanan (pisahkan koma) <span style={{ color: "var(--tm-danger-text)" }}>*</span>
          </label>
          <input
            id="sup-areas"
            className="tm-input"
            value={form.serviceAreas}
            onChange={(e) => setForm((f) => ({ ...f, serviceAreas: e.target.value }))}
            placeholder="Contoh: Bogor, Sentul, Depok"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-categories" style={{ fontSize: 13, fontWeight: 500 }}>
            Kategori Material (pisahkan koma) <span style={{ color: "var(--tm-danger-text)" }}>*</span>
          </label>
          <input
            id="sup-categories"
            className="tm-input"
            value={form.categories}
            onChange={(e) => setForm((f) => ({ ...f, categories: e.target.value }))}
            placeholder="Contoh: Semen & Baja"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-cp" style={{ fontSize: 13, fontWeight: 500 }}>
            Kontak Person
          </label>
          <input
            id="sup-cp"
            className="tm-input"
            value={form.contactPerson}
            onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-phone" style={{ fontSize: 13, fontWeight: 500 }}>
            Telepon
          </label>
          <input
            id="sup-phone"
            className="tm-input"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-email" style={{ fontSize: 13, fontWeight: 500 }}>
            Email
          </label>
          <input
            id="sup-email"
            type="email"
            className="tm-input"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-address" style={{ fontSize: 13, fontWeight: 500 }}>
            Alamat
          </label>
          <input
            id="sup-address"
            className="tm-input"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label htmlFor="sup-coverage" style={{ fontSize: 13, fontWeight: 500 }}>
            Cakupan Pengiriman
          </label>
          <input
            id="sup-coverage"
            className="tm-input"
            value={form.deliveryCoverage}
            onChange={(e) => setForm((f) => ({ ...f, deliveryCoverage: e.target.value }))}
          />
        </div>
      </div>
    </FormDrawer>
  );
}
