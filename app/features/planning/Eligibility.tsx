import { useState } from "react";
import { apiRequest } from "../../lib/api/client";
import { Screen, fields, useProject, useData, useAction } from "./shared";
import type { Material } from "./Catalog";
import type { Requirement } from "./Materials";
export type Evaluation = {
  id: string;
  material_id: string;
  is_eligible: boolean;
  eligibility_failures: string[];
  unknown_fields: string[];
  total_score: string | null;
  weights_used: Record<string, number>;
  score_quality: string | null;
  score_geo: string | null;
  score_cost: string | null;
  score_availability: string | null;
  score_warranty: string | null;
};
export type Recommendation = {
  id: string;
  material_requirement_id: string;
  evaluation_id: string;
  evaluation: Evaluation | null;
  status: string;
  rationale: string;
  risks: string[];
  evidence_refs: string[];
  data_version: number;
  created_at: string;
};
export function verdict(v: Evaluation | null) {
  if (!v) return "Belum dinilai";
  if (!v.is_eligible || v.eligibility_failures.length) return "Gagal";
  return v.unknown_fields.length ? "Kurang bukti" : "Lolos";
}
export function Eligibility() {
  const { base, canWrite } = useProject(),
    req = useData<Requirement[]>(base && base + "/materials"),
    catalog = useData<Material[]>(base && "/materials/catalog");
  const [id, choose] = useState(""),
    [ids, select] = useState<string[]>([]),
    action = useAction();
  const selected = req.data?.find((x) => x.id === id) ?? req.data?.[0];
  const history = useData<Recommendation[]>(
    selected ? base + "/recommendations?material_requirement_id=" + selected.id : null,
  );
  const current = history.data?.filter((r) => r.status !== "SUPERSEDED") || [];
  return (
    <Screen
      id="eligibility"
      title="Kelayakan teknis"
      subtitle="Periksa kepatuhan standar dan bukti uji sebelum menghitung peringkat."
    >
      {req.status}
      {catalog.status}
      <label>
        Kebutuhan proyek
        <select
          disabled={action.busy}
          value={selected?.id || ""}
          onChange={(e) => {
            choose(e.target.value);
            select([]);
          }}
        >
          {req.data?.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name} · {x.quantity} {x.unit}
            </option>
          ))}
        </select>
      </label>
      {!req.data?.length && <a href="#/materials">Buka kebutuhan material</a>}
      {selected && canWrite && (
        <form
          className="plan-stack"
          key={selected.id}
          onSubmit={(e) => {
            const values = fields(e);
            void action.run(async () => {
              const candidates = ids.map((material_id) => ({
                material_id,
                unit_price: values[material_id + "price"] || null,
                delivery_days: values[material_id + "days"] || null,
                warranty_months: values[material_id + "months"] || null,
              }));
              await apiRequest(base + "/evaluations/run", {
                method: "POST",
                body: { material_requirement_id: selected.id, candidates },
              });
              history.retry();
            }, "Evaluasi disimpan. Periksa hasil di bawah.");
          }}
        >
          <h2>Kandidat dari katalog</h2>
          <p className="plan-muted">
            Pilih semua alternatif yang ingin dievaluasi bersama. Kosongkan nilai yang belum
            diketahui.
          </p>
          {catalog.data?.length === 0 && <a href="#/catalog">Lengkapi katalog lebih dulu</a>}
          <fieldset disabled={action.busy} className="plan-grid">
            {catalog.data?.map((m) => {
              const same = m.unit.trim().toLowerCase() === selected.unit.trim().toLowerCase();
              return (
                <section className="plan-panel plan-stack" key={m.id}>
                  <label className="plan-choice">
                    <input
                      type="checkbox"
                      disabled={!same}
                      checked={ids.includes(m.id)}
                      onChange={(e) =>
                        select(e.target.checked ? [...ids, m.id] : ids.filter((x) => x !== m.id))
                      }
                    />
                    {m.name} · {m.unit}
                  </label>
                  {!same && (
                    <small>
                      Satuan berbeda. Samakan dengan {selected.unit} sebelum membandingkan.
                    </small>
                  )}
                  <small>
                    {m.standards.join(", ") || "Standar belum tersedia"} · {m.tests.length} hasil
                    uji
                  </small>
                  {ids.includes(m.id) && (
                    <>
                      <label>
                        Harga satuan (Rp)
                        <input placeholder="Contoh: 59500" type="number" name={m.id + "price"} min={0} />
                      </label>
                      <label>
                        Pengiriman (hari)
                        <input placeholder="Contoh: 3" type="number" min={0} name={m.id + "days"} />
                      </label>
                      <label>
                        Garansi (bulan)
                        <input placeholder="Contoh: 12" type="number" min={0} name={m.id + "months"} />
                      </label>
                    </>
                  )}
                </section>
              );
            })}
          </fieldset>
          <button className="tm-btn tm-btn-primary" disabled={action.busy || !ids.length}>
            {action.busy ? "Memeriksa…" : "Evaluasi " + ids.length + " kandidat"}
          </button>
          {action.feedback}
        </form>
      )}
      {history.status}
      <div className="plan-head">
        <h2>Hasil pemeriksaan</h2>
        <a href="#/recommendations">Lihat rekomendasi</a>
      </div>
      {history.data && !current.length && <p>Belum ada evaluasi untuk kebutuhan ini.</p>}
      {current.map((r) => {
        const v = r.evaluation,
          state = verdict(v);
        return (
          <article key={r.id} className="plan-panel plan-stack">
            <div className="plan-head">
              <h3>
                {catalog.data?.find((m) => m.id === v?.material_id)?.name ||
                  "Kandidat " + r.evaluation_id.slice(0, 8)}
              </h3>
              <strong
                className={
                  state === "Gagal" ? "plan-error" : state === "Lolos" ? "plan-pill" : "plan-warn"
                }
              >
                {state}
              </strong>
            </div>
            {v?.eligibility_failures.map((f) => (
              <p key={f}>{f}</p>
            ))}
            {v?.unknown_fields.length ? (
              <p>
                Perlu dilengkapi · {v.unknown_fields.map((k) => k.replaceAll("_", " ")).join(", ")}
              </p>
            ) : null}
            <small>
              Versi {r.data_version} · {r.evidence_refs.join(", ") || "Tidak ada rujukan bukti"}
            </small>
          </article>
        );
      })}
    </Screen>
  );
}
