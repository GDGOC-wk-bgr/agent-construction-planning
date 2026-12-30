"use client";

import {
  Button,
  Card,
  DataTable,
  EmptyState,
  StatusBadge,
  type BadgeTone,
  type DataTableColumn,
} from "../../../components";
import { formatRupiah } from "../../../lib/format";
import type { QuotationRecord, QuotationStatus } from "../../../lib/quotations/types";

const STATUS_MAP: Record<QuotationStatus, { label: string; tone: BadgeTone }> = {
  confirmed: { label: "Terkonfirmasi", tone: "success" },
  needs_confirmation: { label: "Perlu konfirmasi", tone: "warning" },
  withdrawn: { label: "Ditarik", tone: "neutral" },
};

export interface QuotationListSectionProps {
  quotations: QuotationRecord[];
  onViewDetail: (row: QuotationRecord) => void;
  onEdit: (row: QuotationRecord) => void;
  onWithdraw: (row: QuotationRecord) => void;
}

export function QuotationListSection({
  quotations,
  onViewDetail,
  onEdit,
  onWithdraw,
}: QuotationListSectionProps) {
  const columns: DataTableColumn<QuotationRecord>[] = [
    {
      key: "number",
      header: "No. & Supplier",
      render: (row) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong style={{ color: "var(--tm-brand-900)" }}>{row.quotationNumber}</strong>
          <span style={{ color: "var(--tm-text-secondary)", fontSize: 12.5 }}>{row.supplierName}</span>
        </div>
      ),
    },
    {
      key: "material",
      header: "Item Material",
      render: (row) => (
        <span>
          {row.materialName} ({row.quantity} {row.unit})
        </span>
      ),
    },
    {
      key: "landedCost",
      header: "Total Landed Cost",
      align: "right",
      tabular: true,
      render: (row) => (
        <strong style={{ whiteSpace: "nowrap" }}>{formatRupiah(row.totalLandedCost)}</strong>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => {
        const cfg = STATUS_MAP[row.status];
        return <StatusBadge label={cfg.label} tone={cfg.tone} />;
      },
    },
    {
      key: "actions",
      header: "Aksi",
      align: "right",
      render: (row) => (
        <div style={{ display: "inline-flex", gap: 6, justifyContent: "flex-end" }}>
          <Button variant="secondary" size="sm" onClick={() => onViewDetail(row)}>
            Detail
          </Button>
          {row.status !== "withdrawn" && (
            <>
              <Button variant="secondary" size="sm" onClick={() => onEdit(row)}>
                Edit
              </Button>
              <Button
                variant="secondary"
                size="sm"
                style={{ color: "var(--tm-danger-text)" }}
                onClick={() => onWithdraw(row)}
              >
                Tarik
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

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
          gap: 8,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "var(--tm-brand-900)" }}>
          Daftar Penawaran Masuk
        </h2>
        <span style={{ fontSize: 12, fontWeight: 500, color: "var(--tm-text-secondary)" }}>
          Terhubung ke Perbandingan &amp; Pengadaan
        </span>
      </div>

      <div style={{ padding: 0 }}>
        <DataTable
          columns={columns}
          data={quotations}
          getRowKey={(row) => row.id}
          emptyState={
            <div style={{ padding: 20 }}>
              <EmptyState
                title="Belum ada penawaran masuk"
                description="Unggah dokumen penawaran atau gunakan input manual di atas untuk memulai."
              />
            </div>
          }
        />
      </div>
    </Card>
  );
}
