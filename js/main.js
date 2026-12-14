const projects = window.PROJECTS || [];
function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

// ---------------- reveal-on-scroll ----------------
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } });
}, { threshold: 0.06 });
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

// ---------------- page scroll progress + nav background ----------------
const progressBar = document.getElementById("af-progress");
const nav = document.getElementById("afNav");
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  if (nav) nav.classList.toggle("scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------------- nav: mobile menu + active link ----------------
const burger = document.getElementById("afBurger");
const links = Array.from(document.querySelectorAll("#afLinks a"));
function closeMenu() { if (nav) nav.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
if (burger) burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(open));
});
links.forEach((a) => a.addEventListener("click", closeMenu));
const navSections = links.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);
const navObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.dataset.nav === e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
navSections.forEach((s) => navObs.observe(s));

// ---------------- hero buttons ----------------
document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const el = document.getElementById(btn.dataset.goto);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  });
});

// ---------------- PROJECT MODAL ----------------
const modalOverlay = document.getElementById("projectModal");
const modalHero = document.getElementById("modalHero");
const modalMeta = document.getElementById("modalMeta");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalHighlights = document.getElementById("modalHighlights");
const modalTech = document.getElementById("modalTech");
const modalVisit = document.getElementById("modalVisit");
const modalCode = document.getElementById("modalCode");
const modalClose = document.getElementById("modalClose");
let lastFocus = null;

function setHero(p) {
  modalHero.style.background = `linear-gradient(135deg, ${p.color}cc, #0D0B18)`;
  modalHero.innerHTML = `<span class="af-modal-hero-title">${esc(p.title)}</span>`;
  if (p.image) {
    const img = new Image();
    img.alt = p.title + " preview";
    img.onload = () => { modalHero.innerHTML = ""; modalHero.appendChild(img); };
    img.src = p.image;
  }
}

window.openProjectModal = function (i) {
  const p = projects[i];
  if (!p || !modalOverlay) return;
  lastFocus = document.activeElement;
  setHero(p);
  const status = /ongoing/i.test(p.date) ? "In progress" : "Built";
  modalMeta.textContent = `${p.category} · ${p.date} · ${status}`;
  modalTitle.textContent = p.title + (p.subtitle ? " — " + p.subtitle : "");
  modalDesc.textContent = p.desc;
  modalHighlights.innerHTML = (p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join("");
  modalTech.innerHTML = (p.tech || []).map((t) => `<span>${esc(t)}</span>`).join("");

  const label = modalVisit.firstChild;
  if (p.live) {
    modalVisit.href = p.live; modalVisit.classList.remove("disabled");
    modalVisit.removeAttribute("aria-disabled");
    label.textContent = /github\.com/i.test(p.live) ? "View on GitHub " : "View full project ";
  } else {
    modalVisit.removeAttribute("href"); modalVisit.classList.add("disabled");
    modalVisit.setAttribute("aria-disabled", "true"); label.textContent = "Link coming soon ";
  }
  if (p.code) { modalCode.href = p.code; modalCode.style.display = ""; } else { modalCode.style.display = "none"; }

  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
  modalClose.focus();
};
function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
if (modalOverlay) {
  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modalOverlay.classList.contains("open")) closeModal(); });
  modalVisit.addEventListener("click", (e) => { if (modalVisit.classList.contains("disabled")) e.preventDefault(); });
}

// case-study "Open project" buttons
document.querySelectorAll("[data-open-project]").forEach((b) => b.addEventListener("click", () => {
  const i = projects.findIndex((p) => p.slug === b.dataset.openProject);
  if (i >= 0) window.openProjectModal(i);
}));

// ---------------- GALLERY FILTER CHIPS ----------------
const filterRow = document.getElementById("galleryFilters");
if (filterRow) {
  const LABELS = { MERN: "Full-stack MERN", "3D": "Three.js", WordPress: "WordPress", Team: "Team project" };
  const defs = [{ key: "all", label: "All", n: projects.length }].concat(
    Object.keys(LABELS).map((k) => ({ key: k, label: LABELS[k], n: projects.filter((p) => (p.groups || []).indexOf(k) !== -1).length }))
  ).filter((d) => d.n > 0);
  filterRow.innerHTML = defs.map((d, i) =>
    `<button type="button" class="af-chip" data-g="${d.key}" aria-pressed="${i === 0}">${esc(d.label)} <em>${d.n}</em></button>`).join("");
  filterRow.querySelectorAll(".af-chip").forEach((c) => c.addEventListener("click", () => {
    filterRow.querySelectorAll(".af-chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    if (typeof window.setGalleryFilter === "function") window.setGalleryFilter(c.dataset.g);
    // plain-list fallback (no WebGL): filter that too
    document.querySelectorAll("#projectFallback li").forEach((li, i) => {
      const g = (projects[i].groups || []);
      li.style.display = (c.dataset.g === "all" || g.indexOf(c.dataset.g) !== -1) ? "" : "none";
    });
  }));
}

// Plain list fallback (shown only if the 3D gallery can't run, e.g. no WebGL)
const fb = document.getElementById("projectFallback");
if (fb) {
  projects.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" class="af-fb-card" style="--c:${p.color}"><b>${esc(p.title)}</b><span>${esc(p.date)}</span></button>`;
    li.firstChild.addEventListener("click", () => window.openProjectModal(i));
    fb.appendChild(li);
  });
}

// ---------------- CONTACT FORM (no server needed: opens your email app) ----------------
const CONTACT_EMAIL = "utkarshagarwal108@gmail.com";
const contactForm = document.getElementById("af-contact-form");
const formStatus = document.getElementById("af-form-status");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("af-name").value.trim();
    const email = document.getElementById("af-email").value.trim();
    const message = document.getElementById("af-message").value.trim();
    formStatus.className = "af-form-status";
    if (!name || !email || !message) { formStatus.textContent = "Please fill in every field."; formStatus.classList.add("error"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { formStatus.textContent = "Please enter a valid email address."; formStatus.classList.add("error"); return; }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    formStatus.textContent = "Opening your email app… if nothing opens, write to " + CONTACT_EMAIL;
    formStatus.classList.add("success");
  });
}
