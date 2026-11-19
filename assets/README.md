# Aset

Logo SVG dari [Devicon](https://github.com/devicons/devicon), varian original. Lisensi ada di icons/DEVICON-LICENSE.txt.

Font Bricolage Grotesque dan IBM Plex Sans dari distribusi Google Fonts. Lisensi SIL Open Font License disertakan di fonts/. File font lokal dideklarasikan dalam fonts.css dengan font-display swap.

Favicon dibuat untuk portofolio ini.

PostgreSQL dan Docker memakai SVG original dari Devicon; Canva tidak dipakai di UI.

Foto Astra: foto pengguna diedit dengan built-in image_gen untuk menghapus latar dan orang lain. Output transparan disimpan di astra-portrait.png. Prompt final dan mode ada di imagegen-prompts.md.

Sertifikat: baca certificates/README.md; data file/cover dikelola di ../certificates.js.

Diorama kamar belajar: `diorama.js` membangun adegan voxel isometrik dengan Three.js r149 lokal di `vendor/three.min.js` (tanpa CDN). Teks UI memakai font pixel Silkscreen dari Google Fonts (OFL, lisensi di `fonts/SILKSCREEN-OFL.txt`). Semua tekstur (jendela malam, poster, layar laptop) digambar lewat canvas, jadi tidak ada file gambar tambahan. Tanpa WebGL, komponen menampilkan pesan fallback.
