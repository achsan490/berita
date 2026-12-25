# WartaKini

Agregator berita Indonesia berbasis **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** yang mengambil judul, deskripsi singkat, dan foto thumbnail asli langsung dari RSS feed media terpercaya.

## Fitur Utama
* **6 sumber RSS live (21 feed):** CNN Indonesia, Detik, CNBC Indonesia, ANTARA, Republika, dan Kumparan.
* **Foto asli langsung dari sumber** dengan `referrerPolicy="no-referrer"` dan fallback ilustrasi editorial otomatis jika gambar gagal dimuat.
* **Auto-refresh di browser (5 menit)** — otomatis berhenti saat tab tidak aktif, dan menampilkan banner *"Ada X berita baru"* tanpa mengganggu posisi baca.
* **Cache server + request coalescing (5 menit)** — aman dari lonjakan request ke feed sumber.
* **Filter kategori, filter sumber media, pencarian instan, mode Grid/List, mode Gelap/Terang, modal pratinjau ringkasan, dan daftar bacaan (`localStorage`).**

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk build produksi:

```bash
npm run build
npm run start
```

## Deploy ke Vercel (Gratis)

Konfigurasi `vercel.json` sudah mengarah ke region Singapura (`sin1`) agar pengambilan feed RSS media Indonesia lebih cepat.

1. Inisialisasi Git & push repository ini ke GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial WartaKini aggregator"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. Buka [vercel.com/new](https://vercel.com/new), login dengan GitHub, lalu pilih repository tersebut.
3. Tidak perlu environment variable tambahan untuk tahap MVP ini — langsung klik **Deploy**.

## Rencana Pengembangan Tahap 2 (Opsional)
* Penyimpanan arsip berita ke **Neon Postgres** (via Drizzle ORM).
* Endpoint cron `/api/sync` + **GitHub Actions** untuk sinkronisasi terjadwal.
* **Ringkasan AI** berbasis excerpt/metadata yang disimpan di database dengan fallback deskripsi RSS otomatis.

## Catatan Hak Cipta
Seluruh hak cipta artikel dan foto tetap dimiliki oleh masing-masing media sumber. WartaKini hanya menyajikan metadata/ringkasan singkat dan mengarahkan pembaca kembali ke artikel asli penerbit.

