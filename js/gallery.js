/* 3D project gallery: one floating card per project on a rotating sphere.
   Drag to rotate, tap a card to open the project popup (see main.js).
   Filter chips call window.setGalleryFilter("MERN" | "3D" | "WordPress" | "Team" | "all"):
   non-matching cards shrink away and the rest re-arrange on the sphere. */
(function () {
  const wrap = document.getElementById("galleryCanvasWrap");
  const canvas = document.getElementById("gallery-canvas");
  const projects = window.PROJECTS || [];
  if (!wrap || !canvas || !projects.length) return;
  if (typeof THREE === "undefined") { console.warn("[gallery] Three.js failed to load"); return; }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) { console.warn("[gallery] WebGL unavailable", err); return; }
  document.documentElement.classList.add("gallery-ok");   // hides the plain-list fallback

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, wrap.clientWidth / Math.max(wrap.clientHeight, 1), 0.1, 100);
  const CAM_Z = 10;
  camera.position.set(0, 0, CAM_Z);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  if (THREE.sRGBEncoding && "outputEncoding" in renderer) renderer.outputEncoding = THREE.sRGBEncoding;

  const group = new THREE.Group();
  scene.add(group);

  // ---------- card texture: project image (if present) + title overlay ----------
  const CW = 600, CH = 800;
  function wrapText(c, text, maxW) {
    const words = text.split(" "), lines = []; let line = "";
    words.forEach((w) => {
      const t = line ? line + " " + w : w;
      if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  function paintCard(cv, p, img) {
    const c = cv.getContext("2d");
    const g = c.createLinearGradient(0, 0, CW, CH);
    g.addColorStop(0, p.color + "cc"); g.addColorStop(1, "#0D0B18");
    c.fillStyle = g; c.fillRect(0, 0, CW, CH);
    if (img && img.naturalWidth) {
      const s = Math.max(CW / img.naturalWidth, CH / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      c.drawImage(img, (CW - w) / 2, (CH - h) / 2, w, h);
    } else {
      // generated cover: soft rings + big initial
      c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2;
      for (let r = 80; r < 520; r += 70) { c.beginPath(); c.arc(CW * 0.7, CH * 0.3, r, 0, Math.PI * 2); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,0.16)";
      c.font = "700 340px 'Space Grotesk', sans-serif"; c.textAlign = "left";
      c.fillText(p.title.charAt(0), 36, 400);
    }
    const bar = c.createLinearGradient(0, CH * 0.55, 0, CH);
    bar.addColorStop(0, "rgba(5,4,10,0)"); bar.addColorStop(1, "rgba(5,4,10,0.92)");
    c.fillStyle = bar; c.fillRect(0, CH * 0.55, CW, CH * 0.45);
    c.textAlign = "left"; c.fillStyle = "#fff";
    c.font = "600 44px 'Space Grotesk', sans-serif";
    const lines = wrapText(c, p.title, CW - 72).slice(0, 2);
    const baseY = CH - 78 - (lines.length - 1) * 52;
    lines.forEach((l, i) => c.fillText(l, 36, baseY + i * 52));
    c.fillStyle = "rgba(214,209,255,0.85)"; c.font = "500 26px 'Inter', sans-serif";
    c.fillText(p.date, 36, CH - 36);
    c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, CW - 3, CH - 3);
  }

  function glowTexture() {
    const gc = document.createElement("canvas"); gc.width = gc.height = 128;
    const gx = gc.getContext("2d");
    const grad = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(139,124,255,0.55)"); grad.addColorStop(1, "rgba(139,124,255,0)");
    gx.fillStyle = grad; gx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(gc);
  }
  const sharedGlow = glowTexture();

  // ---------- build one card per project ----------
  const sprites = [], glows = [], cards = [];
  const golden = (1 + Math.sqrt(5)) / 2;
  const BASE_W = 2.1, BASE_H = 2.8;
  let RADIUS = 3.6;
  let filter = "all";

  function repaint(i) {
    const c = cards[i];
    paintCard(c.cv, projects[i], c.img);
    c.tex.needsUpdate = true;
  }

  projects.forEach((p, i) => {
    const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    cards.push({ cv, tex, img: null, on: true, vis: 1, target: new THREE.Vector3() });
    repaint(i);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(BASE_W, BASE_H, 1);
    sprite.userData = { index: i, hover: 0 };

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: sharedGlow, transparent: true, depthWrite: false }));
    glow.scale.set(BASE_W * 2, BASE_W * 2, 1);

    group.add(glow); group.add(sprite);
    sprites.push(sprite); glows.push(glow);

    // use the real screenshot if images/projects/<slug>.jpg exists; otherwise keep the generated cover
    if (p.image) {
      const img = new Image();
      img.onload = () => { cards[i].img = img; repaint(i); };
      img.src = p.image;
    }
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => projects.forEach((_, i) => repaint(i)));
  }

  // ---------- layout: spread the visible cards evenly on a sphere ----------
  function matches(p) { return filter === "all" || (p.groups || []).indexOf(filter) !== -1; }
  function layout(snap) {
    const visible = [];
    projects.forEach((p, i) => { cards[i].on = matches(p); if (cards[i].on) visible.push(i); });
    const M = visible.length || 1;
    RADIUS = M <= 3 ? 2.6 : 3.6;
    visible.forEach((idx, k) => {
      const y = 1 - (2 * k + 1) / M;                       // offset so no card sits exactly on a pole
      const rY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = (2 * Math.PI * k) / golden;
      cards[idx].target.set(Math.cos(theta) * rY, y, Math.sin(theta) * rY).multiplyScalar(RADIUS);
    });
    if (snap) projects.forEach((_, i) => { sprites[i].position.copy(cards[i].target); glows[i].position.copy(cards[i].target); cards[i].vis = cards[i].on ? 1 : 0; });
    hovered = -1;
  }
  window.setGalleryFilter = function (f) { filter = f || "all"; layout(false); };

  // ---------- interaction ----------
  let dragging = false, dragMoved = 0, last = { x: 0, y: 0 };
  let autoRotate = true, resumeTimer = null;
  let velY = 0;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = -1;
  layout(true);

  function pick(clientX, clientY) {
    const r = wrap.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const live = sprites.filter((s, i) => cards[i].on && cards[i].vis > 0.5);
    const hits = raycaster.intersectObjects(live);
    return hits.length ? hits[0].object.userData.index : -1;
  }

  wrap.addEventListener("pointerdown", (e) => {
    dragging = true; autoRotate = false; dragMoved = 0; velY = 0;
    last = { x: e.clientX, y: e.clientY };
    clearTimeout(resumeTimer);
    wrap.classList.add("dragging");
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      group.rotation.y += dx * 0.006; velY = dx * 0.006;
      group.rotation.x = Math.max(-0.9, Math.min(0.9, group.rotation.x + dy * 0.006));
      last = { x: e.clientX, y: e.clientY };
    } else if (e.pointerType === "mouse") {
      hovered = pick(e.clientX, e.clientY);
      wrap.style.cursor = hovered >= 0 ? "pointer" : "grab";
    }
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false; wrap.classList.remove("dragging");
    resumeTimer = setTimeout(() => { autoRotate = true; }, 2200);
    if (dragMoved < 6) {
      const idx = pick(e.clientX, e.clientY);
      if (idx >= 0 && typeof window.openProjectModal === "function") window.openProjectModal(idx);
    }
  }
  wrap.addEventListener("pointerup", endDrag);
  wrap.addEventListener("pointercancel", endDrag);
  wrap.addEventListener("pointerleave", () => { hovered = -1; });

  function resize() {
    if (!wrap.clientWidth || !wrap.clientHeight) return;
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    // keep the whole sphere visible on narrow / portrait screens
    camera.position.z = camera.aspect < 1 ? CAM_Z + (1 - camera.aspect) * 7 : CAM_Z;
    camera.updateProjectionMatrix();
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  }
  window.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(resize).observe(wrap);
  resize();

  // only animate while the gallery is on screen
  let visible = true;
  if (typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.05 }).observe(wrap);
  }

  const tmp = new THREE.Vector3();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    if (autoRotate) group.rotation.y += 0.0042;
    else if (!dragging) { group.rotation.y += velY; velY *= 0.94; }
    group.updateMatrixWorld(true);
    sprites.forEach((s, i) => {
      const c = cards[i];
      s.position.lerp(c.target, 0.12);
      glows[i].position.copy(s.position);
      c.vis += ((c.on ? 1 : 0) - c.vis) * 0.14;
      const shown = c.vis > 0.02;
      s.visible = shown; glows[i].visible = shown;
      if (!shown) return;
      s.getWorldPosition(tmp);
      const depth = Math.max(0, Math.min(1, (tmp.z + RADIUS) / (2 * RADIUS)));   // 0 = back, 1 = front
      s.userData.hover += ((i === hovered ? 1 : 0) - s.userData.hover) * 0.15;
      const scale = (0.78 + 0.32 * depth) * (1 + 0.1 * s.userData.hover) * c.vis;
      s.scale.set(BASE_W * scale, BASE_H * scale, 1);
      s.material.opacity = (0.55 + 0.45 * depth) * c.vis;
      glows[i].scale.set(BASE_W * scale * 2, BASE_W * scale * 2, 1);
      glows[i].material.opacity = (0.35 + 0.65 * depth) * c.vis;
    });
    renderer.render(scene, camera);
  }
  animate();
})();
