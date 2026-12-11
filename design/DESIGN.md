# Design System: KosManage — Warm Architectural Hospitality

> Single source of truth untuk generasi desain layar **KosManage** (Sistem Informasi Manajemen Kos) di **Google Stitch** ([labs.google/stitch](https://labs.google/stitch)) dan handoff ke Figma / React + Tailwind.

---

## 1. Visual Theme & Atmosphere

**KosManage** dirancang dengan bahasa visual **Warm Architectural Hospitality** — tenang, terawat, hangat, dan mudah dipercaya, seperti perpaduan etalase hunian modern bergaya **Airbnb × arsitektur Nordic/Jepang** di halaman publik, yang bertransformasi mulus menjadi ruang kerja finansial-operasional yang jernih di Dashboard Pengelola dan Portal Penghuni.

Alih-alih tampil dingin dengan mode gelap biru-ungu khas template AI, seluruh permukaan hidup di atas kanvas kertas hangat (*Warm Alabaster*), dipisahkan oleh garis *hairline* tipis alih-alih bayangan berat, dengan **satu warna aksen tunggal** (*Deep Terracotta*) yang membumi dan sarat nuansa arsitektur hunian.

### Taste Spectrum Calibration
- **Katalog Publik (`/katalog`) & Login (`/login`):**
  - **Density:** `4 / 10` (*Airy Editorial Balanced* — ruang napas lega, foto hunian menjadi bintang utama)
  - **Variance:** `7 / 10` (*Offset Asymmetric* — hero split asimetris, tidak simetris-tengah generik)
  - **Motion:** `5 / 10` (*Fluid & Calm* — transisi halus dengan fisika pegas lembut)
- **Dashboard Admin (`/admin/*`) & Portal Penghuni (`/tenant/*`):**
  - **Density:** `6 / 10` (*Daily Operational Balanced* — nyaman dipindai seharian, angka finansial terbaca seketika)
  - **Variance:** `4 / 10` (*Structured Asymmetric Grid* — rasio 2:1 antara tren utama dan antrean aksi)
  - **Motion:** `4 / 10` (*Snappy & Purposeful* — umpan balik mikro taktil tanpa distraksi)

---

## 2. Color Palette & Roles

Gunakan **satu keluarga warna netral hangat** di seluruh produk. Jangan pernah mencampur abu-abu dingin (*cool slate/blue-gray*) dengan permukaan krem/hangat.

### Surface & Structural Neutrals
- **Warm Alabaster** (`#F7F5F0`) — Kanvas latar utama seluruh halaman (Katalog Publik, Login panel kanan, area konten Dashboard Admin & Penghuni).
- **Warm Linen** (`#F2EFE9`) — Permukaan sekunder untuk Sidebar navigasi, header tabel ringan, dan tag fasilitas netral.
- **Crisp Ivory** (`#FFFFFF`) — Permukaan kartu utama, panel grafik, kolom input, dropdown, dan modal.
- **Sand Hairline** (`#E6E2D8`) — Garis pemisah struktural `1px` untuk kartu, sidebar, topbar, dan pembatas baris daftar.
- **Warm Stone Border** (`#D6D0C4`) — Border elemen interaktif (input, tombol sekunder) pada kondisi default dan hover.

### Ink & Typography Hierarchy
- **Deep Espresso Charcoal** (`#1C1917`) — Teks utama, judul halaman, nominal Rupiah, dan nomor kamar. *(Dilarang menggunakan hitam murni `#000000`.)*
- **Warm Umber** (`#44403C`) — Teks isi paragraf, sel tabel, dan label navigasi non-aktif.
- **Warm Stone** (`#6B655E`) — Subjudul, metadata, label KPI, keterangan waktu, dan ikon garis monokrom.
- **Muted Clay Gray** (`#9A938A`) — Placeholder input, ikon non-aktif, dan teks status tidak aktif.

### Single Brand Accent (Saturation < 60%)
- **Deep Terracotta** (`#B85A3A`) — **Satu-satunya aksen merek utama** untuk tombol CTA primer, indikator menu aktif, garis grafik pendapatan utama, link aksi penting, dan focus ring.
- **Burnished Terracotta** (`#9E4A2E`) — Status hover/active untuk tombol primer.
- **Soft Terracotta Tint** (`#F7EAE5`) — Latar belakang lembut untuk item navigasi aktif di sidebar dan penanda jumlah antrean.
- **Terracotta Whisper Border** (`#E8C9BD`) — Border halus jika elemen beraksen membutuhkan garis tepi.

### Muted Semantic Status Palette *(Hanya untuk Status Data, Bukan Dekorasi)*
- **Muted Sage** (`#2F6F4E` | tint `#EDF5F0` | border `#CDE3D5`) — Status positif: `Tersedia`, `Lunas`, `Diterima`, `Selesai`, `Aktif`, `WhatsApp: Aktif`.
- **Warm Ochre** (`#B7791F` | tint `#FBF4E6` | border `#EEDCB8`) — Status perhatian: `Menunggu Verifikasi`, `Dalam Perbaikan`, `Sedang Diproses`, pengingat jatuh tempo.
- **Muted Crimson** (`#B83A3A` | tint `#FBECEC` | border `#EBC8C8`) — Status genting/penolakan: `Terlambat`, `Ditolak`, `WA: Gagal`, pesan error validasi, aksi hapus/keluar.
- **Neutral Stone** (`#57534E` | tint `#F0EDE6` | border `#DED9CE`) — Status netral: `Terisi`, `Belum Bayar`, `Nonaktif`, `Laporan Baru`. *(Menggantikan warna ungu/biru neon sebelumnya.)*

### Elevation & Shadows
- **Card Elevation:** Hampir datar — andalkan `1px solid #E6E2D8` dipadu bayangan hangat sangat tipis `0 2px 10px rgba(28, 25, 23, 0.03)`.
- **Floating Popovers / Modals:** `0 12px 32px rgba(28, 25, 23, 0.08)` dengan border `1px solid #E6E2D8`.
- **Banned Shadows:** Dilarang menggunakan bayangan hitam pekat (`rgba(0,0,0,0.3)`) atau outer glow berwarna (seperti `shadow-blue-500/30`).

---

## 3. Typography Rules

- **Display & UI Sans-Serif:** `Plus Jakarta Sans` *(alternatif setara: `Satoshi`)*
  - **Page H1 (Katalog / Hero):** `clamp(2rem, 3.2vw, 2.5rem)` (`32px–40px`), Bold (`700`), tracking ketat `-0.03em`, line-height `1.12`, `text-wrap: balance`.
  - **Dashboard Page Title:** `20px–22px`, Bold (`700`), tracking `-0.025em`.
  - **Section / Card Title:** `16px–17px`, SemiBold (`600`), tracking `-0.015em`.
  - **Body & Table Text:** `14px`, Regular (`400`) hingga Medium (`500`), line-height `1.55`, panjang paragraf maksimal `65ch`.
  - **Case Discipline:** Gunakan **Sentence case** pada seluruh judul dan subjudul (contoh: *"Tren pendapatan bulanan"*, bukan *"TREN PENDAPATAN BULANAN"* atau *"Tren Pendapatan Bulanan Yang Terverifikasi"*).
- **Financial & Technical Monospace:** `JetBrains Mono` dengan `font-variant-numeric: tabular-nums`
  - **Wajib dipakai pada:** Semua nominal Rupiah (`Rp 24.650.000`, `Rp 1.850.000`), nomor kamar (`A101`, `B204`, `C102`), kode tagihan (`INV-202612-014`), rasio okupansi (`18 / 22`), persentase (`+8,4%`, `81,8%`), dan micro-eyebrow uppercase (`11px`, tracking `+0.08em`, Medium `500`).
- **Explicit Font Bans:**
  - `Inter`, `Roboto`, `Arial`, `Helvetica`, dan system default font stack **DILARANG**.
  - Font serif generik (`Times New Roman`, `Georgia`, `Garamond`) **DILARANG** di mana pun.
  - Seluruh font serif **DILARANG** di dalam Admin Dashboard maupun Tenant Portal.

---

## 4. Component Stylings

- **Buttons:**
  - *Primary CTA:* Isi solid Deep Terracotta (`#B85A3A`), teks Crisp Ivory (`#FFFFFF`), tinggi `40px–44px`, radius `10px`, font-weight `600`, tanpa glow. Hover bergeser ke `#9E4A2E`; active press turun tipis (`translateY(1px)` / `scale(0.98)`). Maksimal **1 tombol primer** per kelompok aksi atau header layar.
  - *Secondary Button:* Latar Crisp Ivory (`#FFFFFF`), border `1px solid #D6D0C4`, teks Deep Espresso (`#1C1917`), radius `10px`. Hover menggeser latar ke `#F7F5F0`.
  - *Inline Text Action:* Teks polos Deep Terracotta (`#B85A3A`) dengan garis bawah halus saat hover (untuk aksi baris seperti *"Periksa"*, *"Lihat semua"*, *"Detail fasilitas"*).
- **Cards & Data Panels:**
  - Latar Crisp Ivory (`#FFFFFF`), border `1px solid #E6E2D8`, radius luar `16px`, padding lega (`20px–24px`).
  - **Aturan Anti-Nesting:** Jangan pernah menumpuk kartu ber-border di dalam kartu lain. Daftar di dalam panel (misalnya antrean verifikasi transfer, riwayat tagihan, atau laporan kerusakan) dipisahkan memakai garis horizontal tipis `1px solid #EFECE4` dengan hover latar `#FAF8F4`.
  - **KPI Stat Cards:** Tanpa kotak ikon warna-warni pelangi! Semua 4 kartu KPI memakai ikon garis monokrom tipis (`1.5px` stroke, warna Warm Stone `#6B655E`), label tenang di atas, angka `JetBrains Mono` besar (`24px–26px`) di tengah, dan keterangan singkat di bawah.
- **Navigation Shell (Admin & Tenant):**
  - *Left Sidebar (`240px`, collapsible ke `72px`):* Latar Warm Linen (`#F2EFE9`), border kanan `1px solid #E6E2D8`. Header menampilkan monogram arsitektural persegi kecil `#B85A3A` + wordmark `KosManage` + label peran ringan (`Pengelola` atau `Penghuni`). Link aktif memakai pil `10px` berlatar Soft Terracotta Tint (`#F7EAE5`) dengan teks & ikon `#B85A3A`. Footer bawah hanya berisi tombol `Keluar` dan toggle collapse *(tidak mengulang kartu profil user)*.
  - *Topbar (`60px` sticky):* Latar Warm Alabaster `#F7F5F0` (translucent `92%` + `backdrop-blur-sm`) dengan border bawah `1px solid #E6E2D8`. Kiri: judul halaman. Kanan: status pill `WhatsApp: Aktif` *(khusus Admin)*, ikon lonceng notifikasi dengan titik kecil merah marun, dan **satu-satunya** profil ringkas user (`Avatar inisial hangat + Nama · Peran`).
- **Inputs, Filters & Forms:**
  - Label selalu di atas kolom input (*sentence case*, `12.5px`, Medium `#44403C`), tidak memakai floating label.
  - Input berlatar `#FFFFFF`, border `1px solid #D6D0C4`, radius `10px`, tinggi `42px`. Focus ring menggunakan `2px` Deep Terracotta transparan (`rgba(184, 90, 58, 0.25)`) + border `#B85A3A`.
  - Pesan error muncul inline langsung di bawah input dalam warna Muted Crimson (`#B83A3A`).
- **Status Badges:**
  - Pil lembut (`rounded-full`, tinggi `24px`, padding horizontal `10px`, `11.5px` SemiBold) dengan dot `6px` berwarna semantik dan latar tint sangat lembut.
- **Iconography:**
  - Gunakan gaya ikon garis tipis dan presisi (`stroke-width: 1.5px`, gaya *Phosphor Light* / *Heroicons Outline*), warna monokrom Warm Stone (`#6B655E`) atau Deep Espresso (`#1C1917`).
- **Loading, Empty & Error States:**
  - *Loading:* Skeleton shimmer hangat (`#EDE9E0` → `#F7F5F0`) yang meniru bentuk persis kartu/grafik/daftar. **Dilarang** memakai circular spinner.
  - *Empty States:* Ilustrasi garis arsitektural minimalis, judul & kalimat Bahasa Indonesia lugas, dan 1 tombol aksi pemulihan.
  - *Error States:* Pesan langsung dan tenang (contoh: *"Gagal memuat data kamar. Muat ulang halaman."* — tanpa *"Oops!"* dan tanpa tanda seru berlebihan).

---

## 5. Layout & Responsive Principles

- **Container Discipline:**
  - Katalog Publik: `max-width: 1280px` centered, padding horizontal `24px` (mobile) hingga `48px` (desktop).
  - Admin Dashboard: area konten `max-width: 1280px`, grid KPI 4 kolom di desktop (`>= 1024px`), grafik & okupansi rasio asimetris `2fr 1fr`, daftar operasional bawah 2 kolom seimbang.
  - Tenant Portal: area konten `max-width: 1120px`, prioritas utama di atas adalah **Status Tagihan Berjalan** berdampingan dengan **Ringkasan Unit Kamar**.
- **Hero Architecture (Public & Login):**
  - Dilarang memakai centered hero generik. Gunakan **Asymmetric Split** (teks & kontrol pencarian di kiri ~55%, foto arsitektur kamar bermandikan cahaya pagi di kanan ~45%).
  - Tidak ada teks yang menimpa langsung di atas foto tanpa ruang yang terpisah jelas.
- **Viewport & Mobile Collapse (`< 768px`):**
  - Gunakan `min-h-[100dvh]` untuk halaman penuh (dilarang `h-screen`).
  - Semua layout multi-kolom turun mulus menjadi 1 kolom tunggal tanpa horizontal scroll.
  - Semua tombol, link navigasi, dan input memiliki area sentuh minimal `44px`.
  - Sidebar desktop berubah menjadi drawer geser dari kiri dengan backdrop hangat `rgba(28, 25, 23, 0.35)`.

---

## 6. Motion & Interaction Philosophy

- **Easing Curve:** Gunakan kurva pegas halus `cubic-bezier(0.22, 1, 0.36, 1)` (200ms–300ms untuk interaksi tombol/input, 500ms–650ms untuk transisi masuk elemen). Dilarang `linear`.
- **GPU-Only Animation:** Hanya menganimasikan `transform` dan `opacity`. Dilarang menganimasikan `top`, `left`, `width`, atau `height`.
- **Micro-Interactions:**
  - Foto kamar di dalam kartu katalog membesar halus (`scale(1.025)`) di dalam frame `overflow: hidden` saat di-hover.
  - Kartu kamar yang dapat diklik terangkat `2px` (`translateY(-2px)`) dengan perubahan border halus dari `#E6E2D8` ke `#D6D0C4`.
  - Tombol primer memberi umpan balik tekan taktil (`active:scale-[0.98]`).
  - Staggered fade-up halus (`40ms` jeda antar kartu) saat daftar kamar atau panel dashboard dimuat.
  - Animasi pulse sangat lembut **hanya** untuk titik indikator status real-time (`WhatsApp: Aktif`).

---

## 7. Anti-Patterns (Strictly Banned AI Tells)

Instruksi wajib bagi Google Stitch dan implementasi frontend — **JANGAN PERNAH** memasukkan elemen berikut:
1. **TIDAK ADA** dark mode slate biru (`#090D16`, `#0F172A`) maupun gradien biru-indigo-ungu (`#3B82F6 -> #6366F1 -> #A855F7`).
2. **TIDAK ADA** hitam murni (`#000000`) dan tidak ada bayangan neon/glow berwarna.
3. **TIDAK ADA** bola cahaya buram (*blurred glowing orbs*) di latar belakang Login atau banner dashboard.
4. **TIDAK ADA** banner sambutan berlatar gradien berwarna di bagian atas Dashboard Admin atau Penghuni.
5. **TIDAK ADA** kotak ikon KPI warna-warni (biru, ungu, amber, hijau bersamaan dalam satu baris).
6. **TIDAK ADA** ikon `<Sparkles />` maupun emoji di seluruh antarmuka.
7. **TIDAK ADA** font `Inter`, `Roboto`, `Arial`, atau font serif di dalam dashboard.
8. **TIDAK ADA** pola *card-inside-card* (kartu ber-border di dalam kartu ber-border).
9. **TIDAK ADA** duplikasi profil pengguna di Sidebar dan Topbar sekaligus.
10. **TIDAK ADA** copywriting klise AI (*"Temukan kamar kos impian Anda"*, *"Seamless"*, *"Elevate"*, *"Next-Gen"*, *"Oops!"*, tanda seru berlebihan) atau teks pengisi (*"Scroll to explore"*).
11. **TIDAK ADA** nama dummy generik (*"John Doe"*, *"Jane Smith"*) — gunakan nama Indonesia realistis (`Raka Pratama`, `Nadia Putri`, `Dimas Saputra`, `Siti Rahmawati`) dan angka organik (`Rp 24.650.000`, `18 / 22`, `81,8%`).
12. **TIDAK ADA** circular loading spinner — selalu gunakan skeleton placeholder hangat.
