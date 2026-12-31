(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  const ROUTES = [
    { id: "home", num: "01", label: "Home" },
    { id: "about", num: "02", label: "About" },
    { id: "education", num: "03", label: "Education" },
    { id: "experience", num: "04", label: "Experience" },
    { id: "research", num: "05", label: "Research & Projects" },
    { id: "skills", num: "06", label: "Skills" },
    { id: "achievements", num: "07", label: "Achievements" },
    { id: "contact", num: "08", label: "Contact" }
  ];

  const PILLARS = [
    {
      num: "01",
      label: "Field Biology",
      lead: "Hands-on aquatic biological assessment anchored in Bangladesh’s freshwater ecosystems.",
      body: "On the Kaptai Lake Fisheries Research Project in Rangamati, I collect and analyse length–weight relationships, growth patterns, condition indices, and morphometric and meristic variation to characterise fish populations for evidence-based management.",
      tags: ["Kaptai Lake", "Fish Sampling", "Morphometrics", "Population Dynamics"]
    },
    {
      num: "02",
      label: "Quantitative Analysis",
      lead: "Statistical modelling and reproducible workflows across R, Python, Stata, and SPSS.",
      body: "From exploratory data analysis and cleaning to regression, time-series, panel-data, and decoupling elasticity analysis, I turn ecological and production datasets into clear, auditable findings.",
      tags: ["R & Python", "Stata & SPSS", "Elasticity Analysis", "Data Visualisation"]
    },
    {
      num: "03",
      label: "Policy Synthesis",
      lead: "Bridging empirical fisheries science with actionable sustainability governance.",
      body: "Through policy-gap analysis and evidence synthesis, I examine regulatory blind spots—such as microplastic pollution management—to support sustainable fisheries and future coastal research.",
      tags: ["Policy Gap Analysis", "Microplastics", "Evidence Synthesis", "Sustainable Fisheries"]
    }
  ];

  const state = {
    route: "home",
    pillar: 0,
    leadershipFilter: "All",
    researchFilter: "All",
    skillFilter: "All",
    certFilter: "All",
    theme: "light",
    drawerId: null
  };

  let waveRaf = null;
  let waveMouseX = 0.5;
  let waveMouseY = 0.5;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeGet(k) {
    try { return localStorage.getItem(k); } catch (_) { return null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }

  function assetUrl(k) {
    return DATA.profile.assets[k] || "";
  }

  function cvAttr() {
    return `href="${escapeHtml(assetUrl("cvPdf"))}" download="Sheikh_Hamim_CV.pdf"`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyText(text, label) {
    const done = () => showToast(label || "Copied");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); if (cb) cb(); } catch (_) { showToast("Copy manually"); }
    document.body.removeChild(ta);
  }

  function applyTheme(t) {
    state.theme = t === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    safeSet("sh_swiss_theme", state.theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
    const mob = document.getElementById("theme-toggle-mobile");
    if (mob) {
      mob.setAttribute("aria-label", state.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      mob.innerHTML = state.theme === "dark"
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  function updateClock() {
    const el = document.getElementById("live-clock");
    if (!el) return;
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      el.textContent = `${fmt.format(new Date())} BST`;
    } catch (_) {
      el.textContent = "UTC+6 BST";
    }
  }

  function stopWave() {
    if (waveRaf) {
      cancelAnimationFrame(waveRaf);
      waveRaf = null;
    }
  }

  function startWave() {
    stopWave();
    const canvas = document.getElementById("wave-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(200, Math.floor(rect.width * dpr));
      canvas.height = Math.max(100, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      waveMouseX = (e.clientX - r.left) / Math.max(1, r.width);
      waveMouseY = (e.clientY - r.top) / Math.max(1, r.height);
    }, { passive: true });

    let t = 0;
    const draw = () => {
      if (!document.getElementById("wave-canvas")) {
        stopWave();
        return;
      }
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 140;
      ctx.clearRect(0, 0, w, h);

      // Draw crisp bathymetric contour waves
      const lines = 7;
      for (let l = 0; l < lines; l++) {
        const isAccent = l === 3;
        ctx.beginPath();
        ctx.strokeStyle = isAccent ? "#D9462F" : `rgba(244, 242, 236, ${0.14 + l * 0.05})`;
        ctx.lineWidth = isAccent ? 1.8 : 1;
        const baseY = (h / (lines + 1)) * (l + 1);
        const amp = (8 + l * 1.6) * (0.65 + waveMouseY * 0.7);
        for (let x = 0; x <= w; x += 6) {
          const nx = x / w;
          const y =
            baseY +
            Math.sin(nx * 5.2 + t * 0.025 + l * 0.55 + waveMouseX * 2.4) * amp * 0.6 +
            Math.cos(nx * 10.4 - t * 0.018 + l * 0.4) * amp * 0.25;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      t += 1;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        waveRaf = requestAnimationFrame(draw);
      }
    };
    draw();
  }

  function renderNav() {
    const rail = document.getElementById("rail-nav");
    const mob = document.getElementById("mobile-nav-list");
    if (rail) {
      rail.innerHTML = ROUTES.map(
        (r) =>
          `<a href="#/${r.id}" class="rail-link ${state.route === r.id ? "active" : ""}" data-nav="${r.id}"><span class="rail-num">${r.num}</span><span>${escapeHtml(r.label)}</span></a>`
      ).join("");
    }
    if (mob) {
      mob.innerHTML = ROUTES.map(
        (r) =>
          `<a href="#/${r.id}" class="mobile-nav-item ${state.route === r.id ? "active" : ""}" data-nav="${r.id}"><span>${escapeHtml(r.label)}</span><span class="mono">${r.num}</span></a>`
      ).join("");
    }
  }

  function closeMobileMenu() {
    const d = document.getElementById("mobile-drawer");
    const btn = document.getElementById("menu-open");
    if (d) d.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function researchCard(item) {
    return `
      <button type="button" class="research-card" data-open-dossier="${escapeHtml(item.id)}" aria-label="Open dossier for ${escapeHtml(item.title)}">
        <div class="research-thumb">
          <img src="${escapeHtml(assetUrl(item.imageKey))}" alt="${escapeHtml(item.title)}" loading="lazy" />
        </div>
        <div class="research-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="tag tag-accent">${escapeHtml(item.kind)}</span>
            <span class="mono">${escapeHtml(item.dateLabel)}</span>
          </div>
          <h3 class="display-md" style="font-size:1.12rem;line-height:1.28;">${escapeHtml(item.title)}</h3>
          <p style="margin:0;font-size:0.88rem;color:var(--ink-2);line-height:1.55;">${escapeHtml(item.summary)}</p>
          <div style="margin-top:auto;padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:0.8rem;font-weight:500;">
            <span>${item.doi ? "Abstract & DOI" : "Project details"}</span>
            <span aria-hidden="true">→</span>
          </div>
        </div>
      </button>
    `;
  }

  function openDossier(id) {
    const item = DATA.researchAndProjects.find((p) => p.id === id);
    if (!item) return;
    state.drawerId = id;
    document.getElementById("drawer-title").textContent = item.kind;
    document.getElementById("drawer-body").innerHTML = `
      <div style="border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--line);aspect-ratio:16/10;margin-bottom:20px;background:#141615;">
        <img src="${escapeHtml(assetUrl(item.imageKey))}" alt="${escapeHtml(item.title)}" style="width:100%;height:100%;object-fit:cover;" />
      </div>
      <div class="mono" style="margin-bottom:8px;">${escapeHtml(item.dateLabel)} · ${escapeHtml(item.role)}</div>
      <h2 class="display-md" style="margin-bottom:8px;">${escapeHtml(item.title)}</h2>
      <p style="margin:0 0 16px;font-size:0.88rem;color:var(--ink-3);">${escapeHtml(item.venue)}</p>
      <p style="margin:0 0 20px;color:var(--ink-2);line-height:1.65;">${escapeHtml(item.summary)}</p>
      <div class="mono" style="margin-bottom:8px;color:var(--ink);">Scope &amp; Contributions</div>
      <ul style="margin:0 0 22px;padding-left:18px;color:var(--ink-2);display:flex;flex-direction:column;gap:7px;">
        ${item.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
      </ul>
      <div class="mono" style="margin-bottom:8px;color:var(--ink);">Methods</div>
      <div class="tags" style="margin-bottom:22px;">
        ${item.methods.map((m) => `<span class="tag">${escapeHtml(m)}</span>`).join("")}
      </div>
      ${
        item.citation
          ? `
        <div class="tile" style="background:var(--bg);padding:18px;">
          <div class="mono" style="margin-bottom:8px;">APA 7 Citation</div>
          <p style="margin:0 0 14px;font-size:0.84rem;color:var(--ink-2);line-height:1.58;">${escapeHtml(item.citation)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-copy="${escapeHtml(item.citation)}" data-copy-label="Citation copied">Copy citation</button>
            <a class="btn btn-accent btn-sm" href="${escapeHtml(item.doi)}" target="_blank" rel="noopener noreferrer">Open DOI ↗</a>
          </div>
        </div>`
          : `
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="btn btn-accent btn-sm" href="#/contact" data-close-drawer data-nav="contact">Discuss project</a>
          <a class="btn btn-outline btn-sm" ${cvAttr()}>Download CV</a>
        </div>`
      }
    `;
    document.getElementById("drawer-backdrop").classList.add("open");
    document.getElementById("drawer-panel").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeDossier() {
    state.drawerId = null;
    document.getElementById("drawer-backdrop")?.classList.remove("open");
    document.getElementById("drawer-panel")?.classList.remove("open");
    document.body.style.overflow = "";
  }

  function renderHome() {
    const p = DATA.profile;
    const pil = PILLARS[state.pillar] || PILLARS[0];
    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="tile col-8" style="justify-content:space-between;min-height:360px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <span class="tag tag-accent">B.Sc. (Hons) Zoology · Expected 2027</span>
              <span class="mono">University of Chittagong</span>
            </div>
            <div style="margin:28px 0;">
              <h1 class="display-hero">
                Sheikh Hamim<br/>
                <span class="serif-italic" style="color:var(--accent);font-weight:400;">Fisheries biology</span> &amp; quantitative clarity.
              </h1>
              <p style="margin:18px 0 0;color:var(--ink-2);max-width:56ch;font-size:1.02rem;">
                ${escapeHtml(p.shortIntro)}
              </p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="#/research" class="btn btn-dark" data-nav="research">Explore research →</a>
              <a class="btn btn-accent" ${cvAttr()}>Download CV (PDF)</a>
              <a href="#/contact" class="btn btn-outline" data-nav="contact">Contact</a>
            </div>
          </div>

          <div class="tile col-4" style="padding:14px;gap:12px;">
            <div class="portrait-box" style="flex:1;aspect-ratio:auto;min-height:290px;">
              <img src="${escapeHtml(assetUrl("portrait"))}" alt="Portrait of Sheikh Hamim" />
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:2px 4px;">
              <span class="mono">Portrait · Verified</span>
              <span class="mono" style="color:var(--accent);">CGPA 3.39</span>
            </div>
          </div>

          <div class="tile tile-media col-7" style="min-height:260px;">
            <img src="${escapeHtml(assetUrl("swissPlate"))}" alt="Topographic optical glass and brushed titanium lake contour sculpture" />
            <div style="position:absolute;left:18px;bottom:16px;right:18px;display:flex;justify-content:space-between;align-items:center;background:rgba(19,20,19,0.72);color:#F4F2EC;padding:9px 14px;border-radius:999px;font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.04em;">
              <span>SPECIMEN · TOPOGRAPHIC CONTOUR MODEL</span>
              <span style="color:#F05A40;">KAPTAI LAKE</span>
            </div>
          </div>

          <div class="tile tile-carbon col-5" style="justify-content:space-between;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="mono">Acoustic Wave Contour</span>
              <span class="mono" style="color:var(--accent);">Interactive</span>
            </div>
            <div class="wave-canvas-wrap">
              <canvas id="wave-canvas" aria-label="Interactive acoustic wave visualization"></canvas>
            </div>
            <p style="margin:12px 0 0;font-size:0.84rem;color:rgba(244,242,236,0.72);">
              Move your pointer across the wave surface to modulate amplitude and phase across the seven contour bands.
            </p>
          </div>

          ${DATA.metrics
            .map(
              (m) => `
            <div class="tile tile-hover col-3" style="padding:20px 22px;">
              <div class="stat-num">${escapeHtml(m.value)}</div>
              <div style="font-size:0.82rem;color:var(--ink-3);margin-top:6px;">${escapeHtml(m.label)}</div>
            </div>`
            )
            .join("")}

          <div class="col-12" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:12px;margin-top:14px;">
            <div>
              <span class="mono">Selected Work</span>
              <h2 class="display-lg" style="margin-top:4px;">Research &amp; presentations</h2>
            </div>
            <a href="#/research" class="btn btn-outline btn-sm" data-nav="research">View all →</a>
          </div>

          ${DATA.researchAndProjects.map((r) => `<div class="col-4">${researchCard(r)}</div>`).join("")}

          <div class="tile tile-carbon col-12" style="margin-top:8px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
              <span class="mono">Research Architecture · ${pil.num} / 03</span>
              <div class="pillar-tabs" style="margin:0;">
                ${PILLARS.map(
                  (x, i) => `<button type="button" class="pillar-btn ${state.pillar === i ? "active" : ""}" data-pillar="${i}">${x.num} ${escapeHtml(x.label)}</button>`
                ).join("")}
              </div>
            </div>
            <h3 class="display-md" style="color:#FFFFFF;margin-bottom:8px;">${escapeHtml(pil.lead)}</h3>
            <p style="margin:0 0 18px;color:rgba(244,242,236,0.78);max-width:74ch;">${escapeHtml(pil.body)}</p>
            <div class="tags">
              ${pil.tags.map((t) => `<span class="tag" style="background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.14);color:#F4F2EC;">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderAbout() {
    const p = DATA.profile;
    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="tile col-8" style="gap:18px;">
            <span class="mono">02 / Profile</span>
            <h1 class="display-lg">About <span class="serif-italic" style="color:var(--accent);">Sheikh Hamim</span></h1>
            <p style="margin:0;color:var(--ink-2);font-size:1.03rem;line-height:1.72;">${escapeHtml(p.summary)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px;">
              <a class="btn btn-accent" ${cvAttr()}>Download CV (PDF)</a>
              <a class="btn btn-outline" href="${escapeHtml(p.orcid)}" target="_blank" rel="noopener noreferrer">ORCID ↗</a>
              <a class="btn btn-outline" href="${escapeHtml(p.researchgate)}" target="_blank" rel="noopener noreferrer">ResearchGate ↗</a>
              <a class="btn btn-outline" href="${escapeHtml(p.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            </div>
          </div>
          <div class="tile col-4" style="padding:14px;">
            <div class="portrait-box" style="aspect-ratio:4/5;">
              <img src="${escapeHtml(assetUrl("portrait"))}" alt="Sheikh Hamim portrait" />
            </div>
          </div>
          <div class="tile col-6">
            <span class="mono">Current Research Interests</span>
            <ul style="margin:12px 0 0;padding-left:18px;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;">
              ${DATA.researchInterests.current.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}
            </ul>
          </div>
          <div class="tile col-6">
            <span class="mono">Future Directions</span>
            <ul style="margin:12px 0 0;padding-left:18px;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;">
              ${DATA.researchInterests.future.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}
            </ul>
          </div>
          <div class="tile col-6">
            <span class="mono">Languages</span>
            <div style="margin-top:12px;display:flex;flex-direction:column;gap:10px;">
              ${p.languages.map((l) => `<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:8px;"><strong>${escapeHtml(l.name)}</strong><span style="color:var(--ink-3);">${escapeHtml(l.level)}</span></div>`).join("")}
            </div>
          </div>
          <div class="tile col-6">
            <span class="mono">Permanent Address</span>
            <p style="margin:12px 0 0;color:var(--ink-2);">${escapeHtml(p.location)}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderEducation() {
    const ed = DATA.education[0];
    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="tile col-12">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:start;">
              <div>
                <span class="mono">03 / Academic Training</span>
                <h1 class="display-lg" style="margin-top:8px;">${escapeHtml(ed.institution)}</h1>
                <p style="margin:6px 0 0;font-size:1.1rem;color:var(--ink-2);">${escapeHtml(ed.degree)}</p>
                <p class="mono" style="margin:6px 0 0;">${escapeHtml(ed.location)} · ${escapeHtml(ed.period)}</p>
              </div>
              <div class="tile tile-carbon" style="padding:18px 24px;">
                <span class="mono">Standing</span>
                <div class="display-md" style="color:#FFFFFF;margin-top:4px;">${escapeHtml(ed.grade)}</div>
                <span style="font-size:0.78rem;color:rgba(244,242,236,0.7);">${escapeHtml(ed.gradeNote)}</span>
              </div>
            </div>
            <ul style="margin:22px 0 0;padding-left:20px;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;">
              ${ed.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
            </ul>
          </div>
          <div class="tile col-12">
            <span class="mono" style="margin-bottom:10px;">Academic Workshops &amp; Research Training</span>
            ${DATA.workshops
              .map(
                (w) => `
              <div class="row-item">
                <div class="mono">${escapeHtml(w.date)}</div>
                <div>
                  <h3 class="display-md" style="font-size:1.1rem;">${escapeHtml(w.title)}</h3>
                  <p style="margin:4px 0 0;color:var(--ink-2);font-size:0.9rem;">${escapeHtml(w.organiser)}</p>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderExperience() {
    const cats = ["All", ...new Set(DATA.leadership.map((l) => l.category))];
    const list = state.leadershipFilter === "All"
      ? DATA.leadership
      : DATA.leadership.filter((l) => l.category === state.leadershipFilter);

    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="tile col-12">
            <span class="mono">04 / Research &amp; Teaching</span>
            <h1 class="display-lg" style="margin-top:6px;margin-bottom:16px;">Experience</h1>
            ${DATA.workExperience
              .map(
                (e) => `
              <div class="row-item">
                <div>
                  <span class="tag tag-accent">${escapeHtml(e.category)}</span>
                  <div class="mono" style="margin-top:8px;">${escapeHtml(e.period)}</div>
                  <div style="font-size:0.8rem;color:var(--ink-3);margin-top:4px;">${escapeHtml(e.location)}</div>
                </div>
                <div>
                  <h2 class="display-md">${escapeHtml(e.role)}</h2>
                  <p style="margin:4px 0 12px;color:var(--ink-2);font-weight:500;">${escapeHtml(e.org)}</p>
                  <ul style="margin:0;padding-left:18px;color:var(--ink-2);display:flex;flex-direction:column;gap:6px;">
                    ${e.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
                  </ul>
                </div>
              </div>`
              )
              .join("")}
          </div>

          <div class="col-12" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:8px;">
            <span class="mono">Leadership &amp; Volunteering (${list.length})</span>
            <div class="filter-bar">
              ${cats.map((c) => `<button type="button" class="filter-btn ${state.leadershipFilter === c ? "active" : ""}" data-leadership-filter="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
            </div>
          </div>

          ${list
            .map(
              (item) => `
            <article class="tile tile-hover col-6">
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <span class="tag">${escapeHtml(item.category)}</span>
                <span class="mono">${escapeHtml(item.period)}</span>
              </div>
              <h3 class="display-md" style="font-size:1.1rem;">${escapeHtml(item.org)}</h3>
              <p style="margin:4px 0 10px;font-size:0.84rem;color:var(--ink-3);">${escapeHtml(item.role)} · ${escapeHtml(item.location)}</p>
              <ul style="margin:0;padding-left:18px;font-size:0.88rem;color:var(--ink-2);display:flex;flex-direction:column;gap:5px;">
                ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
              </ul>
            </article>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderResearch() {
    const kinds = ["All", "Ongoing Research", "Poster Presentation"];
    const list = state.researchFilter === "All"
      ? DATA.researchAndProjects
      : DATA.researchAndProjects.filter((r) => r.kind === state.researchFilter);

    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="col-12" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px;margin-bottom:4px;">
            <div>
              <span class="mono">05 / Empirical &amp; Policy Output</span>
              <h1 class="display-lg" style="margin-top:6px;">Research &amp; Projects</h1>
            </div>
            <div class="filter-bar">
              ${kinds.map((k) => `<button type="button" class="filter-btn ${state.researchFilter === k ? "active" : ""}" data-research-filter="${escapeHtml(k)}">${escapeHtml(k)}</button>`).join("")}
            </div>
          </div>
          ${list.map((r) => `<div class="col-4">${researchCard(r)}</div>`).join("")}
          <div class="tile tile-carbon col-12" style="flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
            <div>
              <span class="mono">Verified Scholarly Identifiers</span>
              <p style="margin:6px 0 0;color:rgba(244,242,236,0.78);">All conference posters carry persistent DOIs archived on ResearchGate and linked to ORCID.</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <a class="btn btn-accent btn-sm" href="${escapeHtml(DATA.profile.orcid)}" target="_blank" rel="noopener noreferrer">ORCID ↗</a>
              <a class="btn btn-outline btn-sm" style="background:transparent;color:#F4F2EC;border-color:rgba(255,255,255,0.28);" href="${escapeHtml(DATA.profile.researchgate)}" target="_blank" rel="noopener noreferrer">ResearchGate ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSkills() {
    const cats = ["All", ...DATA.skills.map((s) => s.category)];
    const list = state.skillFilter === "All"
      ? DATA.skills
      : DATA.skills.filter((s) => s.category === state.skillFilter);

    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="col-12" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px;">
            <div>
              <span class="mono">06 / Technical Toolkit</span>
              <h1 class="display-lg" style="margin-top:6px;">Skills</h1>
            </div>
            <div class="filter-bar">
              ${cats.map((c) => `<button type="button" class="filter-btn ${state.skillFilter === c ? "active" : ""}" data-skill-filter="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
            </div>
          </div>
          ${list
            .map(
              (g) => `
            <article class="tile tile-hover col-6">
              <h2 class="display-md">${escapeHtml(g.category)}</h2>
              <p style="margin:6px 0 14px;font-size:0.9rem;color:var(--ink-2);">${escapeHtml(g.description)}</p>
              <div class="tags">${g.items.map((x) => `<span class="tag">${escapeHtml(x)}</span>`).join("")}</div>
            </article>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderAchievements() {
    const domains = ["All", ...new Set(DATA.certifications.map((c) => c.domain))];
    const certs = state.certFilter === "All"
      ? DATA.certifications
      : DATA.certifications.filter((c) => c.domain === state.certFilter);

    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="col-12" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px;">
            <div>
              <span class="mono">07 / Credentials</span>
              <h1 class="display-lg" style="margin-top:6px;">Achievements</h1>
            </div>
            <div class="filter-bar">
              ${domains.map((d) => `<button type="button" class="filter-btn ${state.certFilter === d ? "active" : ""}" data-cert-filter="${escapeHtml(d)}">${escapeHtml(d)}</button>`).join("")}
            </div>
          </div>
          ${certs
            .map(
              (c) => `
            <article class="tile tile-hover col-6">
              <span class="tag tag-accent">${escapeHtml(c.domain)}</span>
              <h3 class="display-md" style="font-size:1.1rem;margin-top:12px;">${escapeHtml(c.title)}</h3>
              <p style="margin:4px 0 0;color:var(--ink-3);font-size:0.88rem;">${escapeHtml(c.issuer)}</p>
            </article>`
            )
            .join("")}
          <div class="tile col-12">
            <span class="mono" style="margin-bottom:8px;">Workshops (${DATA.workshops.length})</span>
            ${DATA.workshops
              .map(
                (w) => `
              <div class="row-item">
                <div class="mono">${escapeHtml(w.date)}</div>
                <div>
                  <h3 class="display-md" style="font-size:1.08rem;">${escapeHtml(w.title)}</h3>
                  <p style="margin:4px 0 0;color:var(--ink-2);font-size:0.9rem;">${escapeHtml(w.organiser)}</p>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderContact() {
    const p = DATA.profile;
    return `
      <div class="page-view">
        <div class="bento-grid">
          <div class="tile col-5" style="gap:14px;">
            <span class="mono">08 / Inquiries</span>
            <h1 class="display-lg">Contact</h1>
            <p style="margin:0;color:var(--ink-2);font-size:0.94rem;">
              Available for graduate supervision inquiries, research collaborations, scholarships, and quantitative fisheries roles.
            </p>
            <div style="border-top:1px solid var(--line);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div class="mono">Email</div>
                <a href="mailto:${escapeHtml(p.email)}" style="font-size:0.9rem;font-weight:500;word-break:break-all;">${escapeHtml(p.email)}</a>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-copy="${escapeHtml(p.email)}" data-copy-label="Email copied">Copy</button>
            </div>
            <div style="border-top:1px solid var(--line);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div class="mono">Phone</div>
                <a href="tel:${escapeHtml(p.phone)}" style="font-size:0.9rem;font-weight:500;">${escapeHtml(p.phone)}</a>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-copy="${escapeHtml(p.phone)}" data-copy-label="Phone copied">Copy</button>
            </div>
            <div style="border-top:1px solid var(--line);padding-top:14px;">
              <div class="mono">Address</div>
              <p style="margin:4px 0 0;font-size:0.88rem;color:var(--ink-2);">${escapeHtml(p.location)}</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.orcid)}" target="_blank" rel="noopener noreferrer">ORCID ↗</a>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.researchgate)}" target="_blank" rel="noopener noreferrer">ResearchGate ↗</a>
              <a class="btn btn-accent btn-sm" ${cvAttr()}>Download CV</a>
            </div>
          </div>

          <div class="tile col-7">
            <h2 class="display-md" style="margin-bottom:6px;">Send a message</h2>
            <p style="margin:0 0 18px;font-size:0.88rem;color:var(--ink-3);">Opens a pre-filled email draft to ${escapeHtml(p.email)} or copies your formatted message.</p>
            <form id="contact-form" novalidate style="display:flex;flex-direction:column;gap:14px;">
              <div class="field"><label for="c-name">Your name</label><input class="input" id="c-name" type="text" placeholder="Dr. / Prof. / Name" required /></div>
              <div class="field"><label for="c-email">Your email</label><input class="input" id="c-email" type="email" placeholder="you@institution.edu" required /></div>
              <div class="field"><label for="c-subject">Subject</label><input class="input" id="c-subject" type="text" placeholder="Research collaboration / Scholarship inquiry" required /></div>
              <div class="field"><label for="c-message">Message</label><textarea class="textarea" id="c-message" placeholder="Write your message..." required></textarea></div>
              <div id="form-feedback" role="status" aria-live="polite" style="font-size:0.84rem;display:none;"></div>
              <div style="display:flex;flex-wrap:wrap;gap:10px;">
                <button type="submit" class="btn btn-dark">Open email draft</button>
                <button type="button" id="copy-draft-btn" class="btn btn-outline">Copy message</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  function renderApp() {
    renderNav();
    const main = document.getElementById("main-content");
    if (!main) return;
    stopWave();

    const views = {
      home: renderHome,
      about: renderAbout,
      education: renderEducation,
      experience: renderExperience,
      research: renderResearch,
      skills: renderSkills,
      achievements: renderAchievements,
      contact: renderContact
    };
    main.innerHTML = (views[state.route] || renderHome)();

    const obj = ROUTES.find((r) => r.id === state.route);
    document.title = state.route === "home"
      ? "Sheikh Hamim — Swiss Atelier Portfolio"
      : `${obj ? obj.label : "Portfolio"} · Sheikh Hamim`;

    if (state.route === "home") startWave();

    const form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (document.getElementById("c-name")?.value || "").trim();
        const email = (document.getElementById("c-email")?.value || "").trim();
        const subject = (document.getElementById("c-subject")?.value || "").trim();
        const message = (document.getElementById("c-message")?.value || "").trim();
        const fb = document.getElementById("form-feedback");
        if (!name || !email || !subject || !message) {
          fb.style.display = "block"; fb.style.color = "var(--accent)";
          fb.textContent = "Please complete all fields.";
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          fb.style.display = "block"; fb.style.color = "var(--accent)";
          fb.textContent = "Enter a valid email address.";
          return;
        }
        const body = `${message}\n\n—\n${name}\n${email}`;
        fb.style.display = "block"; fb.style.color = "var(--ink)";
        fb.textContent = "Opening email draft — use Copy message if your mail app doesn’t launch.";
        window.location.href = `mailto:${DATA.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast("Draft ready");
      });
      document.getElementById("copy-draft-btn")?.addEventListener("click", () => {
        const name = (document.getElementById("c-name")?.value || "").trim();
        const email = (document.getElementById("c-email")?.value || "").trim();
        const subject = (document.getElementById("c-subject")?.value || "").trim();
        const message = (document.getElementById("c-message")?.value || "").trim();
        copyText(`To: ${DATA.profile.email}\nSubject: ${subject}\n\n${message}\n\n—\n${name} (${email})`, "Message copied");
      });
    }
  }

  function parseHash() {
    const raw = (window.location.hash || "#/home").replace(/^#\/?/, "").toLowerCase();
    return ROUTES.some((r) => r.id === raw) ? raw : "home";
  }

  function navigate(routeId) {
    const target = ROUTES.some((r) => r.id === routeId) ? routeId : "home";
    closeMobileMenu();
    closeDossier();
    state.route = target;
    try {
      const h = "#/" + target;
      if (window.location.hash !== h) window.history.pushState(null, "", h);
    } catch (_) {}
    renderApp();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      e.preventDefault();
      navigate(nav.getAttribute("data-nav"));
      return;
    }
    const dossier = e.target.closest("[data-open-dossier]");
    if (dossier) {
      openDossier(dossier.getAttribute("data-open-dossier"));
      return;
    }
    if (e.target.closest("[data-close-drawer]")) {
      closeDossier();
      return;
    }
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.getAttribute("data-copy"), copyBtn.getAttribute("data-copy-label"));
      return;
    }
    const pil = e.target.closest("[data-pillar]");
    if (pil) {
      state.pillar = Number(pil.getAttribute("data-pillar")) || 0;
      renderApp();
      return;
    }
    const lf = e.target.closest("[data-leadership-filter]");
    if (lf) { state.leadershipFilter = lf.getAttribute("data-leadership-filter"); renderApp(); return; }
    const rf = e.target.closest("[data-research-filter]");
    if (rf) { state.researchFilter = rf.getAttribute("data-research-filter"); renderApp(); return; }
    const sf = e.target.closest("[data-skill-filter]");
    if (sf) { state.skillFilter = sf.getAttribute("data-skill-filter"); renderApp(); return; }
    const cf = e.target.closest("[data-cert-filter]");
    if (cf) { state.certFilter = cf.getAttribute("data-cert-filter"); renderApp(); return; }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDossier(); closeMobileMenu(); }
  });

  const syncFromUrl = () => {
    const next = parseHash();
    if (next !== state.route || !document.querySelector(".page-view")) {
      state.route = next;
      renderApp();
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };
  window.addEventListener("hashchange", syncFromUrl);
  window.addEventListener("popstate", syncFromUrl);

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(safeGet("sh_swiss_theme") || "light");
    document.getElementById("theme-toggle")?.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
    document.getElementById("theme-toggle-mobile")?.addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
    document.getElementById("menu-open")?.addEventListener("click", () => {
      document.getElementById("mobile-drawer")?.classList.add("open");
      document.getElementById("menu-open")?.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    });
    document.getElementById("menu-close")?.addEventListener("click", closeMobileMenu);
    document.getElementById("drawer-backdrop")?.addEventListener("click", closeDossier);
    document.getElementById("drawer-close")?.addEventListener("click", closeDossier);

    document.querySelectorAll("[data-cv-link]").forEach((el) => {
      el.setAttribute("href", assetUrl("cvPdf"));
      el.setAttribute("download", "Sheikh_Hamim_CV.pdf");
    });

    updateClock();
    setInterval(updateClock, 30000);
    state.route = parseHash();
    renderApp();
  });
})();
