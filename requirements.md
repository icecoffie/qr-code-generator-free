# Kebutuhan Produk — msync QR (`qr.msync.web.id`)

## Tujuan Utama
Menyediakan web app generator QR code statis yang sederhana, gratis sepenuhnya, berjalan 100% di sisi browser, dan siap di-deploy ke Cloudflare Pages untuk subdomain `qr.msync.web.id`.

## Daftar Kebutuhan Fungsional

1. **Validasi Tautan Otomatis**
   - Menerima tautan website (`https://`, `http://`), nama domain singkat (otomatis dinormalisasi ke `https://` dengan indikasi jelas), serta skema tautan valid lainnya (`mailto:`, `tel:`).
   - Menolak input kosong, format tautan rusak, spasi ilegal, atau skema tidak aman (`javascript:`, `data:`) dengan pesan kesalahan yang jelas.
   - Menampilkan string URL final yang benar-benar disandikan ke dalam QR code.

2. **QR Code Statis & Permanen (Tanpa Expired)**
   - Generasi QR code berjalan 100% di browser menggunakan standar ISO/IEC 18004 tanpa server backend, tanpa database, dan tanpa URL redirect/shortener.
   - Menggunakan tingkat koreksi galat **Level H (30%)** agar QR selalu valid dan mudah dipindai bahkan saat dipasangi logo di tengah.

3. **Opsi Tambah Logo di Tengah QR**
   - Pengguna dapat mengunggah file logo (PNG, SVG, JPG, WebP) langsung dari perangkat (diproses lokal via FileReader, tidak dikirim ke server).
   - Tersedia kontrol ukuran logo dalam batas aman keterbacaan (16%–26%) serta opsi latar belakang putih bersih di balik logo agar kontras tetap terjaga.
   - Pengguna dapat menghapus logo kapan saja dengan satu klik.

4. **Opsi Frame Sederhana "SCAN ME"**
   - Toggle aktif/nonaktif untuk membungkus QR code dengan frame sederhana bertuliskan `"SCAN ME"`.
   - Menjaga *quiet zone* standar di sekeliling QR code agar tetap mudah dipindai kamera ponsel.
   - Tersedia dua variasi tampilan simpel (Klasik Gelap dan Minimalis Garis) yang otomatis ikut ter-render pada pratinjau maupun file unduhan.

5. **Pratinjau Real-time & Ekspor Siap Pakai**
   - Pratinjau diperbarui secara instan saat tautan, logo, atau opsi frame berubah.
   - Mendukung unduhan **PNG resolusi tinggi** (1200px), unduhan **SVG vektor**, serta tombol **Salin Gambar** langsung ke clipboard.

6. **Kesiapan Deploy Cloudflare Pages**
   - Build statis bersih (`pnpm build:static` -> `dist/public`) tanpa ketergantungan server Node di produksi.
   - Menyertakan file `_redirects` untuk SPA routing di Cloudflare Pages.
