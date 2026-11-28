// ---- Mobile nav ----
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle?.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
links?.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => links.classList.remove("open"))
);

// ---- Footer year ----
const y = document.getElementById("year");
if (y) y.textContent = new Date().getFullYear();

// ---- Reveal on scroll ----
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---- Contact form -> opens the visitor's mail client ----
// (Static hosting: no backend needed. See README for a Pages Function option.)
const form = document.getElementById("contact-form");

// Buttons with data-topic preselect the "Interested in" dropdown
document.querySelectorAll("[data-topic]").forEach((el) =>
  el.addEventListener("click", () => {
    if (form) form.elements.topic.value = el.dataset.topic;
  })
);
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const to = document.getElementById("mail-link").href.replace("mailto:", "");
  const subject = `[RF-SURF] ${d.get("topic")} — ${d.get("name")}`;
  const body = `${d.get("message")}\n\n— ${d.get("name")} <${d.get("email")}>`;
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// ---- Hero: animated spectrum waterfall ----
const canvas = document.getElementById("waterfall");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ROW = 3; // pixel height of each waterfall line
  let w, h, cols, t = 0;

  // A few fake "signals" that drift and pulse
  const signals = [
    { f: 0.18, bw: 0.012, p: 0.9, drift: 0.00002, burst: 0 },
    { f: 0.34, bw: 0.035, p: 0.6, drift: 0, burst: 0.4 },
    { f: 0.52, bw: 0.006, p: 1.0, drift: -0.00001, burst: 0 },
    { f: 0.67, bw: 0.05, p: 0.5, drift: 0, burst: 0.7 },
    { f: 0.81, bw: 0.015, p: 0.8, drift: 0.00003, burst: 0.2 },
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / 4);
    ctx.fillStyle = "#0a0f1a";
    ctx.fillRect(0, 0, w, h);
  }

  // Map power 0..1 to a dark-blue -> cyan -> violet -> white palette
  function color(v) {
    v = Math.max(0, Math.min(1, v));
    const stops = [
      [10, 15, 26], [14, 40, 80], [34, 211, 238], [167, 139, 250], [240, 245, 255],
    ];
    const s = v * (stops.length - 1);
    const i = Math.floor(s);
    const k = s - i;
    const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)];
    return `rgb(${a[0] + (b[0] - a[0]) * k | 0},${a[1] + (b[1] - a[1]) * k | 0},${a[2] + (b[2] - a[2]) * k | 0})`;
  }

  function line() {
    // scroll existing image down by one row
    ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, ROW, w, h);
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const x = c / cols;
      let v = Math.random() * 0.18; // noise floor
      for (const s of signals) {
        const on = s.burst === 0 || Math.sin(t * 0.03 + s.burst * 10) > 0.2;
        if (!on) continue;
        const d = (x - s.f) / s.bw;
        v += s.p * Math.exp(-d * d) * (0.8 + Math.random() * 0.2);
      }
      ctx.fillStyle = color(v);
      ctx.fillRect(c * cw, 0, cw + 1, ROW);
    }
    for (const s of signals) {
      s.f += s.drift;
      if (s.f > 0.95 || s.f < 0.05) s.drift *= -1;
    }
    t++;
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduced) {
    for (let i = 0; i < h / ROW; i++) line();
  } else {
    let last = 0;
    (function loop(ts) {
      if (ts - last > 40) { line(); last = ts; }
      requestAnimationFrame(loop);
    })(0);
  }
}
