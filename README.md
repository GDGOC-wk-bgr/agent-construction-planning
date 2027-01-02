# Construction Planning FE

Gunakan Node.js 24 dan npm. Di komputer baru jalankan npm ci dari folder ini.
Di laptop yang sudah disiapkan, langsung jalankan npm run dev dan buka http://127.0.0.1:3000.

Next.js melayani halaman utama di app/page.tsx.
Tambahkan rute TanStack Router di app/router.tsx dengan hash history (/#/).
Atur NEXT_PUBLIC_API_BASE_URL di .env.local bila FastAPI tidak berada di http://127.0.0.1:8000/api/v1.
Izinkan origin frontend pada CORS FastAPI. Daftar sebagai pemilik rumah atau kontraktor, atau masuk dengan akun terdaftar.
Sesi memakai bearer token dari API dan berakhir saat keluar atau setelah respons 401. Tidak ada login demo otomatis.

## Pemeriksaan

- npm run lint
- npm run typecheck
- npm run build
