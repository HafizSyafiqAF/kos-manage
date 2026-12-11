# KosManage — Sistem Informasi Manajemen Kos Berbasis Web

> **Capstone Project — S1 Informatika Semester 7**  
> Sistem Informasi Manajemen Kos Modern, Terintegrasi, dan Terstruktur untuk Membantu Pengelola Kos Mengelola Kamar, Data Penghuni, Masa Sewa, Tagihan, Verifikasi Pembayaran Manual, Laporan Kerusakan Fasilitas, Rekap Pendapatan Sah, serta Notifikasi Otomatis WhatsApp ke Admin.

---

## 📑 Daftar Isi

- [1. Gambaran Umum & Masalah Bisnis](#1-gambaran-umum--masalah-bisnis)
- [2. Fitur Utama](#2-fitur-utama)
- [3. Arsitektur & Diagram Database (ERD)](#3-arsitektur--diagram-database-erd)
- [4. Teknologi yang Digunakan](#4-teknologi-yang-digunakan)
- [5. Struktur Direktori Proyek](#5-struktur-direktori-proyek)
- [6. Akun Demo untuk Pengujian](#6-akun-demo-untuk-pengujian)
- [7. Panduan Instalasi & Menjalankan Aplikasi](#7-panduan-instalasi--menjalankan-aplikasi)
- [8. Konfigurasi Environment (.env)](#8-konfigurasi-environment-env)
- [9. Integrasi WhatsApp Business Platform Cloud API](#9-integrasi-whatsapp-business-platform-cloud-api)
- [10. Panduan Migrasi ke PostgreSQL](#10-panduan-migrasi-ke-postgresql)
- [11. Spesifikasi Endpoint REST API](#11-spesifikasi-endpoint-rest-api)
- [12. Pengujian Sistem (Automated Tests)](#12-pengujian-sistem-automated-tests)

---

## 1. Gambaran Umum & Masalah Bisnis

Pengelolaan bisnis kos seringkali menghadapi kendala:
1. **Pencatatan manual:** Status ketersediaan kamar yang tercecer dan rentan bentrok alokasi.
2. **Keterlambatan pembayaran sewa:** Pengelola kesulitan mendeteksi penghuni yang telah melewati tanggal jatuh tempo.
3. **Pemberitahuan manual transfer:** Penghuni mengirim struk transfer via chat personal WhatsApp yang sering tenggelam atau tercecer.
4. **Audit keuangan yang tidak akurat:** Belum adanya sistem verifikasi sah sebelum mencatat penerimaan ke dalam kas pendapatan.
5. **Penanganan kerusakan fasilitas yang lambat:** Komplain penghuni sering terlupa tanpa riwayat penanganan teknisi.

**KosManage** hadir sebagai solusi berbasis web terintegrasi dengan **Role-Based Access Control (RBAC)** untuk **Pengelola (Admin)** dan **Penghuni (Tenant)**.

---

## 2. Fitur Utama

### A. Pengelola Kos (Admin)
- **Dashboard Operasional Real-Time:** Ringkasan statistik (Kamar terisi/tersedia/perbaikan, penghuni aktif, tagihan tertunggak, pembayaran menunggu verifikasi, pendapatan terverifikasi bulan berjalan) serta grafik tren pendapatan 6 bulan terakhir menggunakan Recharts.
- **Manajemen Kamar:** Tampilan Grid Card & Tabel interaktif, filter status, tipe kamar, pengurutan harga, serta proteksi penghapusan kamar yang sedang ditempati.
- **Data Penghuni & Masa Sewa:** Registrasi penghuni, alokasi kamar tersedia, pelacakan tanggal mulai & akhir sewa, riwayat sewa (`RoomOccupancy`), dan pelepasan kamar otomatis saat masa sewa selesai.
- **Manajemen Tagihan Sewa:** Penerbitan tagihan sewa bulanan, pencegahan tagihan ganda untuk periode yang sama, serta otomatisasi status `TERLAMBAT` saat tanggal jatuh tempo terlewati tanpa mengubah tagihan yang sudah `LUNAS`.
- **Verifikasi Pembayaran & Bukti Transfer:** Pratinjau struk transfer (JPG/PNG/PDF), tombol verifikasi sah `LUNAS` (masuk ke rekap pendapatan), tombol tolak dengan input alasan penolakan wajib, serta log audit verifikasi.
- **Pusat Notifikasi Internal:** Notifikasi in-app realtime dengan counter belum dibaca saat ada bukti pembayaran baru atau laporan kerusakan.
- **Kuitansi Digital Resmi:** Otomatisasi penerbitan nomor kuitansi (`KWT-YYYYMM-XXXX`) dengan konversi nominal terbilang dalam bahasa Indonesia dan tombol cetak (`window.print()`).
- **Notifikasi WhatsApp Admin Otomatis:** Integrasi Meta WhatsApp Cloud API resmi saat penghuni mengunggah bukti pembayaran, dilengkapi mode demo/simulasi transparan dan tombol retry.
- **System Scheduler Otomatis (Cron Worker 08:00 WIB):** Otomatisasi generate tagihan bulanan sesuai siklus kontrak aktif serta pengiriman pengingat WhatsApp H-3 dan H-0 sebelum jatuh tempo.
- **Laporan Kerusakan Fasilitas:** Peninjauan komplain fasilitas, foto kerusakan, pembaruan status (`BARU`, `DIPROSES`, `SELESAI`, `DITOLAK`), dan catatan tindak lanjut teknisi.
- **Rekap & Analisis Pendapatan:** Filter rentang tanggal, filter kamar, grafik distribusi pendapatan kamar, dan fitur **Ekspor CSV**. Pendapatan **hanya** dihitung dari pembayaran yang telah berstatus `LUNAS`.

### B. Penghuni Kos (Tenant)
- **Dashboard Personal:** Sapaan nama penghuni, rincian kamar yang ditempati, masa sewa, ringkasan tagihan aktif dengan indikator jatuh tempo, riwayat pembayaran, dan laporan fasilitas.
- **Instruksi Transfer Bank Manual:** Nomor rekening resmi pengelola (BCA & Mandiri) dengan tombol salin 1-klik.
- **Unggah Bukti Transfer Aman:** Validasi MIME type (JPG/PNG/PDF), batas maksimal 5 MB, penamaan file terenkripsi secara acak di server, dan pencegahan unggahan ganda saat bukti sedang ditinjau.
- **Kuitansi Digital Mandiri:** Akses dan cetak kuitansi digital untuk setiap tagihan yang telah disahkan `LUNAS`.
- **Pelaporan Kerusakan Fasilitas:** Formulir komplain kamar (kategori AC, Kelistrikan, Air/Saluran, Mebel, WiFi, Lainnya) dengan unggah foto bukti kendala.
- **Informasi Kamar & Tata Tertib:** Rincian fasilitas kamar dan peraturan tata tertib kenyamanan kos.

### C. Calon Penyewa (Publik)
- **Katalog Kamar Terbuka (`/catalog`):** Calon penyewa dapat meninjau ketersediaan kamar secara real-time, foto unit, fasilitas, dan harga sewa bulanan tanpa memperoleh akses ke data privat penghuni kos.
- **Kontak Pengelola Langsung:** Tombol tanya ketersediaan langsung ke WhatsApp pengelola kos.

---

## 3. Arsitektur & Diagram Database (ERD)

Aplikasi dibangun menggunakan arsitektur modular berlapis:
- **Presentation Layer (Frontend):** React 18, Vite, Tailwind CSS, Lucide React, Recharts.
- **API & Controller Layer (Backend):** Express.js, TypeScript.
- **Service Layer:** Business rules, payment verification state machine, WhatsApp dispatcher.
- **Data Access Layer:** Prisma ORM.

### Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    User ||--o| Tenant : "memiliki profil"
    User ||--o{ Payment : "memverifikasi (Admin)"
    User ||--o{ Notification : "menerima"
    User ||--o{ AuditLog : "mencatat aktivitas"
    
    Room ||--o{ Tenant : "ditempati oleh"
    Room ||--o{ RoomOccupancy : "riwayat masa sewa"
    Room ||--o{ Invoice : "objek tagihan"
    Room ||--o{ DamageReport : "lokasi kerusakan"

    Tenant ||--o{ RoomOccupancy : "memiliki riwayat"
    Tenant ||--o{ Invoice : "menerima tagihan"
    Tenant ||--o{ DamageReport : "mengajukan komplain"

    Invoice ||--o{ Payment : "memiliki pembayaran"

    Payment ||--o{ PaymentVerificationLog : "audit status verifikasi"
    Payment ||--o{ NotificationDeliveryLog : "riwayat pengiriman notifikasi"

    DamageReport ||--o{ DamageReportUpdate : "tindak lanjut admin"
```

---

## 4. Teknologi yang Digunakan

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite | Single Page Application cepat & modern |
| **Language** | TypeScript | Type safety pada frontend dan backend |
| **Styling** | Tailwind CSS | Curated Dark Dashboard Palette (#090D16, #0F172A) |
| **Icons** | Lucide React | Ikon antarmuka profesional & konsisten |
| **Routing** | React Router DOM v6 | Protected routing berbasis peran (RBAC) |
| **Charts** | Recharts | Visualisasi tren pendapatan dan okupansi |
| **Backend Server** | Node.js + Express.js | REST API modular dengan TypeScript |
| **Database ORM** | Prisma ORM | Relational mapping, migrations, dan client generator |
| **Database** | SQLite (Dev) / PostgreSQL (Prod) | Zero-setup local testing dengan skema siap PostgreSQL |
| **Authentication** | JWT (JSON Web Token) + BcryptJS | Enkripsi kata sandi dan token stateless aman |
| **File Handling** | Multer | Validasi MIME type, ukuran 5MB, random filename |
| **WhatsApp Provider** | Meta WhatsApp Business Cloud API | Integrasi resmi Meta Graph API v20.0 |
| **Testing** | Vitest + Supertest | Unit & integration testing endpoint dan logic |

---

## 5. Struktur Direktori Proyek

```
kostmanage/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma              # Prisma schema aktif (SQLite dev out-of-the-box)
│   │   ├── schema.postgresql.prisma   # Prisma schema produksi (PostgreSQL & Native Enums)
│   │   ├── seed.ts                    # Script seeding data demo lengkap & realistis
│   │   └── dev.db                     # Database SQLite terisi
│   ├── src/
│   │   ├── config/index.ts            # Typed environment variables
│   │   ├── controllers/               # Auth, Room, Tenant, Invoice, Payment, Damage, Report
│   │   ├── middleware/                # JWT Auth, Role Guard, Multer Secure Upload
│   │   ├── routes/                    # REST API routes
│   │   ├── services/                  # Business logic (WhatsApp, Payment Verification, Report)
│   │   ├── types/                     # Domain enums & interfaces
│   │   ├── utils/                     # Format Rupiah, format tanggal Jakarta, response helper
│   │   ├── app.ts                     # Express app setup
│   │   └── server.ts                  # Server entry point (Port 5001)
│   ├── uploads/
│   │   ├── receipts/                  # Bukti transfer (akses aman terproteksi)
│   │   └── damage/                    # Foto kerusakan fasilitas
│   ├── src/__tests__/                 # Automated integration test suite
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/                # Sidebar, Topbar, StatCard, StatusBadge, Modal, Toast
│   │   ├── context/                   # AuthContext, ToastContext
│   │   ├── layouts/                   # AdminLayout, TenantLayout
│   │   ├── pages/
│   │   │   ├── auth/LoginPage.tsx
│   │   │   ├── admin/                 # Dashboard, Rooms, Tenants, Invoices, Payments, Reports
│   │   │   └── tenant/                # Dashboard, Invoices/Upload, DamageReports, MyRoom
│   │   ├── services/api.ts            # Fetch wrapper dengan JWT Authorization Bearer
│   │   ├── types/index.ts             # Frontend TypeScript interfaces
│   │   ├── App.tsx                    # Route definitions & guards
│   │   ├── main.tsx
│   │   └── index.css                  # Custom styling & scrollbars
│   ├── index.html
│   ├── vite.config.ts                 # Proxy /api ke port 5001
│   ├── tailwind.config.js             # Palet warna dark dashboard
│   └── package.json
├── package.json                       # Root script orchestrator (concurrent dev & build)
├── .env.example                       # Dokumentasi konfigurasi environment
└── README.md                          # Dokumentasi lengkap proyek
```

---

## 6. Akun Demo untuk Pengujian

Aplikasi telah dilengkapi tombol **1-Klik Demo Fill** pada halaman login (`/login`):

| Peran (Role) | Email | Password | Akses & Kemampuan |
| :--- | :--- | :--- | :--- |
| **Admin (Pengelola)** | `admin@kosmanage.com` | `admin123` | Akses penuh dashboard, kamar, penghuni, tagihan, verifikasi pembayaran, laporan kerusakan, dan rekap pendapatan. |
| **Penghuni 1 (Budi)** | `budi@gmail.com` | `penghuni123` | Penghuni Kamar A101. Memiliki bukti transfer menunggu verifikasi & laporan kerusakan AC. |
| **Penghuni 2 (Siti)** | `siti@gmail.com` | `penghuni123` | Penghuni Kamar A102. Memiliki tagihan baru untuk mencoba fitur upload struk transfer. |
| **Penghuni 3 (Dimas)** | `dimas@gmail.com` | `penghuni123` | Penghuni Kamar B201. Menampilkan contoh bukti pembayaran yang ditolak oleh admin. |
| **Penghuni 4 (Anisa)** | `anisa@gmail.com` | `penghuni123` | Penghuni Kamar C301 (VIP). Semua tagihan lunas terverifikasi. |

---

## 7. Panduan Instalasi & Menjalankan Aplikasi

### Persyaratan Sistem
- **Node.js:** Versi 18 ke atas (Direkomendasikan Node.js v20 atau v24 LTS).
- **npm:** Versi 9 ke atas.

### Langkah Menjalankan

1. **Clone atau buka repository:**
   ```bash
   cd kostmanage
   ```

2. **Pasang dependency seluruh proyek (Root, Backend, Frontend):**
   ```bash
   npm run install:all
   ```

3. **Inisialisasi Database & Seeding Data Demo:**
   ```bash
   npm run seed
   ```
   *Perintah ini menjalankan `prisma db push` dan memasukkan data demo kamar, penghuni, tagihan, dan riwayat transaksi secara otomatis.*

4. **Jalankan Aplikasi (Backend + Frontend sekaligus):**
   ```bash
   npm run dev
   ```
   - Frontend akan aktif di: **`http://localhost:5173`**
   - Backend API akan aktif di: **`http://localhost:5001`**

5. **Buka browser ke `http://localhost:5173`** dan klik tombol **Admin Demo** atau **Penghuni Demo** untuk langsung masuk.

---

## 8. Konfigurasi Environment (.env)

File konfigurasi server terdapat pada `backend/.env`. Contoh konfigurasi lengkap:

```env
# Server
PORT=5001
NODE_ENV=development

# Database (Default SQLite untuk kemudahan pengujian instan)
DATABASE_URL="file:./dev.db"

# Keamanan JWT
JWT_SECRET="kosmanage_jwt_super_secret_capstone_2026"
JWT_EXPIRES_IN="7d"

# File Upload & Client URL
UPLOAD_DIR="./uploads"
CLIENT_URL="http://localhost:5173"

# Meta WhatsApp Business Platform Cloud API
# Biarkan false jika belum memiliki Meta Cloud API token.
# Sistem akan otomatis beralih ke Mode Simulasi / Demo secara transparan.
WHATSAPP_ENABLED=false
WHATSAPP_ACCESS_TOKEN=""
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_ADMIN_NUMBER="6281234567890"
WHATSAPP_API_VERSION="v20.0"
WHATSAPP_TEMPLATE_NAME="kosmanage_payment_alert"
```

---

## 9. Integrasi WhatsApp Business Platform Cloud API

Aplikasi ini menggunakan integrasi resmi **WhatsApp Business Platform Cloud API (Meta Graph API)**.

### Alur Kerja Notifikasi:
1. Penghuni berhasil mengunggah bukti pembayaran via web KosManage.
2. Backend memvalidasi MIME type dan ukuran file (maksimal 5 MB).
3. Transaksi database menyimpan data pembayaran dan memperbarui status tagihan menjadi `MENUNGGU_VERIFIKASI`.
4. Backend memicu proses pengiriman WhatsApp ke nomor pengelola (`WHATSAPP_ADMIN_NUMBER`).
5. **Mode Demo (Default saat kredensial kosong):**
   - Notifikasi dicatat dengan status `SIMULATED`.
   - Log pesan dicetak ke terminal backend dan disimpan dalam tabel `NotificationDeliveryLog`.
   - Topbar menampilkan status *"WhatsApp: Mode Demo"*.
6. **Mode Live (Saat `WHATSAPP_ENABLED=true`):**
   - Mengirim request POST resmi ke `https://graph.facebook.com/v20.0/{PHONE_NUMBER_ID}/messages`.
   - Jika berhasil, disimpan dengan status `SENT` beserta ID pesan Meta (`wamid`).
   - Jika gagal (koneksi terputus/kuota habis), disimpan dengan status `FAILED`.
   - Admin dapat menekan tombol **Retry (Coba Ulang)** pada tabel verifikasi pembayaran dengan batas maksimal 3 kali percobaan.

### Template Pesan yang Dikirim:
```text
Halo Admin KosManage!

Ada bukti pembayaran baru yang perlu diverifikasi.

Penghuni: {nama_penghuni}
Kamar: {kode_kamar}
Kode Tagihan: {kode_tagihan}
Periode: {periode}
Nominal: {nominal_rupiah}
Waktu Upload: {waktu_jakarta_wib}
Status: Menunggu Verifikasi

Silakan buka dashboard KosManage untuk memeriksa bukti dan memverifikasi pembayaran.
```

---

## 10. Panduan Migrasi ke PostgreSQL

Jika ingin beralih ke PostgreSQL untuk lingkungan staging atau production:

1. Buat database PostgreSQL di server atau penyedia cloud (Supabase, Neon, AWS RDS).
2. Salin schema PostgreSQL yang sudah disediakan di `backend/prisma/schema.postgresql.prisma` ke `backend/prisma/schema.prisma`.
3. Ubah `DATABASE_URL` di `backend/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password_anda@localhost:5432/kosmanage?schema=public"
   ```
4. Jalankan migrasi dan seeding:
   ```bash
   npx prisma migrate dev --name init
   npm run seed
   ```

---

## 11. Spesifikasi Endpoint REST API

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Publik | Status server, koneksi database, dan mode WhatsApp |
| `POST` | `/api/auth/login` | Publik | Login pengguna & penerbitan token JWT |
| `GET` | `/api/auth/me` | Authenticated | Ambil profil pengguna yang sedang login |
| `GET` | `/api/rooms` | Authenticated | Ambil daftar kamar dengan filter status & search |
| `POST` | `/api/rooms` | Admin | Tambah kamar baru |
| `PUT` | `/api/rooms/:id` | Admin | Perbarui data / status kamar |
| `DELETE`| `/api/rooms/:id` | Admin | Hapus kamar (proteksi kamar terisi) |
| `GET` | `/api/tenants` | Admin | Ambil daftar seluruh penghuni kos |
| `POST` | `/api/tenants` | Admin | Registrasi penghuni baru & alokasi kamar |
| `GET` | `/api/invoices` | Authenticated | Daftar tagihan (otomatis terisolasi untuk Tenant) |
| `POST` | `/api/invoices` | Admin | Terbitkan tagihan sewa bulanan baru |
| `POST` | `/api/payments/upload` | Tenant | Unggah struk bukti transfer manual |
| `GET` | `/api/payments/pending`| Admin | Daftar pembayaran menunggu verifikasi |
| `POST` | `/api/payments/:id/verify` | Admin | Sahkan pembayaran (`APPROVE`) atau Tolak (`REJECT`) |
| `GET` | `/api/payments/receipt/:id` | Auth (Hak Akses) | Akses file fisik bukti transfer secara aman |
| `POST` | `/api/payments/retry-whatsapp/:logId` | Admin | Coba ulang pengiriman WhatsApp yang gagal |
| `POST` | `/api/scheduler/run-now` | Admin | Pemicu manual siklus scheduler harian (08:00 WIB) |
| `GET` | `/api/scheduler/logs` | Admin | Riwayat eksekusi cron scheduler dan log status |
| `GET` | `/api/leases` *(SI-KOS Alias)* | Admin | Mengambil data sewa aktif & tanggal jatuh tempo |
| `POST` | `/api/leases` *(SI-KOS Alias)* | Admin | Registrasi kontrak sewa penghuni baru |
| `GET` | `/api/invoices/my-invoice` *(SI-KOS Alias)* | Tenant | Mengambil tagihan aktif penyewa |
| `POST` | `/api/invoices/:id/pay` *(SI-KOS Alias)* | Tenant | Mengunggah bukti pembayaran |
| `PUT` | `/api/invoices/:id/verify` *(SI-KOS Alias)*| Admin | Memvalidasi pembayaran lunas |
| `POST` | `/api/tickets` *(SI-KOS Alias)* | Tenant | Mengirim laporan kerusakan fasilitas |
| `GET` | `/api/damage-reports` | Authenticated | Daftar laporan kerusakan fasilitas |
| `POST` | `/api/damage-reports` | Tenant | Buat laporan kerusakan kamar baru |
| `PUT` | `/api/damage-reports/:id/status` | Admin | Perbarui status penanganan & catatan teknisi |
| `GET` | `/api/reports/dashboard` | Admin | Agregasi statistik operasional dashboard |
| `GET` | `/api/reports/revenue` | Admin | Rekap pendapatan sah dengan filter tanggal |
| `GET` | `/api/reports/revenue/export-csv` | Admin | Unduh laporan pendapatan dalam format CSV |

---

## 12. Pengujian Sistem (Automated Tests)

Proyek ini telah dilengkapi dengan rangkaian automated test suite menggunakan **Vitest** dan **Supertest** untuk memastikan keandalan logika bisnis utama.

Jalankan pengujian backend:
```bash
npm test
```

### Skenario Uji yang Terpenuhi:
1. **Health Check:** Memvalidasi status `UP`, koneksi DB, dan metadata WhatsApp.
2. **Autentikasi & RBAC:** Memastikan password salah ditolak dan Tenant dilarang mengakses endpoint operasional Admin (HTTP 403).
3. **Integritas Kamar:** Mencegah pembuatan nomor kamar ganda.
4. **Isolasi Data Penghuni:** Memastikan Tenant hanya dapat melihat tagihan miliknya sendiri.
5. **State Machine Pembayaran:** Memastikan penolakan pembayaran wajib menyertakan alasan dan pembayaran yang sudah disahkan tidak dapat diverifikasi ganda secara tidak konsisten.

---

*KosManage &copy; 2026 &mdash; Capstone Project Mahasiswa S1 Informatika.*
