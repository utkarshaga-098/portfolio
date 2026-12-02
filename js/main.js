// ---------------- reveal-on-scroll ----------------
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); });
}, { threshold: 0.2 });
document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

// ---------------- page scroll progress bar ----------------
const progressBar = document.getElementById("af-progress");
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// ---------------- section dot navigation ----------------
const sections = Array.from(document.querySelectorAll("section"));
const dotsWrap = document.getElementById("af-dots");
if (dotsWrap) {
  sections.forEach((s, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "af-dot" + (i === 0 ? " active" : "");
    dot.title = s.dataset.title || "";
    dot.setAttribute("aria-label", "Go to " + (s.dataset.title || "section"));
    dot.addEventListener("click", () => s.scrollIntoView({ behavior: "smooth" }));
    dotsWrap.appendChild(dot);
  });
  const dotEls = Array.from(dotsWrap.children);
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const idx = sections.indexOf(e.target);
        dotEls.forEach((d, i) => d.classList.toggle("active", i === idx));
      }
    });
  }, { threshold: 0.35 });
  sections.forEach((s) => sectionObs.observe(s));
}

// ---------------- hero buttons ----------------
document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const el = document.getElementById(btn.dataset.goto);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  });
});

// ---------------- PROJECT MODAL ----------------
const projects = window.PROJECTS || [];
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

function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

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
  modalMeta.textContent = `${p.category} · ${p.date}`;
  modalTitle.textContent = p.title + (p.subtitle ? " — " + p.subtitle : "");
  modalDesc.textContent = p.desc;
  modalHighlights.innerHTML = (p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join("");
  modalTech.innerHTML = (p.tech || []).map((t) => `<span>${esc(t)}</span>`).join("");

  if (p.live) {
    modalVisit.href = p.live; modalVisit.classList.remove("disabled");
    modalVisit.removeAttribute("aria-disabled"); modalVisit.firstChild.textContent = "View full project ";
  } else {
    modalVisit.removeAttribute("href"); modalVisit.classList.add("disabled");
    modalVisit.setAttribute("aria-disabled", "true"); modalVisit.firstChild.textContent = "Link coming soon ";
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
