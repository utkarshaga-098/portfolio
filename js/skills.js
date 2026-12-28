/* ==========================================================================
   SKILLS MAP — edit the SKILLS list below.
   ring: "project" = used in my projects   (inner ring)
         "trained" = certification / workshop (middle ring)
         "basics"  = fundamentals and everyday tools (outer ring)
   "Used in" links for the inner ring are worked out automatically from the
   `tech` lists in js/projects.js, so they never go out of date.
   ========================================================================== */
(function () {
    const listEl = document.getElementById("skillList");
  const info = document.getElementById("orbitInfo");
  const stage = document.getElementById("skillStage");
  if (!stage && !listEl) return;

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

  // ---------- 3D ring (curved cards on a cylinder, drag to spin) ----------
  if (stage) {
    const ringEl = document.getElementById("skillRing");
    const SLICES = 10;                       // vertical strips per card; more strips = smoother bend
    const PALETTE = {                       // background / text colour per domain
      lang:  { bg: "#FF6A3D", fg: "#1a0d08" },
      front: { bg: "#F3EBDD", fg: "#1b1712" },
      back:  { bg: "#151515", fg: "#F4EEE4" },
      cms:   { bg: "#6E1F34", fg: "#F2D9A8" },
      sys:   { bg: "#0f1c33", fg: "#BFD6FF" },
      auto:  { bg: "#FFC7AE", fg: "#2b130a" },
      tools: { bg: "#D9D5CF", fg: "#1b1b1b" }
    };
    let cw = 220, ch = 280, sw = 31, R = 700, step = 0;
    let sliceEls = [], visibleIdx = SKILLS.map((_, i) => i);
    let ringFilter = "all", angle = 0, vel = 0, drag = false, moved = 0, lastX = 0, downX = 0, current = -1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function faceHTML(sk, i, left) {
      const p = PALETTE[sk.d];
      const words = sk.name.split(/\s+/);
      const longest = Math.max(...words.map((w) => w.length));
      const fs = Math.min(cw * 0.22, (cw * 0.76) / (longest * 0.6));
      return `<div class="sk-face" style="--bg:${p.bg};--fg:${p.fg};--cw:${cw}px;width:${cw}px;height:${ch}px;left:${left}px">
        <span class="n">${String(i + 1).padStart(2, "0")} · ${esc(DOMAINS[sk.d].label)}</span>
        <span class="t" style="font-size:${fs.toFixed(1)}px">${words.map(esc).join("<br>")}</span>
        <span class="m">${esc(RINGS[sk.ring].label)}</span></div>`;
    }
    function build() {
      const w = stage.clientWidth;
      cw = Math.max(150, Math.min(300, Math.round(w * 0.145)));
      ch = Math.round(cw * 1.3);
      sw = cw / SLICES;
      const M = SKILLS.length * (SLICES + 1);
      step = 360 / M;
      R = Math.round((sw * M) / (2 * Math.PI));
      stage.style.perspective = Math.round(R * 2.4) + "px";
      ringEl.innerHTML = ""; sliceEls = [];
      SKILLS.forEach((sk, i) => {
        for (let s = 0; s < SLICES; s++) {
          const k = i * (SLICES + 1) + s;
          const el = document.createElement("div");
          el.className = "sk-sl"; el.dataset.i = i;
          el.style.cssText = `width:${(sw + 2.5).toFixed(2)}px;height:${ch}px;margin:${-ch / 2}px 0 0 ${(-sw / 2).toFixed(2)}px;` +
            `transform:rotateY(${(k * step).toFixed(3)}deg) translateZ(${R}px);` +
            (s === 0 ? "border-radius:22px 0 0 22px;" : "") + (s === SLICES - 1 ? "border-radius:0 22px 22px 0;" : "");
          el.innerHTML = `<div class="f">${faceHTML(sk, i, -s * sw)}</div><div class="b">${faceHTML(sk, i, -(SLICES - 1 - s) * sw)}</div>`;
          ringEl.appendChild(el); sliceEls.push(el);
        }
      });
      stage.style.setProperty("--cw", cw + "px");
      applyState(); paint();
    }
    function cardAngle(i) { return -(i * (SLICES + 1) + (SLICES - 1) / 2) * step; }   // ring angle that brings card i to the front
    function paint() { ringEl.style.transform = `translateZ(${-R}px) rotateX(-20deg) rotateY(${angle.toFixed(2)}deg)`; }
    function applyState() {
      sliceEls.forEach((el) => {
        const sk = SKILLS[+el.dataset.i];
        el.classList.toggle("dim", ringFilter !== "all" && sk.ring !== ringFilter);
        el.classList.toggle("sel", +el.dataset.i === current);
      });
    }
    function select(i, spin) {
      current = i; showInfo(SKILLS[i]); applyState();
      if (spin) { target = nearest(cardAngle(i)); }
    }
    function nearest(a) { return angle + ((((a - angle) % 360) + 540) % 360) - 180; }
    let target = null;

    // pointer: drag to spin, tap to select, hover (mouse) to preview
    stage.addEventListener("pointerdown", (e) => { drag = true; moved = 0; downX = lastX = e.clientX; vel = 0; target = null; stage.classList.add("drag"); try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener("pointermove", (e) => {
      if (drag) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); angle += dx * 0.28; vel = dx * 0.28; paint(); }
      else if (e.pointerType === "mouse") { const s = e.target.closest(".sk-sl"); if (s && +s.dataset.i !== current && isShown(+s.dataset.i)) select(+s.dataset.i, false); }
    });
    function endDrag(e) {
      if (!drag) return; drag = false; stage.classList.remove("drag");
      if (moved < 6 && e && e.target) { const s = document.elementFromPoint(e.clientX, e.clientY); const sl = s && s.closest && s.closest(".sk-sl"); if (sl && isShown(+sl.dataset.i)) select(+sl.dataset.i, true); }
    }
    stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", () => endDrag(null));
    function isShown(i) { return ringFilter === "all" || SKILLS[i].ring === ringFilter; }

    // prev / next buttons (keyboard friendly)
    function shift(dir) {
      const shown = SKILLS.map((_, i) => i).filter(isShown);
      let pos = shown.indexOf(current); if (pos < 0) pos = dir > 0 ? -1 : 0;
      select(shown[(pos + dir + shown.length) % shown.length], true);
    }
    document.getElementById("skPrev").addEventListener("click", () => shift(-1));
    document.getElementById("skNext").addEventListener("click", () => shift(1));

    // legend + filters
    const legend = document.getElementById("orbitLegend");
    if (legend) legend.innerHTML = Object.keys(DOMAINS).map((k) => `<span style="--c:${DOMAINS[k].color}"><i></i>${DOMAINS[k].label}</span>`).join("");
    const chips = document.querySelectorAll("[data-skill-filter]");
    chips.forEach((c) => c.addEventListener("click", () => {
      ringFilter = c.dataset.skillFilter;
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      const first = SKILLS.findIndex((_, i) => isShown(i));
      if (!isShown(current)) select(first, true); else applyState();
      document.querySelectorAll("#skillList .sl-block").forEach((b) => { b.style.display = (ringFilter === "all" || b.dataset.ring === ringFilter) ? "" : "none"; });
    }));

    // motion
    let visible = true;
    if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(stage);
    (function frame() {
      requestAnimationFrame(frame);
      if (!visible || drag) return;
      if (target !== null) { const d = target - angle; angle += d * 0.08; if (Math.abs(d) < 0.05) target = null; }
      else if (Math.abs(vel) > 0.02) { angle += vel; vel *= 0.94; }
      else if (!reduce) angle += 0.12;
      paint();
    })();
    let rw = stage.clientWidth;
    addEventListener("resize", () => { if (stage.clientWidth !== rw) { rw = stage.clientWidth; build(); } });

    const start = Math.max(0, SKILLS.findIndex((s) => s.name === "Three.js"));
    angle = cardAngle(start); current = start; showInfo(SKILLS[start]);
    build();
  }
})();
