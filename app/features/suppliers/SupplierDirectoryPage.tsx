"use client";

import { useState } from "react";
import { Globe, Plus } from "lucide-react";
import {
  AppShell,
  Button,
  ConfirmDialog,
  CustomSelect,
  EmptyState,
  ErrorState,
  FilterBar,
  LoadingState,
  PageHeader,
  type TrustState,
} from "../../components";
import { ExternalSupplierSearchModal } from "./_components/ExternalSupplierSearchModal";
import { SupplierDetailPanel } from "./_components/SupplierDetailPanel";
import { SupplierFormDrawer } from "./_components/SupplierFormDrawer";
import { SupplierList } from "./_components/SupplierList";
import { SupplierProductModal } from "./_components/SupplierProductModal";
import { useSuppliersDirectory } from "./_hooks/useSuppliersDirectory";

export function SupplierDirectoryPage() {
  const [externalSearchOpen, setExternalSearchOpen] = useState(false);
  const {
    canEdit,
    viewState,
    retryLoad,
    search,
    setSearch,
    areaFilter,
    setAreaFilter,
    categoryFilter,
    setCategoryFilter,
    trustFilter,
    setTrustFilter,
    areaOptions,
    categoryOptions,
    filteredSuppliers,
    activeSupplier,
    setSelectedId,
    drawerOpen,
    setDrawerOpen,
    editingId,
    form,
    setForm,
    formError,
    productModalOpen,
    setProductModalOpen,
    productForm,
    setProductForm,
    productError,
    openProductModal,
    saveProductOffer,
    confirmAction,
    setConfirmAction,
    openCreateDrawer,
    openEditDrawer,
    saveSupplier,
    toggleShortlist,
    verifySupplier,
    confirmDestructive,
    resetFilters,
  } = useSuppliersDirectory();

  return (
    <AppShell activeNavId="suppliers" topbarTitle="Direktori Supplier">
      <PageHeader
        title="Direktori & Penemuan Supplier"
        subtitle="Sumber data dan status verifikasi setiap supplier ditampilkan secara eksplisit tanpa peringkat palsu."
        actions={
          canEdit ? (
            <div className="tm-page-actions">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <Button
                  variant="primary"
                  leftIcon={<Plus size={15} aria-hidden="true" />}
                  onClick={openCreateDrawer}
                >
                  Tambah Manual
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<Globe size={15} aria-hidden="true" />}
                  onClick={() => setExternalSearchOpen(true)}
                >
                  Pencarian Eksternal
                </Button>
              </div>
              <p className="tm-action-note">
                Menampilkan tautan sumber &amp; waktu ambil (FR-23), dengan fallback otomatis ke direktori internal bila penyedia gagal.
              </p>
            </div>
          ) : undefined
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Cari Supplier"
        searchPlaceholder="Nama supplier, lokasi, atau kategori material..."
      >
        <div className="tm-field">
          <label htmlFor="filter-area" className="tm-label">
            Area Layanan
          </label>
          <CustomSelect
            id="filter-area"
            className="tm-filter-select"
            value={areaFilter}
            onChange={setAreaFilter}
            options={[
              { value: "all", label: "Semua Area" },
              ...areaOptions.map((area) => ({ value: area, label: area })),
            ]}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="filter-category" className="tm-label">
            Kategori
          </label>
          <CustomSelect
            id="filter-category"
            className="tm-filter-select"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "Semua Kategori" },
              ...categoryOptions.map((cat) => ({ value: cat, label: cat })),
            ]}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="filter-trust" className="tm-label">
            Status Verifikasi
          </label>
          <CustomSelect
            id="filter-trust"
            className="tm-filter-select"
            value={trustFilter}
            onChange={(val) => setTrustFilter(val as "all" | TrustState)}
            options={[
              { value: "all", label: "Semua Status" },
              { value: "verified", label: "Terverifikasi" },
              { value: "supplier_claim", label: "Klaim Supplier" },
              { value: "user_provided", label: "Data dari Pengguna" },
              { value: "estimated", label: "Estimasi Sistem" },
              { value: "unknown", label: "Belum Tersedia" },
              { value: "stale", label: "Data Lama" },
            ]}
          />
        </div>
      </FilterBar>

      {viewState === "loading" ? (
        <LoadingState message="Memuat direktori supplier..." variant="split" />
      ) : viewState === "error" ? (
        <ErrorState
          title="Gagal memuat daftar supplier"
          message="Terjadi gangguan saat mengambil data supplier. Anda dapat mencoba memuat ulang atau tetap menambah supplier secara manual."
          onRetry={retryLoad}
        />
      ) : filteredSuppliers.length === 0 ? (
        <EmptyState
          title="Supplier tidak ditemukan"
          description="Tidak ada supplier yang sesuai dengan kata kunci atau filter yang dipilih."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Reset Filter
            </Button>
          }
        />
      ) : (
        <div className="tm-two-col-grid">
          <SupplierList
            suppliers={filteredSuppliers}
            selectedId={activeSupplier?.id}
            onSelect={setSelectedId}
          />

          {activeSupplier && (
            <SupplierDetailPanel
              supplier={activeSupplier}
              canEdit={canEdit}
              onAddProduct={openProductModal}
              onRequestQuotation={() => {
                window.location.hash = "#/quotations";
              }}
              onVerify={verifySupplier}
              onToggleShortlist={toggleShortlist}
              onEdit={openEditDrawer}
              onArchive={(supplier) => setConfirmAction({ type: "archive", supplier })}
              onDelete={(supplier) => setConfirmAction({ type: "delete", supplier })}
            />
          )}
        </div>
      )}

      <SupplierFormDrawer
        open={drawerOpen}
        isEditing={Boolean(editingId)}
        form={form}
        setForm={setForm}
        error={formError}
        onClose={() => setDrawerOpen(false)}
        onSave={saveSupplier}
      />

      <SupplierProductModal
        open={productModalOpen}
        supplierName={activeSupplier?.name ?? ""}
        form={productForm}
        setForm={setProductForm}
        error={productError}
        onClose={() => setProductModalOpen(false)}
        onSave={saveProductOffer}
      />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmDestructive}
        destructive={confirmAction?.type === "delete"}
        requireReason
        title={
          confirmAction?.type === "delete"
            ? `Hapus ${confirmAction.supplier.name}?`
            : `Arsipkan ${confirmAction?.supplier.name ?? ""}?`
        }
        description={
          confirmAction?.type === "delete"
            ? "Supplier akan dihapus dari daftar aktif. Pastikan tidak ada penawaran aktif yang bergantung pada data ini."
            : "Supplier akan disembunyikan dari daftar aktif tetapi riwayatnya tetap tersimpan."
        }
        confirmLabel={confirmAction?.type === "delete" ? "Ya, Hapus" : "Arsipkan"}
        reasonLabel="Alasan tindakan"
      />
      <ExternalSupplierSearchModal
        open={externalSearchOpen}
        onClose={() => setExternalSearchOpen(false)}
        onOpenManualAdd={openCreateDrawer}
      />
    </AppShell>
  );
}
