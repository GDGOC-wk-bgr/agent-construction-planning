"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components";
import { getApiErrorMessage } from "../../../lib/api/client";
import { useBackendSession } from "../../../lib/api/BackendSessionContext";
import {
  confirmQuotationApi,
  createAndConfirmQuotationApi,
  listQuotationsApi,
  rejectQuotationApi,
} from "../../../lib/quotations/api";
import { createSupplierApi, listSuppliersApi } from "../../../lib/suppliers/api";
import {
  calculateLandedCost,
  type QuotationFormValues,
  type QuotationInputMode,
  type QuotationRecord,
  type QuotationUncertainField,
} from "../../../lib/quotations/types";

const EMPTY_FORM: QuotationFormValues = {
  supplierName: "",
  quotationNumber: "",
  quotationDate: new Date().toISOString().slice(0, 10),
  materialName: "",
  quantity: "",
  unit: "sak",
  unitPrice: "",
  shippingCost: "0",
  taxNote: "Termasuk PPN 11%",
  paymentTerms: "",
  warranty: "",
  deliveryEstimate: "",
  validUntil: "",
};

export function useQuotations() {
  const { showToast } = useToast();
  const { isConnected, isConnecting, activeProjectId } = useBackendSession();
  const canUseBackend = isConnected && Boolean(activeProjectId);

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("loading");
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);

  const loadFromBackend = useCallback(async () => {
    if (!activeProjectId) return;
    setViewState("loading");
    try {
      const rows = await listQuotationsApi(activeProjectId);
      setQuotations(rows);
      setViewState("ready");
    } catch (err) {
      setViewState("error");
      showToast({
        tone: "error",
        title: "Gagal memuat penawaran",
        message: getApiErrorMessage(err),
      });
    }
  }, [activeProjectId, showToast]);

  useEffect(() => {
    if (isConnecting) return;
    let cancelled = false;
    if (!canUseBackend || !activeProjectId) {
      Promise.resolve().then(() => {
        if (cancelled) return;
        setQuotations([]);
        setViewState("ready");
      });
      return () => {
        cancelled = true;
      };
    }
    listQuotationsApi(activeProjectId)
      .then((rows) => {
        if (cancelled) return;
        setQuotations(rows);
        setViewState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setViewState("error");
        showToast({
          tone: "error",
          title: "Gagal memuat penawaran",
          message: getApiErrorMessage(err),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [canUseBackend, isConnecting, activeProjectId, showToast]);
  const [form, setForm] = useState<QuotationFormValues>(EMPTY_FORM);
  const [sourceMode, setSourceMode] = useState<QuotationInputMode>("manual");
  const [sourceFileName, setSourceFileName] = useState<string>("Input Manual");
  const [extractionConfidence, setExtractionConfidence] = useState<number>(100);
  const [uncertainFields, setUncertainFields] = useState<
    Partial<Record<QuotationUncertainField, number>>
  >({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [detailQuotation, setDetailQuotation] = useState<QuotationRecord | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<QuotationRecord | null>(null);

  const liveLandedCost = useMemo(() => {
    const qty = Number(form.quantity);
    const price = Number(form.unitPrice);
    const shipping = Number(form.shippingCost);
    return calculateLandedCost(qty, price, shipping);
  }, [form.quantity, form.unitPrice, form.shippingCost]);

  const uncertainCount = Object.keys(uncertainFields).length;

  const simulateAiExtraction = (fileName?: string) => {
    setEditingId(null);
    setSourceMode("ai_extraction");
    setSourceFileName(fileName ?? "Dokumen Penawaran.pdf");
    setExtractionConfidence(86);
    setUncertainFields({ shippingCost: 72, validUntil: 74 });
    setForm((prev) => ({
      ...EMPTY_FORM,
      supplierName: prev.supplierName,
      quotationNumber: prev.quotationNumber,
      materialName: prev.materialName,
    }));
    setFormError(null);
    showToast({
      tone: "info",
      title: "Siap ditinjau",
      message: "Lengkapi rincian penawaran dari dokumen sebelum konfirmasi & simpan.",
    });
  };

  const retryLoad = () => {
    if (canUseBackend) {
      void loadFromBackend();
      return;
    }
    setViewState("ready");
  };

  const switchToManualMode = () => {
    setEditingId(null);
    setSourceMode("manual");
    setSourceFileName("Input Manual");
    setExtractionConfidence(100);
    setUncertainFields({});
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  const loadQuotationForEdit = (record: QuotationRecord) => {
    setEditingId(record.id);
    setSourceMode(record.sourceMode);
    setSourceFileName(record.sourceFileName ?? "Input Manual");
    setExtractionConfidence(record.extractionConfidence ?? 100);
    setUncertainFields(record.uncertainFields);
    setForm({
      supplierName: record.supplierName,
      quotationNumber: record.quotationNumber,
      quotationDate: record.quotationDate,
      materialName: record.materialName,
      quantity: String(record.quantity),
      unit: record.unit,
      unitPrice: String(record.unitPrice),
      shippingCost: String(record.shippingCost),
      taxNote: record.taxNote,
      paymentTerms: record.paymentTerms,
      warranty: record.warranty,
      deliveryEstimate: record.deliveryEstimate,
      validUntil: record.validUntil,
    });
    setFormError(null);
  };

  const confirmAndSave = async () => {
    const qty = Number(form.quantity);
    const price = Number(form.unitPrice);
    const shipping = Number(form.shippingCost || "0");

    if (
      !form.supplierName.trim() ||
      !form.quotationNumber.trim() ||
      !form.materialName.trim() ||
      Number.isNaN(qty) ||
      qty <= 0 ||
      Number.isNaN(price) ||
      price <= 0 ||
      Number.isNaN(shipping) ||
      shipping < 0
    ) {
      setFormError(
        "Supplier, nomor penawaran, item material, jumlah (> 0), harga satuan (> 0), dan biaya kirim wajib valid."
      );
      return;
    }

    if (!canUseBackend || !activeProjectId) {
      setFormError("Koneksi Backend atau proyek aktif belum tersedia.");
      return;
    }

    try {
      const suppliers = await listSuppliersApi();
      const supplierMap = new Map(suppliers.map((s) => [s.id, s.name]));
      const trimmedName = form.supplierName.trim();
      let matched = suppliers.find(
        (s) => s.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (!matched) {
        matched = await createSupplierApi({
          name: trimmedName,
          coverage_areas: [],
        });
        supplierMap.set(matched.id, matched.name);
      }

      let saved: QuotationRecord;
      if (editingId && quotations.some((q) => q.id === editingId)) {
        saved = await confirmQuotationApi(activeProjectId, editingId, supplierMap);
      } else {
        const validDate = /^\d{4}-\d{2}-\d{2}$/.test(form.validUntil.trim())
          ? form.validUntil.trim()
          : null;
        saved = await createAndConfirmQuotationApi(activeProjectId, {
          supplier_id: matched.id,
          supplier_name: matched.name,
          quotation_number: form.quotationNumber.trim(),
          quotation_date: form.quotationDate,
          material_name: form.materialName.trim(),
          quantity: qty,
          unit: form.unit.trim() || "unit",
          unit_price: price,
          shipping_cost: shipping,
          tax_note: form.taxNote.trim() || "Belum dicantumkan",
          payment_terms: form.paymentTerms.trim() || "Belum dicantumkan",
          warranty: form.warranty.trim() || "Belum dicantumkan",
          delivery_estimate: form.deliveryEstimate.trim() || "Belum dicantumkan",
          valid_until: validDate,
          source_mode: sourceMode,
          source_ref: sourceFileName || "Input Manual",
          confidence: extractionConfidence,
        });
      }

      setQuotations((prev) => {
        const exists = prev.some((q) => q.id === saved.id);
        return exists ? prev.map((q) => (q.id === saved.id ? saved : q)) : [saved, ...prev];
      });
      setUncertainFields({});
      setEditingId(null);
      setFormError(null);
      showToast({
        tone: "success",
        title: "Penawaran dikonfirmasi & disimpan",
        message: `${saved.quotationNumber} tersimpan ke Backend.`,
      });
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Gagal menyimpan penawaran."));
    }
  };

  const confirmWithdraw = async (reason?: string) => {
    if (!withdrawTarget || !canUseBackend || !activeProjectId) return;
    try {
      const suppliers = await listSuppliersApi();
      const supplierMap = new Map(suppliers.map((s) => [s.id, s.name]));
      const updated = await rejectQuotationApi(
        activeProjectId,
        withdrawTarget.id,
        reason?.trim() || "Ditarik oleh pengguna",
        supplierMap
      );
      setQuotations((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      showToast({
        tone: "warning",
        title: "Penawaran ditarik",
        message: `${updated.quotationNumber} ditandai ditolak/ditarik.`,
      });
      setWithdrawTarget(null);
    } catch (err) {
      showToast({
        tone: "error",
        title: "Gagal menarik penawaran",
        message: getApiErrorMessage(err),
      });
    }
  };

  return {
    viewState: isConnecting ? "loading" : viewState,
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
  };
}
