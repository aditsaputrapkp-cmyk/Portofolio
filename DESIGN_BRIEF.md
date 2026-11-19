# Astra — Design brief v2

Arah: **Night Studio**. Revisi mengikuti permintaan pengguna pada 9 Oktober 2026. Wordmark menjadi Astra; nama pemilik profil tetap Adit Saputra. Referensi desain sebelumnya disimpan di DESIGN_BRIEF-v1.md.

## 1. Design principles
1. Identitas kuat, informasi jujur: foto pribadi, aktivitas nyata, status penghargaan dan peserta tidak dicampur.
2. Kontras yang tenang: charcoal lembut, teks putih hangat, lavender untuk tindakan, lime untuk aksen kecil. Tanpa halaman hitam pekat atau glow berlebihan.
3. Satu informasi, satu penyajian: teknologi tampil sebagai logo asli tanpa daftar nama berulang; accessible name dan tooltip tetap tersedia. Gerakan punya kontrol jeda dan reduced motion.

## 2. Visual direction
Studio personal yang modern dan percaya diri: header pill, judul besar, komposisi asimetris, foto transparan pada namecard dengan tali dan klip metal. Namecard berayun halus seperti kartu identitas tergantung; sorotan lavender menonjolkan foto dari baju hitam. Motif bintang Astra kecil menyatukan wordmark dan arsip. Hindari ikon palsu, efek orbit, glass panel menyeluruh, serta klaim sertifikat sebelum dokumen ada.

## 3. Design tokens
Background #22252B; surface #2B2E35; raised #343841; text #F6F5F1; muted #ADB0BA; accent #C9B9FF; accent-hover #D8CCFF; lime #C4E99B; decorative-line #444852; control-border #7D818D; error #FFB4AA; success #C4E99B. Charcoal menjaga suasana gelap tanpa menghilangkan detail. Lavender terasa kreatif dan membuat foto hangat menonjol; lime hanya untuk availability dan penanda kecil.

Bricolage Grotesque 600–800 untuk judul ekspresif; IBM Plex Sans 400–600 untuk isi yang stabil. Font lokal tetap dipakai. Display 56 / 88 / 108 px; h2 36 / 44 / 56; h3 22 / 24 / 28; lead 18 / 20 / 20; body 16; metadata 13. Line-height body 1.65, display 1.0. Spacing 4, 8, 12, 16, 24, 32, 48, 64, 96, 112. Gutter 20 / 32 / 48, max-width 1200. Radius kontrol 10, panel 20, namecard 26, pill 999. Shadow namecard 0 28px 60px rgba(0,0,0,.25); panel biasa cukup garis.

## 4. Screen inventory
Satu halaman: Beranda (#home), Tentang (#about), Pengalaman (#experience), Tools (#skills), Arsip (#achievements), Kontak (#contact), disclosure menu mobile. Arsip mempunyai filter Semua/Penghargaan/Kompetisi dan slot dokumen untuk lima catatan yang sudah ada. Tidak membuat dashboard upload atau sertifikat palsu.

## 5. User flow
Perekrut: identitas → Lihat pengalaman → peran dan institusi → arsip → CV/kontak.
Teknis: Tools → lihat logo dan tooltip → jeda animasi bila perlu → baca cara bekerja → kontak.
Bukti: Arsip → filter kategori → baca judul/tahun → status Dokumen menyusul; setelah file ditambahkan, aksi Lihat sertifikat tersedia.
Kolaborasi: Kontak → isi form → validasi → Siapkan email → draf dibuka di aplikasi email; salin alamat/draf sebagai fallback. Website tidak mengklaim email terkirim.
Mobile: buka menu → Tab ke tautan → pilih anchor → menu menutup dan fokus ke heading; Escape kembali ke trigger.

## 6. Layout per screen
Beranda: header pill Astra/nav/CV; kiri availability, peran, nama Adit Saputra, pengantar, CTA; kanan namecard menggantung dengan foto transparan. Footer hero berisi sosial dan petunjuk scroll.
Tentang: judul/nomor section → profil kiri → pendidikan dan IPK/semester kanan. Data dari konten lama dipertahankan.
Pengalaman: heading → dua kelompok timeline (akademik/profesional dan organisasi/kepanitiaan), tahun dan peran mudah dipindai.
Tools: heading + kontrol jeda → belt logo C++, Python, Java, PHP, JavaScript, HTML, CSS, Laravel, LaTeX, PostgreSQL, Docker; Canva dihapus dari UI. Tidak ada caption nama permanen atau daftar nama visual kedua. Soft skills ditampilkan sekali sebagai cara bekerja.
Arsip: heading → filter → grid kartu. Preview yang belum ada berupa area placeholder dokumen dengan label jujur, metadata judul/tahun/kategori. Model file dan cover siap untuk sertifikat PNG/JPG/PDF di assets/certificates.
Kontak: undangan besar → info/salin email kiri dan form kanan; footer Astra + copyright Adit Saputra.

## 7. Component library
Wordmark (penuh/ringkas), nav link (default/hover/focus/current), menu (closed/open), button (lavender/outline/icon; hover/focus/disabled), section header (judul/nomor/lead), hanging badge (idle/swing/reduced), logo tile (loaded/fallback; tooltip), logo belt (playing/paused/offscreen/reduced), timeline row (akademik/organisasi), archive filter (selected/unselected/focus), certificate card (pending/available), form field (empty/focus/filled/invalid), feedback (error/success/offline), copy control (idle/copied/manual fallback).

## 8. State
Beranda/Tentang/Pengalaman: teks langsung tampil, font fallback selama loading, foto/asset gagal tidak menghilangkan identitas; konten yang sudah dibuka tetap terbaca offline.
Tools: SVG lokal; kegagalan memakai fallback nama singkat. Empty menyembunyikan belt; reduced motion menampilkan logo diam tanpa duplikat.
Arsip: file null = Dokumen menyusul; cover null = placeholder; kategori tanpa hasil = Belum ada catatan pada kategori ini; file tersedia = Lihat sertifikat. Loading cover menjaga ukuran kartu, error cover kembali ke placeholder. File lokal pada halaman yang sudah dibuka tidak membutuhkan layanan API; tidak menjanjikan akses awal offline.
Kontak: field kosong/invalid diberi bantuan, fokus field pertama salah; copy async punya feedback; draf mempertahankan isi; offline tidak menghapus form. Tidak ada toast sukses pengiriman email.

## 9. Responsive behaviour
Desktop ≥1100: hero 7:5, nav penuh, timeline 2 kolom, arsip 3 kolom, kontak 5:7. Tablet 768–1099: header disclosure, hero 2 kolom jika cukup, arsip 2 kolom. Mobile 320–767: copy → CTA → namecard, timeline 1 kolom, arsip 1 kolom, info kontak → form. Tali/card mengecil tanpa memotong wajah; area marquee saja memakai clipping. Email wrap, field 16 px, tombol ≥44 px. Urutan DOM diselaraskan dengan urutan visual menu tiap breakpoint.

## 10. Accessibility
Teks/body minimum 4.5:1, batas kontrol/focus 3:1. Rasio token: text/bg 14.08:1, muted/bg 7.09:1, muted/surface 6.28:1, bg/lavender 8.68:1; angka aktual dihitung saat implementasi. Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), dengan audit lebih lanjut untuk klaim kepatuhan penuh.

Skip link, satu h1, heading terstruktur, focus ring lavender, Tab/Shift+Tab, Enter/Space, Escape disclosure; aria-expanded/controls menu, aria-current navigasi, aria-pressed filter, label form dan error-describedby, hasil aksi role=status. Foto memiliki alt bermakna; logo visual duplikat aria-hidden, daftar semantic nama tools tersedia untuk screen reader. Animasi belt dan kartu berhenti pada prefers-reduced-motion. Kontrol jeda eksplisit mencakup kedua animasi dekoratif. Tidak ada efek berkedip atau scroll hijacking.

## Persiapan sertifikat
Data disimpan di certificates.js. Set file dan cover pada record terkait; tanpa file, link sertifikat tidak ditampilkan. Petunjuk penempatan dan contoh record disimpan di assets/certificates/README.md. Pengunggahan melalui dashboard berada di luar lingkup frontend statis ini.

## Pemeriksaan implementasi

- Browser desktop 1440 px, tablet 768 px, ponsel 390 px dan 320 px: tidak ada overflow horizontal.
- Foto PNG transparan dan 11 logo asli lokal berhasil dimuat. Satu h1, anchor fokus ke heading, menu Escape mengembalikan fokus ke trigger.
- Jeda dari hero maupun Tools menghentikan kartu dan belt bersama. Reduced motion diperiksa pada aturan CSS/JS; preferensi sistem tidak diubah.
- Filter arsip: Semua 5, Penghargaan 1, Kompetisi 4; aria-pressed dan pengumuman hasil mengikuti pilihan. Dokumen belum diisi tidak menampilkan link kosong.
- Form kosong dan email tidak valid menampilkan error per field; fokus ke field pertama, error nama hilang setelah diperbaiki. Uji tidak mengirim email.
- Seluruh 17 referensi aset HTML lokal tersedia; script.js dan certificates.js lolos pemeriksaan sintaks. Kontras nama/peran pada kartu 4.95:1; batas kontrol pada surface 3.49:1.
- Screenshot final disimpan sebagai preview-astra-desktop.jpg dan preview-astra-mobile.jpg.
