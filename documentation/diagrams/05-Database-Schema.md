# Skema Database - Seduh Coffee

Dokumentasi ini disusun berdasarkan `database/schema.sql` dan sinkronisasi skema runtime pada `src/config/database.ts` (fungsi `ensureApplicationSchema()` / `ensureOrderDeliverySchema()`).

## Ringkasan Tabel
- `users` - akun pengguna (admin/customer)
- `menus` - master data menu
- `orders` - header pesanan
- `order_items` - detail item pesanan
- `payment_confirmations` - riwayat verifikasi pembayaran oleh admin
- `order_idempotency` - kunci idempotensi pembuatan order

## 1. Tabel `users`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | users | id | int | PK | - | NO | ID unik pengguna (AUTO_INCREMENT) |
| 2 | users | name | varchar(100) | - | - | NO | Nama pengguna |
| 3 | users | email | varchar(150) | - | - | NO | Email login, unik |
| 4 | users | password | varchar(255) | - | - | NO | Hash password (bcrypt) |
| 5 | users | role | enum('admin','customer') | - | - | YES (default 'customer') | Peran pengguna untuk otorisasi |
| 6 | users | created_at | timestamp | - | - | YES (default CURRENT_TIMESTAMP) | Waktu pembuatan akun |

## 2. Tabel `menus`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | menus | id | int | PK | - | NO | ID unik menu (AUTO_INCREMENT) |
| 2 | menus | name | varchar(150) | - | - | NO | Nama menu |
| 3 | menus | description | text | - | - | YES | Deskripsi menu |
| 4 | menus | price | decimal(12,2) | - | - | NO | Harga menu |
| 5 | menus | image_url | text | - | - | YES | URL gambar menu |
| 6 | menus | category | varchar(100) | - | - | YES | Kategori menu |
| 7 | menus | is_available | tinyint(1) | - | - | YES (default 1) | Status ketersediaan menu (1=tersedia) |
| 8 | menus | created_at | timestamp | - | - | YES (default CURRENT_TIMESTAMP) | Waktu pembuatan data menu |

## 3. Tabel `orders`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | orders | id | int | PK | - | NO | ID unik pesanan (AUTO_INCREMENT) |
| 2 | orders | user_id | int | - | FK -> users.id | NO | Pemilik/pemesan |
| 3 | orders | order_type | enum('dine_in','takeaway','delivery') | - | - | NO | Tipe pesanan |
| 4 | orders | table_number | varchar(20) | - | - | YES | Nomor meja (wajib saat dine_in) |
| 5 | orders | recipient_name | varchar(100) | - | - | YES | Nama penerima (wajib saat delivery) |
| 6 | orders | recipient_phone | varchar(30) | - | - | YES | Nomor HP penerima (wajib saat delivery) |
| 7 | orders | delivery_address | text | - | - | YES | Alamat pengiriman (wajib saat delivery) |
| 8 | orders | total_price | decimal(12,2) | - | - | NO | Total harga pesanan (hasil kalkulasi server) |
| 9 | orders | payment_method | enum('cash','qris','transfer') | - | - | NO | Metode pembayaran |
| 10 | orders | payment_status | enum('unpaid','pending','paid','rejected') | - | - | YES (default 'unpaid') | Status pembayaran |
| 11 | orders | payment_proof_url | text | - | - | YES | URL bukti pembayaran (non-cash) |
| 12 | orders | order_status | enum('waiting','processing','packed','ready','delivering','completed','cancelled') | - | - | YES (default 'waiting') | Status proses pesanan |
| 13 | orders | notes | text | - | - | YES | Catatan pesanan |
| 14 | orders | created_at | timestamp | - | - | YES (default CURRENT_TIMESTAMP) | Waktu pesanan dibuat |

## 4. Tabel `order_items`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | order_items | id | int | PK | - | NO | ID unik item pesanan (AUTO_INCREMENT) |
| 2 | order_items | order_id | int | - | FK -> orders.id | NO | Referensi ke pesanan |
| 3 | order_items | menu_id | int | - | FK -> menus.id (ON DELETE SET NULL) | YES | Referensi menu (bisa null jika menu dihapus) |
| 4 | order_items | menu_name | varchar(150) | - | - | NO | Snapshot nama menu saat order dibuat |
| 5 | order_items | quantity | int | - | - | NO | Jumlah item |
| 6 | order_items | price | decimal(12,2) | - | - | NO | Snapshot harga satuan saat order dibuat |
| 7 | order_items | subtotal | decimal(12,2) | - | - | NO | Subtotal item (price * quantity) |

## 5. Tabel `payment_confirmations`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | payment_confirmations | id | int | PK | - | NO | ID unik konfirmasi (AUTO_INCREMENT) |
| 2 | payment_confirmations | order_id | int | - | FK -> orders.id | NO | Pesanan yang diverifikasi |
| 3 | payment_confirmations | admin_id | int | - | FK -> users.id | NO | Admin yang melakukan verifikasi |
| 4 | payment_confirmations | proof_url | text | - | - | YES | URL bukti pembayaran yang diverifikasi |
| 5 | payment_confirmations | verification_status | enum('pending','approved','rejected') | - | - | YES (default 'pending') | Hasil verifikasi admin |
| 6 | payment_confirmations | verified_at | timestamp | - | - | YES | Waktu verifikasi |
| 7 | payment_confirmations | created_at | timestamp | - | - | YES (default CURRENT_TIMESTAMP) | Waktu record dibuat |

## 6. Tabel `order_idempotency`
| No | Nama Tabel | Nama Kolom | Tipe Data | Primary Key | Foreign Key | Nullable | Keterangan |
|---:|---|---|---|:---:|:---:|:---:|---|
| 1 | order_idempotency | idempotency_key | varchar(128) | PK | - | NO | Kunci idempotensi dari header `Idempotency-Key` |
| 2 | order_idempotency | user_id | int | - | FK -> users.id (ON DELETE CASCADE) | NO | Pemilik kunci/request order |
| 3 | order_idempotency | order_id | int | - | FK -> orders.id (ON DELETE CASCADE) | YES | Order yang dihasilkan (null saat sedang diproses) |
| 4 | order_idempotency | created_at | timestamp | - | - | YES (default CURRENT_TIMESTAMP) | Waktu kunci dibuat |

## Catatan Relasi
- `users (1) -> (N) orders` melalui `orders.user_id`
- `orders (1) -> (N) order_items` melalui `order_items.order_id`
- `menus (1) -> (N) order_items` melalui `order_items.menu_id` (opsional, `ON DELETE SET NULL`, snapshot nama/harga tetap di `order_items`)
- `orders (1) -> (N) payment_confirmations` melalui `payment_confirmations.order_id`
- `users (1/admin) -> (N) payment_confirmations` melalui `payment_confirmations.admin_id`
- `users (1) -> (N) order_idempotency` melalui `order_idempotency.user_id`
- `orders (1) -> (0..1/N record key)` melalui `order_idempotency.order_id` (secara implementasi key unik; relasi FK mengizinkan referensi order)

## Catatan Keterbatasan / Sinkronisasi
- `database/schema.sql` adalah sumber skema utama.
- `src/config/database.ts` menambah kolom delivery/order status enum secara defensif (`ensureOrderDeliverySchema`) dan membuat tabel `order_idempotency` jika belum ada (`ensureApplicationSchema`) untuk kompatibilitas database lama.
- Tidak ditemukan migration framework terpisah; sinkronisasi skema dilakukan saat server start.
