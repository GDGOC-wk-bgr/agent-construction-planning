import { useState } from "react";
import { apiRequest } from "../../lib/api/client";
import { useProject, useAction, Screen, saveFile, money } from "./shared";

const columns: Record<string, string> = {
  name: "Nama",
  category: "Kategori",
  quantity: "Jumlah",
  unit: "Satuan",
  estimated_unit_price: "Harga satuan",
  function_purpose: "Fungsi",
  required_specs: "Spesifikasi",
  required_date: "Tenggat",
  evidence_notes: "Catatan bukti",
};
type Preview = {
  valid_rows: {
    row_number: number;
    name: string;
    quantity: string;
    unit: string;
    estimated_unit_price?: string;
    category: string;
  }[];
  errors: { row_number: number; field: string; message: string }[];
  total_rows: number;
  valid_count: number;
  error_count: number;
};
function header(csv: string) {
  const values: string[] = [];
  let part = "",
    quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (c === '"') {
      if (quoted && csv[i + 1] === '"') {
        part += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === "\n" || c === "\r")) break;
    else if (!quoted && c === ",") {
      values.push(part.trim());
      part = "";
    } else part += c;
  }
  values.push(part.trim());
  if (
    quoted ||
    values.some((v) => !v) ||
    new Set(values.map((v) => v.toLowerCase())).size !== values.length
  )
    throw Error("Gunakan judul kolom unik yang tidak kosong.");
  return values;
}
export function ImportRab() {
  const { base, canWrite } = useProject(),
    a = useAction();
  const [file, setFile] = useState<File>(),
    [mapping, map] = useState<Record<string, string>>({}),
    [preview, show] = useState<Preview>(),
    [batch, setBatch] = useState("");
  const [budget, setBudget] = useState(true);
  async function choose(next?: File) {
    setFile(undefined);
    show(undefined);
    map({});
    if (!next) return;
    if (next.size > 10 * 1024 * 1024) throw Error("Pilih berkas CSV maksimal 10 MB.");
    const keys = header(await next.text());
    if (keys.length < 4) throw Error("Gunakan CSV dengan pemisah koma dan minimal empat kolom.");
    map(
      Object.fromEntries(
        keys.map((k) => [
          k,
          Object.keys(columns).find((c) =>
            [c, columns[c].toLowerCase()].includes(k.toLowerCase()),
          ) || "",
        ]),
      ),
    );
    setFile(next);
  }
  async function validate() {
    if (!file) return;
    const keys = Object.values(mapping).filter(Boolean);
    if (
      !["name", "category", "quantity", "unit"].every((k) => keys.includes(k)) ||
      keys.length !== new Set(keys).size
    )
      throw Error(
        "Petakan nama, kategori, jumlah, dan satuan. Setiap tujuan hanya boleh dipilih sekali.",
      );
    const body = new FormData();
    body.append("file", file);
    body.append(
      "column_mapping_json",
      JSON.stringify(
        Object.fromEntries(Object.entries(mapping).map(([k, v]) => [k, v || "ignored"])),
      ),
    );
    const result = await apiRequest<Preview>(base + "/rab/preview-csv", { method: "POST", body });
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify([base, result.valid_rows])),
    );
    setBatch(
      "rab-" + Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join(""),
    );
    show(result);
  }
  const [receipt, setReceipt] = useState("");
  return (
    <Screen
      id="rab"
      title="Impor RAB"
      subtitle="Gunakan CSV UTF-8 dengan pemisah koma dan tanggal YYYY-MM-DD."
      actions={<a href="#/materials">Kembali ke material</a>}
    >
      <section className="plan-panel plan-stack">
        <div className="plan-head">
          <h2>1. Pilih berkas</h2>
          <button
            className="tm-btn tm-btn-secondary"
            onClick={() => saveFile("templat-rab.csv", Object.keys(columns).join(",") + "\r\n")}
          >
            Unduh templat CSV
          </button>
        </div>
        {canWrite && (
          <fieldset disabled={a.busy} className="plan-stack">
            <label>
              Berkas RAB
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  const next = e.target.files?.[0];
                  setReceipt("");
                  void a.run(() => choose(next));
                }}
              />
            </label>
            {file && (
              <>
                <h2>2. Petakan kolom</h2>
                <div className="plan-grid">
                  {Object.entries(mapping).map(([k, v]) => (
                    <label key={k}>
                      {k}
                      <select
                        value={v}
                        onChange={(e) => {
                          show(undefined);
                          map({ ...mapping, [k]: e.target.value });
                        }}
                      >
                        <option value="">Abaikan</option>
                        {Object.entries(columns).map(([key, l]) => (
                          <option key={key} value={key}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <button className="tm-btn tm-btn-secondary" onClick={() => a.run(validate)}>
                  Periksa & pratinjau
                </button>
              </>
            )}
          </fieldset>
        )}
        {a.feedback}
        {receipt && (
          <p className="plan-info" role="status">
            {receipt} <a href="#/materials">Lihat material</a>
          </p>
        )}
      </section>
      {preview && (
        <section className="plan-panel plan-stack">
          <h2>
            3. Pratinjau · {preview.valid_count} dari {preview.total_rows} baris valid
          </h2>
          {preview.errors.map((e, i) => (
            <p className="plan-error" key={i}>
              Baris data {e.row_number} · {columns[e.field] || e.field} · {e.message}
            </p>
          ))}
          {preview.valid_rows.map((r) => (
            <div className="plan-head" key={r.row_number}>
              <strong>
                {r.row_number}. {r.name} · {r.category}
              </strong>
              <span>
                {r.quantity} {r.unit} × {money(r.estimated_unit_price)}
              </span>
            </div>
          ))}
          <label className="plan-choice">
            <input type="checkbox" checked={budget} onChange={(e) => setBudget(e.target.checked)} />
            Hubungkan ke anggaran
          </label>
          <button
            disabled={a.busy || !canWrite || !!preview.errors.length || !preview.valid_rows.length}
            className="tm-btn tm-btn-primary"
            onClick={() =>
              a.run(async () => {
                const res = await apiRequest<{ created_count: number; skipped_duplicate: boolean }>(
                  base + "/rab/confirm",
                  {
                    method: "POST",
                    body: {
                      import_batch_key: batch,
                      rows: preview.valid_rows,
                      link_to_budget: budget,
                    },
                  },
                );
                setReceipt(
                  res.skipped_duplicate
                    ? "Berkas sudah pernah diimpor."
                    : res.created_count + " material ditambahkan.",
                );
                show(undefined);
              })
            }
          >
            Konfirmasi impor {preview.valid_count} material
          </button>
        </section>
      )}
    </Screen>
  );
}
