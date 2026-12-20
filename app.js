/* ============================================================
   Subhranshu — portfolio interactions
   Plain JavaScript. No dependencies.
   ============================================================ */
(() => {
  "use strict";

  const root = document.documentElement;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  /* ── Theme ──────────────────────────────────────────────── */
  const themeMeta = $('meta[name="theme-color"]');
  const themeButtons = $$("#theme-toggle, #mobile-theme");

  function applyTheme(theme, persist = true) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#080b0b" : "#f1efe8");
    themeButtons.forEach((button) => {
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      if (button.id === "mobile-theme") {
        button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      }
    });
    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {}
    }
  }

  function toggleTheme() {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  }

  themeButtons.forEach((button) => button.addEventListener("click", toggleTheme));
  applyTheme(root.getAttribute("data-theme") || "dark", false);

  /* ── Header, progress, scrollspy ────────────────────────── */
  const header = $("#site-header");
  const progress = $("#scroll-progress");
  const navLinks = $$(".desktop-nav a");
  const sections = ["work", "capabilities", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    header.classList.toggle("is-scrolled", y > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) =>
            link.classList.toggle("is-active", link.dataset.nav === id)
          );
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ── Mobile menu ────────────────────────────────────────── */
  const menu = $("#mobile-menu");
  const menuToggle = $("#menu-toggle");

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("a", menu).forEach((link) => link.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && menu.classList.contains("is-open")) setMenu(false);
  });

  /* ── Reveal on scroll ───────────────────────────────────── */
  const revealItems = $$(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = Array.from(entry.target.parentElement.children).filter((el) =>
            el.classList.contains("reveal")
          );
          const index = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.transitionDelay = Math.min(index * 55, 275) + "ms";
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("in"));
  }

  /* ── Counters ───────────────────────────────────────────── */
  const counters = $$("[data-count]");
  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0;
    if (prefersReduced) {
      el.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach((counter) => (counter.textContent = counter.dataset.count));
  }

  /* ── Project filters ────────────────────────────────────── */
  const filterButtons = $$(".filter");
  const projectCards = $$(".project-card");
  const filterCount = $("#filter-count");

  function filterProjects(category) {
    let visible = 0;
    projectCards.forEach((card) => {
      const show = category === "all" || card.dataset.cat === category;
      card.classList.toggle("is-hidden", !show);
      if (show) {
        card.classList.add("in");
        visible += 1;
      }
    });
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (filterCount) {
      filterCount.textContent = `Showing ${visible} project${visible === 1 ? "" : "s"}`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => filterProjects(button.dataset.filter || "all"));
  });

  /* ── Decorative QR code ─────────────────────────────────── */
  const qrHost = $("#qr-code");
  if (qrHost) {
    const size = 21;
    const grid = Array.from({ length: size }, () => Array(size).fill(0));
    let seed = 7421;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const reserved = Array.from({ length: size }, () => Array(size).fill(false));

    function finder(x, y) {
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 7; col += 1) {
          const border = row === 0 || row === 6 || col === 0 || col === 6;
          const core = row >= 2 && row <= 4 && col >= 2 && col <= 4;
          grid[y + row][x + col] = border || core ? 1 : 0;
          reserved[y + row][x + col] = true;
        }
      }
      for (let row = -1; row < 8; row += 1) {
        for (let col = -1; col < 8; col += 1) {
          const gy = y + row;
          const gx = x + col;
          if (gy >= 0 && gy < size && gx >= 0 && gx < size) reserved[gy][gx] = true;
        }
      }
    }

    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (!reserved[y][x]) grid[y][x] = random() > 0.54 ? 1 : 0;
      }
    }

    let cells = "";
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (grid[y][x]) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
    qrHost.innerHTML = `<svg viewBox="0 0 ${size} ${size}" fill="#0a0f08" shape-rendering="crispEdges" aria-hidden="true">${cells}</svg>`;
  }

  /* ── Console tabs ───────────────────────────────────────── */
  const tabs = $$(".console-tab");
  function activateTab(tab) {
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.setAttribute("tabindex", active ? "0" : "-1");
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      activateTab(next);
    });
  });

  /* ── Terminal typing ────────────────────────────────────── */
  const typed = $("#typed-line");
  const phrases = [
    "currently building Campus-Mind-AI",
    "shipped Morrow Coffee Roasters",
    "open to select projects",
    "shipping small, then shipping again",
    "writing tests before the demo",
  ];
  if (typed && !prefersReduced) {
    let phrase = 0;
    let char = 0;
    let deleting = false;
    let timer = null;

    function typeLoop() {
      const text = phrases[phrase];
      if (!deleting) {
        char += 1;
        typed.textContent = text.slice(0, char);
        if (char === text.length) {
          deleting = true;
          timer = window.setTimeout(typeLoop, 2100);
          return;
        }
        timer = window.setTimeout(typeLoop, 44);
      } else {
        char -= 1;
        typed.textContent = text.slice(0, Math.max(0, char));
        if (char === 0) {
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          timer = window.setTimeout(typeLoop, 420);
          return;
        }
        timer = window.setTimeout(typeLoop, 18);
      }
    }
    timer = window.setTimeout(typeLoop, 1800);
    window.addEventListener("pagehide", () => window.clearTimeout(timer));
  }

  /* ── Case studies ───────────────────────────────────────── */
  const cases = {
    campus: {
      title: "Campus-Mind-AI",
      serif: "A campus, end to end.",
      tag: "Live",
      year: "2026",
      subtitle: "Multi-tenant campus operations — timetabling, attendance, exams, and ERP.",
      meta: [
        ["Role", "Full-stack & product"],
        ["Surface", "Web app + REST API"],
        ["Status", "Live"],
      ],
      brief:
        "Colleges run on spreadsheets and disconnected tools. The goal was one multi-tenant system that could schedule a whole institution without conflicts, while staying simple enough for staff to use every day.",
      built: [
        "Designed the multi-tenant data model — students, staff, rooms, courses, and terms scoped per college.",
        "Added constraint-based timetable generation with OR-Tools CP-SAT, conflict detection, and manual overrides.",
        "Built attendance, exams, and fee/ERP modules on one Django REST API with role-aware permissions.",
        "Created a React admin surface for scheduling, records, and reporting on top of the API.",
      ],
      stack: ["Python", "Django", "React", "PostgreSQL", "OR-Tools", "REST"],
      links: [
        ["Open live app", "https://campusmind-app.vercel.app"],
        ["Read the source", "https://github.com/subhranshu28-tech/Campus-Mind-AI"],
      ],
      note: "Open source · deployed on Vercel",
    },
    dropits: {
      title: "Dropits",
      serif: "Share it, then forget it.",
      tag: "Open source",
      year: "2026",
      subtitle: "A dependency-free file-sharing client with PINs, QR handoff, and expiry.",
      meta: [
        ["Role", "Frontend & integration"],
        ["Surface", "Static site + Node proxy"],
        ["Build", "No framework / no bundler"],
      ],
      brief:
        "Sharing a file shouldn't require an account. The product needed a short-lived, PIN-protected handoff that works from a browser and a phone camera — with no build step and no runtime dependencies.",
      built: [
        "Implemented the full lifecycle: create, PIN + link + QR, receive, optional password, delete.",
        "Built multi-file uploads up to 50 MB, with drag-and-drop and upload progress in plain JavaScript.",
        "Generated a scannable QR code in the browser and kept the API surface behind a small Node proxy.",
        "Added expiry windows (10 minutes, 1 hour, 24 hours) and password prompts on receive.",
      ],
      stack: ["Vanilla JS", "Node.js", "REST", "QR", "Web Crypto", "CSS"],
      links: [
        ["Read the source", "https://github.com/subhranshu28-tech/dropits"],
      ],
      note: "Educational clone · no runtime dependencies",
    },
    nova: {
      title: "Nova / Ai",
      serif: "Three surfaces, one product.",
      tag: "Live demo",
      year: "2026",
      subtitle: "An AI chat product with a Flutter client, React admin, and a Node bridge API.",
      meta: [
        ["Role", "Full-stack & integration"],
        ["Surface", "Mobile + web + API"],
        ["Status", "Admin demo live"],
      ],
      brief:
        "A single AI chat product needed a mobile client, an operations console, and a backend bridge without three diverging codebases. The API contract had to stay stable while providers changed underneath.",
      built: [
        "Built a Flutter chat client with streaming responses and a clean conversation model.",
        "Created a React admin console for users, models, usage, and conversation visibility.",
        "Wrote a Node/TypeScript bridge that normalizes providers behind one internal API.",
        "Kept configuration environment-based so local, preview, and production deployments share code.",
      ],
      stack: ["Flutter", "Dart", "React", "TypeScript", "Node.js", "AI"],
      links: [
        ["Open admin demo", "https://nova-admin-mjat.onrender.com"],
        ["Read the source", "https://github.com/subhranshu28-tech/Ai"],
      ],
      note: "Live admin demo on Render · source on GitHub",
    },
    pulseboard: {
      title: "Pulseboard",
      serif: "Operations, in real time.",
      tag: "Open source",
      year: "2026",
      subtitle: "A live ops dashboard with server-sent events and dependency-free charts.",
      meta: [
        ["Role", "Backend & frontend"],
        ["Surface", "Realtime web dashboard"],
        ["Build", "No chart library"],
      ],
      brief:
        "Operational metrics were checked by refreshing a page. The goal was a live view without adding a heavy observability stack or a front-end charting dependency.",
      built: [
        "Streamed metrics over server-sent events with automatic reconnect on the client.",
        "Stored time-series data in SQLite and served rolling windows for the dashboard.",
        "Drew line and area charts as hand-built SVG, including axes, labels, and a live point.",
        "Added event markers and threshold states for deploys, latency spikes, and backups.",
      ],
      stack: ["Node.js", "SSE", "SQLite", "SVG", "Vanilla JS"],
      links: [
        ["Read the source", "https://github.com/subhranshu28-tech/pulseboard"],
      ],
      note: "Open source · no charting library",
    },
    morrow: {
      title: "Morrow Coffee Roasters",
      serif: "Slow coffee, lively web.",
      tag: "Live site",
      year: "2026",
      subtitle: "A 3D-animated, scroll-driven website for a fictional small-batch roastery.",
      meta: [
        ["Role", "Brand, design & front-end"],
        ["Surface", "Interactive 3D website"],
        ["Build", "React + Three.js + GSAP"],
      ],
      brief:
        "The brief was self-set: build an original coffee-roastery site that feels warmer and more tactile than a template. It had to open with a hero object worth playing with, carry a full café story below it, stay quick to load, and never leave a blank hole if WebGL is unavailable.",
      built: [
        "Modelled the cup, saucer, floating beans and lighting procedurally in Three.js — no model downloads — and wired drag-to-spin with inertia, hover tilt and touch support.",
        "Layered GSAP ScrollTrigger and Lenis for a pinned hero, sticky craft cards and restrained reveals, with a reduced-motion path that renders everything statically.",
        "Built the surrounding site end to end: tabbed menu with cursor-following previews, single-origin roast cards, a coffee-club pricing toggle, gallery, live open/closed status and a working demo bag drawer.",
        "Kept the 3D scene in a lazy-loaded chunk behind an error boundary and context-loss handler, with a hand-drawn CSS fallback cup and separate vendor chunks for three.js and motion.",
      ],
      stack: ["React 19", "TypeScript", "Vite", "Three.js", "React Three Fiber", "GSAP", "Lenis", "CSS"],
      links: [
        ["Open live site", "https://subhranshu28-tech.github.io/kiln-coffee/"],
      ],
      note: "Self-initiated concept · original brand, copy and 3D scene",
    },
  };

  const caseDialog = $("#case-dialog");
  const caseContent = $("#case-content");
  const caseClose = $("#case-close");
  let lastFocus = null;

  function caseLinkMarkup(link, index) {
    const isPrimary = index === 0;
    return `<a class="btn ${isPrimary ? "btn-primary" : "btn-ghost"}" href="${link[1]}" target="_blank" rel="noopener noreferrer">${link[0]} ↗</a>`;
  }

  function openCase(id) {
    const study = cases[id];
    if (!study || !caseDialog) return;
    lastFocus = document.activeElement;
    caseContent.innerHTML = `
      <div class="case-kicker">
        <span>${study.year}</span>
        <span class="tag">${study.tag}</span>
      </div>
      <h2 id="case-title">${study.title}<span class="serif">${study.serif}</span></h2>
      <p class="case-sub">${study.subtitle}</p>
      <div class="case-hero">
        ${study.meta
          .map(
            (item) => `<div><span>${item[0]}</span><b>${item[1]}</b></div>`
          )
          .join("")}
      </div>
      <div class="case-section">
        <h3>The brief</h3>
        <p>${study.brief}</p>
      </div>
      <div class="case-section">
        <h3>What I built</h3>
        <ul>${study.built.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
      <div class="case-section">
        <h3>Stack</h3>
        <ul class="chips">${study.stack.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
      <div class="case-links">${study.links.map(caseLinkMarkup).join("")}</div>
      <p class="case-note">${study.note}</p>
    `;
    document.body.style.overflow = "hidden";
    caseDialog.showModal();
    caseDialog.querySelector(".case-shell").scrollTop = 0;
    caseClose.focus({ preventScroll: true });
  }

  $$("[data-case]").forEach((button) => {
    button.addEventListener("click", () => openCase(button.dataset.case));
  });

  function closeCase() {
    if (!caseDialog || !caseDialog.open) return;
    caseDialog.close();
  }
  caseClose?.addEventListener("click", closeCase);
  caseDialog?.addEventListener("click", (event) => {
    if (event.target === caseDialog) closeCase();
  });
  caseDialog?.addEventListener("close", () => {
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  });

  /* ── Toast ──────────────────────────────────────────────── */
  const toast = $("#toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showToast(successMessage || "Copied to clipboard");
    } catch (error) {
      showToast("Could not copy — select the URL manually");
    }
  }

  const pageUrl = window.location.href;
  $("#copy-link")?.addEventListener("click", () => copyText(pageUrl, "Portfolio link copied"));
  $("#status-pill")?.addEventListener("click", () => copyText(pageUrl, "Portfolio link copied"));

  /* ── Clock ──────────────────────────────────────────────── */
  const clock = $("#clock");
  function tickClock() {
    if (!clock) return;
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
    clock.textContent = `${time} IST`;
  }
  tickClock();
  window.setInterval(tickClock, 30000);

  /* ── Command palette ────────────────────────────────────── */
  const palette = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  const paletteOpen = $("#palette-open");
  let paletteItems = [];
  let activeIndex = 0;

  const icons = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15" stroke="currentColor" stroke-width="1.7"/></svg>',
  };

  function paletteGo(selector) {
    closePalette();
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  }

  function openExternal(url) {
    closePalette();
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const commandGroups = [
    {
      group: "Navigate",
      items: [
        { label: "Selected work", hint: "01", icon: "arrow", run: () => paletteGo("#work") },
        { label: "Capabilities", hint: "02", icon: "arrow", run: () => paletteGo("#capabilities") },
        { label: "About", hint: "03", icon: "arrow", run: () => paletteGo("#about") },
        { label: "Contact", hint: "04", icon: "arrow", run: () => paletteGo("#contact") },
      ],
    },
    {
      group: "Projects",
      items: [
        {
          label: "Campus-Mind-AI — live app",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://campusmind-app.vercel.app"),
        },
        {
          label: "Dropits — source",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://github.com/subhranshu28-tech/dropits"),
        },
        {
          label: "Nova — admin demo",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://nova-admin-mjat.onrender.com"),
        },
        {
          label: "Pulseboard — source",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://github.com/subhranshu28-tech/pulseboard"),
        },
        {
          label: "Morrow Coffee Roasters — live site",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://subhranshu28-tech.github.io/kiln-coffee/"),
        },
      ],
    },
    {
      group: "Actions",
      items: [
        {
          label: "WhatsApp +91 72053 94160",
          hint: "↗",
          icon: "external",
          run: () =>
            openExternal(
              "https://wa.me/917205394160?text=Hi%20Subhranshu%2C%20I%20found%20your%20portfolio%20and%20would%20like%20to%20talk%20about%20a%20project."
            ),
        },
        {
          label: "Call +91 72053 94160",
          hint: "tel",
          icon: "arrow",
          run: () => {
            closePalette();
            window.location.href = "tel:+917205394160";
          },
        },
        { label: "Toggle theme", hint: "T", icon: "sun", run: toggleTheme },
        { label: "Copy portfolio link", hint: "C", icon: "copy", run: () => copyText(pageUrl, "Portfolio link copied") },
        {
          label: "GitHub profile",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://github.com/subhranshu28-tech"),
        },
        {
          label: "Portfolio source",
          hint: "↗",
          icon: "external",
          run: () => openExternal("https://github.com/subhranshu28-tech/subhranshu28-tech.github.io"),
        },
      ],
    },
  ];

  function buildPalette(query = "") {
    const needle = query.trim().toLowerCase();
    paletteItems = [];
    paletteList.innerHTML = "";
    commandGroups.forEach((group) => {
      const items = group.items.filter((item) => {
        if (!needle) return true;
        return (item.label + " " + group.group).toLowerCase().includes(needle);
      });
      if (!items.length) return;

      const groupLabel = document.createElement("div");
      groupLabel.className = "palette-group";
      groupLabel.textContent = group.group;
      paletteList.appendChild(groupLabel);

      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "palette-item";
        button.setAttribute("role", "option");
        button.innerHTML = `${icons[item.icon] || ""}<span class="pi-label">${item.label}</span><span class="pi-hint">${item.hint || ""}</span>`;
        button.addEventListener("click", () => {
          activeIndex = paletteItems.indexOf(item);
          runPaletteItem();
        });
        paletteList.appendChild(button);
        paletteItems.push(item);
      });
    });

    if (!paletteItems.length) {
      paletteList.innerHTML = '<div class="palette-empty">No matches. Try “work”, “theme”, or “GitHub”.</div>';
      activeIndex = -1;
      return;
    }
    activeIndex = 0;
    paintPaletteActive();
  }

  function paintPaletteActive() {
    const buttons = $$(".palette-item", paletteList);
    buttons.forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    const activeButton = buttons[activeIndex];
    if (activeButton) activeButton.scrollIntoView({ block: "nearest" });
  }

  function runPaletteItem() {
    const item = paletteItems[activeIndex];
    if (!item) return;
    closePalette();
    window.setTimeout(() => item.run(), 40);
  }

  function openPalette() {
    if (!palette) return;
    if (caseDialog?.open) return;
    if (palette.open) {
      palette.close();
      return;
    }
    paletteInput.value = "";
    buildPalette("");
    document.body.style.overflow = "hidden";
    palette.showModal();
    window.setTimeout(() => paletteInput.focus(), 30);
  }

  function closePalette() {
    if (palette && palette.open) palette.close();
  }

  paletteOpen?.addEventListener("click", openPalette);
  paletteInput?.addEventListener("input", () => buildPalette(paletteInput.value));
  paletteInput?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!paletteItems.length) return;
      activeIndex = (activeIndex + 1) % paletteItems.length;
      paintPaletteActive();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!paletteItems.length) return;
      activeIndex = (activeIndex - 1 + paletteItems.length) % paletteItems.length;
      paintPaletteActive();
    } else if (event.key === "Enter") {
      event.preventDefault();
      runPaletteItem();
    }
  });
  palette?.addEventListener("close", () => {
    document.body.style.overflow = "";
  });
  palette?.addEventListener("click", (event) => {
    if (event.target === palette) closePalette();
  });

  window.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openPalette();
      return;
    }
    if (event.key === "/" && !typing && !palette?.open) {
      event.preventDefault();
      openPalette();
    }
  });

  /* ── Year ───────────────────────────────────────────────── */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
