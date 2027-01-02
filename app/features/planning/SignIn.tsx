import { useState, type FormEvent } from "react";
import { Wordmark } from "../../components/layout/Wordmark";
import { HardHat, House, ArrowRight } from "lucide-react";
import { apiRequest, setStoredToken, getApiErrorMessage } from "../../lib/api/client";

export function SignIn({ onSuccess }: { onSuccess: () => void }) {
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget),
      name = String(data.get("name") || "").trim();
    if (register && !name) {
      setError("Isi nama lengkap.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ access_token: string }>(
        register ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          token: null,
          body: {
            email: String(data.get("email")).trim(),
            password: data.get("password"),
            ...(register ? { full_name: name, persona: data.get("persona") } : {}),
          },
        },
      );
      setStoredToken(result.access_token);
      onSuccess();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="tm-auth plan">
      <section className="auth-brand">
        <Wordmark />
        <div className="auth-intro">
          <p className="plan-kicker">Pengadaan konstruksi</p>
          <h1>Dari kebutuhan material hingga keputusan pembelian.</h1>
          <p>Bandingkan penawaran, telusuri bukti, dan pantau anggaran proyek dalam satu ruang kerja.</p>
        </div>
        <div className="site-art" aria-hidden="true" />
      </section>
      <section className="auth-body">
        <form className="plan-stack" onSubmit={submit}>
          <header>
            <h1>{register ? "Buat akun" : "Masuk ke TenderMate"}</h1>
            <p className="plan-muted">
              {register ? "Isi data untuk membuat ruang kerja Anda." : "Gunakan email dan kata sandi akun Anda."}
            </p>
          </header>
          {register && (
            <>
              <label>
                Nama lengkap
                <input required name="name" maxLength={255} autoComplete="name" placeholder="Nama lengkap Anda" />
              </label>
              <fieldset>
                <legend>Bagaimana Anda menggunakan TenderMate?</legend>
                <div className="plan-line">
                  {[
                    ["HOMEOWNER", "Pemilik rumah"],
                    ["CONTRACTOR", "Kontraktor"],
                  ].map(([v, l], i) => (
                    <label className="plan-choice" key={v}>
                      <input type="radio" name="persona" defaultChecked={!i} value={v} />
                      {i ? <HardHat size={18} /> : <House size={18} />}
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" placeholder="nama@contoh.com" maxLength={255} />
          </label>
          <label>
            Kata sandi
            <input
              name="password"
              placeholder={register ? "Minimal 6 karakter" : "Masukkan kata sandi"}
              type="password"
              required
              minLength={register ? 6 : 1}
              autoComplete={register ? "new-password" : "current-password"}
              maxLength={128}
            />
            {register && <small>Minimal 6 karakter.</small>}
          </label>
          {error && (
            <p className="plan-error" role="alert">
              {error}
            </p>
          )}
          <button className="tm-btn tm-btn-primary" disabled={busy}>
            {busy ? "Memproses…" : register ? "Daftar" : "Masuk"} <ArrowRight size={16} />
          </button>
          <button
            disabled={busy}
            type="button"
            className="tm-btn tm-btn-ghost"
            onClick={() => {
              setRegister(!register);
              setError("");
            }}
          >
            {register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
          </button>
        </form>
      </section>
    </main>
  );
}
