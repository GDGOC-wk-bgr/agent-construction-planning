import { useState, useEffect } from "react";
import { Modal } from "../../components";
import { apiRequest } from "../../lib/api/client";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, Details, fields, money, useProject, useData, useAction } from "./shared";
export type Approval = {
  id: string;
  agent_action_id: string;
  action_type: string;
  action_class: string;
  action_status: string;
  required_role: string;
  status: string;
  data_version: number;
  cost_impact: string | null;
  reason: string;
  payload: Record<string, unknown>;
  expires_at: string;
  decision_note: string | null;
  decided_at: string | null;
  created_at: string;
};
const choices = { APPROVED: "Setujui", REJECTED: "Tolak", REVISION: "Minta revisi" };
type Choice = keyof typeof choices;
const labels: Record<string, string> = {
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
  EXPIRED: "Kedaluwarsa",
  PENDING: "Menunggu",
};
export function Approvals() {
  const { base, project, owner, canWrite } = useProject(),
    list = useData<Approval[]>(base && base + "/approvals"),
    a = useAction();
  const [filter, set] = useState("PENDING"),
    [now, tick] = useState(() => Date.now());
  const [pending, open] = useState<{ item: Approval; choice: Choice } | null>(null);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const state = (r: Approval) =>
    r.status === "PENDING" && Date.parse(r.expires_at) <= now ? "EXPIRED" : r.status;
  const items = list.data?.filter((r) => !filter || filter === state(r));
  return (
    <Screen
      title="Pusat persetujuan"
      id="approvals"
      subtitle="Tinjau satu tindakan dan versi data pada setiap keputusan."
    >
      <label>
        Status persetujuan
        <select value={filter} onChange={(e) => set(e.target.value)}>
          <option value="">Semua status</option>
          {Object.entries(labels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {list.status}
      {!pending && a.feedback}
      {items?.length === 0 && <p className="plan-info">Tidak ada permintaan untuk status ini.</p>}
      {items?.map((r) => (
        <article key={r.id} className="plan-panel plan-stack">
          <div className="plan-head">
            <h2>{r.action_type}</h2>
            <span className="plan-pill">{labels[state(r)]}</span>
          </div>
          <p>{r.reason}</p>
          <Details
            data={{
              "Dampak biaya": money(r.cost_impact),
              "Versi data": r.data_version,
              "Berlaku hingga": formatDateTimeWIB(r.expires_at),
              "Peran yang diperlukan": r.required_role,
              "Proses agen": r.action_status,
            }}
          />
          <details>
            <summary>Rincian tindakan</summary>
            <Details
              data={{ ...r.payload, "ID aksi": r.agent_action_id, "ID persetujuan": r.id }}
            />
          </details>
          {r.decision_note && (
            <p>
              {r.decision_note} · {formatDateTimeWIB(r.decided_at)}
            </p>
          )}
          {state(r) === "PENDING" &&
            (canWrite && (owner || project?.current_user_role === r.required_role) ? (
              <div className="plan-line">
                {(Object.keys(choices) as Choice[]).map((choice) => (
                  <button
                    disabled={a.busy || !!list.status}
                    className={
                      "tm-btn " + (choice === "APPROVED" ? "tm-btn-primary" : "tm-btn-secondary")
                    }
                    key={choice}
                    onClick={() => open({ item: r, choice })}
                  >
                    {choices[choice]}
                  </button>
                ))}
              </div>
            ) : (
              <small>Menunggu keputusan pemegang peran yang sesuai.</small>
            ))}
        </article>
      ))}
      {pending && (
        <Modal
          open
          title={choices[pending.choice] + " · " + pending.item.action_type}
          onClose={() => {
            if (!a.busy) open(null);
          }}
        >
          <form
            className="plan plan-stack"
            onSubmit={(e) => {
              const note = fields(e).note,
                { item, choice } = pending;
              void a.run(async () => {
                if (Date.parse(item.expires_at) <= Date.now())
                  throw Error("Permintaan sudah kedaluwarsa.");
                if (choice !== "APPROVED" && !note) throw Error("Tuliskan alasan keputusan.");
                try {
                  await apiRequest(base + "/approvals/" + item.id + "/decision", {
                    method: "POST",
                    body: {
                      decision: choice === "REVISION" ? "REJECTED" : choice,
                      current_data_version: item.data_version,
                      note: choice === "REVISION" ? "Permintaan revisi · " + note : note || null,
                    },
                  });
                  open(null);
                } finally {
                  list.retry();
                }
              }, "Keputusan dicatat.");
            }}
          >
            <p>{pending.item.reason}</p>
            <Details
              data={{
                Versi: pending.item.data_version,
                Biaya: money(pending.item.cost_impact),
                Kedaluwarsa: formatDateTimeWIB(pending.item.expires_at),
              }}
            />
            {pending.choice === "REVISION" && (
              <p className="plan-warn">
                Versi ini akan ditolak dengan catatan revisi. Pengaju perlu membuat permintaan baru.
              </p>
            )}
            <label>
              Alasan {pending.choice === "APPROVED" ? "(opsional)" : "(wajib)"}
              <textarea
                placeholder="Jelaskan alasan keputusan ini"
                required={pending.choice !== "APPROVED"} name="note"
              />
            </label>
            <p>Keputusan ini tidak menjalankan pembayaran otomatis.</p>
            {a.feedback}
            <button
              className="tm-btn tm-btn-primary"
              disabled={a.busy || state(pending.item) !== "PENDING"}
            >
              Konfirmasi keputusan
            </button>
          </form>
        </Modal>
      )}
    </Screen>
  );
}
