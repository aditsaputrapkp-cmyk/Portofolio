# Arsip sertifikat Astra

Taruh file PDF/PNG/JPG/WebP dan gambar cover di folder ini. Edit record yang sesuai di ../../certificates.js.

Contoh untuk medali-emas:

```js
file: "assets/certificates/medali-emas.pdf",
cover: "assets/certificates/medali-emas-cover.jpg"
```

File dan cover bersifat opsional. `file: null` menjaga status Dokumen belum ditambahkan dan menyembunyikan tautan. `cover: null` memakai placeholder. Mengisi file menampilkan Lihat sertifikat. Cover dapat diisi tanpa file, tetapi status dokumen tetap menunggu.

Judul, deskripsi, label, tahun, dan kategori berasal dari record yang sama. Untuk menambah record baru, tambahkan juga fallback article dengan data-certificate yang sama di index.html agar isi tetap tersedia tanpa JavaScript. Filter mengambil kategori setiap card.

UI ini belum menyediakan backend atau dashboard unggah. File lokal direferensikan relatif terhadap halaman, sehingga bekerja pada hosting statis maupun halaman lokal.
