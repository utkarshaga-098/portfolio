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

  // ---------- infinity ribbon, drawn on a canvas (GPU-friendly: 1 draw call per strip, no DOM layers) ----------
  if (stage) {
    const ringEl = document.getElementById("skillRing"); if (ringEl) ringEl.style.display = "none";
    const cv = document.createElement("canvas"); stage.appendChild(cv);
    const ctx = cv.getContext("2d");
    const N = SKILLS.length, S = 8;                 // S = vertical strips per card (they bend the card along the ribbon)
    const PALETTE = {                               // background / text colour per domain
      lang:  { bg: "#FF6A3D", fg: "#1a0d08" },
      front: { bg: "#F3EBDD", fg: "#1b1712" },
      back:  { bg: "#151515", fg: "#F4EEE4" },
      cms:   { bg: "#7A1B3C", fg: "#F7DDB0" },
      sys:   { bg: "#0f1c3d", fg: "#CFE0FF" },
      auto:  { bg: "#FFC0A8", fg: "#2b130a" },
      tools: { bg: "#E6E0D6", fg: "#1b1b1b" }
    };
    const TWIST = 40 * Math.PI / 180;               // how far the ribbon turns toward the viewer at the two loops
    const TILT_Z = -12 * Math.PI / 180, TILT_X = -8 * Math.PI / 180;
    const cZ = Math.cos(TILT_Z), sZ = Math.sin(TILT_Z), cX = Math.cos(TILT_X), sX = Math.sin(TILT_X);
    let cw = 200, ch = 150, sw = 25, L = 4000, ds = 1, D = 2400, uAnchor = 0, W = 1000, Ht = 600, dpr = 1, camD = 2000;
    let tab = [], tex = [], texSel = [], hits = [];
    let ringFilter = "all", offset = 0, vel = 0, scrollVel = 0, drag = false, moved = 0, lastX = 0, current = -1, target = null, visible = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // path: x = A cos t, y = Y sin 2t (figure-8 in the screen plane), z = Zd sin t (one strand passes in front of the other)
    function buildTable(A, Y, Zd) {
      const pts = []; let len = 0, prev = null; const STEPS = 4000;
      for (let i = 0; i <= STEPS; i++) {
        const t = (i / STEPS) * Math.PI * 2;
        const p = [A * Math.cos(t), Y * Math.sin(2 * t), Zd * Math.sin(t)];
        if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
        pts.push({ t: t, len: len }); prev = p;
      }
      L = len; ds = L / D; tab = []; let j = 0, best = 0, bd = 9;
      for (let i = 0; i < D; i++) {
        const u = i * ds;
        while (pts[j + 1].len < u) j++;
        const a = pts[j], b = pts[j + 1], f = (u - a.len) / Math.max(1e-9, b.len - a.len), t = a.t + (b.t - a.t) * f;
        let T = [-A * Math.sin(t), 2 * Y * Math.cos(2 * t), Zd * Math.cos(t)];
        let m = Math.hypot(T[0], T[1], T[2]); T = [T[0] / m, T[1] / m, T[2] / m];
        const flip = T[0] < 0;
        const X = flip ? [-T[0], -T[1], -T[2]] : T;               // reading direction: always left to right
        let W0 = [-X[1], X[0], 0]; m = Math.hypot(W0[0], W0[1]); W0 = [W0[0] / m, W0[1] / m, 0];   // "down" across the ribbon, in the screen plane
        const Z0 = [X[1] * W0[2] - X[2] * W0[1], X[2] * W0[0] - X[0] * W0[2], X[0] * W0[1] - X[1] * W0[0]];
        const phi = TWIST * Math.cos(t) * (flip ? -1 : 1);
        const c = Math.cos(phi), s = Math.sin(phi);
        const Yv = [c * W0[0] + s * Z0[0], c * W0[1] + s * Z0[1], c * W0[2] + s * Z0[2]];
        tab.push({ x: A * Math.cos(t), y: Y * Math.sin(2 * t), z: Zd * Math.sin(t), X: X, Y: Yv, flip: flip });
        const dd = Math.abs(t - Math.PI / 4); if (dd < bd) { bd = dd; best = i; }
      }
      uAnchor = best * ds;                                          // lower right of the figure, facing the viewer
    }

    // ---- card textures (drawn once, then reused every frame) ----
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function drawCard(sk, i, sel) {
      const k = dpr, c = document.createElement("canvas"); c.width = Math.round(cw * k); c.height = Math.round(ch * k);
      const g = c.getContext("2d"); g.scale(k, k);
      const p = PALETTE[sk.d], pad = cw * 0.09;
      rr(g, 0, 0, cw, ch, Math.min(16, cw * 0.08)); g.clip();
      g.fillStyle = p.bg; g.fillRect(0, 0, cw, ch);
      if (sel) { g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(0, 0, cw, ch); }
      g.fillStyle = p.fg; g.textBaseline = "top";
      const label = (String(i + 1).padStart(2, "0") + " · " + DOMAINS[sk.d].label).toUpperCase();
      let ls = cw * 0.05; g.globalAlpha = 0.72;
      const setLS = (v) => { if ("letterSpacing" in g) g.letterSpacing = (v * 0.14).toFixed(2) + "px"; };
      g.font = `600 ${ls}px Inter, system-ui, sans-serif`; setLS(ls);
      while (g.measureText(label).width > cw - 2 * pad && ls > 5) { ls -= 0.5; g.font = `600 ${ls}px Inter, system-ui, sans-serif`; setLS(ls); }
      g.fillText(label, pad, pad);
      const foot = RINGS[sk.ring].label.toUpperCase(), fs2 = cw * 0.05;
      g.font = `600 ${fs2}px Inter, system-ui, sans-serif`; setLS(fs2); g.textBaseline = "alphabetic";
      g.fillText(foot, pad, ch - pad);
      g.globalAlpha = 1; if ("letterSpacing" in g) g.letterSpacing = "0px";
      const words = sk.name.split(/\s+/), longest = Math.max(...words.map((w) => w.length));
      const fs = Math.min(cw * 0.2, (cw * 0.74) / (longest * 0.6));
      g.font = `700 ${fs}px "Space Grotesk", Inter, system-ui, sans-serif`; g.textBaseline = "middle";
      const lh = fs * 0.98, top = ch / 2 - ((words.length - 1) * lh) / 2;
      words.forEach((w, n) => g.fillText(w, pad, top + n * lh));
      return c;
    }
    function buildTextures() { tex = SKILLS.map((sk, i) => drawCard(sk, i, false)); texSel = SKILLS.map((sk, i) => drawCard(sk, i, true)); }
    function darken(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16 & 255) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; }
    const BACK = {}; Object.keys(PALETTE).forEach((k) => { BACK[k] = darken(PALETTE[k].bg, 0.72); });

    function build() {
      const w = stage.clientWidth;
      const A = Math.max(w * 0.4, 230), Y = A * 0.3, Zd = A * 0.22;
      buildTable(A, Y, Zd);
      sw = L / (N * (S + 1)); cw = sw * S; ch = Math.round(cw * 0.74);
      camD = A * 3;
      const h = Math.round((2 * Y + 2.2 * ch) + A * 0.5 + 90);
      stage.style.height = h + "px";
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = w; Ht = h; cv.width = Math.round(W * dpr); cv.height = Math.round(Ht * dpr);
      cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block;";
      buildTextures(); draw();
    }

    // ---- projection (same camera the CSS version used: tilt about X, then Z, then perspective) ----
    function proj(x, y, z, out) {
      const y1 = y * cX - z * sX, z1 = y * sX + z * cX;
      const x2 = x * cZ - y1 * sZ, y2 = x * sZ + y1 * cZ;
      const s = camD / (camD - z1);
      out[0] = W / 2 + x2 * s; out[1] = Ht / 2 + y2 * s; out[2] = z1;
    }
    const q0 = [0, 0, 0], q1 = [0, 0, 0], q2 = [0, 0, 0], q3 = [0, 0, 0];
    const strips = [];
    for (let n = 0; n < N * S; n++) strips.push({ i: 0, s: 0, tlx: 0, tly: 0, trx: 0, try_: 0, blx: 0, bly: 0, brx: 0, bry: 0, z: 0, front: true, flip: false });
    const order = strips.slice();
    function draw() {
      if (!tex.length) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Ht);
      const OVL = 2.5, hw = sw / 2 + OVL, hh = ch / 2;
      let n = 0;
      for (let i = 0; i < N; i++) {
        for (let s = 0; s < S; s++, n++) {
          let u = ((i * (S + 1) + s) * sw + offset) % L; if (u < 0) u += L;
          const r = tab[Math.floor(u / ds) % D], X = r.X, Yv = r.Y, st = strips[n];
          const ax = X[0] * hw, ay = X[1] * hw, az = X[2] * hw, bx = Yv[0] * hh, by = Yv[1] * hh, bz = Yv[2] * hh;
          proj(r.x - ax - bx, r.y - ay - by, r.z - az - bz, q0); proj(r.x + ax - bx, r.y + ay - by, r.z + az - bz, q1);
          proj(r.x + ax + bx, r.y + ay + by, r.z + az + bz, q2); proj(r.x - ax + bx, r.y - ay + by, r.z - az + bz, q3);
          st.i = i; st.s = s; st.flip = r.flip;
          st.tlx = q0[0]; st.tly = q0[1]; st.trx = q1[0]; st.try_ = q1[1]; st.brx = q2[0]; st.bry = q2[1]; st.blx = q3[0]; st.bly = q3[1];
          st.z = (q0[2] + q2[2]) / 2;
          st.front = (q1[0] - q0[0]) * (q3[1] - q0[1]) - (q1[1] - q0[1]) * (q3[0] - q0[0]) > 0;
        }
      }
      for (let m = 0; m < order.length; m++) order[m] = strips[m];
      order.sort((a, b) => a.z - b.z);                                    // far to near
      hits.length = 0;
      for (let m = 0; m < order.length; m++) {
        const st = order[m], dim = ringFilter !== "all" && SKILLS[st.i].ring !== ringFilter;
        ctx.globalAlpha = dim ? 0.16 : 1;
        if (st.front) {
          const sx = Math.max(0, (st.flip ? (S - 1 - st.s) : st.s) * sw - OVL), sWid = Math.min(cw - sx, sw + 2 * OVL);
          const a = (st.trx - st.tlx) / (sw + 2 * OVL), b = (st.try_ - st.tly) / (sw + 2 * OVL), c = (st.blx - st.tlx) / ch, d = (st.bly - st.tly) / ch;
          ctx.setTransform(a * dpr, b * dpr, c * dpr, d * dpr, st.tlx * dpr, st.tly * dpr);
          const img = st.i === current ? texSel[st.i] : tex[st.i];
          ctx.drawImage(img, sx * dpr, 0, sWid * dpr, ch * dpr, 0, 0, sWid, ch);
        } else {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = BACK[SKILLS[st.i].d];
          ctx.beginPath(); ctx.moveTo(st.tlx, st.tly); ctx.lineTo(st.trx, st.try_); ctx.lineTo(st.brx, st.bry); ctx.lineTo(st.blx, st.bly); ctx.closePath(); ctx.fill();
        }
        hits.push(st);
      }
      ctx.globalAlpha = 1;
    }
    function hitTest(px, py) {
      for (let m = hits.length - 1; m >= 0; m--) {
        const st = hits[m];
        const xs = [st.tlx, st.trx, st.brx, st.blx], ys = [st.tly, st.try_, st.bry, st.bly];
        let pos = 0, neg = 0;
        for (let e = 0; e < 4; e++) {
          const e2 = (e + 1) % 4, cr = (xs[e2] - xs[e]) * (py - ys[e]) - (ys[e2] - ys[e]) * (px - xs[e]);
          if (cr > 0) pos++; else neg++;
        }
        if (pos === 4 || neg === 4) return st.i;
      }
      return -1;
    }
    function cardOffset(i) { return uAnchor - (i * (S + 1) + (S - 1) / 2) * sw; }          // offset that puts card i at the anchor
    function nearest(o) { return offset + ((((o - offset) % L) + 1.5 * L) % L) - L / 2; }
    function select(i, spin) {
      current = i; showInfo(SKILLS[i]);
      if (spin) target = nearest(cardOffset(i));
    }
    function isShown(i) { return ringFilter === "all" || SKILLS[i].ring === ringFilter; }
    function local(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (Ht / r.height)]; }

    // pointer: drag to spin, tap to select, hover (mouse) to preview
    stage.addEventListener("pointerdown", (e) => { drag = true; moved = 0; lastX = e.clientX; vel = 0; target = null; stage.classList.add("drag"); try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener("pointermove", (e) => {
      if (drag) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); offset -= dx * 1.4; vel = -dx * 1.4 * 60; }
      else if (e.pointerType === "mouse") { const p = local(e), i = hitTest(p[0], p[1]); if (i >= 0 && i !== current && isShown(i)) select(i, false); }
    });
    function endDrag(e) {
      if (!drag) return; drag = false; stage.classList.remove("drag");
      if (moved < 6 && e) { const p = local(e), i = hitTest(p[0], p[1]); if (i >= 0 && isShown(i)) select(i, true); }
    }
    stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", () => endDrag(null));

    // page scroll also moves the ribbon
    let lastY = window.scrollY;
    addEventListener("scroll", () => {
      const y = window.scrollY, d = y - lastY; lastY = y;
      if (!reduce && visible) scrollVel += Math.max(-80, Math.min(80, d)) * 9;
    }, { passive: true });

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
      if (!isShown(current)) select(first, true);
      document.querySelectorAll("#skillList .sl-block").forEach((b) => { b.style.display = (ringFilter === "all" || b.dataset.ring === ringFilter) ? "" : "none"; });
    }));

    // motion: time-based, so it is the same speed on 60Hz and 144Hz screens, and it only runs while the section is on screen
    if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0, rootMargin: "100px" }).observe(stage);
    let last = performance.now();
    (function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible) { scrollVel = 0; return; }
      if (!drag) {
        if (target !== null) { const d = target - offset; offset += d * (1 - Math.pow(0.0001, dt)); if (Math.abs(d) < 0.5) target = null; }
        else {
          if (Math.abs(vel) > 3) { offset += vel * dt; vel *= Math.pow(0.04, dt); } else vel = 0;
          if (!reduce) offset += 54 * dt;                              // slow constant flow
          offset += scrollVel * dt * 6; scrollVel *= Math.pow(0.002, dt);
        }
      }
      draw();
    })(last);
    let rw = stage.clientWidth;
    addEventListener("resize", () => { if (stage.clientWidth !== rw) { rw = stage.clientWidth; build(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildTextures(); });

    const start = Math.max(0, SKILLS.findIndex((s) => s.name === "Three.js"));
    current = start; showInfo(SKILLS[start]);
    build(); offset = cardOffset(start); draw();
  }
})();