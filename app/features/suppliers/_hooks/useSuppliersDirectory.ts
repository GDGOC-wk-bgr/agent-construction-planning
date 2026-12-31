"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast, type TrustState } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  addSupplierProductApi,
  createSupplierApi,
  listCatalogMaterialsApi,
  listSuppliersApi,
  updateSupplierApi,
  verifySupplierApi,
} from "../../../lib/suppliers/api";
import {
  canManageSuppliers,
  type SupplierProductOffer,
  type SupplierRecord,
  type UserRole,
} from "../../../lib/suppliers/types";

export interface SupplierFormState {
  name: string;
  tagline: string;
  serviceAreas: string;
  categories: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  deliveryCoverage: string;
}

export interface ProductFormState {
  name: string;
  unitPrice: string;
  unit: string;
  evidence: string;
  evidenceTrust: TrustState;
}

const EMPTY_FORM: SupplierFormState = {
  name: "",
  tagline: "",
  serviceAreas: "",
  categories: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  deliveryCoverage: "",
};

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: "",
  unitPrice: "",
  unit: "sak",
  evidence: "",
  evidenceTrust: "user_provided",
};

export function useSuppliersDirectory() {
  const { showToast } = useToast();
  const { isConnected, isConnecting } = useBackendSession();

  const [role, setRole] = useState<UserRole>("procurement_staff");
  const canEdit = canManageSuppliers(role);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  const loadFromBackend = useCallback(async () => {
    setViewState("loading");
    try {
      const rows = await listSuppliersApi();
      setSuppliers(rows);
      setSelectedId((prev) => (rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? ""));
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat direktori pemasok",
        message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
      });
    }
  }, [showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!isConnected) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setSuppliers([]);
        setSelectedId("");
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }
    listSuppliersApi()
      .then((rows) => {
        if (cancelled) return;
        setSuppliers(rows);
        setSelectedId((prev) => (rows.some((r) => r.id === prev) ? prev : rows[0]?.id ?? ""));
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat direktori pemasok",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [isConnected, isConnecting, showToast]);

  // Filters (FR-07: nama, area layanan, kategori, status verifikasi)
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [trustFilter, setTrustFilter] = useState<"all" | TrustState>("all");

  // Drawer form (Add / Edit supplier)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SupplierFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Modal form (Add product to supplier catalog)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [productError, setProductError] = useState<string | null>(null);

  // Confirm dialogs (Archive / Delete)
  const [confirmAction, setConfirmAction] = useState<{
    type: "archive" | "delete";
    supplier: SupplierRecord;
  } | null>(null);

  const areaOptions = useMemo(() => {
    const set = new Set<string>();
    suppliers.forEach((s) => s.serviceAreas.forEach((a) => set.add(a)));
    return Array.from(set).sort();
  }, [suppliers]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    suppliers.forEach((s) => s.categories.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (s.archived) return false;
      if (trustFilter !== "all" && s.trustStatus !== trustFilter) return false;
      if (areaFilter !== "all" && !s.serviceAreas.includes(areaFilter)) return false;
      if (categoryFilter !== "all" && !s.categories.includes(categoryFilter)) return false;
      if (!q) return true;

      const haystack = [s.name, s.tagline, ...s.serviceAreas, ...s.categories]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [suppliers, search, areaFilter, categoryFilter, trustFilter]);

  const activeSupplier = useMemo(() => {
    if (filteredSuppliers.length === 0) return null;
    return filteredSuppliers.find((s) => s.id === selectedId) ?? filteredSuppliers[0];
  }, [filteredSuppliers, selectedId]);

  const openCreateDrawer = () => {
    if (!canEdit) return;
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (supplier: SupplierRecord) => {
    if (!canEdit) return;
    setEditingId(supplier.id);
    setForm({
      name: supplier.name,
      tagline: supplier.tagline,
      serviceAreas: supplier.serviceAreas.join(", "),
      categories: supplier.categories.join(", "),
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      deliveryCoverage: supplier.deliveryCoverage,
    });
    setFormError(null);
    setDrawerOpen(true);
  };

  const saveSupplier = async () => {
    if (!canEdit) return;
    if (!form.name.trim() || !form.serviceAreas.trim() || !form.categories.trim()) {
      setFormError("Nama supplier, area layanan, dan kategori wajib diisi.");
      return;
    }

    const areas = form.serviceAreas
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const cats = form.categories
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (isConnected) {
      try {
        if (editingId) {
          const updated = await updateSupplierApi(editingId, {
            name: form.name.trim(),
            contact_name: form.contactPerson.trim() || null,
            contact_phone: form.phone.trim() || null,
            contact_email: form.email.trim() || null,
            coverage_areas: areas,
          });
          setSuppliers((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
          showToast({
            tone: "success",
            title: "Supplier diperbarui",
            message: `${updated.name} berhasil diperbarui di Backend.`,
          });
        } else {
          const created = await createSupplierApi({
            name: form.name.trim(),
            contact_name: form.contactPerson.trim() || null,
            contact_phone: form.phone.trim() || null,
            contact_email: form.email.trim() || null,
            coverage_areas: areas,
          });
          setSuppliers((prev) => [created, ...prev]);
          setSelectedId(created.id);
          showToast({
            tone: "success",
            title: "Supplier ditambahkan",
            message: `${created.name} tersimpan ke Backend dengan label Data dari Pengguna.`,
          });
        }
        setFormError(null);
        setDrawerOpen(false);
      } catch (err) {
        setFormError(
          err instanceof ApiError ? err.detail : "Gagal menyimpan data supplier ke Backend."
        );
      }
      return;
    }

    if (editingId) {
      setSuppliers((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: form.name.trim(),
                tagline: form.tagline.trim() || item.tagline,
                serviceAreas: areas,
                categories: cats,
                contactPerson: form.contactPerson.trim() || "Data belum tersedia",
                phone: form.phone.trim() || "Data belum tersedia",
                email: form.email.trim() || "Data belum tersedia",
                address: form.address.trim() || "Data belum tersedia",
                deliveryCoverage: form.deliveryCoverage.trim() || "Data belum tersedia",
                deliveryTrust: form.deliveryCoverage.trim() ? "user_provided" : "unknown",
                isStale: false,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
      showToast({
        tone: "success",
        title: "Supplier diperbarui",
        message: `${form.name.trim()} berhasil diperbarui pada data simulasi.`,
      });
    } else {
      const now = new Date().toISOString();
      const newSupplier: SupplierRecord = {
        id: `sup-${Date.now()}`,
        name: form.name.trim(),
        tagline: form.tagline.trim() || "Pemasok material konstruksi (input manual)",
        serviceAreas: areas,
        categories: cats,
        trustStatus: "user_provided",
        shortlisted: false,
        archived: false,
        sourceLabel: "Diinput oleh Pengguna Aktif",
        contributorName: "Pengguna Aktif",
        updatedAt: now,
        contactPerson: form.contactPerson.trim() || "Data belum tersedia",
        phone: form.phone.trim() || "Data belum tersedia",
        email: form.email.trim() || "Data belum tersedia",
        address: form.address.trim() || "Data belum tersedia",
        deliveryCoverage: form.deliveryCoverage.trim() || "Data belum tersedia",
        deliveryTrust: form.deliveryCoverage.trim() ? "user_provided" : "unknown",
        supportingDocs: ["Belum ada dokumen pendukung"],
        performanceSummary: "Belum ada riwayat transaksi tercatat",
        products: [],
      };
      setSuppliers((prev) => [newSupplier, ...prev]);
      setSelectedId(newSupplier.id);
      showToast({
        tone: "success",
        title: "Supplier ditambahkan",
        message: `${newSupplier.name} ditambahkan dengan label Data dari Pengguna.`,
      });
    }

    setDrawerOpen(false);
  };

  const openProductModal = () => {
    if (!canEdit || !activeSupplier) return;
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductError(null);
    setProductModalOpen(true);
  };

  const saveProductOffer = async () => {
    if (!canEdit || !activeSupplier) return;
    const price = Number(productForm.unitPrice);
    if (!productForm.name.trim() || !productForm.unit.trim() || Number.isNaN(price) || price <= 0) {
      setProductError("Nama produk, satuan, dan harga referensi (> 0) wajib diisi.");
      return;
    }

    if (isConnected) {
      try {
        const materials = await listCatalogMaterialsApi(productForm.name.trim());
        const fallbackMaterials =
          materials.length > 0 ? materials : await listCatalogMaterialsApi();
        const targetMaterial = fallbackMaterials[0];
        if (!targetMaterial) {
          setProductError(
            "Belum ada material di katalog Backend. Tambahkan material katalog terlebih dahulu sebelum menautkan produk supplier."
          );
          return;
        }
        const createdOffer = await addSupplierProductApi(activeSupplier.id, {
          material_id: targetMaterial.id,
          sku: productForm.name.trim(),
          unit_price: price,
          unit: productForm.unit.trim(),
          source_ref: productForm.evidence.trim() || "Input pengguna",
          trust_label: productForm.evidenceTrust,
        });
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === activeSupplier.id
              ? {
                  ...s,
                  products: [...s.products, createdOffer],
                  updatedAt: new Date().toISOString(),
                }
              : s
          )
        );
        showToast({
          tone: "success",
          title: "Produk ditambahkan",
          message: `${createdOffer.name} tersimpan ke katalog ${activeSupplier.name} di Backend.`,
        });
        setProductError(null);
        setProductModalOpen(false);
      } catch (err) {
        setProductError(
          err instanceof ApiError ? err.detail : "Gagal menyimpan produk supplier ke Backend."
        );
      }
      return;
    }

    const newProduct: SupplierProductOffer = {
      id: `prod-${Date.now()}`,
      name: productForm.name.trim(),
      unitPrice: price,
      unit: productForm.unit.trim(),
      evidence: productForm.evidence.trim() || "Input pengguna",
      evidenceTrust: productForm.evidenceTrust,
    };

    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === activeSupplier.id
          ? {
              ...s,
              products: [...s.products, newProduct],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
    showToast({
      tone: "success",
      title: "Produk ditambahkan",
      message: `${newProduct.name} ditambahkan ke katalog ${activeSupplier.name}.`,
    });
    setProductModalOpen(false);
  };

  const toggleShortlist = (supplier: SupplierRecord) => {
    if (!canEdit) return;
    const nextState = !supplier.shortlisted;
    setSuppliers((prev) =>
      prev.map((s) => (s.id === supplier.id ? { ...s, shortlisted: nextState } : s))
    );
    showToast({
      tone: "info",
      title: nextState ? "Masuk shortlist" : "Dikeluarkan dari shortlist",
      message: supplier.name,
    });
  };

  const verifySupplier = async (supplier: SupplierRecord) => {
    if (!canEdit) return;
    if (isConnected) {
      try {
        const updated = await verifySupplierApi(supplier.id);
        setSuppliers((prev) => prev.map((s) => (s.id === supplier.id ? updated : s)));
        showToast({
          tone: "success",
          title: "Status diperbarui",
          message: `${updated.name} ditandai Terverifikasi di Backend.`,
        });
      } catch (err) {
        showToast({
          tone: "error",
          title: "Gagal memverifikasi pemasok",
          message: err instanceof ApiError ? err.detail : "Terjadi kesalahan saat menghubungi Backend.",
        });
      }
      return;
    }
    const now = new Date().toISOString();
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplier.id
          ? {
              ...s,
              trustStatus: "verified",
              isStale: false,
              sourceLabel: "Verifikasi dokumen legalitas internal",
              verifiedAt: now,
              updatedAt: now,
            }
          : s
      )
    );
    showToast({
      tone: "success",
      title: "Status diperbarui",
      message: `${supplier.name} ditandai Terverifikasi (simulasi).`,
    });
  };

  const confirmDestructive = (reason?: string) => {
    if (!canEdit || !confirmAction) return;
    const { type, supplier } = confirmAction;

    if (type === "archive") {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === supplier.id ? { ...s, archived: true } : s))
      );
      showToast({
        tone: "warning",
        title: "Supplier diarsipkan",
        message: `${supplier.name} diarsipkan. Alasan: ${reason ?? "-"}`,
      });
    } else {
      setSuppliers((prev) => prev.filter((s) => s.id !== supplier.id));
      showToast({
        tone: "warning",
        title: "Supplier dihapus",
        message: `${supplier.name} dihapus dari daftar. Alasan: ${reason ?? "-"}`,
      });
    }

    setConfirmAction(null);
  };

  const resetFilters = () => {
    setSearch("");
    setAreaFilter("all");
    setCategoryFilter("all");
    setTrustFilter("all");
  };

  const retryLoad = () => {
    if (isConnected) {
      void loadFromBackend();
      return;
    }
    setViewState("loading");
    setTimeout(() => {
      setViewState("ready");
    }, 250);
  };

  return {
    role,
    setRole,
    canEdit,
    viewState: isConnecting ? "loading" : viewState,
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
    selectedId,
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
  };
}
