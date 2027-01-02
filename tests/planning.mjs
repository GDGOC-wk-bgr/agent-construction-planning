// Browser tests use simulated API responses only. Run against a production build.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const origin = "http://127.0.0.1:3000";
const date = "2026-12-30T01:02:00Z";
const user = { id: "user", full_name: "Rani", persona: "CONTRACTOR", email: "rani@example.test" };
const project = {
  id: "p",
  name: "Renovasi simulasi",
  project_type: "Renovasi",
  status: "ACTIVE",
  total_budget: "1000000",
  current_user_role: "OWNER",
  location: { address: "Bogor" },
  updated_at: date,
};
const viewer = {
  ...project,
  id: "viewer",
  name: "Proyek baca untuk renovasi dan perluasan gedung kantor cabang Bogor",
  current_user_role: "VIEWER",
  total_budget: "12850000000",
};
const material = {
  id: "m",
  name: "Semen PCC",
  category: "Semen",
  unit: "sak",
  quantity: 200,
  estimated_unit_price: "58000",
  required_specs: { summary: "PCC" },
  constraints: {},
  trust_label: "USER_PROVIDED",
  updated_at: date,
};
const candidate = {
  ...material,
  id: "c",
  standards: ["SNI"],
  tests: [],
  missing_critical_fields: ["material_tests"],
  specifications: {},
  source_ref: "Dokumen contoh",
  trust_label: "SUPPLIER_CLAIM",
};
const approval = {
  id: "approval",
  agent_action_id: "a",
  required_role: "OWNER",
  action_type: "Draf RFQ",
  data_version: 4,
  status: "PENDING",
  reason: "Tinjau simulasi",
  expires_at: "2090-01-01T00:00:00Z",
  cost_impact: "800000",
  payload: { jumlah: 200 },
};
const offer = {
  item_id: "one",
  supplier_name: "Simulasi Utara",
  unit: "sak",
  eligible: true,
  subtotal: 11600000,
  delivery_cost: 200000,
  additional_cost: 0,
  total_landed_cost: 11800000,
  delivery_days: 4,
  warranty_months: 0,
  comparable_unit: true,
  disqualification_reasons: [],
  unknown_cost_components: [],
  trust_label: "SUPPLIER_CLAIM",
};
const recommendations = ["Lolos", "Gagal", "Kurang"].map((label, i) => ({
  id: label,
  material_requirement_id: "m",
  evaluation_id: label,
  status: i === 2 ? "NEEDS_REVIEW" : "GENERATED",
  rationale: "Penilaian " + label,
  evidence_refs: ["Bukti simulasi"],
  created_at: date,
  risks: [],
  data_version: 1,
  evaluation: {
    material_id: "c",
    is_eligible: i !== 1,
    eligibility_failures: i === 1 ? ["Standar tidak sesuai"] : [],
    unknown_fields: i === 2 ? ["soil_condition"] : [],
    total_score: 90 - i,
    score_quality: 90,
    score_cost: 90,
    score_geo: 90,
    score_availability: 90,
    score_warranty: 90,
    weights_used: { quality: 0.35, geo: 0.25, cost: 0.2, availability: 0.1, warranty: 0.1 },
  },
}));
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  let activeToken = "simulated";
  let projects = [project, viewer],
    confirmed = 0,
    transaction,
    decision,
    geo,
    rev = 0;
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname.split("/api/v1")[1],
      method = req.method();
    const ok = (json) => route.fulfill({ json });
    if (method === "OPTIONS")
      return route.fulfill({
        status: 204,
        headers: {
          "access-control-allow-origin": origin,
          "access-control-allow-headers": "*",
          "access-control-allow-methods": "*",
        },
      });
    if (path === "/auth/register" || path === "/auth/login") {
      if (path === "/auth/register") user.persona = req.postDataJSON().persona;
      return ok({ access_token: "simulated", user });
    }
    if (req.headers().authorization !== "Bearer " + activeToken)
      return route.fulfill({ status: 401, json: { detail: "Sesi tidak sah" } });
    if (path === "/auth/me" && method === "PATCH") {
      const data = req.postDataJSON();
      assert.deepEqual(data, { full_name: "Rani Putri" });
      user.full_name = data.full_name;
      return ok(user);
    }
    if (path === "/auth/me/password" && method === "POST") {
      const data = req.postDataJSON();
      assert.deepEqual(Object.keys(data).sort(), ["current_password", "new_password"]);
      if (data.current_password !== "simulasi123") {
        return route.fulfill({ status: 400, json: { detail: "Kata sandi saat ini salah." } });
      }
      assert.equal(data.new_password, "sandi baru 123");
      activeToken = "rotated";
      return ok({ access_token: activeToken, user });
    }
    if (path === "/auth/me" && method === "GET") return ok({ user, workspaces: [] });
    if (path === "/projects" && method === "POST") {
      const added = { ...project, ...req.postDataJSON(), id: "new" };
      projects.push(added);
      return ok(added);
    }
    if (path === "/projects") return ok(projects);
    if (path === "/suppliers" && method === "GET") return ok([]);
    if (path === "/materials/catalog") return ok([candidate]);
    const resource = path.split("/").slice(3).join("/");
    if (resource === "summary")
      return ok({
        actual_amount: 0,
        remaining_budget: 1000000,
        committed_amount: 0,
        open_risk_alerts_count: 1,
        pending_approvals_count: 1,
        material_requirements_count: 1,
      });
    if (resource === "rab/preview-csv") {
      if (!req.postData()?.includes("Semen")) errors.push("missing CSV");
      return ok({
        valid_count: 1,
        total_rows: 1,
        valid_rows: [{ ...material, row_number: 1 }],
        errors: [],
      });
    }
    if (resource === "rab/confirm") {
      confirmed++;
      return ok({ created_count: 1 });
    }
    if (resource === "materials") return ok([material]);
    if (resource === "geo/profile") {
      geo = { ...req.postDataJSON(), id: "v" + ++rev, retrieved_at: date };
      return ok(geo);
    }
    if (resource === "geo")
      return ok({
        location: project.location,
        profile: geo || null,
        missing_attributes: geo ? [] : ["soil_condition"],
      });
    if (resource === "recommendations") return ok(recommendations);
    if (resource === "transactions" && method === "POST") {
      transaction = req.postDataJSON();
      return ok(transaction);
    }
    if (resource === "budget")
      return ok({
        total_baseline: 225000000,
        total_actual: transaction ? 200000 : 0,
        total_committed: transaction ? 0 : 200000,
        remaining_budget: 224800000,
        forecast_total: 200000,
        variance_total: -224800000,
        items: [{ id: "b", item_name: "Semen", category: "Semen", committed_amount: transaction ? 0 : 200000 }],
      });
    if (resource === "approvals") return ok([approval]);
    if (resource === "approvals/approval/decision") {
      decision = req.postDataJSON();
      approval.status = decision.decision;
      return ok(approval);
    }
    if (resource === "audit-logs")
      return ok([
        {
          id: "log",
          action: "SIMULASI",
          trigger: "USER",
          entity_id: "a",
          outcome: "OK",
          details: {},
          created_at: date,
        },
      ]);
    if (resource === "reports/export")
      return ok({
        project: projects.find((p) => p.id === path.split("/")[2]),
        exported_at: date,
        recommendations,
        geo_profile: geo,
      });
    if (resource === "comparisons/suppliers")
      return ok({
        eligible_offers: [offer, { ...offer, item_id: "two", supplier_name: "Simulasi Selatan" }],
        ineligible_offers: [],
        notes: [],
      });
    if (["members", "agent/actions", "documents", "transactions"].includes(resource)) return ok([]);
    errors.push(method + " " + path);
    return route.fulfill({ status: 404, json: { detail: "Unexpected request" } });
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const label = (name) => page.getByLabel(name, { exact: true });
  const visible = async (t) => page.getByText(t, { exact: true }).first().waitFor();
  const go = async (path) => {
    await page.goto(origin + "/#/" + path);
    await page.waitForURL("**/#/" + path);
  };
  async function checkLayout(width) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() =>
      [
        document.documentElement,
        ...document.querySelectorAll(
          ".tm-content, .tm-auth, .tm-topbar, .tm-content-scroll, .workspace-hero, .auth-body, .tm-modal, .tm-drawer, [role=dialog] .tm-scroll-pane",
        ),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => (el.className || el.tagName) + " " + el.scrollWidth + "/" + el.clientWidth),
    );
    assert.deepEqual(overflow, [], "Konten melebihi lebar " + width + "px: " + overflow.join(", "));
  }
  await page.goto(origin);
  await visible("Masuk ke TenderMate");
  for (const width of [320, 768, 1024, 1440]) await checkLayout(width);
  await button("Belum punya akun? Daftar").click();
  for (const width of [320, 390, 1440]) await checkLayout(width);
  await label("Nama lengkap").fill("Rani");
  await page.getByRole("radio", { name: "Kontraktor" }).check();
  await page.locator("input[name=password]").fill("simulasi123");
  await button("Daftar").click();
  assert.equal(
    await page.locator("input[name=email]").evaluate((el) => el.validity.valueMissing),
    true,
  );
  await label("Email").fill(user.email);
  await button("Daftar").click();
  await visible("Halo, Rani");
  assert.equal(user.persona, "CONTRACTOR");
  await visible("Aktivitas terbaru");
  for (const width of [320, 390, 768, 1024, 1440]) await checkLayout(width);
  await label("Proyek aktif").selectOption("viewer");
  await page.getByRole("heading", { name: viewer.name, level: 2 }).waitFor();
  await checkLayout(375);
  await button("Buka menu navigasi").click();
  await button("Tutup menu navigasi").click();
  await checkLayout(1440);
  await go("materials");
  await visible("Mode baca. Hubungi pemilik proyek untuk mengubah data.");
  assert.equal(await button("Tambah material").count(), 0);
  await label("Proyek aktif").selectOption("p");
  await button("Tambah material").click();
  await page.locator("input[name=quantity]").fill("-1");
  assert.equal(
    await page.locator("input[name=quantity]").evaluate((el) => el.validity.rangeUnderflow),
    true,
  );
  await page.keyboard.press("Escape");
  await go("projects");
  await button("Buat proyek").click();
  assert.equal(await page.getByPlaceholder("Contoh: Renovasi rumah").inputValue(), "");
  await label("Nama proyek").fill("Rumah data simulasi");
  await button("Lanjut").click();
  await label("Alamat").fill("Bogor");
  await button("Simpan draf & tutup").click();
  await page.reload();
  await button("Lanjutkan draf").click();
  assert.equal(await label("Alamat").inputValue(), "Bogor");
  await button("Lanjut").click();
  await label("Total anggaran (Rp)").fill("1000000");
  await button("Lanjut").click();
  await page
    .locator("form")
    .filter({ hasText: "Tinjau proyek" })
    .getByRole("button", { name: "Buat proyek" })
    .click();
  await visible("Anggota proyek");
  console.log("UJI-01 role, validasi, switcher dan draf OK");
  await go("rab");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "data.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Nama,Kategori,Jumlah,Satuan\nSemen,Semen,200,sak"),
    });
  await button("Periksa & pratinjau").click();
  await visible("3. Pratinjau · 1 dari 1 baris valid");
  assert.equal(confirmed, 0);
  await button("Konfirmasi impor 1 material").click();
  await visible("Lihat material");
  assert.equal(confirmed, 1);
  await go("geo");
  await visible("Perbarui data lingkungan");
  await page.getByText("Perbarui data lingkungan").click();
  await label("Sumber koreksi").fill("Survei simulasi");
  await label("Kondisi tanah").fill("Lempung");
  await button("Simpan profil").click();
  await visible("Lempung");
  await go("catalog");
  await visible("Klaim Supplier");
  await go("eligibility");
  await visible("Gagal");
  await visible("Kurang bukti");
  await visible("Lolos");
  await go("recommendations");
  await visible("90 / 100");
  await visible("Skor belum tersedia");
  assert.equal(await page.getByText("Penilaian Gagal").count(), 0);
  assert.equal(await page.getByText("88 / 100").count(), 0);
  console.log("UJI-02 bukti, koreksi, status dan skor OK");
  await go("suppliers");
  await button("Tambah Manual").waitFor();
  for (const width of [320, 390, 768, 1024]) await checkLayout(width);
  await checkLayout(320);
  for (const action of ["Tambah Manual", "Pencarian Eksternal"]) {
    await button(action).click();
    const dialog = page.getByRole("dialog").first();
    await dialog.waitFor();
    await checkLayout(320);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  }
  await go("comparison");
  await visible("Simulasi Selatan");
  for (const width of [320, 390, 768, 1440]) {
    await checkLayout(width);
    await page.waitForFunction(() => {
      const link = document.querySelector('.tm-subnav [aria-current="page"]');
      if (!link) return false;
      const box = link.getBoundingClientRect();
      const strip = link.parentElement.getBoundingClientRect();
      return box.left >= strip.left - 1 && box.right <= strip.right + 1;
    });
  }
  await button("Buat Rencana Pengadaan").click();
  await page.getByRole("dialog").first().waitFor();
  await page.keyboard.press("Escape");
  await go("budget");
  await visible("Riwayat transaksi");
  const metric = (label) =>
    page.locator(".plan-metrics > div").filter({ hasText: label }).locator("strong");
  await metric("Rencana").filter({ hasText: /225\.000\.000/ }).waitFor();
  for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
    await checkLayout(width);
    const measurements = await page.locator(".plan-metrics strong").evaluateAll((values) =>
      values.map((el) => ({
        top: el.parentElement.offsetTop,
        fits: el.scrollWidth <= el.clientWidth + 1 &&
          el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1,
      })),
    );
    assert.equal(measurements.length, 6);
    assert.ok(measurements.every((m) => m.fits), "Nominal terpotong pada lebar " + width);
    if (width === 1440) assert.equal(new Set(measurements.map((m) => m.top)).size, 2);
  }
  await checkLayout(1440);
  console.log("UJI layout supplier, dialog, perbandingan dan nominal anggaran OK");
  await metric("Komitmen").filter({ hasText: /200\.000/ }).waitFor();
  await page.getByRole("combobox", { name: "Jenis" }).selectOption("ACTUAL");
  await label("Jumlah (Rp)").fill("200000");
  await button("Simpan transaksi").click();
  await visible("Transaksi tercatat.");
  assert.equal(transaction.convert_from_committed, true);
  assert.ok(transaction.idempotency_key);
  assert.equal(transaction.budget_item_id, "b");
  await metric("Realisasi").filter({ hasText: /200\.000/ }).waitFor();
  assert.match(await metric("Komitmen").innerText(), /^Rp\s*0$/);
  assert.match(await metric("Sisa").innerText(), /224\.800\.000/);
  await go("reports");
  const download = page.waitForEvent("download");
  await button("Unduh laporan").click();
  assert.match((await download).suggestedFilename(), /recommendations.*csv/);
  console.log("UJI-03 impor, dua penawaran, rencana, biaya dan ekspor OK");
  await go("approvals");
  await visible("Draf RFQ");
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await button("Tolak").waitFor();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "Layout melebihi viewport " + width,
    );
  }
  await button("Tolak").click();
  await page.getByRole("dialog").locator("textarea").fill("Periksa kembali harga");
  await button("Konfirmasi keputusan").click();
  await visible("Keputusan dicatat.");
  assert.equal(decision.current_data_version, 4);
  assert.equal(decision.decision, "REJECTED");
  await go("activity");
  await visible("SIMULASI");
  await button("Keluar").click();
  await visible("Masuk ke TenderMate");
  user.persona = "HOMEOWNER";
  projects = [];
  await label("Email").fill(user.email);
  await page.locator("input[name=password]").fill("simulasi123");
  await button("Masuk").click();
  await visible("Halo, Rani");
  await page.getByText(/Ruang kerja pribadi · Pemilik rumah/).waitFor();
  await visible("Buat proyek pertama untuk mulai menyusun kebutuhan.");
  for (const width of [375, 1280]) await checkLayout(width);
  // A short viewport forces the bottom navigation groups to scroll, even on desktop.
  await page.setViewportSize({ width: 1366, height: 600 });
  const sidebar = page.locator("aside.tm-sidebar");
  const link = (path) => sidebar.locator('a[href="#/' + path + '"]');
  const scrollDown = () =>
    sidebar.evaluate(async (el) => {
      // Let the sidebar finish resizing or sliding in before positioning the menu.
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
      el.scrollTop = el.scrollHeight - el.clientHeight - 24;
      return el.scrollTop;
    });
  const checkPosition = async (path, expected) => {
    await sidebar.locator('a[href="#/' + path + '"][aria-current="page"]').waitFor();
    const actual = await sidebar.evaluate(async (el) => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return el.scrollTop;
    });
    assert.equal(actual, expected, "Posisi sidebar berubah di " + path);
  };
  const position = await scrollDown();
  assert.ok(position > 0);
  for (const path of ["approvals", "comparison", "approvals", "monitoring/settings"]) {
    await link(path).click();
    await checkPosition(path, position);
  }
  await page.goBack();
  await checkPosition("approvals", position);
  await button("Ciutkan sidebar").click();
  await button("Perluas sidebar").waitFor();
  const compactPosition = await scrollDown();
  assert.ok(compactPosition > 0);
  await link("activity").click();
  await checkPosition("activity", compactPosition);
  assert.equal(await sidebar.getAttribute("data-collapsed"), "true");
  await button("Perluas sidebar").click();
  await page.setViewportSize({ width: 390, height: 600 });
  await button("Buka menu navigasi").click();
  const mobilePosition = await scrollDown();
  assert.ok(mobilePosition > 0);
  await link("approvals").click();
  await sidebar.locator('a[href="#/approvals"][aria-current="page"]').waitFor();
  assert.equal(await sidebar.getAttribute("data-open"), "false");
  await button("Buka menu navigasi").click();
  await checkPosition("approvals", mobilePosition);
  console.log("UJI sidebar desktop, kembali, mode ringkas dan seluler OK");
  await link("settings").click();
  await page.getByRole("heading", { name: "Pengaturan", exact: true }).waitFor();
  await visible("Akun ini belum tergabung dalam organisasi.");
  await page.locator('aside[data-open="false"] a[href="#/settings"][aria-current="page"]').waitFor();
  for (const width of [320, 390, 768, 1024, 1440]) await checkLayout(width);
  const profile = label("Nama lengkap");
  await profile.fill("   ");
  assert.ok(await button("Simpan profil").isDisabled());
  await button("Batal").click();
  assert.equal(await profile.inputValue(), "Rani");
  await profile.fill("  Rani Putri  ");
  await button("Simpan profil").click();
  await visible("Nama lengkap berhasil disimpan.");
  assert.equal(await page.locator(".plan-avatar").innerText(), "RP");
  assert.equal(await label("Kata sandi baru").getAttribute("placeholder"), "Minimal 8 karakter");
  await label("Kata sandi saat ini").fill("salah123");
  await label("Kata sandi baru").fill("sandi baru 123");
  await label("Konfirmasi kata sandi").fill("tidak sama");
  await button("Ubah kata sandi").click();
  await visible("Konfirmasi kata sandi tidak cocok.");
  await label("Konfirmasi kata sandi").fill("sandi baru 123");
  await button("Ubah kata sandi").click();
  await visible("Kata sandi saat ini salah.");
  await label("Kata sandi saat ini").fill("simulasi123");
  await button("Ubah kata sandi").click();
  await visible("Kata sandi berhasil diubah. Sesi di perangkat lain telah berakhir.");
  assert.equal(await label("Kata sandi saat ini").inputValue(), "");
  await page.reload();
  await profile.waitFor();
  assert.equal(await profile.inputValue(), "Rani Putri");
  assert.equal(activeToken, "rotated");
  console.log("UJI Pengaturan tanpa proyek, profil, kata sandi, dan sesi baru OK");
  assert.deepEqual(errors, []);
  console.log("UJI-04 tampilan, keputusan dan login OK");
} finally {
  await browser.close();
}
