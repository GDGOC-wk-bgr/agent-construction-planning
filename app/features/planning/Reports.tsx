import { useState } from "react";
import { Download } from "lucide-react";
import { apiRequest } from "../../lib/api/client";
import type { Requirement } from "./Materials";
import type { SupplierComparisonOut } from "../../lib/comparison/api";
import type { RiskAlertOut } from "../../lib/monitoring/alertsApi";
import type { AgentActionOut } from "../../lib/monitoring/toolsApi";
import { Screen, saveFile, useData, useProject, useAction, fields } from "./shared";

const types = {
  recommendations: "Rekomendasi",
  comparison: "Perbandingan penawaran",
  monitoring: "Pemantauan",
  budget: "Biaya dan pembelian",
};
type Snapshot = {
  project: { id: string; name: string; updated_at: string };
  exported_at: string;
  geo_profile: unknown;
  material_requirements: unknown[];
  recommendations: unknown[];
  budget_summary: unknown;
};
type Row = Record<string, unknown>;
function csv(rows: Row[]) {
  const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const field = (v: unknown) => {
    const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    const safe = /^[\s]*[=+@-]/.test(s) && !Number.isFinite(Number(s)) ? "'" + s : s;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return (
    "\uFEFF" +
    [headers, ...rows.map((row) => headers.map((k) => row[k]))]
      .map((row) => row.map(field).join(","))
      .join("\r\n")
  );
}
export function Reports() {
  const { base, project } = useProject(),
    a = useAction();
  const [kind, change] = useState<keyof typeof types>("recommendations");
  const materials = useData<Requirement[]>(
    kind === "comparison" && base ? base + "/materials" : null,
  );
  async function download(v: Record<string, string>) {
    const snap = await apiRequest<Snapshot>(base + "/reports/export?format=json");
    if (snap.project.id !== project?.id) throw Error("Proyek tidak cocok. Muat ulang halaman.");
    const metadata = {
      proyek: snap.project.name,
      proyek_id: snap.project.id,
      diekspor: snap.exported_at,
      pembaruan_proyek: snap.project.updated_at,
      sumber: "TenderMate / " + types[kind],
    };
    let rows: Row[] = [];
    if (kind === "recommendations") {
      rows = snap.recommendations.map((r) => ({ rekomendasi: r, profil_lokasi: snap.geo_profile }));
    } else if (kind === "monitoring") {
      const [alerts, actions] = await Promise.all([
        apiRequest<RiskAlertOut[]>(base + "/risk-alerts"),
        apiRequest<AgentActionOut[]>(base + "/agent/actions"),
      ]);
      rows = [
        ...alerts.map((x) => ({ jenis: "Risiko", ...x })),
        ...actions.map((x) => ({
          jenis: "Verifikasi",
          id: x.id,
          status: x.status,
          bukti: x.verification_evidence,
          updated_at: x.updated_at,
        })),
      ];
    } else if (kind === "comparison") {
      const m = materials.data?.find((x) => x.id === v.material);
      if (!m) throw Error("Pilih kebutuhan material.");
      const offers = await apiRequest<SupplierComparisonOut>(base + "/comparisons/suppliers", {
        method: "POST",
        body: {
          description_query: m.name,
          required_quantity: Number(m.quantity),
          required_unit: m.unit,
          require_valid_status: true,
          require_document: false,
        },
      });
      rows = [...offers.eligible_offers, ...offers.ineligible_offers].map((o) => ({
        kebutuhan: m.name,
        tanggal_material: m.updated_at,
        jumlah: m.quantity,
        satuan: m.unit,
        ...o,
        catatan: offers.notes,
      }));
    } else {
      const [budget, transactions] = await Promise.all([
        apiRequest<{ items: Row[] }>(base + "/budget"),
        apiRequest<Row[]>(base + "/transactions"),
      ]);
      rows = [
        { jenis: "Ringkasan", ringkasan: snap.budget_summary },
        ...budget.items.map((x) => ({ jenis: "Pos", ...x })),
        ...transactions.map((x) => ({ jenis: "Transaksi", ...x })),
      ];
    }
    if (!rows.length) throw Error("Belum ada data untuk laporan ini.");
    const plain = v.format === "csv";
    saveFile(
      "TenderMate-" +
        project.id +
        "-" +
        kind +
        "-" +
        snap.exported_at.slice(0, 10) +
        "." +
        v.format,
      plain
        ? csv(rows.map((row) => ({ ...metadata, ...row })))
        : JSON.stringify({ ...metadata, data: rows }, null, 2),
      plain ? "text/csv" : "application/json",
    );
  }
  return (
    <Screen
      id="reports"
      title="Ekspor laporan"
      subtitle="Unduh data proyek aktif beserta waktu ekspor dan rujukan yang tersedia."
    >
      <form
        className="plan-panel plan-stack"
        onSubmit={(e) => {
          const v = fields(e);
          void a.run(() => download(v), "Berkas siap diunduh.");
        }}
      >
        <h2>{project?.name}</h2>
        <fieldset className="plan-two" disabled={a.busy}>
          <label>
            Jenis laporan
            <select value={kind} onChange={(e) => change(e.target.value as keyof typeof types)}>
              {Object.entries(types).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Format
            <select name="format">
              <option value="csv">CSV · tabel</option>
              <option value="json">JSON · data terstruktur</option>
            </select>
          </label>
          {kind === "comparison" && (
            <label>
              Kebutuhan
              <select name="material" required>
                <option value="">Pilih material</option>
                {materials.data?.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {m.quantity} {m.unit}
                  </option>
                ))}
              </select>
            </label>
          )}
        </fieldset>
        {materials.status}
        <p className="plan-muted">
          Waktu pembaruan sumber tercantum jika tersedia. Kolom kosong berarti data belum tersedia.
        </p>
        {a.feedback}
        <button className="tm-btn tm-btn-primary" disabled={a.busy}>
          <Download size={16} />
          {a.busy ? "Menyiapkan…" : "Unduh laporan"}
        </button>
      </form>
    </Screen>
  );
}
