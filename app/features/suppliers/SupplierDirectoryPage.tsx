"use client";

import { Globe, Plus } from "lucide-react";
import {
  AppShell,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FilterBar,
  LoadingState,
  PageHeader,
  type TrustState,
} from "../../components";
import { SupplierDetailPanel } from "./_components/SupplierDetailPanel";
import { SupplierFormDrawer } from "./_components/SupplierFormDrawer";
import { SupplierList } from "./_components/SupplierList";
import { SupplierProductModal } from "./_components/SupplierProductModal";
import { useSuppliersDirectory } from "./_hooks/useSuppliersDirectory";

export function SupplierDirectoryPage() {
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
    <AppShell activeNavId="suppliers" topbarTitle="Direktori Supplier" isSimulation>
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
                  disabled
                  leftIcon={<Globe size={15} aria-hidden="true" />}
                >
                  Pencarian Eksternal (Segera)
                </Button>
              </div>
              <p className="tm-action-note">
                Pencarian supplier eksternal otomatis (FR-23) belum aktif pada tahap MVP ini.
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
          <select
            id="filter-area"
            className="tm-select tm-filter-select"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
          >
            <option value="all">Semua Area</option>
            {areaOptions.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div className="tm-field">
          <label htmlFor="filter-category" className="tm-label">
            Kategori
          </label>
          <select
            id="filter-category"
            className="tm-select tm-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">Semua Kategori</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="tm-field">
          <label htmlFor="filter-trust" className="tm-label">
            Status Verifikasi
          </label>
          <select
            id="filter-trust"
            className="tm-select tm-filter-select"
            value={trustFilter}
            onChange={(e) => setTrustFilter(e.target.value as "all" | TrustState)}
          >
            <option value="all">Semua Status</option>
            <option value="verified">Terverifikasi</option>
            <option value="supplier_claim">Klaim Supplier</option>
            <option value="user_provided">Data dari Pengguna</option>
            <option value="estimated">Estimasi Sistem</option>
            <option value="unknown">Belum Tersedia</option>
            <option value="stale">Data Lama</option>
          </select>
        </div>
      </FilterBar>

      {viewState === "loading" ? (
        <LoadingState message="Memuat direktori supplier..." />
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
    </AppShell>
  );
}
