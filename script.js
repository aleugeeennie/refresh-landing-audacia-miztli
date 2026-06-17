/* ==========================================================
   AUDACIA CLOUD LANDING JS
   Sin frameworks. Optimizado para móviles y reduced motion.
   ========================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* -------------------------------
     HELPERS
  -------------------------------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* -------------------------------
     THEME TOGGLE
  -------------------------------- */
  function initTheme() {
    const root = document.documentElement;
    root.dataset.theme = "dark";
    try { localStorage.setItem("audacia-theme", "dark"); } catch (error) {}
  }

  /* -------------------------------
     CUSTOM CURSOR
  -------------------------------- */
  function initCursor() {
    if (!isFinePointer || prefersReduced) return;

    const dot = $(".cursor-dot");
    const follower = $(".cursor-follower");
    if (!dot || !follower) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followerX = mouseX;
    let followerY = mouseY;

    document.body.classList.add("cursor-ready");

    window.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    }, { passive: true });

    const interactiveSelectors = "a, button, input, select, textarea, .bento-card, .stat-card, .price-card, .faq-item, .testimonial-card, .step-card, .security-card, .audacia-dashboard-shell, .mobile-sheet, .mobile-links a";
    $$(interactiveSelectors).forEach((item) => {
      item.addEventListener("mouseenter", () => document.body.classList.add("cursor-active"));
      item.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));
    });

    const render = () => {
      followerX += (mouseX - followerX) * 0.14;
      followerY += (mouseY - followerY) * 0.14;
      follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(render);
    };

    render();
  }

  /* -------------------------------
     SCROLL STATES
  -------------------------------- */
  function initScrollStates() {
    const progress = $(".progress-bar span");
    const header = $("#siteHeader");
    const floating = $(".floating-cta");

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progressValue = height > 0 ? (scrollTop / height) * 100 : 0;

      if (progress) progress.style.width = `${progressValue}%`;
      if (header) header.classList.toggle("is-scrolled", scrollTop > 24);
      if (floating) floating.classList.toggle("is-visible", progressValue > 55);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* -------------------------------
     MOBILE NAV
  -------------------------------- */
  function initNav() {
    const toggle = $(".nav-toggle");
    const menu = $("#mobileMenu");
    const backdrop = $(".mobile-backdrop", menu || document);
    const close = $(".mobile-close", menu || document);
    const links = menu ? $$("a", menu) : [];

    if (!toggle || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.setAttribute("aria-hidden", String(!open));
    };

    toggle.addEventListener("click", () => {
      setOpen(!menu.classList.contains("is-open"));
    });

    [backdrop, close].forEach((button) => {
      if (!button) return;
      button.addEventListener("click", () => setOpen(false));
    });

    links.forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function initHeroVideo() {
    const video = $(".hero-video-bg");
    if (!video) return;

    const markLoaded = () => video.classList.add("is-loaded");
    if (video.readyState >= 2) markLoaded();
    video.addEventListener("canplay", markLoaded, { once: true });
  }

  /* -------------------------------
     INTERSECTION OBSERVER
  -------------------------------- */
  function animateCounter(element) {
    if (element.dataset.counted === "true") return;

    element.dataset.counted = "true";
    const target = Number(element.dataset.count || "0");
    const prefix = element.dataset.prefix || "";
    const suffix = element.dataset.suffix || "";
    const duration = 1350;
    const start = performance.now();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(easeOutCubic(progress) * target);
      element.textContent = `${prefix}${value}${suffix}`;

      if (progress < 1) requestAnimationFrame(tick);
      else element.textContent = `${prefix}${target}${suffix}`;
    };

    requestAnimationFrame(tick);
  }

  function initRevealObserver() {
    const targets = $$(".reveal, .split-title, .fade-up, .counter");
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");

        if (entry.target.classList.contains("counter")) {
          animateCounter(entry.target);
        } else {
          $$(".counter", entry.target).forEach(animateCounter);
        }

        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -6% 0px"
    });

    targets.forEach((target) => observer.observe(target));
  }

  /* -------------------------------
     FAQ
  -------------------------------- */
  function initFAQ() {
    $$(".faq-item").forEach((item) => {
      const button = $("button", item);
      if (!button) return;

      button.addEventListener("click", () => {
        const isOpen = item.classList.contains("active");

        $$(".faq-item").forEach((other) => {
          other.classList.remove("active");
          const otherButton = $("button", other);
          if (otherButton) otherButton.setAttribute("aria-expanded", "false");
        });

        item.classList.toggle("active", !isOpen);
        button.setAttribute("aria-expanded", String(!isOpen));
      });
    });
  }

  /* -------------------------------
     HERO TILT + PARALLAX
  -------------------------------- */
  function initHeroMotion() {
    const heroTilt = $("#heroTilt");
    if (!heroTilt || prefersReduced) return;

    const card = $(".audacia-dashboard-shell", heroTilt) || $(".dashboard-card", heroTilt);
    if (!card) return;

    let parallaxY = 0;
    let raf = null;

    const renderTransform = (rx = 8, ry = -4, tx = 0, ty = 0) => {
      card.style.transform = `translate3d(${tx}px, ${ty + parallaxY}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };

    const onScroll = () => {
      parallaxY = Math.min(window.scrollY * 0.05, 34);
      if (!isFinePointer) renderTransform(5, 0, 0, 0);
    };

    if (isFinePointer) {
      heroTilt.addEventListener("mousemove", (event) => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = heroTilt.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          const rotateY = -4 + x * 11;
          const rotateX = 8 - y * 9;
          renderTransform(rotateX, rotateY, x * 18, y * 12);
        });
      });

      heroTilt.addEventListener("mouseleave", () => {
        renderTransform(8, -4, 0, 0);
      });
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -------------------------------
     CANVAS PARTICLES
  -------------------------------- */
  function initParticles(canvas) {
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext("2d");
    const palette = [
      "rgba(235, 51, 161, .55)",
      "rgba(115, 66, 226, .48)",
      "rgba(255, 255, 255, .34)",
      "rgba(235, 51, 161, .24)"
    ];

    let particles = [];
    let width = 0;
    let height = 0;
    let raf = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(118, Math.max(42, Math.floor(width * height / 12500)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.6 + 0.7,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * 0.45 + 0.15
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = index + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 128) {
            ctx.beginPath();
            ctx.globalAlpha = (1 - dist / 128) * 0.15;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      });

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const onResize = () => resize();

    resize();
    draw();

    window.addEventListener("resize", onResize);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        draw();
      }
    });
  }

  function initAllParticles() {
    $$(".particles-canvas").forEach(initParticles);
  }

  /* -------------------------------
     FORM + THANK YOU
  -------------------------------- */
  function initForm() {
    const form = $("#leadForm");
    const overlay = $("#thankyouOverlay");
    const close = $("#modalClose");
    const back = $("#modalBack");
    const error = $("#formError");

    const blockedDomains = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com", "msn.com"];

    const openOverlay = () => {
      if (!overlay) return;
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const closeOverlay = () => {
      if (!overlay) return;
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    if (close) close.addEventListener("click", closeOverlay);
    if (back) back.addEventListener("click", closeOverlay);
    if (overlay) {
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeOverlay();
      });
    }

    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (error) error.textContent = "";

      const formData = new FormData(form);
      const email = String(formData.get("email") || "").trim().toLowerCase();
      const domain = email.split("@")[1];

      if (!form.checkValidity()) {
        form.reportValidity();
        if (error) error.textContent = "Completa los campos requeridos para enviar tu solicitud.";
        return;
      }

      if (blockedDomains.includes(domain)) {
        if (error) error.textContent = "Utiliza un correo empresarial para continuar.";
        const emailInput = $("#email");
        if (emailInput) emailInput.focus();
        return;
      }

      sessionStorage.setItem("audaciaLeadName", String(formData.get("name") || ""));
      openOverlay();
      form.reset();
    });
  }

  /* -------------------------------
     THANK YOU PAGE PERSONALIZATION
  -------------------------------- */
  function initThanksPage() {
    const nameTarget = $("[data-thanks-name]");
    if (!nameTarget) return;

    const name = sessionStorage.getItem("audaciaLeadName");
    if (!name) return;

    const firstName = name.split(" ")[0];
    const line = $(".line", nameTarget);
    if (line) {
      line.textContent = `Gracias, ${firstName}.`;
      nameTarget.classList.add("is-visible");
    } else {
      nameTarget.textContent = `Gracias, ${firstName}.`;
    }
  }

  /* -------------------------------
     INIT
  -------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCursor();
    initScrollStates();
    initNav();
    initHeroVideo();
    initRevealObserver();
    initFAQ();
    initHeroMotion();
    initAllParticles();
    initForm();
    initThanksPage();
  });
})();
