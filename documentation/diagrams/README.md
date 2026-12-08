# Dokumentasi Diagram - Seduh Coffee

Dokumentasi ini dibuat berdasarkan inspeksi source code backend aktual (folder `src/`, `database/schema.sql`, `package.json`, `.env.example`) pada tanggal 2026-12-08.

## Isi
- `01-ERD.drawio` / `01-ERD.png` - Entity Relationship Diagram berdasarkan skema database aktual.
- `02-Class-Diagram.drawio` / `02-Class-Diagram.png` - Diagram komponen/class modul backend aktual (Express + TypeScript). Bukan ORM model class karena source code tidak menggunakan class entity ORM terpisah.
- `03-Use-Case.drawio` / `03-Use-Case.png` - Use case berdasarkan route, middleware, dan controller aktual.
- `04-Activity-Diagram.drawio` - Activity diagram multi-halaman (Login, Pemesanan Customer, Pembayaran Upload Bukti, Verifikasi Pembayaran Admin, Pengelolaan Menu Admin).
- `04-Activity-Login.png`
- `04-Activity-Pemesanan.png`
- `04-Activity-Pembayaran.png`
- `04-Activity-Verifikasi-Pembayaran.png`
- `04-Activity-Pengelolaan-Menu.png`
- `05-Database-Schema.md` - Tabel skema database lengkap.

## Catatan Akurasi
- ERD mengikuti `database/schema.sql` dan sinkronisasi runtime `src/config/database.ts` (`ensureApplicationSchema()` / `ensureOrderDeliverySchema()`).
- Use case hanya mencakup endpoint yang benar-benar ada di route/controller.
- Activity diagram mengikuti validasi, transaksi, idempotency, dan aturan status yang ditemukan di source code.
- Role yang ditemukan: `admin` dan `customer`.
- Admin tidak dibuat lewat endpoint register publik; akun admin disiapkan lewat `npm run seed:admin` (`src/scripts/seed-admin.ts`).

## Keterbatasan
- Tidak ada frontend/client dalam workspace backend ini (hanya API backend).
- Tidak ada integrasi payment gateway eksternal; "pembayaran" berupa metode cash/qris/transfer + upload URL bukti pembayaran + verifikasi admin manual.
- Draw.io dibuka melalui browser untuk verifikasi akses, namun file `.drawio`/PNG dihasilkan secara lokal sebagai XML Draw.io valid dan render PNG agar hasil dapat disimpan dan diverifikasi di workspace.
