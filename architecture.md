# Arsitektur & Desain — msync QR (`qr.msync.web.id`)

## Arsitektur Aplikasi

- **Tipe Aplikasi**: Single-Page Application (SPA) statis 100% sisi klien (*client-side*). Tidak menggunakan backend, database, atau layanan redirect/shortlink pihak ketiga.
- **Tech Stack**: React 19, Vite 7, TypeScript, Tailwind CSS v4, Lucide Icons, dan pustaka `qrcode` (ISO/IEC 18004).
- **Kompatibilitas Cloudflare Pages**:
  - Build command: `pnpm build:static` (menjalankan `vite build`)
  - Output directory: `dist/public`
  - Fallback SPA: `client/public/_redirects` (`/* /index.html 200`)
  - Siap dihubungkan langsung ke custom domain `qr.msync.web.id` di Cloudflare Pages tanpa konfigurasi Worker/server tambahan.
- **Jaminan QR Permanen (Tanpa Expired)**:
  - Setiap QR code disandikan langsung dari URL asli pengguna di memori browser (`QRCode.create(url, { errorCorrectionLevel: 'H' })`).
  - Tidak ada tautan perantara, tidak ada pelacakan, dan tidak ada ketergantungan pada server aktif setelah gambar diunduh.
  - Menggunakan tingkat koreksi galat **Level H (30%)** agar QR tetap terbaca akurat oleh pemindai meskipun diberi logo di bagian tengah atau dicetak pada media fisik.

## Struktur Proyek Utama

- `client/src/lib/urlValidator.ts` — Validasi dan normalisasi tautan (`http://`, `https://`, domain singkat, `mailto:`, `tel:`) serta penolakan skema berbahaya (`javascript:`, `data:`).
- `client/src/lib/qrEngine.ts` — Mesin pembuat matriks QR statis, generator SVG vektor murni (termasuk logo tertanam & frame "SCAN ME"), dan renderer Canvas resolusi tinggi untuk ekspor PNG serta salin ke clipboard.
- `client/src/pages/Home.tsx` — Antarmuka utama *split workbench* (panel kontrol di kiri, panggung pratinjau & ekspor di kanan).
- `client/src/lib/__tests__/qr.test.ts` — Pengujian otomatis Vitest untuk validasi URL dan integritas output matriks/SVG QR code.

## Desain Visual

### Kandidat Gaya Visual (Explorasi Awal)
1. **Swiss Industrial Utility** (*probabilitas: 0.07*) — Permukaan kertas hangat netral dengan garis tipis presisi, tipografi geometris tegas, dan aksen oranye sinyal untuk tindakan utama.
2. **Darkroom Monolith** (*probabilitas: 0.05*) — Mode gelap monokrom kontras tinggi bergaya konsol teknis dengan panggung QR bercahaya putih murni.
3. **Editorial Studio Print** (*probabilitas: 0.06*) — Gaya katalog cetak arsitektural dengan tipografi serif tajam dan batas kolom bergaya lembar spesifikasi.

**Pilihan Terpilih**: **Swiss Industrial Utility**

### Spesifikasi Gaya Terpilih

- **Design Movement**: Swiss Industrial Utility — terinspirasi dari alat ukur presisi Dieter Rams dan studio cetak modern yang menempatkan fungsi, kejelasan, dan kepercayaan teknis di atas dekorasi.
- **Core Principles**:
  1. **Zero Friction**: Pengguna langsung bertemu kotak input tautan dan pratinjau QR aktif tanpa halaman pemasaran yang menghalangi.
  2. **Honest Precision**: Menampilkan URL yang benar-benar disandikan dan spesifikasi QR (`Statis · Level H · Tanpa Expired`) secara transparan.
  3. **Print-Ready Clarity**: Kontras tinggi antara bidang kontrol yang tenang dan panggung QR putih bersih agar pratinjau merepresentasikan hasil cetak sebenarnya.
- **Color Philosophy**: Latar belakang kertas hangat (`#F6F5F0`) mengurangi silau dibandingkan putih murni, sementara kartu putih bersih (`#FFFFFF`) dan tinta hitam pekat (`#141413`) menonjolkan ketajaman modul QR. Aksen tunggal oranye sinyal (`#E8590C`) memberi penekanan tegas pada tombol unduh utama dan status aktif.
- **Layout Paradigm**: *Asymmetric Split Workbench* — kolom kiri (58%) menumpuk kontrol input tautan, unggah logo, dan toggle frame secara ringkas; kolom kanan (42%) berupa panggung pratinjau lengket (*sticky*) di atas pola titik drafting halus dengan tombol ekspor PNG, SVG, dan Salin Gambar.
- **Signature Elements**:
  - Latar belakang *drafting dot-grid* halus pada area pratinjau QR.
  - Badge teknis monospasi (`qr.msync.web.id`, `STATIS · LEVEL H · PERMANEN`).
  - Frame `"SCAN ME"` bergaya kartu cetak dengan proporsi *quiet zone* standar ISO.
- **Interaction Philosophy**: Setiap perubahan tautan, logo, atau toggle frame langsung memperbarui pratinjau dalam hitungan milidetik tanpa tombol "Generate" yang berulang. Validasi memberi umpan balik spesifik secara instan.
- **Animation**: Transisi mikro cepat dan terukur (`150ms ease-out`) untuk pergantian status frame, unggah logo, dan konfirmasi salin clipboard; tanpa animasi mengambang yang mengganggu fokus kerja.
- **Typography System**: `Plus Jakarta Sans` untuk judul, label antarmuka, dan teks frame `"SCAN ME"` yang tegas; `JetBrains Mono` untuk input tautan, indikator validasi URL, dan metadata teknis.
- **Brand Essence**: Generator QR code statis pribadi yang cepat, gratis selamanya, dan siap pakai tanpa drama — untuk penggunaan sehari-hari maupun cetak di `qr.msync.web.id`. (Presisi, Jujur, Ringkas).
- **Brand Voice**: Langsung pada inti, teknis namun ramah, bebas basa-basi pemasaran.
  - Contoh 1: *"Tempel tautan valid, tambahkan logo bila perlu, lalu unduh QR permanen."*
  - Contoh 2: *"Disandikan langsung di browser — tanpa redirect, tanpa batas waktu."*
- **Wordmark & Logo**: Tanda blok geometris 3-kotak menyerupai pola *finder* QR code dengan satu sudut beraksen oranye sinyal, dipasangkan dengan wordmark `msync QR` dalam `Plus Jakarta Sans` semi-tebal.
- **Wordmark & Logo**: Tanda blok geometris 3-kotak menyerupai pola *finder* QR code dengan satu sudut beraksen crema (`#8B5A3C`), dipasangkan dengan wordmark `msync QR` dalam `Plus Jakarta Sans` semi-tebal.
- **Signature Brand Color**: Roasted Espresso (`#5C3820`).
- **Color Philosophy**: Palet Espresso hangat — latar belakang krem oat (`#F7F4EF`) terasa nyaman di mata, kartu putih bersih (`#FFFFFF`) menjaga keterbacaan panggung QR, tinta espresso pekat (`#231710`) memberi kontras 17.4:1 yang tetap optimal untuk pemindai QR, dipadukan aksen cokelat roast (`#5C3820`) dan crema (`#8B5A3C`).
