# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## Sistem Informasi Pemesanan Seduh Coffee

| Keterangan | Isi |
|---|---|
| Satuan Pendidikan | SMK Taruna Bhakti |
| Kompetensi Keahlian | Rekayasa Perangkat Lunak |
| Mata Pelajaran | KOKE (Kompetensi Keahlian) |
| Tahun Pelajaran | 2026/2027 |
| Nama Peserta | *(diisi nama peserta)* |
| NIS | *(diisi NIS peserta)* |
| Kelas | *(diisi kelas peserta)* |
| Judul Tugas | Merancang Sistem dengan Pembuatan Dokumen SRS |

---

# BAB I — PENDAHULUAN

## 1.1 Latar Belakang

Seduh Coffee adalah kedai kopi yang melayani pemesanan langsung di tempat (*dine-in*), dibawa pulang (*takeaway*), dan pesan antar (*delivery*). Proses pemesanan yang masih manual — pelanggan memesan lewat kasir, kasir mencatat pesanan di kertas, dan pembayaran dicek satu per satu — menimbulkan antrean, kesalahan pencatatan, dan sulitnya memantau status pesanan serta pembayaran yang masuk.

Perkembangan teknologi *smartphone* dan aplikasi web membuat proses tersebut dapat didigitalkan. Dengan aplikasi pemesanan, pelanggan dapat melihat daftar menu, memesan, dan membayar secara mandiri, sedangkan admin/kasir dapat mengelola menu, memverifikasi pembayaran, dan memantau status setiap pesanan dari satu dashboard. Karena itu dibangun sistem **Seduh Coffee**, yaitu aplikasi pemesanan kopi berbasis Flutter (frontend) dengan backend REST API Node.js/Express dan basis data MySQL yang di-deploy di Aiven.

## 1.2 Rumusan Masalah

1. Bagaimana merancang sistem pemesanan kopi yang memudahkan pelanggan memesan tanpa antre di kasir?
2. Bagaimana sistem mencatat pesanan, bukti pembayaran, dan status prosesnya secara terstruktur dalam basis data?
3. Bagaimana admin memverifikasi pembayaran dan mengubah status pesanan secara aman (hanya admin)?
4. Bagaimana sistem mencegah pesanan ganda dan transisi status yang tidak valid?

## 1.3 Tujuan Penulisan Dokumen

1. Mendeskripsikan kebutuhan sistem Seduh Coffee secara lengkap sebagai acuan perancangan dan pengembangan.
2. Menjadi pedoman implementasi fitur agar sesuai dengan kebutuhan pengguna (customer dan admin).
3. Menjadi dasar pengujian (blackbox testing) bahwa sistem berjalan sesuai kebutuhan.
4. Memenuhi tugas Uji Level Kompetensi Keahlian RPL — pembuatan Dokumen SRS.

---

# BAB II — METODE PENGEMBANGAN

## 2.1 Metode Pengembangan

Metode yang digunakan adalah **Agile (Scrum)**. Alasan pemilihan:

- Fitur dikembangkan **bertahap per sprint** (autentikasi → menu → keranjang & checkout → pembayaran → admin → pengujian), sehingga progres selalu bisa didemokan dan diuji.
- Kebutuhan dapat **beradaptasi** terhadap masukan pengguna/penguji tanpa mengulang seluruh proses dari awal.
- Setiap sprint diakhiri pengujian sebelum lanjut ke fitur berikutnya, sehingga bug ditemukan lebih awal.
- Perubahan kode dikelola dengan **branching GitHub** (`main`, `develop`, `feature/*`, `fix/*`) sesuai kebutuhan yang sering berubah selama pengembangan.

Tahapan Agile yang dijalankan: *planning* (rumusan kebutuhan & SRS) → *design* (UML & perancangan basis data) → *development* (coding per fitur) → *testing* (blackbox & automated test) → *review* → *release/deployment*.

## 2.2 Jadwal Pengembangan Sistem

| Sprint | Minggu | Kegiatan | Output |
|---|---|---|---|
| 1 | Minggu 1 | Analisis kebutuhan, penyusunan SRS, perancangan ERD & UML | Dokumen SRS, ERD, Use Case |
| 2 | Minggu 2 | Pembuatan backend: autentikasi, menu | REST API auth & menu |
| 3 | Minggu 3 | Pembuatan frontend: login, daftar menu, detail menu | Aplikasi customer tahap 1 |
| 4 | Minggu 4 | Keranjang, checkout (dine-in/takeaway/delivery), pembuatan order | Fitur pemesanan |
| 5 | Minggu 5 | Pembayaran: upload bukti, verifikasi admin, riwayat pembayaran | Fitur pembayaran |
| 6 | Minggu 6 | Dashboard admin: kelola menu, daftar pesanan, ubah status | Fitur admin |
| 7 | Minggu 7 | Pengujian blackbox & perbaikan bug | Laporan hasil testing |
| 8 | Minggu 8 | Deployment (database Aiven, website), finalisasi dokumen | Aplikasi live + SRS final |

```mermaid
gantt
    title Jadwal Pengembangan Sistem Seduh Coffee
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Analisis & Desain
    Penyusunan SRS dan UML          :done, a1, 2026-08-03, 7d
    Perancangan basis data (ERD)    :done, a2, after a1, 4d
    section Implementasi
    Backend API (auth & menu)       :done, b1, after a2, 6d
    Frontend customer               :done, b2, after b1, 7d
    Checkout & order                :done, b3, after b2, 7d
    Pembayaran & verifikasi admin   :done, b4, after b3, 7d
    Dashboard admin                 :done, b5, after b4, 6d
    section Pengujian & Deployment
    Blackbox testing & perbaikan    :done, c1, after b5, 7d
    Deploy database Aiven + website :done, c2, after c1, 5d
```

---

# BAB III — ANALISIS KEBUTUHAN SISTEM

## 3.1 Nama Sistem

Nama sistem: **Seduh Coffee — Sistem Informasi Pemesanan Kopi Berbasis Aplikasi**.

## 3.2 Ruang Lingkup

### Deskripsi Sistem

Seduh Coffee adalah sistem pemesanan kopi satu kedai dengan dua peran pengguna:

- **Customer** melihat menu, memesan (dine-in/takeaway/delivery), membayar (cash/QRIS/transfer dengan bukti), dan memantau status pesanannya.
- **Admin** mengelola menu, memverifikasi bukti pembayaran, dan menggerakkan status pesanan sampai selesai.

Sistem terdiri dari tiga bagian: aplikasi **Flutter** (frontend, berjalan di Android & Web), **REST API Node.js + Express + TypeScript** (backend), dan **basis data MySQL 8** yang di-hosting di **Aiven**.

### Manfaat Sistem

| Pengguna | Manfaat |
|---|---|
| Customer | Pesan tanpa antre, lihat menu & harga terbaru, bukti pesanan tercatat, status pesanan bisa dipantau |
| Admin/Kasir | Menu bisa diubah sewaktu-waktu, verifikasi pembayaran terpusat, status pesanan terkendali, riwayat pembayaran tercatat |
| Pemilik kedai | Data penjualan & pesanan tersimpan rapi, mengurangi kesalahan pencatatan manual |

## 3.3 Kebutuhan Fungsional

### 3.3.1 Karakteristik Pengguna

| Aktor | Karakteristik | Hak Akses |
|---|---|---|
| Customer | Pembeli yang memesan lewat aplikasi | Register/login, lihat menu, pesan, upload bukti bayar, lihat pesanan sendiri |
| Admin | Pengelola kedai | Semua hak customer + CRUD menu, verifikasi pembayaran, ubah status pembayaran & pesanan, lihat semua pesanan |

Akun admin **tidak** dibuat lewat register publik; admin disiapkan melalui seed (`npm run seed:admin`).

### 3.3.2 Fitur Utama

| ID | Kebutuhan Fungsional | Aktor |
|---|---|---|
| KF-01 | Register akun customer (nama, email, password) dengan validasi | Customer |
| KF-02 | Login dengan email & password; sistem mengembalikan token JWT | Customer, Admin |
| KF-03 | Backend memvalidasi token pada endpoint terproteksi (401 jika tidak ada/token salah) | Sistem |
| KF-04 | Melihat daftar menu beserta kategori, harga, deskripsi, foto, dan status tersedia | Customer, Admin |
| KF-05 | Mencari menu (search) dan memfilter berdasarkan kategori | Customer, Admin |
| KF-06 | Melihat detail menu (hanya menu tersedia yang bisa dipesan customer) | Customer, Admin |
| KF-07 | Admin menambah menu baru (nama, kategori, harga, deskripsi, URL gambar, ketersediaan) | Admin |
| KF-08 | Admin mengubah menu dan menandai menu tidak tersedia ("habis") | Admin |
| KF-09 | Admin menghapus menu setelah konfirmasi | Admin |
| KF-10 | Customer menambahkan menu ke keranjang, mengubah jumlah, melihat subtotal | Customer |
| KF-11 | Checkout dine-in: nomor meja wajib diisi | Customer |
| KF-12 | Checkout delivery: nama penerima, nomor HP, dan alamat wajib diisi & divalidasi | Customer |
| KF-13 | Checkout takeaway tanpa nomor meja/alamat | Customer |
| KF-14 | Memilih metode pembayaran: cash, QRIS, atau transfer | Customer |
| KF-15 | Sistem membuat order dalam satu transaksi; total harga dihitung ulang di server | Sistem |
| KF-16 | Pencegahan order ganda melalui header `Idempotency-Key` (request yang sama mengembalikan order yang sama) | Sistem |
| KF-17 | Customer mengunggah URL bukti pembayaran untuk pembayaran non-cash → status menjadi `pending` | Customer |
| KF-18 | Admin menyetujui pembayaran pending → status `paid` dan tercatat di `payment_confirmations` | Admin |
| KF-19 | Admin menolak pembayaran pending → status `rejected`, customer diminta kirim ulang bukti | Admin |
| KF-20 | Admin menandai order cash sebagai `paid` tanpa bukti | Admin |
| KF-21 | Admin menggerakkan status pesanan: `waiting → processing → packed → ready/delivering → completed` (dan `cancelled`) sesuai aturan | Admin |
| KF-22 | Sistem menolak lonjakan status tidak valid (mis. `waiting` langsung `completed`) dan menolak menyelesaikan order yang belum dibayar | Sistem |
| KF-23 | Customer melihat daftar dan detail pesanannya sendiri (item, total, status, bukti) | Customer |
| KF-24 | Admin melihat semua pesanan (nama & email customer, pagination) dan riwayat pembayaran termasuk yang ditolak | Admin |
| KF-25 | Customer melihat/mengubah profil minimal (nama & email dari token) | Customer |

### 3.3.3 Kamus Data

| Istilah | Definisi |
|---|---|
| User | Pengguna sistem, berperan sebagai `admin` atau `customer` |
| Menu | Produk yang dijual kedai (nama, harga, kategori, ketersediaan) |
| Order | Transaksi pemesanan satu kali checkout oleh customer |
| Order Item | Baris detail dalam satu order (menu, jumlah, harga snapshot) |
| Payment Confirmation | Catatan verifikasi pembayaran yang dilakukan admin |
| Idempotency Key | Kunci unik satu request pembuatan order agar tidak terjadi order ganda |
| JWT | Token login yang ditandatangani server untuk autentikasi request |

### 3.3.4 User Interface

| Layar | Pengguna | Fungsi |
|---|---|---|
| Splash / Login / Register | Customer, Admin | Masuk akun atau daftar akun baru |
| Beranda Customer | Customer | Header, pencarian, filter kategori, grid menu |
| Detail Menu | Customer, Admin | Foto, deskripsi, harga; tambah ke keranjang (customer) / edit (admin) |
| Keranjang | Customer | Daftar item, stepper jumlah, subtotal, lanjut checkout |
| Checkout | Customer | Pilihan tipe pesan, metode bayar, catatan, ringkasan, tombol pesan |
| Daftar & Detail Pesanan | Customer | Riwayat order, status, upload bukti bayar |
| Akun | Customer | Profil pengguna dan logout |
| Dashboard Admin | Admin | Ringkasan operasional |
| Menu Admin | Admin | Daftar menu, pencarian, tambah/edit/hapus menu |
| Form Menu | Admin | Tambah/edit menu incl. preview foto & toggle ketersediaan |
| Pesanan Admin | Admin | Daftar semua pesanan, ubah status |
| Pembayaran Admin | Admin | Tab pending & history; setujui/tolak pembayaran |
| Detail Pesanan Admin | Admin | Detail satu order & tindak lanjut status |

### 3.3.5 Interaksi Antar Modul

```mermaid
flowchart LR
    subgraph Client["Frontend (Flutter)"]
        UI["Layar Customer & Admin"]
        CP["CartProvider (keranjang lokal)"]
        AS["AuthProvider + SessionStorage"]
        UI --- CP
        UI --- AS
    end
    subgraph Server["Backend (Node.js + Express + TypeScript)"]
        AUTH["Modul Auth<br/>/api/auth"]
        MENU["Modul Menu<br/>/api/menus"]
        ORDER["Modul Order<br/>/api/orders"]
        PAY["Modul Payment<br/>/api/payments"]
        MW["Middleware: authenticate (JWT) & authorizeAdmin"]
    end
    DB[("MySQL di Aiven<br/>seduh_coffee")]
    UI -->|"HTTPS/JSON + token JWT"| MW
    MW --> AUTH & MENU & ORDER & PAY
    AUTH & MENU & ORDER & PAY --> DB
```

| Modul | Endpoint | Akses |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Publik (register/login), login (me) |
| Menu | `GET /api/menus`, `GET /api/menus/:id` | Publik |
| Menu | `POST /api/menus`, `PUT /api/menus/:id`, `DELETE /api/menus/:id` | Admin |
| Order | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id` | Login (customer = miliknya, admin = semua) |
| Order | `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/payment-status` | Admin (status), sesuai aturan (payment) |
| Payment | `POST /api/payments/proof` | Login (customer pemilik order) |
| Payment | `GET /api/payments/pending`, `GET /api/payments/history` | Admin |

### 3.3.6 Alur Bisnis

**Pemesanan oleh customer**

1. Customer login, memilih menu, dan menambahkan ke keranjang.
2. Customer checkout: memilih tipe (dine-in/takeaway/delivery) dan metode bayar (cash/QRIS/transfer).
3. Sistem memvalidasi input (nomor meja untuk dine-in; nama, HP, alamat untuk delivery), menghitung ulang total di server, lalu menyimpan order + item dalam **satu transaksi** dengan status awal `waiting` dan pembayaran `unpaid`.
4. Header `Idempotency-Key` mencegah order ganda bila request terkirim dua kali.

**Pembayaran**

1. Order **cash**: admin menandai `paid` saat pembayaran diterima di kasir.
2. Order **QRIS/transfer**: customer mengirim URL bukti pembayaran → status pembayaran `pending`.
3. Admin memeriksa bukti: **setujui** → `paid` (tercatat di `payment_confirmations`), atau **tolak** → `rejected` (customer mengirim ulang bukti).

**Perjalanan status pesanan**

`waiting → processing → packed → ready` (dine-in/takeaway) atau `→ delivering` (delivery) `→ completed`, atau `cancelled`. Sistem menolak perpindahan yang melompati tahap dan menolak `completed` sebelum pembayaran `paid`.

## 3.4 Kebutuhan Non-Fungsional

### Kebutuhan Produk

| Aspek | Kebutuhan |
|---|---|
| Keamanan | Password disimpan sebagai hash bcrypt (cost 12); autentikasi JWT dengan secret minimal 32 karakter; rate-limit pada login/register; otorisasi berbasis peran (`admin`/`customer`) |
| Performa | Daftar pesanan/menu mendukung pagination; query terproteksi token; total harga selalu dihitung ulang di server |
| Keandalan | Pembuatan order dalam satu transaksi DB; idempotency mencegah duplikasi; validasi input di frontend dan backend |
| Usability | Bahasa antarmuka Bahasa Indonesia, tampilan mobile-friendly, pesan error yang jelas dalam Bahasa Indonesia |
| Maintainability | Kode terstruktur per modul (routes, controllers, middleware, config) dan teruji otomatis |

### Kebutuhan Organisasi

- Kode disimpan di **GitHub** dengan strategi branching `main` (rilis), `develop` (integrasi), `feature/*`, dan `fix/*`.
- Basis data di-deploy ke **Aiven** (MySQL cloud); website/frontend di-deploy ke **Vercel/Netlify**.
- Dokumentasi (SRS, ERD, diagram) disimpan bersama kode dalam repositori.

### Kebutuhan Eksternal

- Data pribadi pengguna terbatas pada nama, email, dan (untuk delivery) nama/HP/alamat penerima.
- Bukti pembayaran berupa URL gambar yang dikirim customer; tidak ada pemrosesan nomor kartu.
- Sistem membutuhkan koneksi internet (API & basis data cloud).

## 3.5 Batasan Sistem

| Aspek | Batasan |
|---|---|
| Teknologi | Frontend Flutter; backend Node.js + Express + TypeScript; basis data MySQL 8 |
| Platform | Android dan Web (Flutter); backend berjalan sebagai layanan HTTP (port `3000` secara lokal) |
| Pembayaran | **Belum ada payment gateway** — pembayaran non-cash memakai bukti transfer/QRIS yang diunggah customer lalu diverifikasi manual admin |
| Ruang lingkup bisnis | Satu kedai; belum ada inventaris stok, promo/voucher, rating, shift/karyawan terpisah, dan multi-cabang |
| Infrastruktur | Basis data Aiven (plan disesuaikan akun); butuh internet untuk mengakses API & database cloud |
| Keamanan akun admin | Password admin awal hanya untuk pengembangan; wajib diganti dengan password kuat sebelum production |

---

# BAB IV — DEVELOPMENT

## 4.1 Desain Sistem

### Use Case Diagram

Menjelaskan interaksi aktor (Customer dan Admin) dengan fitur-fitur sistem.

![Use Case Diagram](diagrams/03-Use-Case.png)

### Activity Diagram

Alur aktivitas utama sistem: login, pemesanan, pembayaran, verifikasi pembayaran, dan pengelolaan menu.

![Activity Diagram - Login](diagrams/04-Activity-Login.png)

![Activity Diagram - Pemesanan](diagrams/04-Activity-Pemesanan.png)

![Activity Diagram - Pembayaran](diagrams/04-Activity-Pembayaran.png)

![Activity Diagram - Verifikasi Pembayaran](diagrams/04-Activity-Verifikasi-Pembayaran.png)

![Activity Diagram - Pengelolaan Menu](diagrams/04-Activity-Pengelolaan-Menu.png)

### Class Diagram

Struktur class/komponen sistem. Backend tidak menggunakan ORM entity — logika dibagi ke routes, controllers, middleware, dan config, sedangkan frontend menggunakan class model, provider, dan service.

![Class Diagram](diagrams/02-Class-Diagram.png)

> File sumber diagram (`.drawio`) tersimpan di folder `documentation/diagrams/` dan dapat dibuka/diubah dengan draw.io.

## 4.2 Perancangan Database

### ERD

![ERD](diagrams/01-ERD.png)

### Table Schema

| Tabel | PK | FK | Keterangan |
|---|---|---|---|
| `users` | `id` | — | Akun admin/customer; `email` unik; password = hash bcrypt |
| `menus` | `id` | — | Master menu; `is_available` default 1 |
| `orders` | `id` | `user_id` → `users.id` | Header pesanan; tipe, metode & status pembayaran, status order |
| `order_items` | `id` | `order_id` → `orders.id`; `menu_id` → `menus.id` (ON DELETE SET NULL) | Item pesanan dengan snapshot `menu_name` & `price` |
| `payment_confirmations` | `id` | `order_id` → `orders.id`; `admin_id` → `users.id` | Audit verifikasi pembayaran oleh admin |
| `order_idempotency` | `idempotency_key` | `user_id` → `users.id`, `order_id` → `orders.id` (CASCADE) | Kunci anti-order-ganda |

Relasi lengkap (tipe data, nullability, enum, default) didokumentasikan pada `documentation/diagrams/05-Database-Schema.md` dan digambarkan pada `05-Database-Schema.drawio`. Sumber kebenaran skema adalah `database/schema.sql`; runtime juga menyinkronkan kolom delivery & tabel idempotency melalui `ensureApplicationSchema()` di `src/config/database.ts`.

## 4.3 Struktur Project

```
backend_seduhcoffe/
├── database/
│   └── schema.sql
├── documentation/
│   ├── SRS-Seduh-Coffee.md        <- dokumen ini
│   └── diagrams/                  <- ERD, Use Case, Activity, Class, Schema (.drawio/.png)
├── src/
│   ├── config/                    <- database.ts (pool MySQL), auth.ts
│   ├── controllers/               <- auth, menu, order, payment
│   ├── middleware/                <- auth.middleware (JWT), admin.middleware
│   ├── routes/                    <- auth.route, menu.route, order.route, payment.route
│   ├── scripts/seed-admin.ts      <- pembuatan akun admin awal
│   ├── tests/api.test.ts          <- pengujian API (blackbox)
│   ├── app.ts                     <- konfigurasi Express, CORS, rate-limit
│   └── server.ts                  <- entry point server
├── .env.example
└── package.json

frontendseduhcoffe/
├── lib/
│   ├── config/                    <- api_config.dart, app_theme.dart
│   ├── models/                    <- user.dart, menu.dart, order.dart
│   ├── providers/                 <- auth_provider.dart, cart_provider.dart
│   ├── services/                  <- api_client, auth_service, menu_service,
│   │                                order_service, payment_service, session_storage
│   ├── screens/
│   │   ├── auth/                  <- login_screen.dart
│   │   ├── customer/              <- beranda, detail menu, keranjang, checkout,
│   │   │                            pesanan, detail pesanan, akun
│   │   └── admin/                 <- dashboard, menu, form menu, pesanan, pembayaran
│   ├── widgets/                   <- menu_card, primary_button, status_badge, dll.
│   └── main.dart / app.dart
├── test/                          <- unit & widget test (termasuk skenario blackbox UI)
└── pubspec.yaml
```

Pengelolaan perubahan kode menggunakan branching GitHub: `main` untuk versi stabil/rilis, `develop` untuk integrasi, `feature/<nama-fitur>` untuk fitur baru, dan `fix/<nama-bug>` untuk perbaikan.

## 4.4 Quality Assurance (Blackbox Testing)

Pengujian dilakukan dengan metode **blackbox**: menguji perilaku aplikasi dari sisi masukan dan keluaran tanpa melihat kode internal. Pengujian dijalankan sebagai automated test — backend 32 pengujian API (`npm test`) dan frontend 41 pengujian widget/unit (`flutter test`) — seluruhnya **lolos**, ditambah pemeriksaan statis (`tsc --noEmit` bersih, `flutter analyze` *no issues*).

| ID | Skenario Pengujian | Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| QA-01 | Register dengan input tidak valid | Email/password kosong | Ditolak dengan pesan validasi | Sesuai harapan | Lolos |
| QA-02 | Login dengan kredensial valid | Email & password benar | Mendapat token JWT, masuk ke beranda sesuai role | Sesuai harapan | Lolos |
| QA-03 | Login dengan password salah | Email benar, password salah | Pesan "Email atau password salah" | Sesuai harapan | Lolos |
| QA-04 | Akses endpoint terproteksi tanpa token | Request order tanpa token | HTTP 401 | Sesuai harapan | Lolos |
| QA-05 | Melihat daftar menu | Buka beranda customer | Menu tampil; pencarian & filter kategori bekerja | Sesuai harapan | Lolos |
| QA-06 | Admin menambah menu baru | Isi form menu lengkap | Menu baru muncul di daftar | Sesuai harapan | Lolos |
| QA-07 | Admin mengubah menu & menandai habis | Edit harga & matikan ketersediaan | Harga berubah, status "Habis" | Sesuai harapan | Lolos |
| QA-08 | Admin menghapus menu | Tap hapus + konfirmasi | Dialog konfirmasi muncul, menu terhapus | Sesuai harapan | Lolos |
| QA-09 | Customer menolak hak admin | Customer ubah status order | Ditolak (403, khusus admin) | Sesuai harapan | Lolos |
| QA-10 | Checkout dine-in tanpa nomor meja | Submit form kosong | Pesan "Nomor meja wajib diisi" | Sesuai harapan | Lolos |
| QA-11 | Checkout dine-in sukses | Nomor meja terisi | Order dibuat, dialog "Pesanan masuk!", keranjang kosong | Sesuai harapan | Lolos |
| QA-12 | Checkout delivery tidak lengkap | Field penerima kosong | Pesan validasi nama/HP/alamat | Sesuai harapan | Lolos |
| QA-13 | Checkout delivery sukses | Data penerima lengkap | Order delivery dengan alamat tersimpan | Sesuai harapan | Lolos |
| QA-14 | Mencegah order ganda (idempotency) | Kirim `Idempotency-Key` yang sama 2× | Order yang sama dikembalikan, tidak dobel | Sesuai harapan | Lolos |
| QA-15 | Upload bukti pembayaran non-cash | URL bukti valid | Status pembayaran menjadi `pending` | Sesuai harapan | Lolos |
| QA-16 | Upload bukti pada order cancelled | Order batal | Ditolak | Sesuai harapan | Lolos |
| QA-17 | Admin menyetujui pembayaran pending | Tap Setujui + konfirmasi | Status `paid`, pembayaran hilang dari daftar pending | Sesuai harapan | Lolos |
| QA-18 | Admin menolak pembayaran | Tap Tolak | Status `rejected`, muncul di riwayat dengan status ditolak | Sesuai harapan | Lolos |
| QA-19 | Order cash ditandai paid admin | Tanpa bukti | Status `paid` | Sesuai harapan | Lolos |
| QA-20 | Transisi status tidak valid | `waiting` langsung `completed` | Ditolak | Sesuai harapan | Lolos |
| QA-21 | Selesaikan order sebelum dibayar | Completed saat unpaid | Ditolak | Sesuai harapan | Lolos |
| QA-22 | Alur status sampai selesai | processing → packed → ready → completed (dine-in/takeaway), delivering (delivery) | Status bergerak sesuai tahap | Sesuai harapan | Lolos |
| QA-23 | Login berulang salah (rate limit) | Percobaan login berkali-kali | Dibatasi (429) | Sesuai harapan | Lolos |
| QA-24 | Navigasi bawah admin/customer | Tap tab Pembayaran/Pesanan/Akun | Tab tujuan terbuka sesuai role | Sesuai harapan | Lolos |

## 4.5 Deployment

### Deployment Database ke Aiven

1. Buat akun & project di Aiven, lalu buat service **Aiven for MySQL** (MySQL 8.4).
2. Jalankan (*power on*) service sampai status **Running**, lalu salin *Connection information* (host `*.aivencloud.com`, port, user `avnadmin`).
3. Unduh **CA certificate** dari console Aiven (dipakai DBeaver untuk koneksi SSL `REQUIRED`).
4. Isi kredensial ke `.env` backend (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=seduh_coffee`) — nilai contoh tersedia di `.env.example`.
5. Jalankan `database/schema.sql` (membuat database `seduh_coffee` + 6 tabel) melalui DBeaver/SQL editor pada koneksi Aiven.
6. Buat akun admin awal: `npm run seed:admin` (menggunakan `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` dari `.env`).

Status: **database sudah ter-deploy di Aiven** dan terverifikasi terhubung dari backend (`SELECT`/`SHOW TABLES` berhasil, 6 tabel terbentuk).

### Deployment Website ke Vercel / Netlify

1. Build frontend untuk web: `flutter build web --release` (menghasilkan folder `build/web`).
2. Deploy folder tersebut ke **Netlify** (drag & drop / Git integration) atau **Vercel**.
3. Atur URL API backend pada konfigurasi frontend (`lib/config/api_config.dart`) agar menunjuk ke alamat backend publik.
4. Atur `CORS_ORIGINS` di `.env` backend berisi origin website (mis. `https://<domain-deploy>.netlify.app`) agar browser mengizinkan akses API.
5. Deploy backend (Node.js/Express) ke layanan hosting Node, lalu verifikasi login & pembuatan order dari website yang ter-deploy.

Status: basis data telah live di Aiven dan backend telah ter-deploy ke Vercel (Production Ready, terverifikasi melalui `GET /` dan `GET /api/menus`). Deployment frontend web (Flutter Web) ke Netlify/Vercel dilakukan dari folder `frontendseduhcoffe/` dengan build statis `flutter build web --release` dan env `SEDUH_API_URL` menunjuk ke URL backend Vercel.

---

# BAB V — PENUTUP

## 5.1 Kesimpulan

SRS ini merancang sistem **Seduh Coffee**, aplikasi pemesanan kopi dengan dua aktor (customer dan admin) yang dibangun dengan metode **Agile**. Sistem mencakup autentikasi JWT, pengelolaan menu, keranjang, checkout tiga tipe (dine-in, takeaway, delivery), pembayaran cash/QRIS/transfer berbasis bukti dengan verifikasi admin, serta alur status pesanan yang terkendali dan aman dari order ganda. Backend Node.js/Express terhubung ke MySQL di **Aiven** sebagai basis data cloud. Seluruh kebutuhan fungsional telah diimplementasikan dan terbukti lewat pengujian blackbox (32 test API backend dan 41 test frontend lolos, analisis statis bersih), sehingga sistem siap dikembangkan lebih lanjut menuju deployment website (Vercel/Netlify) dan integrasi payment gateway.

## 5.2 Lampiran

1. **Diagram (sumber `.drawio` + `.png`)** — folder `documentation/diagrams/`:
   - `01-ERD.drawio` / `01-ERD.png` — Entity Relationship Diagram
   - `02-Class-Diagram.drawio` / `02-Class-Diagram.png` — Class/Component Diagram
   - `03-Use-Case.drawio` / `03-Use-Case.png` — Use Case Diagram
   - `04-Activity-Diagram.drawio` — Activity Diagram (Login, Pemesanan, Pembayaran, Verifikasi Pembayaran, Pengelolaan Menu)
   - `05-Database-Schema.drawio` / `05-Database-Schema.md` — Skema database lengkap
2. **Screenshot UI/UX**: *(lampirkan screenshot halaman login, beranda customer, checkout, dashboard admin, verifikasi pembayaran)*
3. **Tautan Repository GitHub**: https://github.com/ElHAKIM-2010/seduh-coffee (monorepo: folder `backend_seduhcoffe/` dan `frontendseduhcoffe/`; branch `main` dan `develop`)
4. **Tautan Deployment Backend (Vercel)**: https://backendseduhcoffe.vercel.app — Production Ready, terverifikasi (`GET /` dan `GET /api/menus` merespons dari database Aiven). Deployment frontend web (Flutter Web statis ke Netlify/Vercel) menyusul.
5. **Bukti Pengujian**: ringkasan hasil `npm test` (32 lolos), `flutter test` (41 lolos), `flutter analyze` (no issues), `tsc --noEmit` (bersih).

---
*Dokumen SRS Seduh Coffee — disusun berdasarkan implementasi aktual pada backend (`src/`, `database/schema.sql`) dan frontend (`lib/`) per Desember 2026.*
