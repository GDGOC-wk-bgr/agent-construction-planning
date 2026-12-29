"use client";

import { Plus } from "lucide-react";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  FreshnessLabel,
  TrustLabel,
  type DataTableColumn,
} from "../../../components";
import { formatDate, formatRupiah } from "../../../lib/format";
import type { SupplierProductOffer, SupplierRecord } from "../../../lib/suppliers/types";

const productColumns: DataTableColumn<SupplierProductOffer>[] = [
  {
    key: "name",
    header: "Produk",
    render: (row) => <span style={{ fontWeight: 500 }}>{row.name}</span>,
  },
  {
    key: "unitPrice",
    header: "Harga Ref.",
    align: "right",
    tabular: true,
    render: (row) => `${formatRupiah(row.unitPrice)}/${row.unit}`,
  },
  {
    key: "evidence",
    header: "Bukti",
    render: (row) => (
      <span style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap" }}>{row.evidence}</span>
    ),
  },
  {
    key: "evidenceTrust",
    header: "Status",
    align: "right",
    render: (row) => <TrustLabel status={row.evidenceTrust} />,
  },
];

export interface SupplierDetailPanelProps {
  supplier: SupplierRecord;
  canEdit: boolean;
  onAddProduct: () => void;
  onRequestQuotation: (supplier: SupplierRecord) => void;
  onVerify: (supplier: SupplierRecord) => void;
  onToggleShortlist: (supplier: SupplierRecord) => void;
  onEdit: (supplier: SupplierRecord) => void;
  onArchive: (supplier: SupplierRecord) => void;
  onDelete: (supplier: SupplierRecord) => void;
}

export function SupplierDetailPanel({
  supplier,
  canEdit,
  onAddProduct,
  onRequestQuotation,
  onVerify,
  onToggleShortlist,
  onEdit,
  onArchive,
  onDelete,
}: SupplierDetailPanelProps) {
  return (
    <div className="tm-two-col-right tm-scroll-pane" aria-label="Detail supplier">
      <Card
        key={supplier.id}
        className="tm-animate-fade"
        style={{ display: "flex", flexDirection: "column", gap: 20 }}
      >
        <div
          style={{
            borderBottom: "1px solid var(--tm-border)",
            paddingBottom: 16,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--tm-brand-900)" }}>
              {supplier.name}
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--tm-text-secondary)" }}>
              {supplier.tagline}
            </p>
            <FreshnessLabel
              source={supplier.sourceLabel}
              updatedAt={supplier.updatedAt}
              isStale={supplier.isStale}
            />
          </div>
          <TrustLabel status={supplier.trustStatus} />
        </div>

        <dl className="tm-meta-grid">
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Kontak Person</dt>
            <dd className="tm-meta-value">{supplier.contactPerson}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Telepon / Email</dt>
            <dd className="tm-meta-value">
              {supplier.phone} · {supplier.email}
            </dd>
          </div>
          <div className="tm-meta-item tm-meta-item-full">
            <dt className="tm-meta-label">Alamat</dt>
            <dd className="tm-meta-value">{supplier.address}</dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Cakupan Pengiriman</dt>
            <dd className="tm-meta-value" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
              <span>{supplier.deliveryCoverage}</span>
              <TrustLabel status={supplier.deliveryTrust} />
            </dd>
          </div>
          <div className="tm-meta-item">
            <dt className="tm-meta-label">Dokumen Pendukung</dt>
            <dd className="tm-meta-value" style={{ color: "var(--tm-primary-600)" }}>
              {supplier.supportingDocs.join(", ")}
            </dd>
          </div>
          {supplier.verifiedAt && (
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Tanggal Verifikasi</dt>
              <dd className="tm-meta-value tm-tabular">{formatDate(supplier.verifiedAt)}</dd>
            </div>
          )}
          {supplier.contributorName && (
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Kontributor Input</dt>
              <dd className="tm-meta-value">
                {supplier.contributorName} ({formatDate(supplier.updatedAt)})
              </dd>
            </div>
          )}
          <div className="tm-meta-item tm-meta-item-full">
            <dt className="tm-meta-label">Riwayat Performa</dt>
            <dd className="tm-meta-value">{supplier.performanceSummary}</dd>
          </div>
        </dl>

        <div
          style={{
            borderTop: "1px solid var(--tm-border)",
            paddingTop: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "var(--tm-brand-900)" }}>
              Katalog Produk Supplier
            </h3>
            {canEdit && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus size={14} aria-hidden="true" />}
                onClick={onAddProduct}
              >
                Tambah Produk
              </Button>
            )}
          </div>

          <DataTable
            columns={productColumns}
            data={supplier.products}
            getRowKey={(row) => row.id}
            emptyState={
              <EmptyState
                title="Belum ada produk tercatat"
                description="Tambahkan penawaran atau produk referensi untuk supplier ini."
                action={
                  canEdit ? (
                    <Button variant="secondary" size="sm" onClick={onAddProduct}>
                      + Tambah Produk Pertama
                    </Button>
                  ) : undefined
                }
              />
            }
          />
        </div>

        {canEdit ? (
          <div
            style={{
              borderTop: "1px solid var(--tm-border)",
              paddingTop: 16,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Button variant="primary" size="sm" onClick={() => onRequestQuotation(supplier)}>
                Minta Penawaran
              </Button>
              {supplier.trustStatus !== "verified" && (
                <Button variant="secondary" size="sm" onClick={() => onVerify(supplier)}>
                  Verifikasi
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => onToggleShortlist(supplier)}>
                {supplier.shortlisted ? "Hapus Shortlist" : "Shortlist"}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onEdit(supplier)}>
                Edit
              </Button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Button variant="ghost" size="sm" onClick={() => onArchive(supplier)}>
                Arsipkan
              </Button>
              <Button
                variant="ghost"
                size="sm"
                style={{ color: "var(--tm-danger-text)" }}
                onClick={() => onDelete(supplier)}
              >
                Hapus
              </Button>
            </div>
          </div>
        ) : (
          <div
            style={{
              borderTop: "1px solid var(--tm-border)",
              paddingTop: 12,
              fontSize: 12.5,
              color: "var(--tm-text-secondary)",
            }}
          >
            Mode hanya-baca (Viewer): perubahan data supplier dinonaktifkan sesuai hak akses.
          </div>
        )}
      </Card>
    </div>
  );
}
