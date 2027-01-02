"use client";

import { useState, type FormEvent } from "react";
import { Building2, KeyRound, UserRound } from "lucide-react";
import { apiRequest, getStoredToken, setStoredToken } from "../../lib/api/client";
import { useBackendSession, type BackendUser } from "../../lib/api/BackendSessionContext";
import { Screen, useAction } from "./shared";
import styles from "./AccountSettings.module.css";

const roleNames: Record<string, string> = {
  OWNER: "Pemilik",
  ADMIN: "Admin",
  MEMBER: "Anggota",
};

function ProfileForm() {
  const { user, updateUser } = useBackendSession();
  const [name, setName] = useState(user.full_name);
  const action = useAction();
  const trimmed = name.trim();
  const changed = trimmed !== user.full_name;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!changed || !trimmed) return;
    void action.run(async () => {
      const saved = await apiRequest<BackendUser>("/auth/me", {
        method: "PATCH",
        body: { full_name: trimmed },
      });
      updateUser(saved);
      setName(saved.full_name);
    }, "Nama lengkap berhasil disimpan.");
  }

  return (
    <form className="plan-panel plan-stack" onSubmit={submit} aria-labelledby="profile-title">
      <h2 className={styles.heading} id="profile-title">
        <UserRound size={19} aria-hidden="true" /> Profil
      </h2>
      <label>
        Nama lengkap
        <input
          placeholder="Nama lengkap kamu"
          name="full_name"
          autoComplete="name"
          value={name}
          required
          maxLength={255}
          disabled={action.busy}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      {!trimmed && <p role="alert" className="plan-error">Nama lengkap wajib diisi.</p>}
      {action.feedback}
      <div className={styles.actions}>
        {name !== user.full_name && (
          <button
            className="tm-btn tm-btn-secondary"
            type="button"
            disabled={action.busy}
            onClick={() => setName(user.full_name)}
          >
            Batal
          </button>
        )}
        <button className="tm-btn tm-btn-primary" disabled={!trimmed || !changed || action.busy}>
          {action.busy ? "Menyimpan…" : "Simpan profil"}
        </button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const { user } = useBackendSession();
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const current = String(fields.get("current_password"));
    const next = String(fields.get("new_password"));
    const token = getStoredToken();
    void action.run(async () => {
      if (!next.trim() || current === next) throw new Error("Gunakan kata sandi baru yang berbeda.");
      if (next !== fields.get("confirmation")) throw new Error("Konfirmasi kata sandi tidak cocok.");
      const result = await apiRequest<{ access_token: string }>("/auth/me/password", {
        method: "POST",
        token,
        body: { current_password: current, new_password: next },
      });
      // Do not restore a session after the user signs out or switches accounts.
      if (getStoredToken() !== token) return;
      setStoredToken(result.access_token);
      form.reset();
    }, "Kata sandi berhasil diubah. Sesi di perangkat lain telah berakhir.");
  }

  return (
    <form className="plan-panel plan-stack" onSubmit={submit} aria-labelledby="security-title">
      <div>
        <h2 className={styles.heading} id="security-title">
          <KeyRound size={19} aria-hidden="true" /> Keamanan
        </h2>
        <p className="plan-muted">Mengubah kata sandi akan mengakhiri sesi di perangkat lain.</p>
      </div>
      <input type="hidden" autoComplete="username" value={user.email} />
      <fieldset disabled={action.busy} className="plan-stack">
        <label>
          Kata sandi saat ini
          <input
            placeholder="Masukkan kata sandi saat ini"
            type="password" autoComplete="current-password" name="current_password" required maxLength={128}
          />
        </label>
        <div className={styles.pair}>
          <label>
            Kata sandi baru
            <input placeholder="Minimal 8 karakter" type="password" autoComplete="new-password" name="new_password"
              required minLength={8} maxLength={128} aria-describedby="password-length" />
          </label>
          <label>
            Konfirmasi kata sandi
            <input
              placeholder="Ulangi kata sandi baru"
              type="password" autoComplete="new-password" name="confirmation"
              required minLength={8} maxLength={128} />
          </label>
        </div>
        <small id="password-length">Gunakan 8–128 karakter.</small>
      </fieldset>
      {action.feedback}
      <div className={styles.actions}>
        <button className="tm-btn tm-btn-primary" disabled={action.busy}>
          {action.busy ? "Mengubah…" : "Ubah kata sandi"}
        </button>
      </div>
    </form>
  );
}

export function AccountSettings() {
  const { user, workspaces } = useBackendSession();
  const initials = user.full_name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return (
    <Screen id="settings" title="Pengaturan" subtitle="Kelola profil dan keamanan akun TenderMate." global>
      <div className={styles.layout}>
        <div className="plan-stack">
          <section className={styles.identity} aria-label="Akun saya">
            <span className={styles.initials} aria-hidden="true">{initials.toUpperCase()}</span>
            <h2>{user.full_name}</h2>
            <p>{user.email}</p>
            <span className={styles.badge}>
              {user.persona === "CONTRACTOR" ? "Kontraktor" : "Pemilik rumah"}
            </span>
          </section>
          <section className="plan-panel plan-stack">
            <h2 className={styles.heading}>
              <Building2 size={19} aria-hidden="true" /> Akses ruang kerja
            </h2>
            {workspaces.length ? (
              <ul className={styles.memberships}>
                {workspaces.map((workspace) => (
                  <li key={workspace.id}>
                    <strong>{workspace.name}</strong>
                    <small>{roleNames[workspace.role] ?? workspace.role}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="plan-muted">Akun ini belum tergabung dalam organisasi.</p>
            )}
          </section>
        </div>
        <div className="plan-stack">
          <ProfileForm />
          <PasswordForm />
        </div>
      </div>
    </Screen>
  );
}
