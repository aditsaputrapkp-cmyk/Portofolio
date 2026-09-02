"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");
    const revealElements = document.querySelectorAll(".reveal");
    const backTop = document.getElementById("backTop");
    const currentYear = document.getElementById("currentYear");
    const contactForm = document.getElementById("contactForm");

    function closeMenu() {
        if (!navMenu || !menuToggle) return;
        navMenu.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
            const isOpen = !navMenu.classList.contains("open");
            navMenu.classList.toggle("open", isOpen);
            menuToggle.classList.toggle("active", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });

        revealElements.forEach((element) => revealObserver.observe(element));

        const sections = document.querySelectorAll("main section[id]");

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                navLinks.forEach((link) => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === `#${entry.target.id}`
                    );
                });
            });
        }, { rootMargin: "-38% 0px -52% 0px" });

        sections.forEach((section) => sectionObserver.observe(section));
    } else {
        revealElements.forEach((element) => element.classList.add("visible"));
    }

    if (backTop) {
        window.addEventListener("scroll", () => {
            backTop.classList.toggle("show", window.scrollY > 550);
        });

        backTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    if (contactForm) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const name = document.getElementById("name")?.value.trim() || "";
            const email = document.getElementById("email")?.value.trim() || "";
            const subject = document.getElementById("subject")?.value.trim() || "";
            const message = document.getElementById("message")?.value.trim() || "";

            if (!name || !email || !subject || !message) {
                contactForm.reportValidity();
                return;
            }

            const destination = "aditsaputrapkp@gmail.com";
            const mailSubject = encodeURIComponent(subject);
            const mailBody = encodeURIComponent(
                `Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`
            );

            window.location.href =
                `mailto:${destination}?subject=${mailSubject}&body=${mailBody}`;

            contactForm.reset();
        });
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 720) closeMenu();
    });
});