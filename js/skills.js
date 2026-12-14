/* ==========================================================================
   SKILLS MAP — edit the SKILLS list below.
   ring: "project" = used in my projects   (inner ring)
         "trained" = certification / workshop (middle ring)
         "basics"  = fundamentals and everyday tools (outer ring)
   "Used in" links for the inner ring are worked out automatically from the
   `tech` lists in js/projects.js, so they never go out of date.
   ========================================================================== */
(function () {
  const svg = document.getElementById("orbitSvg");
  const listEl = document.getElementById("skillList");
  const info = document.getElementById("orbitInfo");
  if (!svg && !listEl) return;

  const RINGS = {
    project: { label: "Used in projects",       r: 120, speed: 0.045 },
    trained: { label: "Certified / trained",     r: 190, speed: -0.030 },
    basics:  { label: "Fundamentals & tools",    r: 260, speed: 0.020 }
  };
  const DOMAINS = {
    lang:  { label: "Languages",          color: "#8B7CFF" },
    front: { label: "Frontend & 3D",      color: "#3FE9D0" },
    back:  { label: "Backend & data",     color: "#4FA8FF" },
    cms:   { label: "Websites / CMS",     color: "#FBBF24" },
    sys:   { label: "Systems & security", color: "#FB7185" },
    auto:  { label: "Automation & AI",    color: "#E879F9" },
    tools: { label: "Tools",              color: "#4ADE80" }
  };
  const SKILLS = [
    { name: "JavaScript",  d: "lang",  ring: "project" },
    { name: "HTML",        d: "front", ring: "project" },
    { name: "CSS",         d: "front", ring: "project" },
    { name: "React",       d: "front", ring: "project" },
    { name: "Three.js",    d: "front", ring: "project" },
    { name: "Node.js",     d: "back",  ring: "project" },
    { name: "Express.js",  d: "back",  ring: "project", match: "Express" },
    { name: "MongoDB",     d: "back",  ring: "project" },
    { name: "WordPress",   d: "cms",   ring: "project" },
    { name: "C++",             d: "lang",  ring: "trained", note: "Tutedude certification" },
    { name: "System Design",   d: "sys",   ring: "trained", note: "Tutedude certification" },
    { name: "Ethical Hacking", d: "sys",   ring: "trained", note: "Tutedude certification" },
    { name: "n8n",             d: "auto",  ring: "trained", note: "Tutedude certification" },
    { name: "AI tools (Claude)", d: "auto", ring: "trained", note: "Be10X AI Tools & Claude workshop" },
    { name: "UI/UX",           d: "front", ring: "trained", note: "UI/UX workshop" },
    { name: "C",     d: "lang",  ring: "basics", note: "Programming fundamentals" },
    { name: "Git",   d: "tools", ring: "basics", note: "Version control" },
    { name: "Linux", d: "tools", ring: "basics", note: "Command line and everyday tooling" }
  ];

  // ---------- which projects use which skill ----------
  const PROJECTS = window.PROJECTS || [];
  function techSet(p) {
    const s = new Set(p.tech || []);
    if (s.has("MERN")) ["MongoDB", "Express", "React", "Node.js"].forEach((x) => s.add(x));
    if (s.has("React") || s.has("Node.js")) s.add("JavaScript");
    return s;
  }
  SKILLS.forEach((sk) => {
    sk.projects = [];
    if (sk.ring !== "project") return;
    const key = sk.match || sk.name;
    PROJECTS.forEach((p, i) => { if (techSet(p).has(key)) sk.projects.push(i); });
  });

  // ---------- info panel ----------
  let selected = null;
  function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function showInfo(sk) {
    selected = sk;
    if (!info) return;
    const dom = DOMAINS[sk.d];
    let body = "";
    if (sk.ring === "project" && sk.projects.length) {
      body = `<div class="oi-used">Used in</div><div class="oi-links">` +
        sk.projects.map((i) => `<button type="button" class="oi-link" data-p="${i}">${esc(PROJECTS[i].title)}</button>`).join("") + `</div>`;
    } else if (sk.note) {
      body = `<p class="oi-note">${esc(sk.note)}</p>`;
    }
    info.innerHTML = `<div class="oi-dom" style="--c:${dom.color}"><i></i>${esc(dom.label)}</div>
      <h4>${esc(sk.name)}</h4><div class="oi-ring">${esc(RINGS[sk.ring].label)}</div>${body}`;
    info.querySelectorAll(".oi-link").forEach((b) => b.addEventListener("click", () => {
      if (typeof window.openProjectModal === "function") window.openProjectModal(+b.dataset.p);
    }));
  }

  // ---------- mobile / no-JS-friendly list (shown instead of the orbit on small screens) ----------
  if (listEl) {
    listEl.innerHTML = Object.keys(RINGS).map((rk) => {
      const items = SKILLS.filter((s) => s.ring === rk);
      return `<div class="sl-block" data-ring="${rk}"><h5>${RINGS[rk].label}</h5><div class="sl-chips">` +
        items.map((s) => `<span class="sl-chip" style="--c:${DOMAINS[s.d].color}" title="${esc(s.note || DOMAINS[s.d].label)}"><i></i>${esc(s.name)}</span>`).join("") +
        `</div></div>`;
    }).join("");
  }

  // ---------- orbit map ----------
  if (svg) {
    const NS = "http://www.w3.org/2000/svg";
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, attrs[k]));
      if (parent) parent.appendChild(el);
      return el;
    };
    const ringEls = {};
    Object.keys(RINGS).forEach((rk) => {
      ringEls[rk] = mk("circle", { cx: 0, cy: 0, r: RINGS[rk].r, class: "orbit-ring", "data-ring": rk }, svg);
    });
    const core = mk("g", { class: "orbit-core" }, svg);
    mk("circle", { r: 40 }, core);
    const t = mk("text", { "text-anchor": "middle", dy: "0.35em" }, core); t.textContent = "UA";

    const counts = {};
    SKILLS.forEach((sk) => { counts[sk.ring] = (counts[sk.ring] || 0) + 1; sk._i = counts[sk.ring] - 1; });
    const nodes = SKILLS.map((sk) => {
      const g = mk("g", { class: "orbit-node", tabindex: 0, role: "button", "aria-label": sk.name + ", " + RINGS[sk.ring].label }, svg);
      mk("circle", { r: 14, class: "hit" }, g);
      mk("circle", { r: 6.5, fill: DOMAINS[sk.d].color, class: "dot" }, g);
      const tx = mk("text", { x: 13, dy: "0.35em" }, g); tx.textContent = sk.name;
      g.addEventListener("mouseenter", () => { hoverNode = sk; showInfo(sk); setActiveNode(sk); });
      g.addEventListener("mouseleave", () => { hoverNode = null; });
      g.addEventListener("focus", () => { showInfo(sk); setActiveNode(sk); });
      g.addEventListener("click", () => { showInfo(sk); setActiveNode(sk); });
      return { sk, g, phase: (sk._i / counts[sk.ring]) * Math.PI * 2 + (sk.ring === "trained" ? 0.5 : sk.ring === "basics" ? 1.1 : 0) };
    });
    let hoverNode = null;
    function setActiveNode(sk) { nodes.forEach((n) => n.g.classList.toggle("active", n.sk === sk)); }

    // legend
    const legend = document.getElementById("orbitLegend");
    if (legend) legend.innerHTML = Object.keys(DOMAINS).map((k) => `<span style="--c:${DOMAINS[k].color}"><i></i>${DOMAINS[k].label}</span>`).join("");

    // ring filter chips
    const chips = document.querySelectorAll("[data-skill-filter]");
    let ringFilter = "all";
    function applyFilter() {
      nodes.forEach((n) => n.g.classList.toggle("dim", ringFilter !== "all" && n.sk.ring !== ringFilter));
      Object.keys(ringEls).forEach((rk) => ringEls[rk].classList.toggle("dim", ringFilter !== "all" && rk !== ringFilter));
      document.querySelectorAll("#skillList .sl-block").forEach((b) => { b.style.display = (ringFilter === "all" || b.dataset.ring === ringFilter) ? "" : "none"; });
    }
    chips.forEach((c) => c.addEventListener("click", () => {
      ringFilter = c.dataset.skillFilter;
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      applyFilter();
    }));

    // motion
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true, t0 = performance.now(), offset = 0, lastT = t0;
    if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(svg);
    function place(time) {
      nodes.forEach((n) => {
        const R = RINGS[n.sk.ring];
        const a = n.phase + offset * R.speed;
        n.g.setAttribute("transform", `translate(${(Math.cos(a) * R.r).toFixed(1)} ${(Math.sin(a) * R.r).toFixed(1)})`);
      });
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (!visible) return;
      if (!reduce && !hoverNode) offset += dt;      // pause while a node is hovered so it is easy to read
      place(now);
    }
    place(0);
    showInfo(SKILLS.find((s) => s.name === "Three.js") || SKILLS[0]);
    setActiveNode(selected);
    requestAnimationFrame(frame);
  }
})();
