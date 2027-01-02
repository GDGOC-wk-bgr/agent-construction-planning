import { useState } from "react";
import { formatDateTimeWIB } from "../../lib/format";
import type { AgentActionOut } from "../../lib/monitoring/toolsApi";
import type { Approval } from "./Approvals";
import { Screen, Details, useData, useProject } from "./shared";
type Log = {
  id: string;
  actor_id: string | null;
  actor_type: string;
  trigger: string;
  entity_type: string;
  entity_id: string;
  action: string;
  input_version: number | null;
  tool_name: string | null;
  approval_id: string | null;
  outcome: string;
  details: Record<string, unknown>;
  created_at: string;
};
export function ActivityLog() {
  const { base, canWrite } = useProject(),
    logs = useData<Log[]>(base && base + "/audit-logs?limit=500"),
    actions = useData<AgentActionOut[]>(base && base + "/agent/actions"),
    approvals = useData<Approval[]>(base && base + "/approvals");
  const [q, search] = useState(""),
    [outcome, filter] = useState("");
  const timeline = logs.data
    ?.map((log) => {
      const approval = approvals.data?.find(
        (a) =>
          a.id === log.approval_id || a.id === log.entity_id || a.agent_action_id === log.entity_id,
      );
      const action = actions.data?.find(
        (a) =>
          a.id === approval?.agent_action_id ||
          a.id === log.entity_id ||
          a.id === log.details.agent_action_id,
      );
      return { log, action, approval };
    })
    .filter(
      ({ log, action, approval }) =>
        (!outcome || log.outcome === outcome) &&
        JSON.stringify([log, action?.id, action?.agent_run_id, approval?.id])
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  return (
    <Screen
      id="activity"
      title="Aktivitas dan audit"
      subtitle="Telusuri hingga 500 peristiwa terakhir, dari pemicu hingga verifikasi."
      actions={
        <button
          className="tm-btn tm-btn-secondary"
          onClick={() => {
            logs.retry();
            actions.retry();
            approvals.retry();
          }}
        >
          Muat ulang
        </button>
      }
    >
      <div className="plan-line">
        <label>
          Cari ID, pemicu, pelaku, atau alat
          <input
            placeholder="Cari ID atau nama alat"
            type="search" value={q} onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Hasil
          <select value={outcome} onChange={(e) => filter(e.target.value)}>
            <option value="">Semua hasil</option>
            {[...new Set(logs.data?.map((r) => r.outcome))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      {logs.status}
      {actions.status}
      {approvals.status}
      {timeline?.length === 0 && <p className="plan-info">Belum ada aktivitas yang sesuai.</p>}
      {timeline?.map(({ log, action, approval }) => (
        <article key={log.id} className="plan-panel plan-stack">
          <div className="plan-head">
            <div>
              <small>
                {formatDateTimeWIB(log.created_at)} · {log.trigger}
              </small>
              <h2>{log.action}</h2>
            </div>
            <span className="plan-pill">{log.outcome}</span>
          </div>
          <Details
            data={{
              Pelaku: log.actor_type,
              Alat: log.tool_name,
              "Proses agen": action?.status || approval?.action_status,
              Persetujuan: approval?.status,
              Versi: log.input_version,
            }}
          />
          <details>
            <summary>ID, keputusan dan bukti</summary>
            <Details
              data={{
                "ID log": log.id,
                "ID pelaku": log.actor_id,
                [log.entity_type]: log.entity_id,
                "ID proses": action?.agent_run_id,
                "ID aksi": action?.id,
                "ID persetujuan": log.approval_id || approval?.id,
                Keputusan: approval?.decision_note,
                "Waktu verifikasi": formatDateTimeWIB(action?.verified_at),
                "Bukti verifikasi": action?.verification_evidence,
                Rincian: log.details,
              }}
            />
          </details>
          {canWrite && action?.status === "FAILED" && log.details.retry_allowed === true && (
            <a href="#/monitoring/tools">Tinjau alat sebelum mencoba lagi</a>
          )}
        </article>
      ))}
    </Screen>
  );
}
