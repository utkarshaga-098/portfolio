/* ==========================================================================
   Scroll-driven image sequence ("scroll video")
   - Frames live in /frames: ezgif-frame-001.jpg ... ezgif-frame-121.jpg
   - Change FRAME_COUNT / EXT below if you use a different number or format.
   ========================================================================== */
(function () {
  const FRAME_COUNT = 121;
  const PREFIX = "ezgif-frame-";      // file name = PREFIX + number + "." + EXT
  const PAD = 3;                     // ezgif-frame-001 -> 3 digits (use 4 for 0001)
  const EXT = "jpg";                 // "jpg" | "webp" | "png"
  const frameUrl = (i) => `frames/${PREFIX}${String(i + 1).padStart(PAD, "0")}.${EXT}`;
  const SMOOTHING = 0.085;           // lower = silkier but laggier (0.05 – 0.15)
  const CONCURRENCY = 8;

  const section = document.getElementById("sequence");
  const canvas = document.getElementById("seqCanvas");
  const stage = document.getElementById("seqStage");
  const fallback = document.getElementById("seqFallback");
  const loader = document.getElementById("seqLoader");
  const loaderText = document.getElementById("seqLoaderText");
  const hint = document.getElementById("seqHint");
  const status = document.getElementById("seqStatus");
  const captions = Array.from(document.querySelectorAll(".seq-caption"));
  if (!section || !canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frames = new Array(FRAME_COUNT).fill(null);   // HTMLImageElement once loaded
  let loadedCount = 0, failedCount = 0;
  let cw = 0, ch = 0, dpr = 1;
  let target = 0, current = 0, dirty = true;

  // ---------- sizing ----------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = stage.clientWidth; ch = stage.clientHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    dirty = true;
  }

  // ---------- scroll -> progress (0..1 across the tall section) ----------
  function readScroll() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    target = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
  }

  // ---------- drawing ----------
  function drawCover(img, alpha) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw || !ih) return;
    const scale = Math.max(canvas.width / iw, canvas.height / ih);
    const w = iw * scale, h = ih * scale;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }
  // nearest loaded frame to index i (searches outward)
  function nearest(i) {
    if (frames[i]) return i;
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && frames[i - d]) return i - d;
      if (i + d < FRAME_COUNT && frames[i + d]) return i + d;
    }
    return -1;
  }
  function render() {
    const f = current * (FRAME_COUNT - 1);
    const a = nearest(Math.floor(f));
    if (a < 0) { return; }              // nothing loaded yet -> CSS fallback shows
    const frac = f - Math.floor(f);
    const b = nearest(Math.min(FRAME_COUNT - 1, Math.floor(f) + 1));
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    drawCover(frames[a], 1);
    // cross-fade towards the next frame for extra smoothness
    if (b >= 0 && b !== a && frac > 0.001) drawCover(frames[b], frac);
    ctx.globalAlpha = 1;
  }

  // ---------- captions ----------
  function updateCaptions(p) {
    captions.forEach((el) => {
      const a = parseFloat(el.dataset.in), b = parseFloat(el.dataset.out);
      const fade = 0.045;
      const rampIn = el.dataset.startVisible ? 1 : Math.min(1, Math.max(0, (p - a) / fade));
      const rampOut = Math.min(1, Math.max(0, (b - p) / fade));
      const o = rampIn * rampOut;
      const rise = (1 - o) * 26 * (p < (a + b) / 2 ? 1 : -1);
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translateY(${rise.toFixed(1)}px)`;
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
    });
    if (hint) hint.style.visibility = p < 0.04 ? "visible" : "hidden";
    if (status) status.style.opacity = p < 0.07 ? "1" : "0";
  }

  // ---------- main loop ----------
  function tick() {
    readScroll();
    const diff = target - current;
    if (Math.abs(diff) > 0.00005) {
      current = reduceMotion ? target : current + diff * SMOOTHING;
      dirty = true;
    } else if (current !== target) { current = target; dirty = true; }
    if (dirty) { render(); updateCaptions(current); dirty = false; }
    requestAnimationFrame(tick);
  }

  // ---------- subtle 3D tilt from the pointer (desktop only) ----------
  if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5);
      ty = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });
    (function tilt() {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      canvas.style.transform = `perspective(1200px) rotateY(${(cx * 2.4).toFixed(3)}deg) rotateX(${(-cy * 1.8).toFixed(3)}deg) scale(1.045)`;
      requestAnimationFrame(tilt);
    })();
  }

  // ---------- preloading (coarse frames first, then fill the gaps) ----------
  function loadOrder() {
    const seen = new Set(), order = [];
    [25, 10, 5, 2, 1].forEach((stride) => {
      for (let i = 0; i < FRAME_COUNT; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i); }
    });
    if (!seen.has(FRAME_COUNT - 1)) order.splice(1, 0, FRAME_COUNT - 1);
    return order;
  }
  function setProgress() {
    const done = loadedCount + failedCount;
    const pct = Math.round((done / FRAME_COUNT) * 100);
    if (loaderText && !(done >= FRAME_COUNT && loadedCount === 0)) loaderText.textContent = `Loading frames ${pct}%`;
    if (done >= FRAME_COUNT && loader) {
      if (loadedCount === 0) {
        if (loaderText) loaderText.textContent = "Frames not found: check names in /frames";
      } else loader.classList.add("done");
      if (loadedCount === 0 && fallback) fallback.classList.add("show");
      if (failedCount > 0 && loadedCount > 0) console.warn(`[sequence] ${failedCount} frame(s) failed to load. Check names like ${frameUrl(0)}`);
      if (loadedCount === 0) console.warn(`[sequence] No frames found. Put images at ${frameUrl(0)} ... ${frameUrl(FRAME_COUNT - 1)}`);
    }
  }
  function loadFrame(i) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const finish = () => { frames[i] = img; loadedCount++; dirty = true; if (fallback) fallback.classList.remove("show"); setProgress(); resolve(); };
        (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(finish);
      };
      img.onerror = () => { failedCount++; setProgress(); resolve(); };
      img.src = frameUrl(i);
    });
  }
  async function preload() {
    const order = loadOrder();
    let cursor = 0;
    async function worker() { while (cursor < order.length) await loadFrame(order[cursor++]); }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  }

  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => { dirty = true; }, { passive: true });
  resize();
  readScroll(); current = target;
  setProgress();
  preload();
  requestAnimationFrame(tick);
})();
