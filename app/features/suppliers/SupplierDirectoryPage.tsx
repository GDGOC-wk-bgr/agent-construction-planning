"use client";

import { Plus } from "lucide-react";
import {
  AppShell,
  Button,
  ConfirmDialog,
  EmptyState,
  FilterBar,
  PageHeader,
  type TrustState,
} from "../../components";
import { USER_ROLE_LABELS, type UserRole } from "../../lib/suppliers/types";
import { SupplierDetailPanel } from "./_components/SupplierDetailPanel";
import { SupplierFormDrawer } from "./_components/SupplierFormDrawer";
import { SupplierList } from "./_components/SupplierList";
import { SupplierProductModal } from "./_components/SupplierProductModal";
import { useSuppliersDirectory } from "./_hooks/useSuppliersDirectory";

export function SupplierDirectoryPage() {
  const {
    role,
    setRole,
    canEdit,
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
    showToast,
  } = useSuppliersDirectory();

  return (
    <AppShell
      activeNavId="suppliers"
      topbarTitle="Direktori Supplier"
      isSimulation
      unreadNotifications={2}
      topbarRightSlot={
        <select
          className="tm-select"
          aria-label="Simulasi peran pengguna"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          style={{ width: "auto", minHeight: 32, padding: "4px 10px", fontSize: 12 }}
        >
          {(Object.keys(USER_ROLE_LABELS) as UserRole[]).map((key) => (
            <option key={key} value={key}>
              Peran: {USER_ROLE_LABELS[key]}
            </option>
          ))}
        </select>
      }
      onNotificationsClick={() =>
        showToast({
          tone: "info",
          title: "Notifikasi",
          message: "Halaman notifikasi (FR-21) akan dihubungkan pada tahap berikutnya.",
        })
      }
    >
      <PageHeader
        title="Direktori & Penemuan Supplier"
        subtitle="Sumber data dan status verifikasi setiap supplier ditampilkan secara eksplisit tanpa peringkat palsu."
        actions={
          canEdit ? (
            <>
              <Button
                variant="primary"
                disabled
                title="Pencarian eksternal otomatis (FR-23, P1) belum aktif pada tahap MVP ini"
              >
                Cari Supplier Otomatis (P1)
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Plus size={15} aria-hidden="true" />}
                onClick={openCreateDrawer}
              >
                Tambah Manual
              </Button>
            </>
          ) : undefined
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama supplier, lokasi, atau kategori material..."
      >
        <select
          className="tm-select"
          aria-label="Filter area layanan"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          style={{ width: "auto", minWidth: 150, minHeight: 36 }}
        >
          <option value="all">Semua Area Layanan</option>
          {areaOptions.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>

        <select
          className="tm-select"
          aria-label="Filter kategori"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ width: "auto", minWidth: 150, minHeight: 36 }}
        >
          <option value="all">Semua Kategori</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="tm-select"
          aria-label="Filter status verifikasi"
          value={trustFilter}
          onChange={(e) => setTrustFilter(e.target.value as "all" | TrustState)}
          style={{ width: "auto", minWidth: 170, minHeight: 36 }}
        >
          <option value="all">Semua Status Verifikasi</option>
          <option value="verified">Terverifikasi</option>
          <option value="supplier_claim">Klaim Supplier</option>
          <option value="user_provided">Data dari Pengguna</option>
          <option value="estimated">Estimasi Sistem</option>
          <option value="unknown">Belum Tersedia</option>
          <option value="stale">Data Lama</option>
        </select>
      </FilterBar>

      {filteredSuppliers.length === 0 ? (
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
              onRequestQuotation={() =>
                showToast({
                  tone: "info",
                  title: "Permintaan Penawaran",
                  message: "Alur penawaran (FR-08 / FR-24) akan dihubungkan pada tahap berikutnya.",
                })
              }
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
