# Design brief — Adit Saputra

Tema: **Field Notes — Digital Workshop**  
Tanggal: 9 Oktober 2026  
Status: keputusan desain lengkap, disusun sebelum perubahan kode frontend.

## Dasar produk dan batas lingkup

PRD yang disebut dalam pesan tidak tersedia di konteks percakapan atau direktori proyek. Brief ini memakai konten nyata dari index.html dan perilaku script.js sebagai dasar: portofolio Adit Saputra, mahasiswa Teknik Informatika ITERA, dengan profil, pendidikan, pengalaman akademik dan organisasi, kemampuan, prestasi, CV, serta kontak.

Audiens utama: perekrut magang/junior, calon rekan kolaborasi, dan komunitas akademik. Tujuan utama: pengunjung memahami siapa Adit, melihat bukti aktivitasnya, lalu membuka CV atau menghubungi. Target evaluasi desain: identitas dan fokus terbaca dalam satu viewport; CV dapat diakses dari header; kontak tercapai lewat satu tautan navigasi. Ini kriteria desain, bukan klaim hasil riset pengguna.

Website tetap satu halaman dengan anchor; data singkat ini belum membutuhkan routing, dashboard, login, atau detail proyek. Bahasa UI utama Indonesia, nama teknologi dan institusi dipertahankan. Tidak membuat proyek, testimoni, tingkat keahlian, atau hasil kompetisi baru. Tautan LinkedIn yang masih menuju beranda umum tidak ditampilkan sebagai profil pribadi. Angka IPK dan semester berasal dari konten lama, bukan verifikasi akademik baru.

## 1. Design principles — tiga aturan wajib

1. **Bukti mendahului dekorasi.** Nama, fokus, pengalaman nyata, institusi, dan tindakan berikutnya harus mudah dipindai. Label peserta tidak boleh berubah menjadi pemenang; tools tidak diberi persentase kemampuan tanpa dasar. Alasannya: portofolio mahasiswa membangun kepercayaan melalui bukti yang jujur.
2. **Satu hierarki, satu tindakan utama per konteks.** Hero mengarah ke pengalaman; header menyediakan CV; area kontak mengarah ke penyusunan email. Ukuran judul, kontras, dan whitespace menentukan prioritas. Alasannya: pengunjung bisa menilai profil tanpa menghadapi sekumpulan tombol yang bersaing.
3. **Gerak bisa dikendalikan, informasi tetap tersedia.** Logo tools bergerak horizontal dari kiri ke kanan; seluruh nama tools tetap tersedia dalam daftar statis. Tombol jeda, reduced motion, dan pause saat area tidak terlihat wajib. Alasannya: gerak memberi karakter tanpa menghalangi pembacaan atau navigasi.

## 2. Visual direction

Mood: hangat, teliti, eksperimental, berorientasi pada proses belajar dan membuat. Referensi bentuk: lembar catatan laboratorium, indeks arsip, specimen tipografi, nomor bab majalah, label alat di meja kerja. Ini arahan bentuk dan suasana, bukan penyalinan identitas sebuah merek.

Keputusan: latar kertas krem dengan tinta hijau arang; merah bata sebagai penanda tindakan; headline besar dan agak rapat; garis pemisah tipis; metadata kecil; komposisi asimetris 7:5. Tampilan terasa seperti buku kerja seorang pembuat software, sesuai pengalaman belajar, mengajar, dan berorganisasi.

Hero memakai nama besar dan komposisi dossier dengan monogram AS, label ITERA, serta anotasi pendidikan. Tanpa foto tersedia, monogram merupakan identitas yang jujur; tidak memakai foto stok. Bentuk bintang kecil dan garis teknis dipakai sebagai aksen diam. Area tools memakai tinta gelap sebagai jeda visual; logo berwarna asli berada pada tile terang agar tetap dikenali.

Hindari: glow neon menyeluruh, gradient pada setiap judul, glass card berulang, lingkaran orbit, progress bar kemampuan, efek mengetik, cursor kustom, scroll hijacking, dan animasi melompat pada setiap ikon. Alasannya: efek tersebut menenggelamkan konten dan membuat profil menyerupai template developer yang sama.

Motion: umpan balik tombol 160 ms; transisi menu 180 ms; tanpa reveal yang menyembunyikan konten sebelum JavaScript aktif. Logo tidak berputar atau memantul; hanya satu gerakan linear horizontal.

## 3. Design tokens

### Warna

| Token | Hex | Peran |
| --- | --- | --- |
| paper | #F4F1E8 | Latar utama, kesan catatan kerja |
| surface | #FFFDF7 | Dossier, field, tile logo |
| panel | #E8E2D6 | Bidang sekunder, stat akademik |
| ink | #20221E | Teks utama, area tools, footer |
| muted | #62645C | Deskripsi dan metadata pada latar terang |
| accent | #B9442B | Tombol utama, nomor bab, tautan penting |
| accent-hover | #963520 | Hover tombol utama |
| focus | #315BCB | Ring fokus pada latar terang |
| success | #2F6B4F | Konfirmasi tindakan lokal |
| error | #B73239 | Error field dan pesan |
| warning | #805B14 | Status koneksi |
| control-border | #888A7E | Batas field dan kontrol yang harus dikenali |
| divider | #D4CDBF | Garis dekoratif; bukan batas field |

Merah bata dipilih sebagai penanda yang terasa seperti tinta anotasi, cocok dengan tema kertas; arang menenangkan teks panjang; krem mengurangi kesan halaman putih klinis. Warna semantik selalu disertai teks atau ikon, tidak menjadi satu-satunya pembeda.

### Tipografi

**Bricolage Grotesque** 600–800 untuk identitas dan judul. Bentuk ekspresifnya memberi kepribadian pada nama tanpa ilustrasi berlebihan; keluarga variable menyediakan bobot dan optical size. Karakter ini dijelaskan oleh [pembuat font](https://github.com/ateliertriay/bricolage).

**IBM Plex Sans** 400–600 untuk paragraf, form, navigasi, dan metadata. Ritmenya lebih tenang untuk membaca CV-like content dan menyeimbangkan judul ekspresif. Keluarga dan distribusinya berasal dari [IBM Plex](https://github.com/IBM/plex). Fallback: Arial, sans-serif. Maksimum dua keluarga, font-display swap; bobot terbatas, tanpa font ketiga untuk sekadar dekorasi.

| Peran | Mobile | Tablet | Desktop | Line-height / bobot |
| --- | --- | --- | --- | --- |
| Nama/display | 56 px | 88 px | 120 px | 0.95 / 800 |
| Judul section | 36 px | 44 px | 56 px | 1.05 / 700 |
| Subjudul | 24 px | 28 px | 32 px | 1.2 / 600 |
| Judul item | 20 px | 22 px | 24 px | 1.3 / 600 |
| Lead | 18 px | 18 px | 20 px | 1.55 / 400 |
| Body/form | 16 px | 16 px | 16 px | 1.65 / 400 |
| Label/navigasi | 14 px | 14 px | 14 px | 1.4 / 500–600 |
| Caption | 13 px | 13 px | 13 px | 1.5 / 400 |

Gunakan ukuran fluid di antara breakpoint; ubah ke rem saat implementasi. Letter spacing display -0.045em, section -0.025em, label uppercase +0.08em. Uppercase hanya untuk label singkat, bukan paragraf. Panjang baris body maksimum 64 karakter.

### Spacing, radius, shadow

Spacing berbasis 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Gap ikon–label 8; antarfield 24; padding item 24–32; gap grid 32–48; antarsection 64 mobile, 80 tablet, 112 desktop. Container maksimum 1200 px; gutter 20 / 32 / 48 px.

Radius: 4 px untuk tag, 8 px untuk tombol/field, 12 px untuk dossier dan panel utama; 999 px hanya untuk status kecil. Pilihan sudut relatif tegas mendukung kesan lembar kerja.

Shadow: default none; dossier 0 14px 36px rgba(32,34,30,0.10); menu 0 8px 24px rgba(32,34,30,0.12). Frame arsip memakai offset shadow 8px 8px 0 #E8E2D6. Shadow membedakan lapisan fisik, bukan menyelimuti setiap komponen.

## 4. Screen inventory

Satu halaman, enam konteks utama; overlay menu termasuk keadaan UI, bukan route baru.

| Screen/konteks | Anchor | Tujuan |
| --- | --- | --- |
| Beranda | #home | Kenalkan nama, fokus, dan akses cepat ke pengalaman/CV |
| Tentang | #about | Tampilkan profil, pendidikan, lokasi, dan fakta akademik |
| Pengalaman | #experience | Perlihatkan aktivitas mengajar serta kepemimpinan/organisasi |
| Keahlian & tools | #skills | Tunjukkan bahasa, tools, dan cara bekerja; identitas motion |
| Prestasi | #achievements | Pisahkan penghargaan dan partisipasi secara jelas |
| Kontak | #contact | Siapkan email, salin alamat, buka kontak/CV |
| Menu mobile | Disclosure di header | Akses keenam anchor dan CV melalui keyboard/touch |

Tidak membuat screen CV internal: tautan yang tersedia membuka Google Drive. Footer merupakan bagian halaman, berisi identitas, sosial yang valid, dan kembali ke atas.

## 5. User flow

**Journey A — penilaian cepat perekrut.** Buka Beranda → baca nama dan fokus → pilih Lihat pengalaman → pindai Akademik & Profesional → baca organisasi atau prestasi → buka Lihat CV → lanjut ke halaman CV eksternal. Alasan: identitas, bukti, kemudian dokumen lebih rinci.

**Journey B — mencari kecocokan teknis.** Pilih Tools di navigasi → lihat logo bergerak dan nama tools → jeda bila ingin → baca daftar statis Pemrograman dan Web & Pendukung → baca soft skills → pilih kontak. Animasi tidak memuat satu-satunya informasi keahlian.

**Journey C — memeriksa rekam aktivitas.** Pilih Pengalaman → pindai tahun dan peran → baca kategori kedua → pilih Prestasi → bedakan Medali Emas, olimpiade, dan Peserta GemasTIK. Tidak ada tautan detail atau sertifikat apabila bukti belum tersedia.

**Journey D — kolaborasi.** Pilih Kontak → isi nama, email, subjek, pesan → tekan Siapkan email → validasi → jika salah, fokus field pertama dan tampilkan bantuan → jika valid, buka aplikasi email dengan draf → tampilkan Draf siap; selesaikan pengiriman di aplikasi email Anda. Jika aplikasi tidak terbuka, salin alamat/draf. Form tidak direset karena website tidak mengetahui apakah email terkirim.

**Journey E — CV langsung.** Pilih Lihat CV di header → buka Google Drive di tab baru dengan keterangan akses eksternal → jika jaringan/Drive bermasalah, gunakan kontak untuk meminta CV. Website tidak mengklaim download berhasil atau dapat mendeteksi status tab eksternal.

**Journey F — mobile/keyboard.** Fokus Buka menu → Enter/Space membuka disclosure → Tab melewati tautan sesuai urutan → pilih tujuan → menu menutup dan fokus menuju judul section → Escape juga menutup menu dan mengembalikan fokus ke tombol menu. Tidak memasang focus trap karena menu bukan dialog modal.

## 6. Layout per screen

### Header dan Beranda

Header sticky, tinggi 80 desktop / 68 mobile, latar paper solid: wordmark AS/Adit di kiri; anchor di tengah; Lihat CV di kanan. Mobile menyisakan wordmark, CV, dan tombol menu 44×44.

Hero grid 7:5: kiri status terbuka untuk kesempatan → label mahasiswa Informatika → h1 Adit Saputra → fokus web/software → deskripsi maksimum tiga baris → primary Lihat pengalaman dan secondary Lihat CV. Kanan dossier dengan monogram AS, ITERA, tahun pendidikan, dan anotasi belajar/membangun. Komposisi monogram bersifat dekoratif; data teks tetap tersedia.

Baris penutup hero: nomor lembar, GitHub/Instagram/email, dan petunjuk scroll. Jangan menggandakan semua metadata profil atau menampilkan tanggal lahir sebagai headline.

### Tentang

Heading bernomor 01 dan deskripsi singkat → kolom profil 7 dan pendidikan 5 → strip fakta IPK 3.91, semester 5, serta periode 2024–sekarang. Tanggal lahir tetap metadata kecil di profil. Lokasi Pangkalpinang/Bangka Belitung. Primary contextual action: Lihat CV; gunakan tautan sederhana supaya tidak bersaing dengan hero.

Komponen: SectionHeader, paragraph block, EducationRow, FactTile, InlineLink. Pendidikan disusun terbaru dahulu; pada mobile, profil → fakta → pendidikan.

### Pengalaman

Heading bernomor 02 → dua kolom: Akademik & Profesional (tiga item) dan Organisasi & Kepanitiaan (enam item). Tiap row: tahun, peran, institusi/acara, tag jenis aktivitas. Garis timeline mengikat urutan, tanpa ikon besar yang berulang. Primary contextual action: menuju kontak via inline link setelah daftar, bukan tombol pada tiap aktivitas.

Komponen: SectionHeader, TimelineGroup, TimelineRow, Tag. Tidak menambahkan tanggung jawab atau capaian yang belum ada pada data.

### Tools

Latar ink, heading bernomor 03 dengan teks paper → label TOOLBOX dan tombol Jeda animasi → belt logo → dua panel daftar Pemrograman dan Web & Pendukung → tiga soft skills. Primary interaction: Jeda/Lanjutkan animasi.

Logo belt memakai C++, Python, Java, PHP, JavaScript, HTML, CSS, Laravel, LaTeX, dan Canva. Word/Excel tetap terdaftar dengan nama; monogram W/X boleh menjadi fallback jika aset brand belum tersedia. SVG memakai sumber [Devicon](https://github.com/devicons/devicon); jangan menambah React/Figma hanya untuk mempercantik deretan.

Logo asli tidak didistorsi atau diwarnai ulang. Tile surface 104×112, icon 40×40, label 13 px, gap 20 px. Dua kelompok identik mengisi belt, translasi dari -50% ke 0% menghasilkan gerak kiri → kanan. Kecepatan 28 px/detik, linear; durasi disesuaikan lebar kelompok. Pause saat hover, fokus kontrol/area, dan keluar viewport. Tombol eksplisit mempertahankan pilihan pengguna. Reduced motion mengubahnya menjadi daftar diam tanpa duplikasi. Daftar kompetensi statis di bawah menjadi referensi lengkap.

### Prestasi

Heading bernomor 04 → penghargaan emas sebagai item sorotan → empat item lain sebagai daftar dengan garis pemisah. Tiap item: tahun, jenis kegiatan, nama kompetisi, bidang. Peserta GemasTIK tetap memiliki label peserta. Primary action: Lihat CV di bagian penutup bila pengunjung membutuhkan ringkasan. Tidak menampilkan tombol Lihat sertifikat tanpa file.

Komponen: AchievementFeature, AchievementRow, Tag, InlineLink. Desktop sorotan di kiri 5 kolom dan daftar di kanan 7; mobile sorotan lebih dulu.

### Kontak dan footer

Heading bernomor 05 → kalimat undangan singkat → grid 5:7. Kiri alamat email besar yang bisa wrap, tombol Salin email, telepon, GitHub, Instagram, dan CV. Kanan form nama/email (sebaris desktop), subjek, pesan, bantuan perilaku email, primary Siapkan email, region status dan tombol Salin draf setelah penyusunan.

Footer ink: wordmark, tahun otomatis, tautan sosial, Kembali ke atas. Status lokal harus menjelaskan tindakan yang sungguh terjadi.

## 7. Component library

| Komponen | Variant | State dan perilaku |
| --- | --- | --- |
| Container/Grid | 12 kolom, 8, 4 | Menyesuaikan breakpoint; urutan DOM sama dengan urutan baca |
| Wordmark | penuh / ringkas / inverse | default, hover, focus; link ke home |
| NavigationLink | desktop / disclosure | default, hover, focus, current; current memakai underline + aria-current location |
| MenuToggle | closed / open | focus, expanded; aria-expanded dan aria-controls |
| Button | primary bata / secondary outline / inverse / icon | default, hover, active, focus, disabled, busy bila benar-benar async |
| InlineLink | biasa / external | default, hover underline, focus; external punya nama/indikasi tab baru |
| SectionHeader | terang / inverse | nomor, label, judul h2, lead; tanpa state interaktif |
| StatusBadge | available / warning | titik + teks; tidak berkedip |
| Dossier | hero | default; frame dekoratif tanpa hover yang menyiratkan bisa diklik |
| FactTile | compact / akademik | nilai, label; no fake counters |
| TimelineRow | akademik / organisasi | tahun, peran, sumber, tag; bukan clickable card |
| Tag | category / achievement / participation | diam, teks jelas; bukan filter tanpa fungsi |
| ToolTile | SVG / fallback teks | asset-ready, asset-failed; nama selalu tersedia |
| ToolBelt | playing / user-paused / temporarily-paused / reduced | kontrol jeda eksplisit; duplikat tidak dibaca screen reader |
| SkillGroup | bahasa / web dan pendukung / soft skill | daftar statis, wrap, tidak memakai meter persen |
| Achievement | featured / row | penghargaan / kegiatan / peserta sebagai label konten |
| FormField | text / email / textarea | empty, filled, focus, invalid; label permanen, bantuan terhubung |
| Feedback | info / success / error / offline | teks + ikon; live region hanya untuk hasil tindakan |
| CopyControl | alamat / draf | default, copied, copy-failed; jika clipboard ditolak tampilkan teks yang bisa disalin manual |
| BackToTop | inline footer | hover, focus; tidak menghalangi field pada mobile |

## 8. State per screen kunci

Halaman statis tidak diberi spinner atau skeleton palsu. Loading hanya berarti aset sedang dimuat atau aksi clipboard berlangsung. Success pada screen konten berarti konten tampil, bukan toast.

| Screen | Empty | Loading | Error | Success | Offline |
| --- | --- | --- | --- | --- | --- |
| Beranda | Nama/fokus minimum; jika foto kosong gunakan monogram | Font fallback segera tampil; ruang visual tetap | Font gagal tetap memakai Arial; hero tetap terbaca | Nama, fokus, dan CTA terlihat | Konten yang sudah dimuat tetap terlihat; tidak menjanjikan akses awal offline |
| Tentang | Fakta opsional kosong disembunyikan; pendidikan kosong punya teks singkat | Teks langsung tampil | Data opsional bermasalah tidak menjadi angka 0 | Profil dan pendidikan terbaca | Konten lokal yang sudah dimuat dapat dibaca |
| Pengalaman | Belum ada pengalaman yang ditampilkan; arahkan ke profil/CV | Tanpa loader untuk daftar statis | Section tetap tampil; hindari seluruh halaman menjadi error karena satu item | Tahun/peran/institusi terbaca | Anchor dan daftar tetap bekerja pada halaman yang sudah terbuka |
| Tools | Belum ada tools yang ditampilkan; belt disembunyikan | Nama tools tampil selama SVG dimuat | SVG gagal → tile nama/monogram, tanpa broken image | Logo bergerak atau diam sesuai preferensi; daftar lengkap terbaca | Logo lokal/nama tetap tampil; animasi tidak membutuhkan jaringan |
| Prestasi | Belum ada prestasi yang ditampilkan; tanpa ilustrasi trofi palsu | Daftar langsung tampil | Aset dekoratif gagal tidak menghilangkan teks | Jenis penghargaan/partisipasi jelas | Teks lokal tetap terbaca setelah halaman dimuat |
| Kontak | Field kosong dengan label/bantuan | Copy singkat jika ada promise; mailto tidak punya status pengiriman | Email tidak valid → pesan field; clipboard gagal → copy manual | Email berhasil disalin / Draf siap; tidak mengklaim email terkirim | Peringatan koneksi; draf boleh disiapkan; pengiriman diselesaikan di aplikasi email |
| Menu | Tidak relevan; enam anchor tersedia | Buka/tutup langsung, tanpa spinner | Tanpa JS, tautan navigasi tetap terlihat | Expanded/collapsed terkomunikasi | Tautan anchor lokal tetap bekerja |

Saat offline, jangan mengosongkan form atau menonaktifkan penyusunan draf. CV eksternal tetap memerlukan jaringan; tampilkan keterangan ini pada status koneksi. Tidak membuat service worker sebagai kebutuhan desain ini.

## 9. Responsive behaviour

| Aspek | Mobile 320–767 | Tablet 768–1099 | Desktop ≥1100 |
| --- | --- | --- | --- |
| Grid | 4 kolom / satu kolom konten | 8 kolom / dua kolom selektif | 12 kolom; max 1200 |
| Gutter | 20 px | 32 px | 48 px |
| Header | 68 px; disclosure | disclosure; CV terlihat | 80 px; enam anchor penuh |
| Hero | Copy → CTA → dossier | grid dua kolom jika ruang cukup | 7:5, nama 120 px |
| Pengalaman | Akademik → organisasi | dua kolom seimbang | dua kelompok sejajar |
| Tools | belt clip di kontainer; daftar wrap | belt; dua panel | belt; dua panel |
| Prestasi | sorotan → daftar | sorotan + daftar | 5:7 |
| Kontak | info → nama → email → subjek → pesan | info di atas, form dua field bila cukup | 5:7; nama/email sebaris |
| Tombol | primary nyaman selebar area pada viewport sempit | sesuai label | inline, min-height 48 |

320 px tetap tanpa scroll horizontal halaman. Hanya logo belt memakai clipping internal. Email panjang wrap anywhere. Konten tidak dipangkas dengan fixed height. Header memberi scroll-margin agar anchor/fokus tidak tertutup. DOM mempertahankan urutan baca, tidak mengandalkan CSS order yang berbeda. Zoom 200% dan reflow pada 320 CSS px harus tetap berfungsi; cek setara 400% pada desktop.

## 10. Accessibility

Target: WCAG 2.2 AA, dibuktikan dengan pengecekan kontras dan pengujian keyboard; klaim kepatuhan menyeluruh membutuhkan audit lebih luas.

**Kontras.** Teks biasa minimum 4.5:1; teks besar minimum 3:1 menurut [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Batas kontrol dan indikator state penting minimum 3:1 menurut [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Rasio berikut dihitung dari hex token tanpa transparansi: ink/paper 14.21:1; muted/paper 5.32:1; paper/accent 4.74:1; focus/paper 5.33:1; success/paper 5.57:1; error/paper 5.27:1; control-border/surface 3.45:1. Divider dekoratif tidak dipakai untuk field. Pada ink, pakai paper untuk teks/focus yang kontras.

**Focus order.** Skip link → wordmark → navigasi/tombol menu → CV → CTA hero → sosial → tautan section → kontrol jeda → kontak/copy → nama → email → subjek → pesan → siapkan email → hasil/copy draf → footer. Pada disclosure mobile, urutan mengikuti layout wordmark, CV, menu, lalu daftar yang terbuka. Elemen dekoratif tidak masuk Tab. Ring 3 px offset 4 px; tidak ditutupi sticky header.

**Keyboard.** Tab/Shift+Tab menjangkau semua tindakan. Enter menjalankan link; Enter/Space menjalankan button. Escape menutup disclosure dan fokus kembali ke trigger; tidak memasang role menu untuk navigasi situs biasa. Pola dasar mengikuti [Disclosure WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Menu tertutup tidak menyisakan link tersembunyi dalam tab order. Pemilihan anchor mobile memindahkan fokus ke heading tujuan.

**Semantik dan ARIA.** lang=id; header/nav/main/footer; satu h1, h2 per section, h3 per kelompok/item. Tombol menu aria-expanded + aria-controls; section aktif aria-current=location. Input label eksplisit; autocomplete name/email; field invalid aria-invalid=true dan aria-describedby menuju teks error. Hasil copy/draf role=status atau aria-live=polite; validasi menyorot field pertama, tidak membaca error berulang saat setiap ketikan. Logo bermakna selalu memiliki nama teks; icon pendamping/dekorasi aria-hidden=true. Belt dekoratif tidak menghasilkan pembacaan berulang; daftar tools statis menjadi sumber semantik.

**Motion.** Gerak otomatis >5 detik mempunyai tombol Jeda/Lanjutkan yang persisten, bukan hanya pause selama hover, sesuai [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). prefers-reduced-motion menghentikan belt dan smooth scrolling. Tidak ada flash, autoplay audio, atau parallax. Fokus area belt menjeda sementara; tombol pengguna menentukan pause permanen.

**Touch dan feedback.** Target minimum internal desain 44×44 px, tombol utama 48 px tinggi, gap kontrol 8 px. Label tidak diganti placeholder. Tautan external memberi keterangan tab baru; link CV disebut Lihat CV karena URL adalah viewer. Form mailto mempertahankan isi, menyediakan salin email/draf, dan tidak menampilkan sukses pengiriman yang tidak dapat diverifikasi.

## Kriteria penerimaan sebelum penyerahan frontend

- Keenam section dan konten profil/aktivitas/kompetensi yang tersedia tetap terbaca.
- Tema paper/ink/bata, dua keluarga font, dossier, dan nomor bab konsisten.
- Logo tools bergerak kiri → kanan, loop tanpa celah, jeda eksplisit, reduced motion diam.
- Navigasi desktop/mobile, Escape, skip link, fokus anchor, CV, copy, dan validasi kontak berfungsi.
- Desktop, tablet, mobile 390 px dan 320 px tidak overflow horizontal.
- Tanpa JavaScript, teks dan navigasi utama tetap terlihat; tidak bergantung pada reveal animation.
- SVG/logo lokal memiliki fallback; error font/asset tidak menutup konten.
- Tidak ada pesan email terkirim, fake statistics, generic LinkedIn, atau tombol sertifikat kosong.


## Catatan implementasi dan verifikasi

Frontend telah menerapkan brief setelah dokumen ini selesai disusun. Pemeriksaan browser dilakukan pada desktop 1400×900, tablet 768×1024, serta mobile 390×844 dan 320×740; tidak ditemukan overflow horizontal. Menu diuji dengan Tab dan Escape, termasuk pengembalian fokus. Navigasi anchor memindahkan fokus ke heading tujuan. Semua sepuluh logo tools termuat; arah translasi logo bertambah dari nilai negatif menuju nol (kiri ke kanan), dan tombol jeda/lanjut mempertahankan pilihan pengguna.

Form kosong dan alamat email tidak valid diuji melalui UI. Salin email berhasil. Encoding subject/body, preservasi isian, feedback draf, dan fallback offline diuji dengan lingkungan JavaScript lokal tanpa membuka aplikasi email atau mengirim pesan. Integrasi pengiriman bergantung pada aplikasi email pengguna; website tidak menyediakan backend pengiriman. Reduced motion dan fallback tanpa JavaScript tersedia dalam kode, belum diaudit dengan seluruh kombinasi browser/assistive technology.

Preview tersimpan: [desktop](preview-desktop.jpg) dan [mobile 320 px](preview-mobile.jpg).
