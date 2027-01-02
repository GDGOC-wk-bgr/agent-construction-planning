import { useState } from "react";
import { TrustLabel } from "../../components";
import { apiRequest, toFeTrustState } from "../../lib/api/client";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, Details, fields, useAction, useData, useProject } from "./shared";
export type Material = {
  id: string;
  name: string;
  category: string;
  unit: string;
  specifications: Record<string, unknown>;
  standards: string[];
  trust_label: string;
  source_ref: string | null;
  retrieved_at: string | null;
  updated_at: string;
  missing_critical_fields: string[];
  tests: {
    id: string;
    test_name: string;
    passed: boolean | null;
    standard_code: string | null;
    result_summary: string | null;
    evidence_document_id: string | null;
    trust_label: string;
  }[];
};
const labels: Record<string, string> = {
  standards: "Standar",
  specifications: "Spesifikasi",
  source_ref: "Sumber",
  material_tests: "Hasil uji",
  test_evidence_document: "Dokumen uji",
};
const catalogExamples: Record<string, string> = {
  name: "Contoh: Semen PCC",
  category: "Contoh: Semen",
  unit: "Contoh: sak",
  summary: "Contoh: Kemasan 50 kg",
  standards: "Contoh: SNI 7064",
  source: "Contoh: Katalog pemasok",
};

export function Catalog() {
  const { canWrite, base } = useProject(),
    items = useData<Material[]>(base ? "/materials/catalog" : null),
    docs = useData<{ id: string; file_name: string }[]>(base && base + "/documents"),
    action = useAction();
  const [q, filter] = useState(""),
    [selected, select] = useState("");
  const shown = items.data?.filter((m) =>
      (m.name + " " + m.category).toLowerCase().includes(q.toLowerCase()),
    ),
    m = shown?.find((x) => x.id === selected) ?? shown?.[0];
  return (
    <Screen
      id="catalog"
      title="Katalog dan bukti"
      subtitle="Periksa standar teknis dan sumber sebelum menilai kandidat."
    >
      <div className="plan-line">
        <label>
          Cari kategori atau material
          <input placeholder="Contoh: Semen PCC" type="search" value={q} onChange={(e) => filter(e.target.value)} />
        </label>
        <label>
          Material
          <select value={m?.id || ""} onChange={(e) => select(e.target.value)}>
            {shown?.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {x.category}
              </option>
            ))}
          </select>
        </label>
      </div>
      {items.status}
      {action.feedback}
      {canWrite && (
        <details>
          <summary>Tambah material katalog</summary>
          <form
            className="plan-grid"
            onSubmit={(e) => {
              const v = fields(e),
                form = e.currentTarget;
              void action.run(async () => {
                const res = await apiRequest<Material>("/materials/catalog", {
                  method: "POST",
                  body: {
                    name: v.name,
                    category: v.category,
                    unit: v.unit,
                    specifications: { summary: v.summary },
                    standards: v.standards
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                    source_ref: v.source || null,
                    trust_label: "USER_PROVIDED",
                  },
                });
                form.reset();
                filter("");
                items.retry();
                select(res.id);
              }, "Material masuk katalog.");
            }}
          >
            {Object.entries({
              name: "Nama",
              category: "Kategori",
              unit: "Satuan",
              summary: "Spesifikasi",
              standards: "Standar (pisah koma)",
              source: "Rujukan sumber",
            }).map(([k, l]) => (
              <label key={k}>
                {l}
                <input
                  name={k}
                  placeholder={catalogExamples[k]}
                  required={k !== "source" && k !== "standards"}
                  minLength={k === "unit" ? 1 : 2}
                />
              </label>
            ))}
            <button className="tm-btn tm-btn-primary" disabled={action.busy}>
              Simpan ke katalog
            </button>
          </form>
        </details>
      )}
      {shown?.length === 0 && <p className="plan-info">Tidak ada material yang cocok.</p>}
      {m && (
        <article className="plan-panel plan-stack" key={m.id}>
          <div className="plan-head">
            <h2>
              {m.name} · {m.category}
            </h2>
            <TrustLabel status={toFeTrustState(m.trust_label)} />
          </div>
          {m.missing_critical_fields.length > 0 && (
            <p className="plan-warn">
              Bukti kritis belum lengkap ·{" "}
              {m.missing_critical_fields.map((k) => labels[k] || k).join(", ")}
            </p>
          )}
          <Details
            data={{
              Satuan: m.unit,
              Standar: m.standards.join(", "),
              Sumber: m.source_ref,
              Diperbarui: formatDateTimeWIB(m.retrieved_at || m.updated_at),
              ...m.specifications,
            }}
          />
          <h3>Hasil uji ({m.tests.length})</h3>
          {m.tests.map((t) => (
            <div key={t.id} className="plan-stack">
              <div className="plan-head">
                <strong>
                  {t.test_name} ·{" "}
                  {t.passed == null ? "Belum dinilai" : t.passed ? "Lulus" : "Gagal"}
                </strong>
                <TrustLabel status={toFeTrustState(t.trust_label)} />
              </div>
              <Details
                data={{
                  Standar: t.standard_code,
                  Ringkasan: t.result_summary,
                  Dokumen:
                    docs.data?.find((d) => d.id === t.evidence_document_id)?.file_name ||
                    t.evidence_document_id,
                }}
              />
            </div>
          ))}
          {docs.status}
          {canWrite && (
            <details>
              <summary>Catat hasil uji</summary>
              <form
                className="plan-grid"
                onSubmit={(e) => {
                  const v = fields(e),
                    form = e.currentTarget;
                  void action.run(async () => {
                    await apiRequest("/materials/catalog/" + m.id + "/tests", {
                      method: "POST",
                      body: {
                        ...v,
                        passed: v.passed ? v.passed === "yes" : null,
                        evidence_document_id: v.evidence_document_id || null,
                        trust_label: "USER_PROVIDED",
                      },
                    });
                    form.reset();
                    items.retry();
                  }, "Hasil uji disimpan.");
                }}
              >
                <label>
                  Nama uji
                  <input placeholder="Contoh: Uji kuat tekan" required minLength={2} name="test_name" />
                </label>
                <label>
                  Kode standar
                  <input placeholder="Contoh: SNI 1974" name="standard_code" />
                </label>
                <label>
                  Ringkasan
                  <input placeholder="Contoh: Kuat tekan 25 MPa" name="result_summary" />
                </label>
                <label>
                  Hasil
                  <select name="passed">
                    <option value="">Belum dinilai</option>
                    <option value="yes">Lulus</option>
                    <option value="no">Gagal</option>
                  </select>
                </label>
                <label>
                  Dokumen proyek
                  <select name="evidence_document_id">
                    <option value="">Belum ada bukti</option>
                    {docs.data?.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.file_name}
                      </option>
                    ))}
                  </select>
                </label>
                <button disabled={action.busy} className="tm-btn tm-btn-primary">
                  Simpan hasil
                </button>
              </form>
            </details>
          )}
        </article>
      )}
    </Screen>
  );
}
