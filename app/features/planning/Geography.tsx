import { TrustLabel } from "../../components";
import { apiRequest, toFeTrustState } from "../../lib/api/client";
import type { LocationInfo } from "../../lib/api/BackendSessionContext";
import { formatDateTimeWIB } from "../../lib/format";
import { Screen, Details, useProject, useAction, useData, fields } from "./shared";
type Geo = {
  location: LocationInfo | null;
  profile: {
    id: string;
    attributes: Record<string, unknown>;
    provider: string;
    trust_label: string;
    retrieved_at: string | null;
    confidence: string | null;
    fresh_until: string | null;
    is_manual_override: boolean;
  } | null;
  missing_attributes: string[];
};
const attrs: Record<string, string> = {
  elevation_mdpl: "Elevasi (mdpl)",
  climate_zone: "Zona iklim",
  annual_rainfall_mm: "Curah hujan (mm/tahun)",
  relative_humidity_pct: "Kelembapan (%)",
  avg_temperature_c: "Suhu rata-rata (°C)",
  salinity_risk: "Risiko salinitas",
  flood_risk: "Risiko banjir",
  soil_condition: "Kondisi tanah",
};
const geoExamples: Record<string, string> = {
  elevation_mdpl: "Contoh: 265",
  climate_zone: "Contoh: Tropis basah",
  annual_rainfall_mm: "Contoh: 3200",
  relative_humidity_pct: "Contoh: 80",
  avg_temperature_c: "Contoh: 26",
  salinity_risk: "Contoh: Rendah",
  flood_risk: "Contoh: Sedang",
  soil_condition: "Contoh: Tanah lempung",
};
export function Geography() {
  const { base, canWrite, reload } = useProject(),
    geo = useData<Geo>(base && base + "/geo"),
    a = useAction(),
    loc = geo.data?.location,
    p = geo.data?.profile;
  const stale = p?.fresh_until && Date.parse(p.fresh_until) < new Date().getTime();
  return (
    <Screen
      id="geo"
      title="Profil geografis"
      subtitle="Konteks lokasi untuk menilai pilihan material."
    >
      {geo.status}
      {a.feedback}
      {geo.data && (
        <>
          <section className="plan-panel plan-stack">
            <h2>{loc?.address || "Alamat belum tersedia"}</h2>
            <Details
              data={{
                Kota: loc?.city,
                Provinsi: loc?.province,
                Koordinat:
                  loc?.latitude != null && loc.longitude != null
                    ? loc.latitude + ", " + loc.longitude
                    : null,
                Sumber: loc?.source,
                Diperbarui: formatDateTimeWIB(loc?.captured_at),
              }}
            />
            {canWrite && (
              <details>
                <summary>Koreksi lokasi</summary>
                <form
                  className="plan-grid"
                  onSubmit={(e) => {
                    const v = fields(e);
                    void a.run(async () => {
                      await apiRequest(base + "/geo/location", {
                        method: "PUT",
                        body: {
                          ...v,
                          latitude: v.latitude || null,
                          longitude: v.longitude || null,
                        },
                      });
                      geo.retry();
                      await reload();
                    }, "Lokasi diperbarui. Tinjau ulang atribut lingkungan.");
                  }}
                >
                  <label>
                    Alamat
                    <input
                      placeholder="Jl. Pajajaran No. 45"
                      required name="address" minLength={3} defaultValue={loc?.address}
                    />
                  </label>
                  <label>
                    Kota
                    <input placeholder="Bogor" name="city" defaultValue={loc?.city ?? ""} />
                  </label>
                  <label>
                    Provinsi
                    <input placeholder="Jawa Barat" name="province" defaultValue={loc?.province ?? ""} />
                  </label>
                  <label>
                    Lintang
                    <input
                      placeholder="Contoh: -6.5971"
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      name="latitude"
                      defaultValue={loc?.latitude ?? ""}
                    />
                  </label>
                  <label>
                    Bujur
                    <input
                      placeholder="Contoh: 106.8060"
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      name="longitude"
                      defaultValue={loc?.longitude ?? ""}
                    />
                  </label>
                  <button disabled={a.busy} className="tm-btn tm-btn-primary">
                    Simpan lokasi
                  </button>
                </form>
              </details>
            )}
          </section>
          <section className="plan-panel plan-stack">
            <div className="plan-head">
              <h2>Kondisi lingkungan</h2>
              <TrustLabel status={stale ? "stale" : toFeTrustState(p?.trust_label)} />
            </div>
            <Details
              data={{
                Sumber: p?.provider,
                Diperbarui: formatDateTimeWIB(p?.retrieved_at),
                Keyakinan:
                  p?.confidence != null ? Math.round(Number(p.confidence) * 100) + "%" : null,
                "Koreksi manual": p?.is_manual_override ? "Ya" : "Tidak",
              }}
            />
            <Details
              data={Object.fromEntries(
                Object.entries(attrs).map(([k, v]) => [v, p?.attributes[k]]),
              )}
            />
            {geo.data.missing_attributes.length > 0 && (
              <p className="plan-warn">
                Belum lengkap · {geo.data.missing_attributes.map((k) => attrs[k] || k).join(", ")}
              </p>
            )}
            {canWrite && (
              <details key={p?.id || "initial"}>
                <summary>Perbarui data lingkungan</summary>
                <form
                  className="plan-grid"
                  onSubmit={(e) => {
                    const { provider, ...values } = fields(e);
                    void a.run(async () => {
                      const attributes = Object.fromEntries(
                        Object.entries(values).filter(([, v]) => v),
                      );
                      await apiRequest(base + "/geo/profile", {
                        method: "POST",
                        body: {
                          provider,
                          attributes,
                          is_manual_override: true,
                          trust_label: "USER_PROVIDED",
                        },
                      });
                      geo.retry();
                    }, "Profil baru disimpan.");
                  }}
                >
                  <label className="wide">
                    Sumber koreksi
                    <input placeholder="Contoh: Survei lapangan" name="provider" required maxLength={120} />
                  </label>
                  {Object.entries(attrs).map(([k, v]) => (
                    <label key={k}>
                      {v}
                      <input
                        name={k}
                        placeholder={geoExamples[k]}
                        defaultValue={String(p?.attributes[k] ?? "")}
                        type={/mdpl|_mm|_pct|_c$/.test(k) ? "number" : "text"}
                        step="any"
                        min={
                          k === "relative_humidity_pct" || k === "annual_rainfall_mm"
                            ? 0
                            : undefined
                        }
                        max={k === "relative_humidity_pct" ? 100 : undefined}
                      />
                    </label>
                  ))}
                  <button className="tm-btn tm-btn-primary" disabled={a.busy}>
                    Simpan profil
                  </button>
                </form>
              </details>
            )}
          </section>
          <p className="plan-warn">
            Data lokasi membantu pemilihan material. Desain struktur perlu divalidasi oleh tenaga
            ahli.
          </p>
        </>
      )}
    </Screen>
  );
}
