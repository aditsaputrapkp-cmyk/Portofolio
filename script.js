"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const mobile = window.matchMedia("(max-width: 859px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const year = document.getElementById("currentYear");
  if (year) year.textContent = String(new Date().getFullYear());

  function closeMenu(restoreFocus = false) {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka menu");
    if (restoreFocus) menuToggle.focus();
  }
  if (menuToggle && navMenu) {
    menuToggle.hidden = false;
    navMenu.dataset.collapsible = "true";
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      navMenu.classList.toggle("open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) closeMenu(true);
    });
    document.addEventListener("click", event => {
      if (navMenu.classList.contains("open") && !event.target.closest(".header")) closeMenu();
    });
    function syncNavigationLayout() {
      const themeButton = document.querySelector(".theme");
      if (mobile.matches) menuToggle.after(navMenu);
      else if (themeButton) themeButton.before(navMenu);
    }
    syncNavigationLayout();
    mobile.addEventListener("change", () => {
      const restore = mobile.matches && navMenu.contains(document.activeElement);
      closeMenu(restore);
      syncNavigationLayout();
    });
  }

  // Keep links shared before the move to separate pages working.
  if (document.getElementById("home")) {
    const legacyPages = new Map([
      ["#about", "tentang.html"],
      ["#experience", "pengalaman.html"],
      ["#skills", "proyek.html"],
      ["#projects", "proyek.html"],
      ["#achievements", "achievement.html"],
      ["#contact", "kontak.html"]
    ]);
    function redirectLegacyLink() {
      const page = legacyPages.get(location.hash);
      if (page) location.replace(page);
    }
    redirectLegacyLink();
    window.addEventListener("hashchange", redirectLegacyLink);
  }

  const theme = document.querySelector(".theme");
  function applyTheme(light) {
    document.documentElement.classList.toggle("light", light);
    theme.textContent = light ? "☀" : "☾";
    theme.setAttribute("aria-label", light ? "Gunakan tema gelap" : "Gunakan tema terang");
  }
  try { applyTheme(localStorage.getItem("adit-theme") === "light"); } catch {}
  theme.addEventListener("click", () => {
    const light = !document.documentElement.classList.contains("light");
    applyTheme(light);
    try { localStorage.setItem("adit-theme", light ? "light" : "dark"); } catch {}
  });

  const belt = document.getElementById("toolBelt");
  const badge = document.getElementById("hangingBadge");
  const motionControls = ["motionToggle", "badgeMotionToggle"].map(id => document.getElementById(id)).filter(Boolean);
  const track = belt?.querySelector(".tool-track");
  const original = track?.querySelector(".tool-group");
  if (belt && track && original && motionControls.length) {
    const duplicate = original.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    track.appendChild(duplicate);
    belt.dataset.enhanced = "true";
    motionControls.forEach(control => { control.hidden = false; });
    let userPaused = false;
    let hovering = false;
    let beltInView = true;
    let badgeInView = true;

    function updateMotion() {
      const sharedPause = userPaused || document.hidden || reducedMotion.matches;
      const beltPaused = String(sharedPause || hovering || !beltInView);
      if (belt.dataset.paused !== beltPaused) belt.dataset.paused = beltPaused;
      const badgePaused = String(sharedPause || !badgeInView);
      if (badge && badge.dataset.motionPaused !== badgePaused) badge.dataset.motionPaused = badgePaused;
    }

    function updateMotionControls() {
      const reduced = reducedMotion.matches;
      motionControls.forEach(control => {
        control.disabled = reduced;
        control.setAttribute("aria-label", reduced ? "Animasi tools nonaktif" : userPaused ? "Lanjutkan animasi tools" : "Jeda animasi tools");
        const label = control.querySelector("span");
        if (label) label.textContent = reduced ? "Animasi nonaktif" : userPaused ? "Lanjutkan animasi" : "Jeda animasi";
        const icon = control.querySelector("svg path");
        if (icon) icon.setAttribute("d", userPaused && !reduced ? "m8 5 11 7-11 7Z" : "M8 5v14M16 5v14");
      });
    }

    function updateMotionPreference() {
      updateMotion();
      updateMotionControls();
    }

    motionControls.forEach(control => control.addEventListener("click", () => {
      userPaused = !userPaused;
      updateMotionPreference();
    }));
    belt.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") {
        hovering = true;
        updateMotion();
      }
    });
    belt.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") {
        hovering = false;
        updateMotion();
      }
    });
    reducedMotion.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", updateMotion);
    if ("ResizeObserver" in window) {
      new ResizeObserver(([entry]) => {
        const width = entry.borderBoxSize?.[0]?.inlineSize ?? original.offsetWidth;
        if (width > 0) {
          belt.style.setProperty("--belt-duration", (width / 28).toFixed(2) + "s");
        }
      }).observe(original, { box: "border-box" });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { beltInView = entries[0].isIntersecting; updateMotion(); }).observe(belt);
      if (badge) new IntersectionObserver(entries => { badgeInView = entries[0].isIntersecting; updateMotion(); }).observe(badge);
    }
    updateMotionPreference();
  }
  document.querySelectorAll(".tool-image img").forEach(image => {
    function showFallback() {
      image.hidden = true;
      const fallback = image.parentElement.querySelector(".tool-fallback");
      if (fallback) fallback.hidden = false;
    }
    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
  });

  const emailAddress = "aditsaputrapkp@gmail.com";
  const copyEmail = document.getElementById("copyEmail");
  const copyFeedback = document.getElementById("copyFeedback");
  async function writeClipboard(text) {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(text);
  }
  if (copyEmail && copyFeedback) {
    copyEmail.hidden = false;
    copyEmail.addEventListener("click", async () => {
      copyEmail.disabled = true;
      try {
        await writeClipboard(emailAddress);
        copyFeedback.classList.remove("is-error");
        copyFeedback.textContent = "Alamat email berhasil disalin.";
      } catch {
        copyFeedback.classList.add("is-error");
        copyFeedback.textContent = "Salin manual: " + emailAddress;
      } finally { copyEmail.disabled = false; }
    });
  }

  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");
  const draftFallback = document.getElementById("draftFallback");
  const copyDraft = document.getElementById("copyDraft");
  const draftText = document.getElementById("draftText");
  const offlineFeedback = document.getElementById("offlineFeedback");
  if (form && feedback && draftFallback && draftText) {
    form.noValidate = true;
    const fields = ["name", "email", "subject", "message"].map(id => document.getElementById(id));
    const names = {name:"Nama",email:"Email",subject:"Subjek",message:"Pesan"};
    function validate(field) {
      let message = "";
      if (!field.value.trim()) message = names[field.id] + " perlu diisi.";
      else if (field.type === "email" && field.validity.typeMismatch) message = "Masukkan alamat email yang valid, misalnya nama@email.com.";
      document.getElementById(field.id + "-error").textContent = message;
      if (message) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
      return !message;
    }
    fields.forEach(field => field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validate(field);
      if (!draftFallback.hidden) {
        draftFallback.hidden = true;
        draftText.hidden = true;
        feedback.textContent = "";
      }
    }));
    form.addEventListener("submit", event => {
      event.preventDefault();
      fields.forEach(field => { if (field.type !== "textarea") field.value = field.value.trim(); });
      const invalid = fields.filter(field => !validate(field));
      if (invalid.length) {
        feedback.textContent = "";
        invalid[0].focus();
        return;
      }
      const [name, email, subject, message] = fields.map(field => field.value.trim());
      const body = "Nama: " + name + "\nEmail: " + email + "\n\nPesan:\n" + message;
      draftText.value = "Kepada: " + emailAddress + "\nSubjek: " + subject + "\n\n" + body;
      draftFallback.hidden = false;
      feedback.textContent = "Draf siap. Selesaikan pengiriman di aplikasi email Anda. Jika aplikasi tidak terbuka, gunakan Salin draf email.";
      window.location.href = "mailto:" + emailAddress + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
    if (copyDraft) copyDraft.addEventListener("click", async () => {
      copyDraft.disabled = true;
      try {
        await writeClipboard(draftText.value);
        feedback.textContent = "Draf email berhasil disalin. Tempelkan ke aplikasi email untuk mengirim.";
      } catch {
        draftText.hidden = false;
        draftText.focus();
        draftText.select();
        feedback.textContent = "Salin draf dari kotak di bawah, lalu tempelkan ke aplikasi email Anda.";
      } finally { copyDraft.disabled = false; }
    });
    function updateConnection() { if (offlineFeedback) offlineFeedback.hidden = navigator.onLine; }
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    updateConnection();
  }
  const cards = [...document.querySelectorAll(".certificate-card")];
  const records = new Map((window.ASTRA_CERTIFICATES || []).map(record => [record.id, record]));
  cards.forEach(card => {
    const record = records.get(card.dataset.certificate);
    if (!record) return;
    card.dataset.category = record.category;
    card.querySelector("h3").textContent = record.title;
    card.querySelector(".certificate-description").textContent = record.description;
    card.querySelector(".certificate-year").textContent = record.year;
    card.querySelector(".certificate-tag").textContent = record.label;
    const link = card.querySelector(".certificate-link");
    const state = card.querySelector(".certificate-state");
    if (record.file) {
      link.href = record.file;
      card.querySelector(".certificate-preview").href = record.file;
      link.setAttribute("aria-label", "Lihat sertifikat: " + record.title);
      link.hidden = false;
      state.classList.add("is-available");
      state.lastChild.textContent = "Dokumen tersedia";
      card.querySelector(".preview-caption").textContent = "Pratinjau tidak tersedia";
    }
    const cover = card.querySelector(".certificate-cover");
    const placeholder = card.querySelector(".certificate-placeholder");
    if (record.cover) {
      cover.alt = "Pratinjau sertifikat " + record.title;
      cover.addEventListener("load", () => { placeholder.hidden = true; cover.hidden = false; });
      cover.addEventListener("error", () => { placeholder.hidden = false; cover.hidden = true; });
      cover.src = record.cover;
    }
  });
  const filterControls = [...document.querySelectorAll(".filter-button")];
  const archiveCount = document.getElementById("archiveCount");
  const archiveEmpty = document.getElementById("archiveEmpty");
  const archiveStatus = document.getElementById("archiveStatus");
  filterControls.forEach(control => control.addEventListener("click", () => {
    const category = control.dataset.filter;
    filterControls.forEach(button => button.setAttribute("aria-pressed", String(button === control)));
    let count = 0;
    cards.forEach(card => {
      card.hidden = category !== "all" && category !== card.dataset.category;
      if (!card.hidden) count++;
    });
    if (archiveCount) archiveCount.textContent = String(count).padStart(2, "0") + " SERTIFIKAT";
    if (archiveEmpty) archiveEmpty.hidden = count !== 0;
    if (archiveStatus) archiveStatus.textContent = count + " sertifikat ditampilkan untuk " + (control.dataset.filter === "all" ? "Semua." : control.textContent.trim() + ".");
  }));

});
