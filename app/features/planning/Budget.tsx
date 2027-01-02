import { useState, useRef } from "react";
import { apiRequest } from "../../lib/api/client";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, Metrics, useAction, useData, useProject, fields, money, Details } from "./shared";
type Item = {
  id: string;
  item_name: string;
  category: string;
  baseline_amount: string;
  committed_amount: string;
  actual_amount: string;
  remaining_amount: string;
  variance_amount: string;
};
type Overview = {
  total_baseline: string;
  total_committed: string;
  total_actual: string;
  remaining_budget: string;
  forecast_total: string;
  variance_total: string;
  items: Item[];
  warning_threshold_pct: string;
  critical_threshold_pct: string;
};
type Purchase = {
  id: string;
  transaction_type: string;
  budget_item_id: string;
  amount: string;
  reference_no: string | null;
  recorded_at: string;
};
export function Budget() {
  const { base, canWrite } = useProject(),
    overview = useData<Overview>(base && base + "/budget"),
    transactions = useData<Purchase[]>(base && base + "/transactions"),
    a = useAction();
  const [kind, setKind] = useState("COMMITTED"),
    [id, select] = useState(""),
    attempt = useRef({ data: "", key: "" });
  const b = overview.data,
    item = b?.items.find((x) => x.id === id) || b?.items[0],
    forecast =
      b && b.items.length && Number(b.total_baseline) > 0 ? Number(b.forecast_total) : null;
  const pct = b && forecast !== null ? (100 * forecast) / Number(b.total_baseline) : null;
  return (
    <Screen
      id="budget"
      title="Anggaran dan pembelian"
      subtitle="Proyeksi menghitung komitmen terbuka ditambah biaya aktual."
    >
      {overview.status}
      {transactions.status}
      {a.feedback}
      {b && (
        <>
          <Metrics
            items={{
              Rencana: money(b.total_baseline),
              Komitmen: money(b.total_committed),
              Realisasi: money(b.total_actual),
              Sisa: money(b.remaining_budget),
              Selisih: money(b.variance_total),
              Proyeksi: money(forecast),
            }}
          />
          {pct != null ? (
            <div className="plan-panel">
              <strong>
                {pct.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari rencana
              </strong>
              <progress value={Math.min(100, pct)} max={100} />
              {pct >= Number(b.warning_threshold_pct) && (
                <p className="plan-warn">
                  {pct >= Number(b.critical_threshold_pct) ? "Kritis" : "Peringatan"} · Tinjau
                  kembali alokasi biaya.
                </p>
              )}
            </div>
          ) : (
            <p className="plan-info">Proyeksi menunggu pos dengan anggaran acuan.</p>
          )}
          {canWrite && (
            <div className="plan-two">
              <form
                className="plan-panel plan-stack"
                onSubmit={(e) => {
                  const body = fields(e),
                    form = e.currentTarget;
                  void a.run(async () => {
                    await apiRequest(base + "/budget/items", { method: "POST", body });
                    form.reset();
                    overview.retry();
                  }, "Pos ditambahkan.");
                }}
              >
                <h2>Tambah pos</h2>
                <label>
                  Nama pos
                  <input placeholder="Contoh: Pembelian semen" name="item_name" required />
                </label>
                <label>
                  Kategori
                  <input placeholder="Contoh: Material" name="category" required />
                </label>
                <label>
                  Anggaran (Rp)
                  <input placeholder="Contoh: 225000000" required name="baseline_amount" type="number" min={0} />
                </label>
                <button className="tm-btn tm-btn-secondary" disabled={a.busy}>
                  Simpan pos
                </button>
              </form>
              {item && (
                <form
                  className="plan-panel plan-stack"
                  onSubmit={(e) => {
                    const v = fields(e),
                      form = e.currentTarget;
                    void a.run(async () => {
                      const convert = kind === "ACTUAL" && Boolean(v.convert);
                      if (convert && Number(v.amount) > Number(item.committed_amount))
                        throw Error("Jumlah melampaui sisa komitmen pos ini.");
                      const data = {
                        budget_item_id: item.id,
                        transaction_type: kind,
                        amount: v.amount,
                        reference_no: v.ref || null,
                        convert_from_committed: convert,
                      };
                      if (attempt.current.data !== JSON.stringify(data))
                        attempt.current = { data: JSON.stringify(data), key: crypto.randomUUID() };
                      await apiRequest(base + "/transactions", {
                        method: "POST",
                        body: { ...data, idempotency_key: attempt.current.key },
                      });
                      attempt.current = { data: "", key: "" };
                      form.reset();
                      setKind("COMMITTED");
                      overview.retry();
                      transactions.retry();
                    }, "Transaksi tercatat.");
                  }}
                >
                  <h2>Catat pembelian</h2>
                  <label>
                    Pos
                    <select value={item.id} onChange={(e) => select(e.target.value)}>
                      {b.items.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.item_name} · {x.category}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Jenis
                    <select value={kind} onChange={(e) => setKind(e.target.value)}>
                      <option value="COMMITTED">Komitmen</option>
                      <option value="ACTUAL">Realisasi</option>
                    </select>
                  </label>
                  {kind === "ACTUAL" && Number(item.committed_amount) > 0 && (
                    <label className="plan-choice" key={item.id}>
                      <input type="checkbox" name="convert" defaultChecked />
                      Kurangi komitmen terbuka ({money(item.committed_amount)})
                    </label>
                  )}
                  <div className="plan-two">
                    <label>
                      Jumlah (Rp)
                      <input placeholder="Contoh: 1500000" required type="number" min={1} name="amount" />
                    </label>
                    <label>
                      Referensi
                      <input placeholder="Contoh: INV-025" name="ref" maxLength={120} />
                    </label>
                  </div>
                  <button className="tm-btn tm-btn-primary" disabled={a.busy || !!overview.status}>
                    Simpan transaksi
                  </button>
                </form>
              )}
            </div>
          )}
          <h2>Rincian per pos</h2>
          {b.items.map((x) => (
            <section key={x.id} className="plan-panel plan-stack">
              <h3>
                {x.item_name} · {x.category}
              </h3>
              <Details
                data={{
                  Rencana: money(x.baseline_amount),
                  Komitmen: money(x.committed_amount),
                  Aktual: money(x.actual_amount),
                  Sisa: money(x.remaining_amount),
                  Selisih: money(x.variance_amount),
                }}
              />
            </section>
          ))}
          <section className="plan-panel plan-stack">
            <h2>Riwayat transaksi</h2>
            {transactions.data?.length === 0 && <p>Belum ada transaksi.</p>}
            {transactions.data?.map((t) => (
              <div className="plan-head" key={t.id}>
                <div>
                  {b.items.find((x) => x.id === t.budget_item_id)?.item_name} ·{" "}
                  {t.reference_no || t.transaction_type}
                  <br />
                  <small>
                    {formatDateTimeWIB(t.recorded_at)} · {t.transaction_type}
                  </small>
                </div>
                <strong>{money(t.amount)}</strong>
              </div>
            ))}
          </section>
        </>
      )}
    </Screen>
  );
}
