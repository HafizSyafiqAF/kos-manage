# Prompt Google Stitch — 13 Layar Lengkap KosManage

Panduan dan **13 prompt siap copy-paste** (4 Layar Utama + 6 Sub-Halaman Admin + 3 Sub-Halaman Penghuni) untuk men-generate seluruh halaman **KosManage** di **Google Stitch** ([labs.google/stitch](https://labs.google/stitch)) menggunakan design system **Warm Architectural Hospitality** dari [DESIGN.md](./DESIGN.md).

---

## Cara Pakai di Google Stitch (Urutan yang Disarankan)

1. Buka [labs.google/stitch](https://labs.google/stitch) dan buat proyek baru bernama **KosManage Redesign** (pilih target **Web / Desktop**).
2. **Kunci Design System dulu:** Buka fitur **Design System / Theme / Instructions** (atau tempel seluruh isi [DESIGN.md](./DESIGN.md) pada prompt awal sebelum/bersamaan dengan Layar 1) agar warna `#F7F5F0`, `#FFFFFF`, `#1C1917`, `#B85A3A`, font `Plus Jakarta Sans` + `JetBrains Mono`, serta larangan anti-AI-slop terkunci konsisten di semua layar.
3. Generate berurutan dari **Layar 1 → Layar 13** di proyek Stitch yang sama supaya komponen (navbar, sidebar, topbar, tabel, kartu, tombol, badge status) tetap seragam.
4. *(Opsional)* Setelah puas dengan tampilan di Stitch, klik **Export to Figma** langsung dari Google Stitch untuk review detail atau revisi minor, lalu beri tahu saya saat desain sudah di-ACC untuk kita terapkan ke kode React + Tailwind.

### Daftar Layar
- **Bagian A — 4 Layar Utama:** Layar 1 Katalog Publik, Layar 2 Login, Layar 3 Dashboard Admin, Layar 4 Dashboard Penghuni
- **Bagian B — 6 Sub-Halaman Admin:** Layar 5 Manajemen Kamar, Layar 6 Data Penghuni, Layar 7 Manajemen Tagihan, Layar 8 Verifikasi Pembayaran, Layar 9 Laporan Kerusakan (Admin), Layar 10 Rekap Pendapatan
- **Bagian C — 3 Sub-Halaman Penghuni:** Layar 11 Kamar Saya, Layar 12 Tagihan & Pembayaran Penghuni, Layar 13 Laporan Kerusakan (Penghuni)

---

## Layar 1: Katalog Kamar Publik (`/katalog`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web page (1440px wide) for "KosManage" — a modern Indonesian boarding house (kos-kosan) public room catalog (/katalog), strictly following the Warm Architectural Hospitality design system from DESIGN.md.

VISUAL SYSTEM:
- Canvas background: Warm Alabaster (#F7F5F0)
- Cards & filter bar: Crisp Ivory (#FFFFFF) with crisp 1px Sand Hairline border (#E6E2D8) and whisper-light warm shadow (0 2px 10px rgba(28,25,23,0.03))
- Primary text: Deep Espresso Charcoal (#1C1917); secondary text: Warm Stone (#6B655E)
- Single brand accent: Deep Terracotta (#B85A3A), hover #9E4A2E
- Semantic status pills: Muted Sage (#2F6F4E on #EDF5F0) for "Tersedia", Neutral Stone (#57534E on #F0EDE6) for "Terisi", Warm Ochre (#B7791F on #FBF4E6) for "Dalam Perbaikan"
- Typography: Plus Jakarta Sans for headings & UI (sentence case, tight tracking), JetBrains Mono with tabular figures for room codes (A101), prices (Rp 1.850.000), and micro-labels.
- Strictly NO dark mode, NO purple/blue gradients, NO sparkles icon, NO emojis, NO centered generic hero.

PAGE STRUCTURE (Indonesian UI copy):
1. Minimal Sticky Top Navbar (64px height, #F7F5F0 with 1px #E6E2D8 bottom border):
   - Left: Small square terracotta architectural emblem (#B85A3A) + bold wordmark "KosManage".
   - Center: Clean text links "Katalog Kamar" (active #1C1917), "Fasilitas", "Lokasi".
   - Right: One clean secondary outline button (#FFFFFF, 1px #D6D0C4 border) labeled "Masuk Portal".

2. Asymmetric Split Hero Section (max-width 1280px, 55% left / 45% right, generous vertical padding):
   - Left column:
     - Monospace uppercase eyebrow in #B85A3A: "KATALOG KAMAR · REAL-TIME"
     - Bold sentence-case H1 (38px, #1C1917): "Hunian nyaman dengan pengelolaan transparan."
     - Calm 1-2 line subtitle (#6B655E): "Cek ketersediaan unit, rincian fasilitas, dan tarif bulanan langsung dari pengelola tanpa perantara."
     - Clean single-row white search & filter bar (#FFFFFF, 1px #E6E2D8, 12px radius): search input with thin line icon ("Cari tipe atau fasilitas (AC, WiFi, KM Dalam)..."), status dropdown ("Tersedia Saja"), and room type dropdown ("Semua Tipe").
   - Right column:
     - Realistic sunlit architectural interior photograph of a cozy minimalist modern Indonesian boarding room (warm oak wood bed, crisp white/oat linen, morning sunlight through window, small indoor plant) framed cleanly with 16px rounded corners and 1px #E6E2D8 border. Zero text overlapping the photograph.

3. Room Catalog Listing Section (max-width 1280px):
   - Quiet section meta header on top: left shows "Menampilkan 6 unit kamar" in #6B655E, right shows subtle monospace count "4 Tersedia · 1 Terisi · 1 Perbaikan".
   - Clean breathable 3-column grid (gap 24px) of 6 room cards. Every card has a distinct realistic sunlit room interior photograph on top (16:10 aspect ratio, no overlaid text), crisp white body below:
     - Card 1: Mono "A101" + Sage pill "● Tersedia" | Title "Deluxe Ensuite" | Mono price "Rp 1.850.000 / bln" | 1-line description "Lantai 1, jendela menghadap taman dalam, sirkulasi udara baik." | Warm Linen facility tags: "AC", "WiFi 100Mbps", "KM Dalam", "+2 lainnya" | Full-width Deep Terracotta (#B85A3A) CTA button "Tanya via WhatsApp".
     - Card 2: Mono "B204" + Sage pill "● Tersedia" | Title "VIP Executive" | "Rp 2.350.000 / bln" | Tags: "AC", "Smart TV", "Balkon", "Water Heater" | Full-width #B85A3A button "Tanya via WhatsApp".
     - Card 3: Mono "C102" + Sage pill "● Tersedia" | Title "Standard Single" | "Rp 1.250.000 / bln" | Tags: "AC", "WiFi", "Meja Kerja", "Lemari" | Full-width #B85A3A button "Tanya via WhatsApp".
     - Card 4: Mono "A104" + Neutral Stone pill "● Terisi" | Title "Deluxe Ensuite" | "Rp 1.850.000 / bln" | Tags: "AC", "WiFi 100Mbps", "KM Dalam" | Muted disabled button (#F2EFE9 fill, #9A938A text) "Unit Sedang Ditempati".
     - Card 5: Mono "B201" + Sage pill "● Tersedia" | Title "Deluxe Ensuite" | "Rp 1.900.000 / bln" | Tags: "AC", "WiFi", "KM Dalam", "Jendela Luar" | Full-width #B85A3A button "Tanya via WhatsApp".
     - Card 6: Mono "C105" + Warm Ochre pill "● Dalam Perbaikan" | Title "Standard Single" | "Rp 1.250.000 / bln" | Muted disabled button "Dalam Masa Perbaikan".

4. Restrained Minimal Footer (border-top 1px #E6E2D8, Warm Linen #F2EFE9):
   - Single balanced row: Left "KosManage © 2026 · Sistem Informasi Manajemen Kos", Right quiet links "Katalog Kamar", "Kebijakan Privasi", "Syarat & Ketentuan", "Masuk Portal".
```

---

## Layar 2: Halaman Login (`/login`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web authentication screen (1440px wide, full-viewport min-h-100dvh) for "KosManage" (/login), matching the Warm Architectural Hospitality design system from DESIGN.md.

VISUAL SYSTEM:
- Asymmetric Split Screen layout (NO centered dark card, NO blurred glowing orbs, NO blue-purple gradients).
- Warm Alabaster (#F7F5F0) right panel, Crisp Ivory (#FFFFFF) form inputs, Deep Espresso (#1C1917) headings, Warm Stone (#6B655E) secondary text, single brand accent Deep Terracotta (#B85A3A).
- Typography: Plus Jakarta Sans (sentence case) + JetBrains Mono for demo credentials and subtle metadata.

EXACT SPLIT LAYOUT (Indonesian UI copy):
1. Left Side (52% width, padded architectural frame on #F2EFE9):
   - Full-height rounded-2xl (20px radius) sunlit architectural photograph of a serene, modern warm-wood boarding house interior / sunlit courtyard.
   - At the bottom inside the container (separated cleanly in a crisp Warm Alabaster #F7F5F0 architectural summary bar with 1px #E6E2D8 border — NOT raw white text colliding with bright photo details):
     - Subtle monospace label "KOSMANAGE · PENGELOLAAN HUNIAN"
     - Clean 1-line statement: "Satu sistem terintegrasi untuk pengelola dan penghuni kos — dari ketersediaan kamar hingga bukti pembayaran."
     - Bottom metadata row: "22 Unit Terkelola · Notifikasi WhatsApp Otomatis · Kuitansi Digital".

2. Right Side (48% width on Warm Alabaster #F7F5F0, vertically centered clean max-w-420px form column):
   - Top bar link aligned right: quiet text link "← Lihat Katalog Kamar Publik" (#6B655E, hover #1C1917).
   - Brand header: Minimalist square Deep Terracotta (#B85A3A) house emblem + "KosManage" wordmark.
   - Form heading (28px bold #1C1917): "Masuk ke portal"
   - Calm subtitle (#6B655E): "Gunakan akun pengelola atau penghuni kos Anda."
   - Clean form (labels strictly ABOVE inputs, sentence case, NO floating labels):
     - Field 1: Label "Email" | White input (#FFFFFF, 1px #D6D0C4 border, 10px radius, 44px height) with placeholder "nama@email.com".
     - Field 2: Label "Kata sandi" | White input with subtle thin-stroke eye visibility toggle on right.
     - Single Primary Button: Full-width solid Deep Terracotta (#B85A3A), 44px height, 10px radius, crisp white text "Masuk sekarang →", zero outer glow.
   - Hairline Divider (`1px solid #E6E2D8`) with subtle centered label "Akses demo cepat (1-klik)" in #6B655E:
     - 2 clean side-by-side secondary white outline buttons (#FFFFFF, 1px #D6D0C4, 10px radius, monochrome thin-stroke icon):
       - Left: "Demo Pengelola" (small mono subtitle "admin@kosmanage.com")
       - Right: "Demo Penghuni" (small mono subtitle "budi@gmail.com")
   - Quiet bottom footnote: "KosManage · Sistem Informasi Manajemen Kos © 2026".
```

---

## Layar 3: Dashboard Operasional Admin (`/admin/dashboard`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for the "KosManage" Admin Operational Dashboard (/admin/dashboard), strictly following the Warm Architectural Hospitality design system from DESIGN.md.

VISUAL SYSTEM:
- Main canvas: Warm Alabaster (#F7F5F0)
- Left sidebar: Warm Linen (#F2EFE9) with 1px Sand Hairline right border (#E6E2D8)
- Content cards/panels: Crisp Ivory (#FFFFFF) with 1px #E6E2D8 border and whisper-light shadow
- Primary text: Deep Espresso Charcoal (#1C1917); Secondary text: Warm Stone (#6B655E)
- Single brand accent: Deep Terracotta (#B85A3A), Soft Terracotta Tint (#F7EAE5) for active nav item
- Typography: Plus Jakarta Sans for UI labels + JetBrains Mono (tabular-nums) for ALL Rupiah amounts, room codes, invoice codes, and ratios. Strictly NO serif fonts in dashboard.
- Strictly NO gradient welcome banners, NO rainbow multi-colored KPI icon squares, NO card-inside-card nesting, NO duplicate user profile cards, NO purple/blue neon.

EXACT SHELL & CONTENT (Indonesian UI copy):
1. Collapsible Left Sidebar (240px wide, #F2EFE9):
   - Brand header (60px height, 1px #E6E2D8 bottom border): Small square #B85A3A emblem + "KosManage" + quiet subtitle "Pengelola Kos".
   - Thin-stroke monochrome navigation links:
     - "Dashboard" (ACTIVE: #F7EAE5 rounded-10px background, #B85A3A text & icon)
     - "Manajemen Kamar"
     - "Data Penghuni"
     - "Tagihan Sewa"
     - "Verifikasi Bayar" (right-aligned soft terracotta pill badge "3")
     - "Laporan Kerusakan"
     - "Rekap Pendapatan"
   - Bottom footer (1px #E6E2D8 top border): Quiet "Keluar" link in muted crimson/stone + sidebar collapse icon button. (NO user profile card in sidebar.)

2. Sticky Topbar (60px height, #F7F5F0 with 1px #E6E2D8 bottom border):
   - Left: Crisp page title "Dashboard Operasional" (18px SemiBold #1C1917).
   - Right: Quiet white hairline pill "● WhatsApp: Aktif" (small Muted Sage #2F6F4E dot), thin-stroke notification bell icon with tiny crimson unread dot, and single clean user chip (warm terracotta-tinted initial circle "H" + "Hafiz · Pengelola").

3. Main Operational Content (max-width 1280px, generous 28px padding, vertical gap 24px):
   - Quiet Header Row (NO colored gradient banner):
     - Left: Title "Ringkasan operasional · Desember 2026" (22px Bold #1C1917) + subtitle "Data terhitung real-time dari mutasi pembayaran terverifikasi."
     - Right: Two clean white outline buttons ("+ Kamar", "Jalankan Scheduler") and ONE solid Deep Terracotta (#B85A3A) primary button ("Periksa Bukti").
   - 4-Column KPI Metrics Grid (Crisp Ivory #FFFFFF cards, 1px #E6E2D8 border, 16px radius, uniform thin monochrome Warm Stone #6B655E line icons at top-right — NO colorful icon boxes!):
     1. "Pendapatan bulan ini" -> Mono "Rp 24.650.000" + Muted Sage "+8,4% dari bulan lalu"
     2. "Menunggu verifikasi" -> Mono "3 Bukti" + Warm Ochre "Perlu ditinjau hari ini"
     3. "Okupansi kamar" -> Mono "18 / 22" + Warm Stone "3 Tersedia · 1 Perbaikan"
     4. "Penghuni aktif" -> Mono "18 Orang" + Warm Stone "4 tagihan belum lunas"
   - Middle Asymmetric 2-Column Row (2/3 left, 1/3 right, gap 24px):
     - Left Panel (#FFFFFF): Header "Tren pendapatan bulanan" + subtitle "Pembayaran berstatus lunas (Jul – Des 2026)" + subtle Sage tag "Terverifikasi saja". Smooth area/line chart in Deep Terracotta (#B85A3A) stroke with soft pale terracotta translucent area gradient underneath, subtle warm #EFECE4 horizontal gridlines, crisp JetBrains Mono Y-axis ("Rp 15 jt", "Rp 20 jt", "Rp 25 jt") and X-axis ("Jul", "Agu", "Sep", "Okt", "Nov", "Des").
     - Right Panel (#FFFFFF): "Status okupansi kamar" with big mono summary "81,8% Terisi", a clean multi-segment horizontal bar (Deep Terracotta #B85A3A for 18 Terisi, Muted Sage #2F6F4E for 3 Tersedia, Warm Ochre #B7791F for 1 Perbaikan), concise aligned legend rows with exact counts, and bottom inline text link "Kelola status kamar →".
   - Bottom 2-Column Operational Queues (gap 24px, crisp white panels using horizontal 1px #EFECE4 row dividers — NO bordered cards inside cards!):
     - Left Panel: Header "Perlu segera diverifikasi (3)" + right link "Lihat semua →". 3 crisp divided rows:
       1. "Raka Pratama" + mono tag "A104" | subtext "INV-202612-014 · Rp 1.850.000" | right terracotta inline button "Periksa"
       2. "Nadia Putri" + mono tag "B202" | subtext "INV-202612-019 · Rp 1.450.000" | right inline button "Periksa"
       3. "Dimas Saputra" + mono tag "C101" | subtext "INV-202612-021 · Rp 2.200.000" | right inline button "Periksa"
     - Right Panel: Header "Laporan kerusakan terbaru" + right link "Lihat semua →". 3 crisp divided rows:
       1. "AC kamar kurang dingin" | subtext "Kamar A104 · Raka Pratama" | Neutral Stone badge "Laporan Baru"
       2. "Keran wastafel menetes" | subtext "Kamar B201 · Siti Rahmawati" | Warm Ochre badge "Sedang Diproses"
       3. "Lampu teras redup" | subtext "Kamar C103 · Bagas Wibowo" | Muted Sage badge "Selesai"
```

---

## Layar 4: Dashboard Penghuni (`/tenant/dashboard`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for the "KosManage" Tenant Portal Dashboard (/tenant/dashboard), strictly following the Warm Architectural Hospitality design system from DESIGN.md so it feels cohesive with the Admin Dashboard and Public Catalog.

VISUAL SYSTEM:
- Main canvas: Warm Alabaster (#F7F5F0)
- Left sidebar: Warm Linen (#F2EFE9) with 1px Sand Hairline right border (#E6E2D8)
- Content cards/panels: Crisp Ivory (#FFFFFF) with 1px #E6E2D8 border and whisper-light shadow
- Primary text: Deep Espresso Charcoal (#1C1917); Secondary text: Warm Stone (#6B655E)
- Single brand accent: Deep Terracotta (#B85A3A)
- Typography: Plus Jakarta Sans + JetBrains Mono (tabular-nums) for Rupiah amounts, room number, invoice code, and due dates. Strictly NO serif fonts.
- Strictly NO gradient welcome banners, NO card-inside-card nesting, NO duplicate user profile cards, NO neon colors, NO exclamation-heavy copy.

EXACT SHELL & CONTENT (Indonesian UI copy):
1. Collapsible Left Sidebar (240px wide, #F2EFE9):
   - Brand header: Small square #B85A3A emblem + "KosManage" + quiet subtitle "Portal Penghuni".
   - Thin-stroke monochrome navigation links:
     - "Dashboard Saya" (ACTIVE: #F7EAE5 rounded-10px fill, #B85A3A text & icon)
     - "Kamar Saya"
     - "Tagihan & Bayar" (subtle ochre dot when unpaid bill exists)
     - "Lapor Kerusakan"
   - Bottom footer: Quiet "Keluar" link + collapse toggle. (NO duplicate profile box.)

2. Sticky Topbar (60px height, #F7F5F0 with 1px #E6E2D8 bottom border):
   - Left: Crisp page title "Dashboard Penghuni".
   - Right: Thin-stroke notification bell icon with small unread indicator + single clean user chip ("R" warm circle + "Raka Pratama · Kamar A104").

3. Main Tenant Dashboard Content (max-width 1120px, generous 28px padding, vertical gap 24px):
   - Calm Editorial Greeting Header (NO colored gradient banner):
     - Left: Title "Halo, Raka Pratama" (24px Bold #1C1917) + calm subtitle "Pantau tagihan sewa, detail kamar, dan progres laporan fasilitas Anda."
     - Right: Clean secondary outline button "Lapor Kerusakan" + ONE solid Deep Terracotta (#B85A3A) primary button "Unggah Bukti Transfer".

   - Top Asymmetric 2-Column Focus Section (58% left / 42% right, gap 24px):
     - Left Card (#FFFFFF, 16px radius, 1px #E6E2D8): **Status Tagihan Berjalan**
       - Header row: Micro-label "TAGIHAN BERJALAN" (mono #6B655E) on left, Warm Ochre status pill "● Belum Bayar" on right.
       - Big clear JetBrains Mono nominal: "Rp 1.850.000" (30px Bold #1C1917)
       - Metadata line: "Periode Desember 2026 · Kode INV-202612-014"
       - Calm Warm Ochre notice strip (#FBF4E6 fill, 1px #EEDCB8 border, 10px radius): thin clock icon + "Jatuh tempo pada 10 Desember 2026. Unggah bukti transfer setelah melakukan pembayaran."
       - Bottom action row: Solid Deep Terracotta (#B85A3A) full-width button "Unggah Bukti Transfer Sekarang" + quiet inline text link below "Lihat rekening tujuan transfer".
     - Right Card (#FFFFFF, 16px radius, 1px #E6E2D8): **Unit Kamar Saya**
       - Compact clean horizontal sunlit room thumbnail photo at top (120px height, rounded-10px inside card padding, zero text overlay) OR crisp header strip:
       - Top row: Mono "Kamar A104" (22px Bold #1C1917) + Muted Sage pill "● Terisi Aktif"
       - Subtitle: "Deluxe Ensuite · Lantai 1"
       - Clean hairline-divided key-value rows (1px #EFECE4):
         - "Tarif sewa / bulan" -> Mono Bold "Rp 1.850.000"
         - "Mulai menempati" -> "1 Juni 2026"
         - "Fasilitas utama" -> "AC, WiFi 100Mbps, KM Dalam"
       - Bottom secondary outline button: "Detail Fasilitas Kamar →".

   - Bottom 2-Column History Panels (50% / 50%, gap 24px — hairline-divided rows inside #FFFFFF panels, NO card-inside-card!):
     - Left Panel: Header "Riwayat tagihan & pembayaran" + inline terracotta link "Semua tagihan →". 4 clean rows separated by 1px #EFECE4:
       1. "Desember 2026" | mono "INV-202612-014 · Rp 1.850.000" | Neutral Stone pill "Belum Bayar"
       2. "November 2026" | mono "INV-202611-014 · Rp 1.850.000" | Muted Sage pill "Lunas"
       3. "Oktober 2026" | mono "INV-202610-014 · Rp 1.850.000" | Muted Sage pill "Lunas"
       4. "September 2026" | mono "INV-202609-014 · Rp 1.850.000" | Muted Sage pill "Lunas"
     - Right Panel: Header "Laporan kerusakan fasilitas" + inline terracotta link "+ Buat laporan". 3 clean rows separated by 1px #EFECE4:
       1. "AC kamar kurang dingin" | "AC · 8 Des 2026" | Neutral Stone pill "Laporan Baru"
       2. "Lampu kamar mandi berkedip" | "Kelistrikan · 19 Nov 2026" | Muted Sage pill "Selesai"
       3. "Engsel lemari longgar" | "Mebel · 4 Okt 2026" | Muted Sage pill "Selesai"
```

---

## Bagian B — 6 Sub-Halaman Admin

> Gunakan proyek Google Stitch yang sama agar shell Sidebar (`#F2EFE9`) & Topbar (`#F7F5F0`) otomatis konsisten dengan Layar 3.

### Layar 5: Manajemen Kamar (`/admin/rooms`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Room Management (/admin/rooms), strictly matching the exact Warm Architectural Hospitality shell and design system from DESIGN.md and Layar 3 (Admin Dashboard).

VISUAL SYSTEM:
- Reuse the exact 240px Warm Linen (#F2EFE9) collapsible left sidebar and 60px Warm Alabaster (#F7F5F0) topbar with 1px Sand Hairline (#E6E2D8) borders.
- Active sidebar item: "Manajemen Kamar" highlighted with Soft Terracotta Tint (#F7EAE5) and Deep Terracotta (#B85A3A) text & thin-stroke icon.
- Topbar title: "Manajemen Kamar" on left; right shows quiet pill "● WhatsApp: Aktif", bell icon, and single user chip "Hafiz · Pengelola".
- Typography: Plus Jakarta Sans (sentence case) + JetBrains Mono (tabular-nums) for room numbers and Rupiah rates. Strictly NO dark mode, NO blue/purple gradients, NO rainbow icon boxes, NO serif fonts.

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Clean Page Header Row:
   - Left: Title "Manajemen kamar kos" (22px Bold #1C1917) + calm subtitle "Kelola ketersediaan unit, tipe kamar, fasilitas, tarif sewa, dan status pemeliharaan."
   - Right: Segmented Grid / Table view toggle inside a crisp white container (#FFFFFF, 1px #E6E2D8, 10px radius; Grid icon active in #F7EAE5 + #B85A3A) next to ONE solid Deep Terracotta (#B85A3A) primary button "+ Tambah Kamar".

2. Single-Row Filter & Search Bar (#FFFFFF, 1px #E6E2D8, 12px radius, padding 10px):
   - Search input ("Cari kode kamar atau fasilitas..."), Status dropdown ("Semua Status"), Tipe dropdown ("Semua Tipe"), and Sort dropdown ("Nomor Kamar (A–Z)").
   - Subtle summary counter aligned on right in JetBrains Mono (#6B655E): "22 Unit · 18 Terisi · 3 Tersedia · 1 Perbaikan".

3. Breathable 4-Column Room Management Grid (gap 20px, Crisp Ivory #FFFFFF cards, 1px #E6E2D8 border, 16px radius):
   - Show 8 realistic rooms across 2 rows. Each card has clean architectural hierarchy without clutter:
     - Top row: Large bold JetBrains Mono room code (e.g., "A101", "A102", "A104", "B201", "B204", "C101", "C102", "C105") + room type subtitle below ("Deluxe Ensuite", "VIP Executive", "Standard Single") on left; soft muted status badge on right (Sage "● Tersedia", Neutral Stone "● Terisi", or Warm Ochre "● Perbaikan").
     - Middle row (1px #EFECE4 top hairline): Label "Tarif sewa / bulan" (#6B655E) + crisp JetBrains Mono price in #1C1917 ("Rp 1.850.000", "Rp 2.350.000", "Rp 1.250.000").
     - Occupancy / Facilities strip:
       - If TERISI: calm Warm Linen (#F2EFE9) pill strip with thin user icon "Penghuni: Raka Pratama" (NO dark-blue box!).
       - If TERSEDIA / PERBAIKAN: clean 2-line muted facilities summary in #6B655E ("AC, WiFi 100Mbps, KM Dalam, Lemari 2 Pintu").
     - Footer row (1px #EFECE4 top hairline): Right-aligned quiet thin-stroke icon actions "Edit" and "Hapus" (Hapus visibly disabled/muted #C4BEB4 for TERISI rooms, subtle crimson hover for TERSEDIA rooms).
```

---

### Layar 6: Data Penghuni & Masa Sewa (`/admin/tenants`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Tenants & Lease Directory (/admin/tenants), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Data Penghuni" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Data Penghuni & Masa Sewa" on left; right shows "● WhatsApp: Aktif", notification bell, and "Hafiz · Pengelola".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) table panel, 1px Sand Hairline (#E6E2D8) borders, Deep Espresso (#1C1917) ink, Warm Stone (#6B655E) metadata, single brand accent Deep Terracotta (#B85A3A).
- Plus Jakarta Sans + JetBrains Mono (tabular-nums) for NIK, phone numbers, room codes, and dates.

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Page Header Row:
   - Left: Title "Data penghuni & masa sewa" (22px Bold #1C1917) + subtitle "Kelola kontak penghuni, alokasi unit kamar, dan status keaktifan sewa."
   - Right: ONE solid Deep Terracotta (#B85A3A) primary button "+ Daftarkan Penghuni".

2. Filter Bar (#FFFFFF, 1px #E6E2D8, 12px radius):
   - Search input ("Cari nama penghuni, email, nomor kamar...") + segmented filter pills ("Semua (18)", "Aktif (16)", "Nonaktif (2)").

3. Crisp Operational Directory Table (#FFFFFF container, 1px #E6E2D8, 16px radius, overflow hidden):
   - Table header row on Warm Linen (#F2EFE9), 11.5px SemiBold #6B655E, sentence-case/clean tracking, 1px #E6E2D8 bottom border.
   - Columns: "Penghuni", "Kontak & WhatsApp", "Unit Kamar", "Mulai Sewa", "Status", "Aksi" (right-aligned).
   - 6 realistic Indonesian tenant rows separated by thin 1px #EFECE4 dividers (generous 14px vertical row padding, subtle #FAF8F4 hover):
     1. Avatar circle "RP" + "Raka Pratama" + mono subtext "NIK 3273011408990004" | "0812-8841-2209" + "raka.pratama@gmail.com" | Mono bold "A104 · Deluxe" | "1 Jun 2026" | Sage pill "● Aktif" | Quiet inline links "Detail" & "Edit"
     2. "Nadia Putri" + mono NIK | "0813-9021-4478" + "nadia.putri@gmail.com" | "B202 · Standard" | "15 Jul 2026" | Sage pill "● Aktif" | "Detail" & "Edit"
     3. "Dimas Saputra" + mono NIK | "0857-3319-8820" + "dimas.saputra@gmail.com" | "C101 · VIP" | "1 Agu 2026" | Sage pill "● Aktif" | "Detail" & "Edit"
     4. "Siti Rahmawati" + mono NIK | "0821-4490-1123" + "siti.rahma@gmail.com" | "B201 · Deluxe" | "10 Sep 2026" | Sage pill "● Aktif" | "Detail" & "Edit"
     5. "Bagas Wibowo" + mono NIK | "0819-7740-5512" + "bagas.w@gmail.com" | "C103 · Standard" | "1 Okt 2026" | Sage pill "● Aktif" | "Detail" & "Edit"
     6. "Fajar Nugroho" + mono NIK | "0815-6601-9940" + "fajar.n@gmail.com" | Muted italic "Belum dialokasikan" | "12 Jan 2026" | Neutral Stone pill "● Nonaktif" | "Detail" & "Edit"
   - Subtle table footer bar: "Menampilkan 6 dari 18 penghuni" on left, clean minimal pagination controls on right.
```

---

### Layar 7: Manajemen Tagihan Sewa (`/admin/invoices`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Rent Invoice Management (/admin/invoices), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Tagihan Sewa" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Manajemen Tagihan" on left; right shows "● WhatsApp: Aktif", bell icon, and "Hafiz · Pengelola".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) panels, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- JetBrains Mono (tabular-nums) mandatory for invoice codes, room codes, Rupiah amounts, and due dates.

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Page Header Row:
   - Left: Title "Manajemen tagihan sewa" (22px Bold #1C1917) + subtitle "Terbitkan tagihan bulanan, pantau jatuh tempo, dan lacak status pelunasan penghuni."
   - Right: ONE solid Deep Terracotta (#B85A3A) primary button "+ Buat Tagihan Baru".

2. Compact Inline Financial Summary Strip (Crisp Ivory #FFFFFF single unified bar divided by vertical 1px #E6E2D8 hairlines — NO colorful boxes):
   - "Total ditagihkan (Des 2026): Rp 31.450.000" | "Sudah lunas: 14 Tagihan" | "Menunggu verifikasi: 3 Tagihan" | "Belum bayar / terlambat: 4 Tagihan"

3. Filter & Search Bar (#FFFFFF, 1px #E6E2D8, 12px radius):
   - Search input ("Cari kode tagihan, nama penghuni, atau kamar...") + Status dropdown ("Semua Status", "Belum Bayar", "Menunggu Verifikasi", "Lunas", "Terlambat", "Ditolak") + Period dropdown ("Desember 2026").

4. Precision Invoice Table (#FFFFFF, 1px #E6E2D8, 16px radius):
   - Header on Warm Linen (#F2EFE9): "Kode Tagihan", "Penghuni", "Kamar", "Periode", "Nominal", "Jatuh Tempo", "Status", "Aksi".
   - 6 crisp rows divided by 1px #EFECE4 hairlines demonstrating every real status with muted semantic pills:
     1. Mono "INV-202612-014" | "Raka Pratama" | Mono "A104" | "Desember 2026" | Mono Bold "Rp 1.850.000" | "10 Des 2026" | Warm Ochre "● Menunggu Verifikasi" | Muted italic "Terkunci"
     2. Mono "INV-202612-019" | "Nadia Putri" | Mono "B202" | "Desember 2026" | Mono Bold "Rp 1.450.000" | "10 Des 2026" | Warm Ochre "● Menunggu Verifikasi" | Muted italic "Terkunci"
     3. Mono "INV-202612-011" | "Siti Rahmawati" | Mono "B201" | "Desember 2026" | Mono Bold "Rp 1.900.000" | "10 Des 2026" | Muted Sage "● Lunas" | Muted italic "Terkunci"
     4. Mono "INV-202612-022" | "Bagas Wibowo" | Mono "C103" | "Desember 2026" | Mono Bold "Rp 1.250.000" | "10 Des 2026" | Neutral Stone "● Belum Bayar" | Inline terracotta action "Edit"
     5. Mono "INV-202612-008" | "Arif Hidayat" | Mono "A102" | "Desember 2026" | Mono Bold "Rp 1.850.000" | "5 Des 2026" | Muted Crimson "● Terlambat" | Inline terracotta action "Edit"
     6. Mono "INV-202612-017" | "Dewi Lestari" | Mono "C104" | "Desember 2026" | Mono Bold "Rp 1.350.000" | "10 Des 2026" | Muted Crimson "● Ditolak" | Inline terracotta action "Edit"
```

---

### Layar 8: Verifikasi Pembayaran & Bukti Transfer (`/admin/payments`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Payment & Transfer Proof Verification Center (/admin/payments), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Verifikasi Bayar" active (#F7EAE5 fill, #B85A3A text & icon, soft terracotta counter pill "3").
- Topbar title: "Verifikasi Pembayaran & Bukti Transfer" on left; right shows "● WhatsApp: Aktif", bell icon, and "Hafiz · Pengelola".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) panels, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- Muted semantic pills ONLY: Muted Sage (#2F6F4E), Warm Ochre (#B7791F), Muted Crimson (#B83A3A), Neutral Stone (#57534E). Zero neon buttons or dark-slate tables.

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Header & Segmented Tabs Row:
   - Left: Title "Verifikasi pembayaran & bukti transfer" (22px Bold #1C1917) + subtitle "Tinjau bukti transfer penghuni, sahkan pelunasan, dan pantau status notifikasi WhatsApp."
   - Right: Crisp white segmented switch (#FFFFFF, 1px #E6E2D8, 10px radius): "Menunggu Verifikasi (3)" (ACTIVE in #F7EAE5 + #B85A3A text) | "Semua Riwayat".

2. Asymmetric Split Operational Workspace (62% Left Table / 38% Right Live Proof Inspection Panel — replaces cramped modals so admin can verify receipts effortlessly):
   - Left Panel (#FFFFFF, 1px #E6E2D8, 16px radius):
     - Top search bar inside panel header: "Cari kode tagihan, penghuni, atau kamar...".
     - Clean verification list/table divided by 1px #EFECE4 hairlines (columns: "Penghuni & Kamar", "Tagihan", "Nominal", "Status & WA", "Aksi"):
       1. (SELECTED ROW highlighted subtly in #FAF5F2 with 2px left #B85A3A accent bar): "Raka Pratama · Kamar A104" | Mono "INV-202612-014 · Des 2026" | Mono Bold "Rp 1.850.000" | Warm Ochre "● Menunggu Verifikasi" + subtle WA pill "WA: Terkirim" | "Periksa"
       2. "Nadia Putri · Kamar B202" | Mono "INV-202612-019 · Des 2026" | Mono Bold "Rp 1.450.000" | Warm Ochre "● Menunggu Verifikasi" + "WA: Terkirim" | "Periksa"
       3. "Dimas Saputra · Kamar C101" | Mono "INV-202612-021 · Des 2026" | Mono Bold "Rp 2.200.000" | Warm Ochre "● Menunggu Verifikasi" + Muted Crimson "WA: Gagal ↻" (subtle retry icon) | "Periksa"
       4. (History sample row): "Siti Rahmawati · Kamar B201" | Mono "INV-202612-011 · Des 2026" | Mono Bold "Rp 1.900.000" | Muted Sage "● Diterima" + "WA: Terkirim" | Quiet outline link "Kuitansi"
   - Right Inspection Panel (#FFFFFF, 1px #E6E2D8, 16px radius, 20px padding):
     - Header: Mono eyebrow "PEMERIKSAAN BUKTI TRANSFER" + Title "INV-202612-014" + Warm Ochre badge "Menunggu Verifikasi".
     - Clean hairline-divided metadata block: Penghuni "Raka Pratama (Kamar A104)", Nominal Transfer Mono Bold "Rp 1.850.000", Waktu Unggah "9 Des 2026, 14:22 WIB".
     - Clean framed Transfer Receipt Preview image container (Warm Linen #F2EFE9 backdrop, 1px #E6E2D8 border, 12px radius) showing a crisp Indonesian mobile banking transfer receipt (BCA m-Transfer Rp 1.850.000 to Ibu Hj. Hendrawan) with subtle "Buka ukuran penuh ↗" link below.
     - Action footer (1px #EFECE4 top divider): Two clear buttons — Secondary crimson-tinted outline button "Tolak Bukti" on left + Primary solid Deep Terracotta (#B85A3A) button "Sahkan Lunas" on right.
```

---

### Layar 9: Laporan Kerusakan Fasilitas — Admin (`/admin/damage-reports`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Facility Maintenance & Damage Reports (/admin/damage-reports), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Laporan Kerusakan" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Laporan Kerusakan Fasilitas" on left; right shows "● WhatsApp: Aktif", bell icon, and "Hafiz · Pengelola".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) cards, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- STRICT ANTI-SLOP: Replace old neon purple category tags with quiet Warm Linen (#F2EFE9) monospace category tags (#44403C text, 1px #E6E2D8 border). Zero purple anywhere.

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Header Row:
   - Left: Title "Laporan kerusakan fasilitas" (22px Bold #1C1917) + subtitle "Tindak lanjuti keluhan fasilitas kamar dari penghuni dan catat progres teknisi."
   - Right: Quiet inline summary counters in JetBrains Mono: "2 Baru · 2 Diproses · 8 Selesai".

2. Filter & Search Bar (#FFFFFF, 1px #E6E2D8, 12px radius):
   - Search input ("Cari judul kendala, nomor kamar, atau nama penghuni..."), Status dropdown ("Semua Status", "Baru", "Sedang Diproses", "Selesai", "Ditolak"), and Category dropdown ("Semua Kategori", "AC", "Kelistrikan", "Air & Saluran", "Mebel & Kasur", "Internet & WiFi").

3. Breathable 3-Column Maintenance Ticket Grid (gap 20px, Crisp Ivory #FFFFFF cards, 1px #E6E2D8 border, 16px radius):
   - Show 6 realistic boarding-house maintenance cards. Each card has crisp structure:
     - Top row: Quiet Warm Linen mono category chip ("AC", "AIR & SALURAN", "KELISTRIKAN", "INTERNET", "MEBEL") on left + Muted semantic status pill on right (Neutral Stone "● Laporan Baru", Warm Ochre "● Sedang Diproses", Muted Sage "● Selesai").
     - Title (15px SemiBold #1C1917) + 2-line plain Indonesian description (#6B655E).
     - Optional realistic attached issue photo thumbnail (120px height, 10px radius, 1px #E6E2D8 border) on 3 of the cards (e.g., AC indoor unit, sink faucet, desk hinge).
     - Quiet metadata bar (1px #EFECE4 top hairline): Mono "Kamar A104" · "Raka Pratama" on left, "8 Des 2026" on right.
     - Action footer: Clean secondary white outline button (#FFFFFF, 1px #D6D0C4, 10px radius) "Perbarui Status & Catatan" (or highlighted terracotta outline on "Laporan Baru" cards).
   - Realistic ticket examples:
     1. "AC kamar kurang dingin" (AC · Kamar A104 · Raka Pratama · Laporan Baru · with photo)
     2. "Keran wastafel menetes" (Air & Saluran · Kamar B201 · Siti Rahmawati · Sedang Diproses · with photo + quiet note "Teknisi dijadwalkan besok 10:00 WIB")
     3. "Stopkontak dekat meja longgar" (Kelistrikan · Kamar C101 · Dimas Saputra · Laporan Baru)
     4. "Sinyal WiFi lantai 2 melambat" (Internet · Kamar B202 · Nadia Putri · Sedang Diproses)
     5. "Engsel pintu lemari lepas" (Mebel · Kamar C103 · Bagas Wibowo · Selesai · with photo)
     6. "Lampu kamar mandi redup" (Kelistrikan · Kamar A101 · Arif Hidayat · Selesai)
```

---

### Layar 10: Rekap & Analisis Pendapatan (`/admin/reports`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Admin Revenue Recap & Financial Analysis (/admin/reports), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Rekap Pendapatan" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Rekap & Analisis Pendapatan" on left; right shows "● WhatsApp: Aktif", bell icon, and "Hafiz · Pengelola".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) panels, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- STRICT ANTI-SLOP: NO rainbow stat cards, NO neon blue bar chart, NO clashing neon green export button. Charts use Deep Terracotta (#B85A3A) bars; all Rupiah figures strictly in JetBrains Mono (tabular-nums).

MAIN CONTENT (max-width 1280px, 28px padding, vertical gap 20px):
1. Header Row:
   - Left: Title "Rekap & analisis pendapatan sah" (22px Bold #1C1917) + subtitle "Laporan keuangan berdasarkan seluruh pembayaran berstatus terverifikasi lunas."
   - Right: ONE solid Deep Terracotta (#B85A3A) button with thin download icon "Ekspor Laporan CSV".

2. Date Range & Search Filter Bar (#FFFFFF, 1px #E6E2D8, 12px radius):
   - Left: Calendar icon + "Rentang tanggal:" + date input "01/07/2026" + "s/d" + date input "10/12/2026" + quiet text action "Reset".
   - Right: Search input ("Cari kode tagihan atau nama penghuni...").

3. 3-Column Financial KPI Strip (Crisp Ivory #FFFFFF cards, 1px #E6E2D8 border, 16px radius, uniform thin monochrome Warm Stone #6B655E icons — NO colorful icon squares):
   - Card 1: "Total pendapatan terverifikasi" -> Mono Bold "Rp 128.450.000" + subtle Sage "72 transaksi sah"
   - Card 2: "Rata-rata nilai transaksi" -> Mono Bold "Rp 1.784.000" + Warm Stone "Per pembayaran sewa bulanan"
   - Card 3: "Unit kamar berkontribusi" -> Mono Bold "18 Kamar" + Warm Stone "Aktif menghasilkan pendapatan"

4. Revenue by Room Bar Chart Panel (#FFFFFF, 1px #E6E2D8, 16px radius, 24px padding):
   - Header: "Distribusi pendapatan per nomor kamar" + subtitle "Total akumulasi penerimaan sewa terverifikasi per unit."
   - Clean crisp vertical bar chart with rounded top corners (6px), solid Deep Terracotta (#B85A3A) fill, subtle #EFECE4 horizontal gridlines, JetBrains Mono Y-axis ("Rp 0", "Rp 5 jt", "Rp 10 jt", "Rp 15 jt") and X-axis room codes ("A101", "A102", "A104", "B201", "B202", "B204", "C101", "C102", "C103").

5. Verified Transactions Ledger Table (#FFFFFF, 1px #E6E2D8, 16px radius):
   - Panel title bar: "Daftar transaksi pembayaran terverifikasi" on left, subtle mono count "72 transaksi" on right.
   - Header on Warm Linen (#F2EFE9): "Kode Tagihan", "Penghuni", "Kamar", "Periode", "Nominal Masuk", "Waktu Verifikasi", "Verifikator".
   - 5 crisp rows separated by 1px #EFECE4 hairlines with JetBrains Mono codes & amounts (e.g., "INV-202612-011 · Siti Rahmawati · B201 · Desember 2026 · Rp 1.900.000 · 8 Des 2026, 09:40 · Ibu Hj. Hendrawan").
```

---

## Bagian C — 3 Sub-Halaman Penghuni

> Gunakan proyek Google Stitch yang sama agar shell Portal Penghuni (`#F2EFE9` sidebar + `#F7F5F0` canvas) otomatis konsisten dengan Layar 4.

### Layar 11: Informasi Kamar Saya (`/tenant/my-room`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Tenant My Room & House Rules page (/tenant/my-room), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md and Layar 4 (Tenant Dashboard).

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Kamar Saya" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Informasi Kamar Saya" on left; right shows notification bell and single user chip "Raka Pratama · Kamar A104".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) cards, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- STRICT ANTI-SLOP: NO purple sparkles icon, NO dark-blue contact card, NO neon green price text.

MAIN CONTENT (max-width 1120px, 28px padding, vertical gap 24px):
1. Quiet Page Header:
   - Title "Informasi kamar Anda" (22px Bold #1C1917) + subtitle "Rincian unit kamar sewa, fasilitas yang tersedia, dan tata tertib hunian."

2. Asymmetric 2-Column Layout (64% Left / 36% Right, gap 24px):
   - Left Column — Room Overview Panel (#FFFFFF, 1px #E6E2D8, 16px radius, 24px padding):
     - Clean sunlit architectural photograph of the tenant's modern warm room at top (190px height, 12px radius, zero overlapping text).
     - Unit Identity Row (1px #EFECE4 bottom divider):
       - Left: Mono eyebrow "UNIT TERDAFTAR" (#B85A3A), large Mono Bold "Kamar A104" (28px #1C1917), subtitle "Deluxe Ensuite · Lantai 1 · 18 m²".
       - Right: Label "Tarif sewa" (#6B655E), Mono Bold "Rp 1.850.000" (22px #1C1917) + "/ bulan".
     - Lease Period Strip (Warm Linen #F2EFE9 fill, 1px #E6E2D8 border, 12px radius, padding 14px):
       - Thin calendar icon + "Masa sewa: 1 Juni 2026 — 1 Juni 2027" on left; Muted Sage pill "● Aktif" on right.
     - Facilities Section:
       - Heading "Fasilitas kamar" (15px SemiBold #1C1917, thin home/check line icon — NO sparkles icon!).
       - Clean 2-column grid of 6 structured Warm Alabaster (#F7F5F0) facility items with subtle Muted Sage check icons: "Kasur Springbed Queen", "AC 1/2 PK", "Kamar Mandi Dalam", "Lemari 2 Pintu", "Meja Kerja & Kursi", "WiFi 100Mbps".

   - Right Column (stacked cleanly, gap 20px):
     - Top Panel (#FFFFFF, 1px #E6E2D8, 16px radius, 22px padding): **Tata tertib kos**
       - Heading with thin shield-line icon "Tata tertib kos".
       - Clean numbered or hairline-spaced list of 5 real boarding-house rules in calm Warm Umber (#44403C):
         1. "Tamu lawan jenis dilarang menginap di dalam kamar."
         2. "Gerbang kos ditutup pukul 23:00 WIB (akses kunci mandiri tetap aktif)."
         3. "Dilarang merokok di dalam kamar ber-AC."
         4. "Jaga kebersihan dapur bersama dan buang sampah pada tempatnya."
         5. "Pembayaran sewa dilakukan sebelum tanggal 10 setiap bulan."
     - Bottom Panel (Warm Linen #F2EFE9 surface, 1px #E6E2D8 border, 16px radius, 22px padding): **Kontak pengelola kos**
       - Heading "Kontak pengelola kos" + manager name "Ibu Hj. Hendrawan (Pengelola)" + subtle hours "Respons cepat 08:00 – 21:00 WIB".
       - Full-width solid Deep Terracotta (#B85A3A) button with phone/chat icon "Hubungi via WhatsApp".
```

---

### Layar 12: Tagihan & Pembayaran Penghuni (`/tenant/invoices`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Tenant Invoices & Manual Bank Transfer Upload (/tenant/invoices), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Tagihan & Bayar" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Tagihan & Upload Bukti Pembayaran" on left; right shows bell icon and "Raka Pratama · Kamar A104".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) panels, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- STRICT ANTI-SLOP: Replace the old blue-indigo gradient bank banner with a calm Crisp Ivory / Warm Linen architectural bank instruction card. All bank account numbers, invoice codes, and Rupiah amounts in JetBrains Mono (tabular-nums).

MAIN CONTENT (max-width 1120px, 28px padding, vertical gap 24px):
1. Quiet Page Header:
   - Title "Tagihan & pembayaran sewa kos" (22px Bold #1C1917) + subtitle "Transfer sesuai nominal tagihan ke rekening resmi pengelola lalu unggah bukti transfer Anda."

2. Official Bank Transfer Instructions Panel (#FFFFFF, 1px #E6E2D8, 16px radius, 22px padding — NO gradient background):
   - Top row: Thin bank icon + "Rekening resmi pengelola kos" (15px SemiBold #1C1917) + quiet note "Pastikan nominal transfer sesuai kode tagihan."
   - 2 side-by-side Warm Alabaster (#F7F5F0) bank blocks with 1px #E6E2D8 border (12px radius, 16px padding):
     - Left block: Subtle mono label "BANK CENTRAL ASIA (BCA)" (#6B655E) | Large Mono Bold "8730-1928-33" (#1C1917) | "a.n. Ibu Hj. Hendrawan" | Right-aligned crisp white outline button "Salin" with copy icon.
     - Right block: Subtle mono label "BANK MANDIRI" (#6B655E) | Large Mono Bold "137-00-9821-445" (#1C1917) | "a.n. Ibu Hj. Hendrawan" | Right-aligned crisp white outline button "Salin".

3. Tenant Invoices List Panel (#FFFFFF, 1px #E6E2D8, 16px radius — structured list divided by clean 1px #EFECE4 horizontal hairlines, showing all 4 key tenant billing states cleanly):
   - Panel header: "Daftar tagihan sewa" on left, filter pills "Semua", "Perlu Dibayar", "Lunas" on right.
   - Row 1 (BELUM BAYAR — Actionable):
     - Left: Mono Bold "INV-202612-014" + Neutral Stone pill "● Belum Bayar" | Subtext "Periode Desember 2026 · Kamar A104 · Jatuh tempo 10 Des 2026"
     - Right: Mono Bold "Rp 1.850.000" + solid Deep Terracotta (#B85A3A) primary button "Unggah Bukti Transfer"
   - Row 2 (DITOLAK — Shows rejection feedback clearly):
     - Left: Mono Bold "INV-202611-014B" + Muted Crimson pill "● Ditolak" | Subtext "Periode Tambahan Listrik · Jatuh tempo 25 Nov 2026" | Calm inline Crimson-tinted notice strip (#FBECEC, 1px #EBC8C8): "Catatan admin: Foto struk terpotong, nominal transfer tidak terbaca."
     - Right: Mono Bold "Rp 150.000" + solid Deep Terracotta button "Unggah Ulang Bukti"
   - Row 3 (MENUNGGU VERIFIKASI):
     - Left: Mono Bold "INV-202611-014" + Warm Ochre pill "● Menunggu Verifikasi" | Subtext "Periode November 2026 · Bukti diunggah 8 Nov 2026"
     - Right: Mono Bold "Rp 1.850.000" + quiet Warm Ochre status label "Sedang ditinjau pengelola"
   - Row 4 (LUNAS — Digital Receipt available):
     - Left: Mono Bold "INV-202610-014" + Muted Sage pill "● Lunas" | Subtext "Periode Oktober 2026 · Diverifikasi 7 Okt 2026"
     - Right: Mono Bold "Rp 1.850.000" + crisp white outline button with document icon "Lihat Kuitansi"
```

---

### Layar 13: Laporan Kerusakan Fasilitas — Penghuni (`/tenant/damage-reports`)

> Copy-paste prompt di bawah ini ke Google Stitch:

```text
Design a desktop web application screen (1440px wide) for "KosManage" — Tenant Facility Damage Reports (/tenant/damage-reports), strictly matching the Warm Architectural Hospitality shell and design system from DESIGN.md.

VISUAL SYSTEM:
- Exact 240px Warm Linen (#F2EFE9) sidebar with "Lapor Kerusakan" active (#F7EAE5 fill, #B85A3A text & icon).
- Topbar title: "Laporan Kerusakan Fasilitas" on left; right shows notification bell and "Raka Pratama · Kamar A104".
- Warm Alabaster (#F7F5F0) canvas, Crisp Ivory (#FFFFFF) cards, 1px #E6E2D8 borders, Deep Espresso (#1C1917) ink, single accent Deep Terracotta (#B85A3A).
- STRICT ANTI-SLOP: NO purple category badges, NO dark-blue admin reply callout box, NO emojis.

MAIN CONTENT (max-width 1120px, 28px padding, vertical gap 24px):
1. Header Row:
   - Left: Title "Laporan kerusakan fasilitas kamar" (22px Bold #1C1917) + subtitle "Laporkan kendala AC, air, listrik, WiFi, atau mebel kamar Anda dan pantau tindak lanjutnya."
   - Right: ONE solid Deep Terracotta (#B85A3A) primary button "+ Kirim Laporan Baru".

2. Clean 2-Column Tenant Reports Grid (gap 20px, Crisp Ivory #FFFFFF cards, 1px #E6E2D8 border, 16px radius, 22px padding):
   - Card 1 (Active / In Progress with Admin Reply):
     - Top row: Quiet Warm Linen mono category tag "AC" (#44403C on #F2EFE9) on left + Warm Ochre status pill "● Sedang Diproses" on right.
     - Title (16px SemiBold #1C1917): "AC kamar kurang dingin dan menetes"
     - Description (13.5px #6B655E): "Sejak kemarin malam suhu AC tidak dingin meskipun disetel 18 derajat dan ada tetesan air tipis di bawah unit."
     - Clean rounded-10px photo attachment thumbnail (140px height, 1px #E6E2D8 border).
     - Calm Admin Follow-Up Box (Warm Linen #F2EFE9 surface with 2px left Deep Terracotta #B85A3A accent stripe, 10px radius, 12px padding — NO neon blue box!):
       - Micro-label "Tanggapan pengelola · 9 Des 2026" (#B85A3A)
       - Plain text: "Teknisi AC sudah dijadwalkan untuk pengecekan dan cuci unit besok pukul 10:00 WIB."
     - Footer (1px #EFECE4 top hairline): Mono "Kamar A104" on left, "Dilaporkan 8 Des 2026" on right.
   - Card 2 (Resolved):
     - Top row: Mono category tag "KELISTRIKAN" + Muted Sage pill "● Selesai".
     - Title: "Lampu kamar mandi berkedip"
     - Description: "Lampu LED di kamar mandi mulai berkedip saat dinyalakan sejak minggu lalu."
     - Calm Admin Follow-Up Box: "Lampu sudah diganti baru oleh petugas kos."
     - Footer: Mono "Kamar A104" on left, "Dilaporkan 19 Nov 2026" on right.
   - Card 3 (Resolved):
     - Top row: Mono category tag "MEBEL" + Muted Sage pill "● Selesai".
     - Title: "Engsel pintu lemari pakaian longgar"
     - Description: "Pintu lemari sebelah kanan agak miring saat ditutup karena baut engsel mengendur."
     - Footer: Mono "Kamar A104" on left, "Dilaporkan 4 Okt 2026" on right.
```
