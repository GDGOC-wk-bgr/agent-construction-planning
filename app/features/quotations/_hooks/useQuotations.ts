"use client";

import { useMemo, useState } from "react";
import { useToast } from "../../../components";
import { AI_EXTRACTION_PRESET, MOCK_QUOTATIONS } from "../../../lib/quotations/mockQuotations";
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

  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("ready");
  const [quotations, setQuotations] = useState<QuotationRecord[]>(MOCK_QUOTATIONS);
  const [form, setForm] = useState<QuotationFormValues>(AI_EXTRACTION_PRESET.values);
  const [sourceMode, setSourceMode] = useState<QuotationInputMode>("ai_extraction");
  const [sourceFileName, setSourceFileName] = useState<string>(AI_EXTRACTION_PRESET.fileName);
  const [extractionConfidence, setExtractionConfidence] = useState<number>(
    AI_EXTRACTION_PRESET.confidence
  );
  const [uncertainFields, setUncertainFields] = useState<
    Partial<Record<QuotationUncertainField, number>>
  >(AI_EXTRACTION_PRESET.uncertainFields);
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
    setViewState("loading");
    setTimeout(() => {
      setEditingId(null);
      setSourceMode("ai_extraction");
      setSourceFileName(fileName ?? AI_EXTRACTION_PRESET.fileName);
      setExtractionConfidence(AI_EXTRACTION_PRESET.confidence);
      setUncertainFields(AI_EXTRACTION_PRESET.uncertainFields);
      setForm(AI_EXTRACTION_PRESET.values);
      setFormError(null);
      setViewState("ready");
      showToast({
        tone: "info",
        title: "Ekstraksi AI selesai (simulasi)",
        message: `${Object.keys(AI_EXTRACTION_PRESET.uncertainFields).length} field ditandai ragu untuk konfirmasi Anda.`,
      });
    }, 220);
  };

  const retryLoad = () => {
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

  const confirmAndSave = () => {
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

    const totalLandedCost = calculateLandedCost(qty, price, shipping);
    const now = new Date().toISOString();

    if (editingId) {
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === editingId
            ? {
                ...q,
                supplierName: form.supplierName.trim(),
                quotationNumber: form.quotationNumber.trim(),
                quotationDate: form.quotationDate,
                materialName: form.materialName.trim(),
                quantity: qty,
                unit: form.unit.trim() || "unit",
                unitPrice: price,
                shippingCost: shipping,
                totalLandedCost,
                taxNote: form.taxNote.trim() || "Belum dicantumkan",
                paymentTerms: form.paymentTerms.trim() || "Belum dicantumkan",
                warranty: form.warranty.trim() || "Belum dicantumkan",
                deliveryEstimate: form.deliveryEstimate.trim() || "Belum dicantumkan",
                validUntil: form.validUntil || "Belum dicantumkan",
                status: "confirmed",
                uncertainFields: {},
                updatedAt: now,
              }
            : q
        )
      );
      showToast({
        tone: "success",
        title: "Penawaran diperbarui & dikonfirmasi",
        message: `${form.quotationNumber.trim()} (${form.supplierName.trim()}) tersimpan.`,
      });
    } else {
      const existingIndex = quotations.findIndex(
        (q) => q.quotationNumber.toLowerCase() === form.quotationNumber.trim().toLowerCase()
      );
      const nextRecord: QuotationRecord = {
        id: existingIndex >= 0 ? quotations[existingIndex].id : `qt-${Date.now()}`,
        quotationNumber: form.quotationNumber.trim(),
        supplierName: form.supplierName.trim(),
        quotationDate: form.quotationDate,
        materialName: form.materialName.trim(),
        quantity: qty,
        unit: form.unit.trim() || "unit",
        unitPrice: price,
        shippingCost: shipping,
        totalLandedCost,
        taxNote: form.taxNote.trim() || "Belum dicantumkan",
        paymentTerms: form.paymentTerms.trim() || "Belum dicantumkan",
        warranty: form.warranty.trim() || "Belum dicantumkan",
        deliveryEstimate: form.deliveryEstimate.trim() || "Belum dicantumkan",
        validUntil: form.validUntil || "Belum dicantumkan",
        status: "confirmed",
        sourceMode,
        sourceFileName,
        extractionConfidence,
        uncertainFields: {},
        updatedAt: now,
      };

      setQuotations((prev) =>
        existingIndex >= 0
          ? prev.map((q, idx) => (idx === existingIndex ? nextRecord : q))
          : [nextRecord, ...prev]
      );
      showToast({
        tone: "success",
        title: "Penawaran dikonfirmasi & disimpan",
        message: `${nextRecord.quotationNumber} siap digunakan untuk perbandingan supplier.`,
      });
    }

    setUncertainFields({});
    setEditingId(null);
    setFormError(null);
  };

  const confirmWithdraw = (reason?: string) => {
    if (!withdrawTarget) return;
    setQuotations((prev) =>
      prev.map((q) =>
        q.id === withdrawTarget.id
          ? {
              ...q,
              status: "withdrawn",
              withdrawnReason: reason,
              updatedAt: new Date().toISOString(),
            }
          : q
      )
    );
    showToast({
      tone: "warning",
      title: "Penawaran ditarik",
      message: `${withdrawTarget.quotationNumber} ditandai ditarik. Alasan: ${reason ?? "-"}`,
    });
    setWithdrawTarget(null);
  };

  return {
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
  };
}
