"use client";

import {
  AppShell,
  Button,
  ConfirmDialog,
  ErrorState,
  LoadingState,
  PageHeader,
} from "../../components";
import { QuotationDetailDrawer } from "./_components/QuotationDetailDrawer";
import { QuotationDropzone } from "./_components/QuotationDropzone";
import { QuotationListSection } from "./_components/QuotationListSection";
import { QuotationReviewForm } from "./_components/QuotationReviewForm";
import { useQuotations } from "./_hooks/useQuotations";

export function QuotationUploadPage() {
  const {
    viewState,
    retryLoad,
    quotations,
    form,
    setForm,
    sourceMode,
    sourceFileName,
    extractionConfidence,
    uncertainFields,
    uncertainCount,
    editingId,
    formError,
    liveLandedCost,
    detailQuotation,
    setDetailQuotation,
    withdrawTarget,
    setWithdrawTarget,
    simulateAiExtraction,
    switchToManualMode,
    loadQuotationForEdit,
    confirmAndSave,
    confirmWithdraw,
    showToast,
  } = useQuotations();

  return (
    <AppShell
      activeNavId="quotations"
      topbarTitle="Unggah & Tinjau Penawaran Supplier"
      isSimulation
    >
      <PageHeader
        title="Manajemen & Ekstraksi Penawaran"
        subtitle="Unggah PDF atau gambar penawaran agar AI Agent mengekstrak harga, ongkir, pajak, dan garansi untuk Anda tinjau."
        actions={
          <Button
            variant="secondary"
            size="md"
            onClick={() =>
              showToast({
                tone: "info",
                title: "Minta Penawaran (RFQ)",
                message: "Pengiriman RFQ keluar (FR-24, P1) akan tersedia setelah kanal aktif.",
              })
            }
          >
            Minta Penawaran (RFQ)
          </Button>
        }
      />

      <QuotationDropzone
        onSimulateUpload={simulateAiExtraction}
        onSwitchManual={switchToManualMode}
      />

      {viewState === "loading" ? (
        <LoadingState message="Mengekstrak rincian penawaran dari dokumen..." />
      ) : viewState === "error" ? (
        <ErrorState
          title="Ekstraksi penawaran gagal"
          message="Dokumen tidak dapat dibaca saat ini. Silakan coba lagi atau lanjutkan dengan Input Manual."
          onRetry={retryLoad}
        />
      ) : (
        <QuotationReviewForm
          form={form}
          setForm={setForm}
          sourceMode={sourceMode}
          sourceFileName={sourceFileName}
          extractionConfidence={extractionConfidence}
          uncertainFields={uncertainFields}
          uncertainCount={uncertainCount}
          isEditing={Boolean(editingId)}
          error={formError}
          liveLandedCost={liveLandedCost}
          onOpenComparison={() => {
            window.location.hash = "#/comparison";
          }}
          onConfirmSave={confirmAndSave}
        />
      )}

      <QuotationListSection
        quotations={quotations}
        onViewDetail={setDetailQuotation}
        onEdit={loadQuotationForEdit}
        onWithdraw={setWithdrawTarget}
      />

      <QuotationDetailDrawer
        quotation={detailQuotation}
        onClose={() => setDetailQuotation(null)}
        onEdit={loadQuotationForEdit}
      />

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={confirmWithdraw}
        destructive
        requireReason
        title={`Tarik Penawaran ${withdrawTarget?.quotationNumber ?? ""}?`}
        description="Penawaran yang ditarik tidak akan diikutsertakan dalam perbandingan supplier."
        confirmLabel="Ya, Tarik Penawaran"
        reasonLabel="Alasan penarikan"
      />
    </AppShell>
  );
}
