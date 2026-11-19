"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const mobile = window.matchMedia("(max-width: 1099px)");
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
      const cvLink = document.querySelector(".header-cv");
      if (mobile.matches) menuToggle.after(navMenu);
      else if (cvLink) cvLink.before(navMenu);
    }
    syncNavigationLayout();
    mobile.addEventListener("change", () => {
      const restore = mobile.matches && navMenu.contains(document.activeElement);
      closeMenu(restore);
      syncNavigationLayout();
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href").slice(1);
      const destination = document.getElementById(id);
      if (!destination) return;
      event.preventDefault();
      const target = destination.querySelector("h1, h2") || destination;
      closeMenu();
      if (window.location.hash !== "#" + id) window.history.pushState(null, "", "#" + id);
      destination.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
      if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
    });
  });

  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (!visible.length) return;
      const id = visible[visible.length - 1].target.id;
      navLinks.forEach(link => {
        if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-15% 0px -65% 0px", threshold: 0 });
    document.querySelectorAll("main section[id]").forEach(section => activeObserver.observe(section));
  }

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
      const reduced = reducedMotion.matches;
      const sharedPause = userPaused || document.hidden || reduced;
      belt.dataset.paused = String(sharedPause || hovering || !beltInView);
      if (badge) badge.dataset.motionPaused = String(sharedPause || !badgeInView);
      motionControls.forEach(control => {
        control.disabled = reduced;
        control.setAttribute("aria-label", reduced ? "Animasi tools nonaktif" : userPaused ? "Lanjutkan animasi tools" : "Jeda animasi tools");
        const label = control.querySelector("span");
        if (label) label.textContent = reduced ? "Animasi nonaktif" : userPaused ? "Lanjutkan animasi" : "Jeda animasi";
        const svg = control.querySelector("svg");
        if (svg) svg.innerHTML = userPaused && !reduced ? '<path d="m8 5 11 7-11 7Z"/>' : '<path d="M8 5v14M16 5v14"/>';
      });
      const distance = original.getBoundingClientRect().width;
      if (distance > 0) belt.style.setProperty("--belt-duration", (distance / 28).toFixed(2) + "s");
    }
    motionControls.forEach(control => control.addEventListener("click", () => { userPaused = !userPaused; updateMotion(); }));
    belt.addEventListener("pointerenter", () => { hovering = true; updateMotion(); });
    belt.addEventListener("pointerleave", () => { hovering = false; updateMotion(); });
    reducedMotion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    if ("ResizeObserver" in window) new ResizeObserver(updateMotion).observe(original);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { beltInView = entries[0].isIntersecting; updateMotion(); }).observe(belt);
      if (badge) new IntersectionObserver(entries => { badgeInView = entries[0].isIntersecting; updateMotion(); }).observe(badge);
    }
    updateMotion();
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
      link.setAttribute("aria-label", "Lihat sertifikat: " + record.title);
      link.hidden = false;
      state.classList.add("is-available");
      state.lastChild.textContent = "Dokumen tersedia";
      card.querySelector(".preview-caption").textContent = "Pratinjau menyusul";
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
    if (archiveCount) archiveCount.textContent = String(count).padStart(2, "0") + " CATATAN";
    if (archiveEmpty) archiveEmpty.hidden = count !== 0;
    if (archiveStatus) archiveStatus.textContent = count + " catatan ditampilkan untuk " + (control.dataset.filter === "all" ? "Semua." : control.textContent.trim() + ".");
  }));

});
