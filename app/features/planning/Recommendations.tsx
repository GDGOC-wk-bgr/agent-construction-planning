import { useState } from "react";
import { apiRequest } from "../../lib/api/client";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, useProject, useData, useAction, fields, Details } from "./shared";
import { verdict, type Recommendation } from "./Eligibility";
import type { Requirement } from "./Materials";
import type { Material } from "./Catalog";

const factors = {
  quality: "Mutu",
  geo: "Kecocokan lokasi",
  cost: "Biaya",
  availability: "Ketersediaan",
  warranty: "Garansi",
} as const;
const statuses: Record<string, string> = {
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
  NEEDS_REVIEW: "Perlu tinjauan",
  GENERATED: "Usulan",
};
export function Recommendations() {
  const { base, canManage } = useProject(),
    list = useData<Recommendation[]>(base && base + "/recommendations"),
    req = useData<Requirement[]>(base && base + "/materials"),
    catalog = useData<Material[]>(base && "/materials/catalog");
  const [selected, set] = useState(""),
    a = useAction();
  const id = selected || req.data?.[0]?.id;
  const rows =
    list.data?.filter((r) => r.material_requirement_id === id && r.status !== "SUPERSEDED") || [];
  const visible = rows.filter((r) => verdict(r.evaluation) !== "Gagal" && r.status !== "REJECTED");
  function scored(r: Recommendation) {
    const v = r.evaluation;
    return v &&
      verdict(v) === "Lolos" &&
      v.total_score != null &&
      r.status !== "NEEDS_REVIEW" &&
      r.evidence_refs.length > 0 &&
      (Object.keys(factors) as (keyof typeof factors)[]).every((k) => v[`score_${k}`] != null)
      ? Number(v.total_score)
      : null;
  }
  visible.sort((a, b) => (scored(b) ?? -1) - (scored(a) ?? -1));
  return (
    <Screen
      id="recommendations"
      title="Rekomendasi material"
      subtitle="Peringkat hanya untuk kandidat yang lolos dengan bukti cukup."
      actions={
        <a className="tm-btn tm-btn-secondary" href="#/eligibility">
          Evaluasi ulang
        </a>
      }
    >
      {req.status}
      {catalog.status}
      {list.status}
      {a.feedback}
      <label>
        Kebutuhan
        <select value={id || ""} onChange={(e) => set(e.target.value)}>
          {req.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} · {m.unit}
            </option>
          ))}
        </select>
      </label>
      {!visible.length && list.data && (
        <p className="plan-info">
          Belum ada rekomendasi yang memenuhi syarat.{" "}
          <a href="#/eligibility">Periksa kandidat dan alasan kegagalan</a>
        </p>
      )}
      {visible.map((r, i) => {
        const v = r.evaluation,
          score = scored(r),
          candidate = catalog.data?.find((m) => m.id === v?.material_id);
        return (
          <article className="plan-panel plan-stack" key={r.id}>
            <div className="plan-head">
              <div>
                <small>
                  {score === null
                    ? "Perlu dilengkapi"
                    : i
                      ? "Alternatif " + i
                      : "Peringkat tertinggi"}{" "}
                  · {statuses[r.status] || r.status}
                </small>
                <h2>{candidate?.name || r.evaluation_id}</h2>
              </div>
              {score != null ? (
                <strong className="plan-pill">{score.toLocaleString("id-ID")} / 100</strong>
              ) : (
                <span className="plan-warn">Skor belum tersedia</span>
              )}
            </div>
            {score !== null ? (
              <p>{r.rationale}</p>
            ) : (
              <p>Lengkapi data dan bukti sebelum menerima rekomendasi.</p>
            )}
            {r.risks.map((risk) => (
              <p key={risk} className="plan-warn">
                {risk}
              </p>
            ))}
            <Details
              data={{
                Bukti: r.evidence_refs.join(", "),
                Versi: r.data_version,
                Evaluasi: formatDateTimeWIB(r.created_at),
                "Data katalog": formatDateTimeWIB(candidate?.updated_at),
              }}
            />
            {v && (
              <details>
                <summary>Bobot dan kecocokan lokasi</summary>
                {(Object.keys(factors) as (keyof typeof factors)[]).map((k) => (
                  <div key={k} className="plan-head">
                    <span>
                      {factors[k]} ·{" "}
                      {v.weights_used[k] == null
                        ? "Tanpa bobot"
                        : Number(v.weights_used[k]) * 100 + "%"}
                    </span>
                    <strong>{score == null ? "—" : v[`score_${k}`]}</strong>
                  </div>
                ))}
              </details>
            )}
            {canManage && ["GENERATED", "NEEDS_REVIEW"].includes(r.status) && (
              <form
                className="plan-line"
                onSubmit={(e) => {
                  const note = fields(e).note,
                    status = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
                  if (!status) return;
                  void a.run(async () => {
                    await apiRequest(base + "/recommendations/" + r.id + "/decision", {
                      method: "POST",
                      body: { status, note },
                    });
                    list.retry();
                  }, "Keputusan disimpan.");
                }}
              >
                <label>
                  Catatan keputusan
                  <input placeholder="Contoh: Sesuai spesifikasi proyek" name="note" />
                </label>
                <button
                  className="tm-btn tm-btn-primary"
                  value="ACCEPTED"
                  disabled={a.busy || score == null}
                >
                  Terima
                </button>
                <button className="tm-btn tm-btn-secondary" value="REJECTED" disabled={a.busy}>
                  Tolak
                </button>
              </form>
            )}
          </article>
        );
      })}
    </Screen>
  );
}
