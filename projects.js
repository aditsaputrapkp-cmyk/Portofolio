"use strict";

// Tambahkan satu objek per website. Isi cover dengan lokasi screenshot jika tersedia.
const projects = [
  {
    title: "Sistem Informasi Posyandu Tersayang",
    description: "Aplikasi untuk kader posyandu balita dengan fitur antrean, pendaftaran, pencatatan hasil pengukuran, dan rekap imunisasi. Akses fitur memerlukan akun kader.",
    url: "https://posyandu-tersayang-preview.vercel.app/",
    cover: "assets/posyandu-tersayang-cover.webp",
    tools: ["Laravel", "Inertia.js", "React", "TypeScript", "Tailwind CSS", "MySQL", "Laravel Reverb"]
  },
  {
    title: "AcaraKu KKN",
    description: "Timeline, rundown, dan checklist KKN Desa Merak Belantung dapat dilihat tanpa login. Pengelolaan jadwal mendukung peran Admin, Anak Acara, dan PJ Proker.",
    url: "https://acaraku-kkn.vercel.app/#timeline",
    cover: "assets/acaraku-kkn-cover.webp",
    tools: ["Python", "Flask", "JavaScript", "SQLite", "Turso", "Vercel"]
  },
  {
    title: "BerkasFlow",
    description: "Studio konversi berkas tanpa akun untuk PDF, dokumen Office, gambar, dan data. Mendukung OCR, pengolahan PDF, serta konversi offline dengan modul yang sudah diunduh.",
    url: "https://berkasflow.vercel.app/",
    repo: "https://github.com/aditsaputrapkp-cmyk/BerkasFlow",
    cover: "assets/berkasflow-cover.webp",
    tools: ["React", "TypeScript", "Vite", "Ant Design", "FastAPI"]
  },
  {
    title: "ANN Classification Studio",
    description: "Aplikasi interaktif untuk mencoba dua model jaringan saraf MLP pada dataset CDC Diabetes dan Dry Bean. Pilih model, masukkan fitur, lalu lihat klasifikasi dan skor tiap kelas.",
    url: "https://ann-classification-studio.vercel.app/",
    repo: "https://github.com/aditsaputrapkp-cmyk/ann-classification-studio",
    cover: "assets/ann-classification-cover.webp",
    tools: ["Python", "Flask", "MLP", "Vercel"]
  },
  {
    title: "StegoFish",
    description: "Aplikasi kriptografi yang menggabungkan Modified Blowfish dan steganografi Random LSB untuk mengenkripsi pesan dan menyembunyikannya dalam gambar. Dilengkapi dekripsi, evaluasi algoritma, dan perbandingan citra.",
    url: "https://stegofish.vercel.app/",
    repo: "https://github.com/zann06/TugasBesarKriptografi",
    cover: "assets/stegofish-cover.svg",
    tools: ["Python", "Flask", "NumPy", "Pillow", "Vercel"]
  },
  {
    title: "Untukmu",
    description: "Ruang digital bertema galaksi untuk menyimpan pesan pribadi, kenangan, dan doa.",
    url: "https://untukmu-sable.vercel.app/",
    repo: "https://github.com/Project-Tim-A-Sosial-Kelompok-8/Untukmu",
    cover: "assets/untukmu-cover.svg",
    tools: ["Next.js", "React", "TypeScript", "React Three Fiber", "Vercel"]
  },
  {
    title: "RoKost",
    description: "Portofolio interaktif dengan kamar 3D. Putar kamar, pilih aktivitas karakter, dan kumpulkan bintang dari benda di dalamnya.",
    url: "index.html",
    repo: "https://github.com/aditsaputrapkp-cmyk/Portofolio",
    cover: "",
    tools: ["HTML", "CSS", "JavaScript", "Three.js"]
  }
];

const list = document.getElementById("projectList");
const template = document.getElementById("projectTemplate");
for (const project of projects) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.querySelector("h2").textContent = project.title;
  card.querySelector("p").textContent = project.description;
  const link = card.querySelector("a");
  link.href = project.url;
  link.setAttribute("aria-label", "Buka website " + project.title + " di tab baru");
  if (project.repo) {
    const source = card.querySelector(".project-source");
    source.href = project.repo;
    source.setAttribute("aria-label", "Source Code " + project.title + " di GitHub, tab baru");
    source.hidden = false;
  }
  const preview = card.querySelector(".project-preview");
  preview.textContent = project.title;
  if (project.cover) {
    const img = new Image();
    img.alt = "";
    img.onload = () => preview.replaceChildren(img);
    img.src = project.cover;
  } else if (project.url === "index.html") {
    const frame = document.createElement("iframe");
    frame.title = "Pratinjau RoKost";
    frame.tabIndex = -1;
    frame.inert = true;
    frame.loading = "lazy";
    frame.src = project.url + "?preview=1";
    preview.replaceChildren(frame);
    new ResizeObserver(() => {
      frame.style.transform = "scale(" + preview.clientWidth / 1280 + ")";
    }).observe(preview);
  }
  for (const tool of project.tools || []) {
    const tag = document.createElement("li");
    tag.textContent = tool;
    card.querySelector("ul").append(tag);
  }
  list.append(card);
}
