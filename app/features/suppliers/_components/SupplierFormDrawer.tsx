"use client";

import type { Dispatch, SetStateAction } from "react";
import { Info } from "lucide-react";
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

function SectionHeading({ step, title, note }: { step: string; title: string; note?: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        paddingBottom: 8,
        borderBottom: "1px solid var(--tm-border)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          className="tm-tabular"
          style={{
            width: 20,
            height: 20,
            borderRadius: 9999,
            backgroundColor: "var(--tm-primary-50)",
            color: "var(--tm-brand-700)",
            fontSize: 11.5,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {step}
        </span>
        <strong style={{ fontSize: 13.5, color: "var(--tm-brand-900)" }}>{title}</strong>
      </div>
      {note && (
        <span style={{ fontSize: 12, color: "var(--tm-text-secondary)", paddingLeft: 28 }}>
          {note}
        </span>
      )}
    </div>
  );
}

function FieldLabel({
  htmlFor,
  label,
  required,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <label htmlFor={htmlFor} className="tm-label" style={{ marginBottom: 0 }}>
        {label}
      </label>
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: required ? "var(--tm-danger-text)" : "var(--tm-text-muted)",
        }}
      >
        {required ? "Wajib" : "Opsional"}
      </span>
    </div>
  );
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
      subtitle="Lengkapi informasi dasar agar supplier mudah ditemukan, difilter, dan dihubungi saat permintaan penawaran (RFQ)."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" size="sm" onClick={onSave}>
            {isEditing ? "Simpan Perubahan" : "Simpan Supplier"}
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            padding: "10px 12px",
            borderRadius: 8,
            backgroundColor: "var(--tm-primary-50)",
            border: "1px solid var(--tm-info-border)",
            color: "var(--tm-text-primary)",
            fontSize: 12.5,
            lineHeight: 1.45,
          }}
        >
          <Info
            size={15}
            aria-hidden="true"
            style={{ color: "var(--tm-brand-700)", flexShrink: 0, marginTop: 2 }}
          />
          <span>
            Cukup isi <strong>3 kolom wajib</strong> untuk mulai menyimpan. Data baru akan diberi
            label <strong>Data dari Pengguna</strong> sampai dokumen legalitasnya diverifikasi.
          </span>
        </div>

        {error && (
          <div role="alert" className="tm-inline-alert tm-inline-alert-danger">
            {error}
          </div>
        )}

        {/* Section 1: Identitas */}
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <SectionHeading
            step="1"
            title="Identitas Supplier"
            note="Nama resmi agar tidak tertukar dengan supplier lain."
          />

          <div className="tm-field">
            <FieldLabel htmlFor="sup-name" label="Nama Supplier" required />
            <input
              id="sup-name"
              className="tm-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Contoh: PT Karya Semen Sentosa"
            />
          </div>

          <div className="tm-field">
            <FieldLabel htmlFor="sup-tagline" label="Deskripsi Singkat" />
            <input
              id="sup-tagline"
              className="tm-input"
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              placeholder="Contoh: Distributor semen PCC & material struktur"
            />
          </div>
        </section>

        {/* Section 2: Area & Kategori */}
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <SectionHeading
            step="2"
            title="Area Layanan & Kategori"
            note="Dipakai untuk filter direktori dan pengecekan kelayakan pengiriman."
          />

          <div className="tm-field">
            <FieldLabel htmlFor="sup-areas" label="Area Layanan" required />
            <input
              id="sup-areas"
              className="tm-input"
              value={form.serviceAreas}
              onChange={(e) => setForm((f) => ({ ...f, serviceAreas: e.target.value }))}
              placeholder="Contoh: Bogor, Depok, Jakarta Selatan (pisahkan koma)"
            />
          </div>

          <div className="tm-field">
            <FieldLabel htmlFor="sup-categories" label="Kategori Material" required />
            <input
              id="sup-categories"
              className="tm-input"
              value={form.categories}
              onChange={(e) => setForm((f) => ({ ...f, categories: e.target.value }))}
              placeholder="Contoh: Semen, Baja & Besi, Pasir (pisahkan koma)"
            />
          </div>

          <div className="tm-field">
            <FieldLabel htmlFor="sup-coverage" label="Catatan Pengiriman" />
            <input
              id="sup-coverage"
              className="tm-input"
              value={form.deliveryCoverage}
              onChange={(e) => setForm((f) => ({ ...f, deliveryCoverage: e.target.value }))}
              placeholder="Contoh: Armada truk engkel, kirim H+1 untuk Jabodetabek"
            />
          </div>
        </section>

        {/* Section 3: Kontak & Alamat */}
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <SectionHeading
            step="3"
            title="Kontak & Alamat"
            note="Disarankan agar bisa langsung dipilih saat pengiriman RFQ (FR-24)."
          />

          <div className="tm-field">
            <FieldLabel htmlFor="sup-cp" label="Nama Kontak Person (PIC)" />
            <input
              id="sup-cp"
              className="tm-input"
              value={form.contactPerson}
              onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
              placeholder="Contoh: Budi Santoso (Sales)"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
            }}
          >
            <div className="tm-field">
              <FieldLabel htmlFor="sup-phone" label="Nomor Telepon / WA" />
              <input
                id="sup-phone"
                type="tel"
                className="tm-input tm-tabular"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Contoh: 0812-3456-7890"
              />
            </div>

            <div className="tm-field">
              <FieldLabel htmlFor="sup-email" label="Email Supplier" />
              <input
                id="sup-email"
                type="email"
                className="tm-input"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="Contoh: sales@toko.id"
              />
            </div>
          </div>

          <div className="tm-field">
            <FieldLabel htmlFor="sup-address" label="Alamat Gudang / Toko" />
            <textarea
              id="sup-address"
              className="tm-textarea"
              rows={2}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Contoh: Jl. Pajajaran No. 45, Bogor Tengah, Jawa Barat"
            />
          </div>
        </section>
      </div>
    </FormDrawer>
  );
}
