import { useState, type FormEvent } from "react";
import {
  Plus, ArrowRight, MapPin, ArrowUpRight, Clock3, Wallet,
  FolderKanban, Search, TriangleAlert, ClipboardCheck, ReceiptText,
} from "lucide-react";
import { apiRequest } from "../../lib/api/client";
import type { BackendProject } from "../../lib/api/BackendSessionContext";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, Details, Metrics, useProject, useData, useAction, fields, money } from "./shared";

type Summary = {
  actual_amount: string;
  committed_amount: string;
  remaining_budget: string;
  open_risk_alerts_count: number;
  pending_approvals_count: number;
  material_requirements_count: number;
};
type Member = { id: string; email: string; full_name: string; role: string };
const statuses: Record<string, string> = {
  DRAFT: "Draf",
  ACTIVE: "Aktif",
  ON_HOLD: "Ditunda",
  COMPLETED: "Selesai",
  ARCHIVED: "Diarsipkan",
};
const roles: Record<string, string> = {
  OWNER: "Pemilik",
  PROJECT_MANAGER: "Manajer proyek",
  PROCUREMENT_STAFF: "Staf pengadaan",
  VIEWER: "Pembaca",
};
const types = ["Pembangunan rumah", "Renovasi", "Bangunan komersial", "Lainnya"];
const steps = ["Informasi proyek", "Lokasi", "Anggaran dan jadwal", "Tinjau proyek"];

const projectExamples: Record<string, string> = {
  name: "Contoh: Renovasi rumah",
  address: "Jl. Pajajaran No. 45",
  city: "Bogor",
  province: "Jawa Barat",
  budget: "Contoh: 225000000",
};

function Wizard({ close }: { close: () => void }) {
  const { user, workspaces, reload } = useProject(),
    key = "tm.draft." + user.id;
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "{}");
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  });
  const step = Number(draft.step || 0);
  const { busy, feedback, run } = useAction();
  function update(patch: Record<string, string>) {
    const next = { ...draft, ...patch };
    localStorage.setItem(key, JSON.stringify(next));
    setDraft(next);
  }
  function input(name: string, label: string, type = "text", required = false, min?: string) {
    return (
      <label>
        {label}
        <input
          type={type}
          placeholder={projectExamples[name]}
          value={draft[name] ?? ""}
          pattern={type === "text" ? ".*\\S.*" : undefined}
          onChange={(e) => update({ [name]: e.target.value })}
          required={required}
          min={min}
          minLength={type === "text" ? (name === "address" ? 3 : 2) : undefined}
          maxLength={255}
        />
      </label>
    );
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      update({ step: String(step + 1) });
      return;
    }
    void run(async () => {
      const p = await apiRequest<BackendProject>("/projects", {
        method: "POST",
        body: {
          name: draft.name.trim(),
          project_type: draft.type || types[0],
          organization_id: draft.org || null,
          location: {
            address: draft.address.trim(),
            city: draft.city || null,
            province: draft.province || null,
          },
          total_budget: draft.budget || null,
          start_date: draft.start || null,
          target_end_date: draft.end || null,
        },
      });
      localStorage.removeItem(key);
      await reload(p.id);
      close();
      window.location.hash = "/project";
    });
  }
  return (
    <form onSubmit={submit} className="plan-panel plan-stack">
      <div className="plan-head">
        <h2>
          {step + 1} / 4 · {steps[step]}
        </h2>
        <button type="button" className="tm-btn tm-btn-ghost" disabled={busy} onClick={close}>
          Simpan draf & tutup
        </button>
      </div>
      <progress max={4} value={step + 1} />
      <fieldset className="plan-two" key={step} disabled={busy}>
        {step === 0 && (
          <>
            {input("name", "Nama proyek", "text", true)}
            <label>
              Tipe proyek
              <select
                value={draft.type || types[0]}
                onChange={(e) => update({ type: e.target.value })}
              >
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Ruang kerja
              <select value={draft.org || ""} onChange={(e) => update({ org: e.target.value })}>
                <option value="">Pribadi</option>
                {workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
            <p>Pemilik · {user.full_name}</p>
          </>
        )}
        {step === 1 && (
          <>
            {input("address", "Alamat", "text", true)}
            {input("city", "Kota")}
            {input("province", "Provinsi")}
          </>
        )}
        {step === 2 && (
          <>
            {input("budget", "Total anggaran (Rp)", "number", false, "0")}
            {input("start", "Tanggal mulai", "date")}
            {input("end", "Target selesai", "date", false, draft.start)}
          </>
        )}
        {step === 3 && (
          <div className="wide">
            <Details
              data={{
                Nama: draft.name,
                Tipe: draft.type || types[0],
                Lokasi: [draft.address, draft.city, draft.province].filter(Boolean).join(", "),
                Anggaran: money(draft.budget),
                Mulai: draft.start,
                Target: draft.end,
                "Ruang kerja": workspaces.find((w) => w.id === draft.org)?.name || "Pribadi",
              }}
            />
          </div>
        )}
      </fieldset>
      {feedback}
      <div className="plan-line">
        {step > 0 && (
          <button
            type="button"
            disabled={busy}
            className="tm-btn tm-btn-secondary"
            onClick={() => update({ step: String(step - 1) })}
          >
            Kembali
          </button>
        )}
        <button className="tm-btn tm-btn-primary" disabled={busy}>
          {step === 3 ? "Buat proyek" : "Lanjut"}
          <ArrowRight size={15} />
        </button>
        <small>Draf tersimpan di perangkat ini.</small>
      </div>
    </form>
  );
}
function ProjectCard({ project: p }: { project: BackendProject }) {
  const { select, activeProjectId } = useProject(),
    { data: s, status } = useData<Summary>("/projects/" + p.id + "/summary");
  return (
    <article className={"plan-panel plan-stack project-card " + (p.id === activeProjectId ? "selected" : "")}>
      <div className="plan-head">
        <h3><FolderKanban size={18} aria-hidden="true" /> {p.name}</h3>
        <span className="plan-pill" data-state={p.status}>{statuses[p.status] || p.status}</span>
      </div>
      <p className="plan-muted">
        <MapPin size={14} /> {p.location?.address || "Lokasi belum diisi"} · {p.project_type}
      </p>
      {status}
      <Details
        data={{
          Anggaran: money(p.total_budget),
          Realisasi: money(s?.actual_amount),
          Komitmen: money(s?.committed_amount),
          "Risiko terbuka": s?.open_risk_alerts_count,
        }}
      />
      <small>Diperbarui {formatDateTimeWIB(p.updated_at)}</small>
      <button
        className="tm-btn tm-btn-secondary"
        onClick={() => {
          select(p.id);
          window.location.hash = "/project";
        }}
      >
        Buka proyek <ArrowRight size={16} />
      </button>
    </article>
  );
}
export function Projects({ home = false }: { home?: boolean }) {
  const { user, projects, project, base, workspaces, reload } = useProject(),
    [create, setCreate] = useState(false);
  const [q, filter] = useState(""),
    [status, setStatus] = useState(""),
    [type, setType] = useState(""),
    [min, setMin] = useState(""),
    [max, setMax] = useState("");
  const active = projects.filter((p) => p.status === "ACTIVE"),
    summary = useData<Summary>(home && base ? base + "/summary" : null);
  const recent = useData<{ id: string; action: string; created_at: string; outcome: string }[]>(
    home && base ? base + "/audit-logs?limit=3" : null,
  );
  const action = useAction();
  const list = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!status || status === p.status) &&
      (!type || p.project_type === type) &&
      (!min || (p.total_budget != null && Number(p.total_budget) >= Number(min))) &&
      (!max || (p.total_budget != null && Number(p.total_budget) <= Number(max))),
  );
  const scope = workspaces.find((w) => w.id === project?.organization_id);
  return (
    <Screen
      id={home ? "home" : "projects"}
      global
      title={home ? "Halo, " + user.full_name : "Proyek"}
      subtitle={
        (scope?.name || "Ruang kerja pribadi") +
        " · " +
        (user.persona === "HOMEOWNER" ? "Pemilik rumah" : "Kontraktor") +
        " · " +
        new Date().toLocaleDateString("id-ID", { dateStyle: "long" })
      }
      overview={home && (
        <div className="workspace-totals">
          <div>
            <span><FolderKanban size={16} aria-hidden="true" /> Proyek aktif</span>
            <strong>{active.length}</strong>
          </div>
          <div>
            <span><Wallet size={16} aria-hidden="true" /> Anggaran proyek aktif</span>
            <strong>
              {active.length && active.every((p) => p.total_budget != null)
                ? money(active.reduce((a, p) => a + Number(p.total_budget), 0))
                : "—"}
            </strong>
          </div>
        </div>
      )}
      actions={
        !create && (
          <button className="tm-btn tm-btn-primary" onClick={() => setCreate(true)}>
            <Plus size={16} />
            {localStorage.getItem("tm.draft." + user.id) ? "Lanjutkan draf" : "Buat proyek"}
          </button>
        )
      }
    >
      {create && <Wizard close={() => setCreate(false)} />}
      {home && project && (
        <div className="workspace-focus">
          <section className="plan-panel focus-project">
            <div className="plan-head">
              <span className="plan-pill" data-state={project.status}>
                {statuses[project.status] || project.status}
              </span>
              <a href="#/project">Ringkasan proyek <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
            <h2>{project.name}</h2>
            <p className="plan-muted">
              <MapPin size={14} aria-hidden="true" /> {project.location?.address || "Lokasi belum diisi"} · {project.project_type}
            </p>
            {summary.status}
            <dl className="plan-details focus-facts">
              <div>
                <dt><ReceiptText size={16} aria-hidden="true" /> Realisasi</dt>
                <dd>{money(summary.data?.actual_amount)}</dd>
              </div>
              <div>
                <dt><TriangleAlert size={16} aria-hidden="true" /> Risiko terbuka</dt>
                <dd>{summary.data?.open_risk_alerts_count ?? "Belum tersedia"}</dd>
              </div>
              <div>
                <dt><ClipboardCheck size={16} aria-hidden="true" /> Menunggu persetujuan</dt>
                <dd>{summary.data?.pending_approvals_count ?? "Belum tersedia"}</dd>
              </div>
            </dl>
          </section>
          <section className="plan-panel focus-activity">
            <h2><Clock3 size={18} aria-hidden="true" /> Aktivitas terbaru</h2>
            {recent.status}
            {recent.data?.map((log) => (
              <div className="workspace-event" key={log.id}>
                <span>{log.action} · {log.outcome}</span>
                <small>{formatDateTimeWIB(log.created_at)}</small>
              </div>
            ))}
            {recent.data?.length === 0 && <p className="plan-muted">Belum ada aktivitas.</p>}
          </section>
        </div>
      )}
      <div className="plan-head project-list-heading">
        <h2>Daftar proyek <span>({list.length})</span></h2>
        <details>
          <summary>Buat ruang kerja</summary>
          <form
            className="plan-stack"
            onSubmit={(e) => {
              const body = fields(e);
              void action.run(async () => {
                await apiRequest("/workspaces", { method: "POST", body });
                await reload();
              }, "Ruang kerja dibuat.");
            }}
          >
            <label>
              Nama
              <input placeholder="Contoh: PT Karya Mandiri" name="name" required minLength={2} />
            </label>
            <label>
              Kode ruang kerja
              <input placeholder="pt-karya-mandiri" name="slug" required minLength={2} pattern="[a-z0-9\-]+" />
            </label>
            <button className="tm-btn tm-btn-secondary" disabled={action.busy}>
              Simpan
            </button>
            {action.feedback}
          </form>
        </details>
      </div>
      <div className="project-filters">
        <label>
          Cari proyek
          <span className="project-search">
            <Search size={16} aria-hidden="true" />
            <input type="search" placeholder="Nama proyek" value={q} onChange={(e) => filter(e.target.value)} />
          </span>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            {Object.entries(statuses).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tipe
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Semua tipe</option>
            {[...new Set(projects.map((p) => p.project_type))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Min. anggaran
          <input type="number" min="0" placeholder="Rp min." value={min} onChange={(e) => setMin(e.target.value)} />
        </label>
        <label>
          Maks. anggaran
          <input type="number" min="0" placeholder="Rp maks." value={max} onChange={(e) => setMax(e.target.value)} />
        </label>
      </div>
      <div className="plan-grid">
        {list.map((p) => (
          <ProjectCard project={p} key={p.id} />
        ))}
      </div>
      {!list.length && (
        <p className="project-empty">
          <FolderKanban size={26} aria-hidden="true" />
          {projects.length
            ? "Tidak ada hasil. Ubah filter proyek."
            : "Buat proyek pertama untuk mulai menyusun kebutuhan."}
        </p>
      )}
    </Screen>
  );
}
export function Dashboard() {
  return <Projects home />;
}
export function Overview() {
  const { project: p, base, owner, canManage, reload } = useProject();
  const summary = useData<Summary>(base && base + "/summary"),
    members = useData<Member[]>(base && base + "/members"),
    action = useAction();
  const s = summary.data;
  return (
    <Screen
      id="projects"
      title={p?.name || "Ringkasan proyek"}
      subtitle={p?.location?.address}
      actions={<a href="#/projects">Semua proyek</a>}
    >
      {summary.status}
      {action.feedback}
      {p && (
        <>
          <Metrics
            items={{
              Anggaran: money(p.total_budget),
              Komitmen: money(s?.committed_amount),
              Realisasi: money(s?.actual_amount),
              Sisa: money(s?.remaining_budget),
            }}
          />
          <div className="plan-panel plan-stack">
            <Details
              data={{
                Status: statuses[p.status],
                Peran: roles[p.current_user_role || ""],
                Material: s?.material_requirements_count,
                Risiko: s?.open_risk_alerts_count,
                Persetujuan: s?.pending_approvals_count,
              }}
            />
            <div className="plan-line">
              <a href="#/monitoring/alerts">Lihat risiko</a>
              <a href="#/comparison">Bandingkan penawaran</a>
            </div>
            {canManage && (
              <details>
                <summary>Edit proyek</summary>
                <form
                  className="plan-grid"
                  onSubmit={(e) => {
                    const v = fields(e);
                    void action.run(async () => {
                      await apiRequest(base, {
                        method: "PATCH",
                        body: { ...v, total_budget: v.total_budget || null },
                      });
                      await reload();
                      summary.retry();
                    }, "Proyek diperbarui.");
                  }}
                >
                  <label>
                    Nama proyek
                    <input
                      placeholder="Contoh: Renovasi rumah"
                      name="name" required minLength={2} defaultValue={p.name}
                    />
                  </label>
                  <label>
                    Status
                    <select name="status" defaultValue={p.status}>
                      {Object.entries(statuses).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Anggaran (Rp)
                    <input
                      placeholder="Contoh: 225000000"
                      name="total_budget"
                      type="number"
                      min={0}
                      defaultValue={p.total_budget ?? ""}
                    />
                  </label>
                  <button disabled={action.busy} className="tm-btn tm-btn-primary">
                    Simpan perubahan
                  </button>
                </form>
              </details>
            )}
          </div>
          <section className="plan-panel plan-stack">
            <h2>Anggota proyek</h2>
            {members.status}
            {members.data?.map((m) => (
              <div className="plan-head" key={m.id}>
                <span>
                  {m.full_name} · {m.email}
                </span>
                <strong>{roles[m.role]}</strong>
              </div>
            ))}
            {owner && (
              <form
                className="plan-line"
                onSubmit={(e) => {
                  const body = fields(e);
                  void action.run(async () => {
                    await apiRequest(base + "/members", { method: "POST", body });
                    members.retry();
                  }, "Akses anggota disimpan.");
                }}
              >
                <label>
                  Email pengguna
                  <input placeholder="nama@contoh.com" type="email" name="email" required />
                </label>
                <label>
                  Peran
                  <select name="role">
                    {["VIEWER", "PROCUREMENT_STAFF", "PROJECT_MANAGER"].map((k) => (
                      <option key={k} value={k}>
                        {roles[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <button disabled={action.busy} className="tm-btn tm-btn-primary">
                  Tambah / ubah peran
                </button>
              </form>
            )}
          </section>
        </>
      )}
    </Screen>
  );
}
