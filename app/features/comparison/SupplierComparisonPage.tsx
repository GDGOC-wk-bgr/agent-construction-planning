"use client";

import { Plus, RefreshCw } from "lucide-react";
import {
  AppShell,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  StatusBadge,
} from "../../components";
import { formatRupiah } from "../../lib/format";
import { ComparisonEvidenceDrawer } from "./_components/ComparisonEvidenceDrawer";
import { ComparisonMatrixTable } from "./_components/ComparisonMatrixTable";
import { ComparisonSummaryCard } from "./_components/ComparisonSummaryCard";
import { ProjectSubNav } from "./_components/ProjectSubNav";
import { useSupplierComparison } from "./_hooks/useSupplierComparison";

export function SupplierComparisonPage() {
  const {
    viewState,
    retryLoad,
    context,
    candidates,
    recommended,
    recommendedId,
    baselineDiff,
    evidenceTarget,
    setEvidenceTarget,
    draftPlanOpen,
    setDraftPlanOpen,
    selectRecommendation,
    recalculateEvaluation,
    showToast,
  } = useSupplierComparison();

  return (
    <AppShell
      activeNavId="comparison"
      topbarTitle={`Perbandingan Penawaran Supplier: ${context.materialTitle}`}
      isSimulation
    >
      <ProjectSubNav activeId="comparison" />

      <PageHeader
        title="Perbandingan Penawaran (Total Landed Cost)"
        subtitle="Kelayakan teknis dipisahkan dari peringkat biaya. Harga satuan terendah tidak otomatis direkomendasikan."
        actions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<RefreshCw size={15} aria-hidden="true" />}
              onClick={recalculateEvaluation}
            >
              Hitung Ulang Evaluasi
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Plus size={15} aria-hidden="true" />}
              onClick={() => {
                window.location.hash = "#/suppliers";
              }}
            >
              Tambah Supplier
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!recommended}
              onClick={() => setDraftPlanOpen(true)}
            >
              Buat Rencana Pengadaan
            </Button>
          </div>
        }
      />

      {viewState === "loading" ? (
        <LoadingState
          message="Menghitung kelayakan teknis dan Total Landed Cost..."
          variant="table"
        />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat perbandingan supplier"
          message="Evaluasi perbandingan belum dapat ditampilkan. Silakan muat ulang atau periksa kembali daftar penawaran."
          onRetry={retryLoad}
        />
      ) : !recommended ? (
        <EmptyState
          title="Belum ada penawaran yang dapat dibandingkan"
          description="Tambahkan dan konfirmasi minimal dua penawaran pada halaman Penawaran Masuk agar matriks perbandingan dapat dihitung."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                window.location.hash = "#/quotations";
              }}
            >
              Buka Penawaran Masuk
            </Button>
          }
        />
      ) : (
        <>
          <ComparisonSummaryCard
            recommended={recommended}
            rabBaseline={context.rabBaseline}
            baselineDiff={baselineDiff}
          />

          <ComparisonMatrixTable
            candidates={candidates}
            recommendedId={recommendedId}
            weightsLabel={context.weightsLabel}
            onSelectRecommendation={selectRecommendation}
            onViewEvidence={setEvidenceTarget}
          />
        </>
      )}

      <ComparisonEvidenceDrawer
        candidate={evidenceTarget}
        onClose={() => setEvidenceTarget(null)}
      />

      {recommended && (
        <Modal
          open={draftPlanOpen}
        onClose={() => setDraftPlanOpen(false)}
        title="Pratinjau Draf Rencana Pengadaan"
        description="Draf ini bersifat internal dan bukan komitmen pembelian atau pembayaran."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDraftPlanOpen(false)}>
              Tutup
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDraftPlanOpen(false);
                showToast({
                  tone: "success",
                  title: "Draf rencana pengadaan dibuat",
                  message: `Draf untuk ${recommended.supplierName} siap diteruskan ke persetujuan manusia (FR-18).`,
                });
              }}
            >
              Simpan sebagai Draf
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <StatusBadge label="Draf (Belum Komitmen)" tone="warning" />
          </div>

          <dl className="tm-meta-grid">
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Supplier Terpilih</dt>
              <dd className="tm-meta-value">{recommended.supplierName}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Item &amp; Kuantitas</dt>
              <dd className="tm-meta-value">{context.materialTitle}</dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Total Landed Cost</dt>
              <dd className="tm-meta-value tm-tabular">
                {recommended.totalLandedCost !== null
                  ? formatRupiah(recommended.totalLandedCost)
                  : "Tidak tersedia"}
              </dd>
            </div>
            <div className="tm-meta-item">
              <dt className="tm-meta-label">Termin Pembayaran</dt>
              <dd className="tm-meta-value">{recommended.paymentTerms}</dd>
            </div>
          </dl>

          <p style={{ margin: 0, fontSize: 12.5, color: "var(--tm-text-secondary)" }}>
            Catatan: Penerbitan Purchase Order (PO) atau komitmen eksternal memerlukan persetujuan
            manusia pada Pusat Persetujuan (FR-18).
          </p>
        </div>
      </Modal>
      )}
    </AppShell>
  );
}
