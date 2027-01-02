import { useState } from "react";
import { Modal, TrustLabel } from "../../components";
import { apiRequest, toFeTrustState } from "../../lib/api/client";
import { formatDate, formatDateTimeWIB } from "../../lib/format";
import { Screen, Details, fields, money, useAction, useProject, useData } from "./shared";
export type Requirement = {
  id: string;
  name: string;
  category: string;
  function_purpose: string | null;
  quantity: string;
  unit: string;
  estimated_unit_price: string | null;
  total_estimate: string | null;
  required_date: string | null;
  required_specs: Record<string, unknown>;
  constraints: Record<string, unknown>;
  evidence_notes: string | null;
  trust_label: string;
  updated_at: string;
};
export function Materials() {
  const { canWrite, base } = useProject(),
    list = useData<Requirement[]>(base && base + "/materials"),
    a = useAction();
  const [editing, edit] = useState<Requirement | null | undefined>(undefined),
    [q, search] = useState("");
  const items = list.data?.filter((m) =>
    (m.name + " " + m.category).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Screen
      id="materials"
      title="Kebutuhan material"
      subtitle="Catat kebutuhan, spesifikasi teknis, dan estimasi biaya."
      actions={
        canWrite && (
          <button className="tm-btn tm-btn-primary" onClick={() => edit(null)}>
            Tambah material
          </button>
        )
      }
    >
      <div className="plan-line">
        <a href="#/rab">Impor RAB / templat CSV</a>
        <label>
          Cari material atau kategori
          <input
            placeholder="Cari nama atau kategori"
            type="search" value={q} onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {list.status}
      {editing === undefined && a.feedback}
      {items?.length === 0 && (
        <p className="plan-info">
          {q ? "Tidak ada material yang sesuai." : "Belum ada kebutuhan material."}
        </p>
      )}
      {items?.map((m) => (
        <article className="plan-panel plan-stack" key={m.id}>
          <div className="plan-head">
            <div>
              <h2>{m.name}</h2>
              <small>
                {m.category} · {m.function_purpose || "Fungsi belum diisi"}
              </small>
            </div>
            <TrustLabel status={toFeTrustState(m.trust_label)} />
          </div>
          <Details
            data={{
              Kebutuhan: m.quantity + " " + m.unit,
              Tenggat: formatDate(m.required_date),
              "Harga satuan": money(m.estimated_unit_price),
              "Alokasi estimasi": money(m.total_estimate),
            }}
          />
          <details>
            <summary>Spesifikasi dan bukti</summary>
            <Details
              data={{
                ...m.required_specs,
                ...m.constraints,
                Bukti: m.evidence_notes,
                Diperbarui: formatDateTimeWIB(m.updated_at),
              }}
            />
          </details>
          {canWrite && (
            <div>
              <button className="tm-btn tm-btn-secondary" onClick={() => edit(m)}>
                Edit material
              </button>
            </div>
          )}
        </article>
      ))}
      {canWrite && editing !== undefined && (
        <Modal
          open
          maxWidth={700}
          title={editing ? "Edit material" : "Tambah material"}
          onClose={() => {
            if (!a.busy) edit(undefined);
          }}
        >
          <form
            className="plan plan-stack"
            onSubmit={(e) => {
              const v = fields(e);
              void a.run(async () => {
                const required_specs = {
                  ...editing?.required_specs,
                  summary: v.spec,
                  required_standards: v.standards
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                };
                const body = {
                  name: v.name,
                  category: v.category,
                  unit: v.unit,
                  quantity: v.quantity,
                  estimated_unit_price: v.price || null,
                  required_date: v.date || null,
                  function_purpose: v.purpose || null,
                  required_specs,
                  constraints: { ...editing?.constraints, batasan: v.limits, lampiran: v.url },
                  evidence_notes: v.notes || null,
                  ...(!editing && { link_to_budget: Boolean(v.budget) }),
                };
                if (!v.name || !v.category || !v.unit)
                  throw Error("Nama, kategori dan satuan wajib diisi.");
                await apiRequest(base + "/materials" + (editing ? "/" + editing.id : ""), {
                  method: editing ? "PATCH" : "POST",
                  body,
                });
                edit(undefined);
                list.retry();
              }, "Material disimpan.");
            }}
          >
            <fieldset disabled={a.busy} className="plan-two">
              <label>
                Nama material
                <input
                  placeholder="Contoh: Semen PCC"
                  name="name" defaultValue={editing?.name} required maxLength={255}
                />
              </label>
              <label>
                Kategori
                <input
                  placeholder="Contoh: Semen"
                  name="category" required maxLength={120} defaultValue={editing?.category}
                />
              </label>
              <label>
                Fungsi
                <input
                  placeholder="Contoh: Plester dinding"
                  name="purpose" defaultValue={editing?.function_purpose ?? ""}
                />
              </label>
              <label>
                Spesifikasi
                <input
                  placeholder="Contoh: Kemasan 50 kg"
                  name="spec" defaultValue={String(editing?.required_specs.summary ?? "")}
                />
              </label>
              <label>
                Standar wajib (pisahkan dengan koma)
                <input
                  placeholder="Contoh: SNI 7064"
                  name="standards"
                  defaultValue={String(
                    editing?.required_specs.required_standards ?? editing?.required_specs.sni ?? "",
                  )}
                />
              </label>
              <label>
                Batasan
                <input
                  placeholder="Contoh: Kirim sebelum pukul 10"
                  name="limits" defaultValue={String(editing?.constraints.batasan ?? "")}
                />
              </label>
              <label>
                Jumlah
                <input
                  placeholder="Contoh: 100"
                  type="number"
                  required
                  name="quantity"
                  min="0.000001"
                  step="any"
                  defaultValue={editing?.quantity}
                />
              </label>
              <label>
                Satuan
                <input placeholder="Contoh: sak" name="unit" required maxLength={40} defaultValue={editing?.unit} />
              </label>
              <label>
                Harga satuan (Rp)
                <input
                  placeholder="Contoh: 59500"
                  type="number"
                  name="price"
                  min={0}
                  step="any"
                  defaultValue={editing?.estimated_unit_price ?? ""}
                />
              </label>
              <label>
                Tenggat
                <input type="date" name="date" defaultValue={editing?.required_date ?? ""} />
              </label>
              <label>
                Tautan lampiran
                <input
                  type="url"
                  pattern="https?://.+"
                  name="url"
                  placeholder="https://contoh.id/bukti.pdf"
                  defaultValue={String(editing?.constraints.lampiran ?? "")}
                />
              </label>
              <label>
                Catatan bukti
                <input
                  placeholder="Contoh: Foto label kemasan"
                  name="notes" defaultValue={editing?.evidence_notes ?? ""}
                />
              </label>
              {!editing && (
                <label className="plan-choice wide">
                  <input type="checkbox" name="budget" defaultChecked />
                  Tambahkan ke anggaran
                </label>
              )}
            </fieldset>
            {a.feedback}
            <button className="tm-btn tm-btn-primary" disabled={a.busy}>
              Simpan material
            </button>
          </form>
        </Modal>
      )}
    </Screen>
  );
}
