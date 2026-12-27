// Undangan Arka & Laras — ivory / champagne / cokelat
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
let revealObserver;

if (window.lucide) lucide.createIcons();
document.addEventListener("DOMContentLoaded", () => window.lucide && lucide.createIcons());

/* ── nama tamu ?to= ── */
if (new URLSearchParams(location.search).has("static")) document.documentElement.classList.add("static");
const guest = new URLSearchParams(location.search).get("to");
if (guest && guest.trim()) $("#guestName").textContent = guest.trim().slice(0, 60);

/* ── cover: pintu terbuka ── */
if (document.documentElement.classList.contains("static")) {
  $("#cover").classList.add("gone");
  $("#main").removeAttribute("aria-hidden");
  observeReveals();
  if (location.hash) {
    const t = document.querySelector(location.hash);
    if (t) setTimeout(() => window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: "instant" }), 400);
  }
} else {
  document.documentElement.classList.add("locked");
}
let opened = false;
$("#openBtn").addEventListener("click", () => {
  if (opened) return;
  opened = true;
  const cover = $("#cover");
  cover.classList.add("open");
  $("#main").removeAttribute("aria-hidden");
  startMusic();
  setTimeout(() => {
    cover.classList.add("gone");
    document.documentElement.classList.remove("locked");
    window.scrollTo(0, 0);
    observeReveals();
  }, 1200);
});

/* ── scroll reveal ── */
function observeReveals() {
  if (revealObserver) return;
  revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));
}

/* ── countdown ── */
const target = new Date("2027-02-14T08:00:00+07:00").getTime();
const pad = (n) => String(n).padStart(2, "0");
function tickCountdown() {
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5); diff -= d * 864e5;
  const h = Math.floor(diff / 36e5); diff -= h * 36e5;
  const m = Math.floor(diff / 6e4); diff -= m * 6e4;
  const s = Math.floor(diff / 1e3);
  $("#cdD").textContent = pad(d); $("#cdH").textContent = pad(h);
  $("#cdM").textContent = pad(m); $("#cdS").textContent = pad(s);
}
tickCountdown();
setInterval(tickCountdown, 1000);

/* ── parallax berlapis ── */
const parallaxEls = $$(".parallax");
let ticking = false;
function parallax() {
  const vh = innerHeight;
  for (const el of parallaxEls) {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    const progress = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.transform = `translateY(${(-progress * 90 * parseFloat(el.dataset.speed || 0.1) * 4).toFixed(1)}px)`;
  }
  ticking = false;
}
addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
}, { passive: true });
parallax();

/* ── tilt 3D mengikuti sentuh / mouse ── */
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
for (const el of $$("[data-tilt]")) {
  let raf = null;
  const apply = (clientX, clientY) => {
    const r = el.getBoundingClientRect();
    const x = (clientX - r.left) / r.width;
    const y = (clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    const max = 9;
    el.style.transform =
      `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) translateY(-4px)`;
  };
  const reset = () => {
    el.classList.remove("touching");
    el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1)";
    el.style.transform = "";
    setTimeout(() => (el.style.transition = ""), 720);
  };
  if (fine) {
    el.addEventListener("pointermove", (e) => {
      el.style.transition = "transform .12s ease-out";
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => apply(e.clientX, e.clientY));
    });
    el.addEventListener("pointerleave", reset);
  } else {
    el.addEventListener("touchstart", (e) => {
      el.classList.add("touching");
      el.style.transition = "transform .18s ease-out";
      apply(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (raf) cancelAnimationFrame(raf);
      const t = e.touches[0];
      raf = requestAnimationFrame(() => apply(t.clientX, t.clientY));
    }, { passive: true });
    el.addEventListener("touchend", reset, { passive: true });
    el.addEventListener("touchcancel", reset, { passive: true });
  }
}

/* ── partikel emas melayang ── */
(() => {
  const canvas = $("#dust");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, parts = [];
  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
    const count = Math.min(46, Math.floor(W / 26));
    parts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 0.8 + Math.random() * 2.1,
      vy: -(0.12 + Math.random() * 0.35),
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.01,
      alpha: 0.25 + Math.random() * 0.55,
    }));
  }
  resize();
  addEventListener("resize", resize);
  if (reduced) return;
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy;
      p.sway += p.swaySpeed;
      p.x += Math.sin(p.sway) * 0.35;
      if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
      const tw = 0.65 + Math.sin(p.sway * 3) * 0.35;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(185,151,91,${(p.alpha * tw).toFixed(3)})`;
      ctx.shadowColor = "rgba(231,211,172,.9)";
      ctx.shadowBlur = 7;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    requestAnimationFrame(draw);
  })();
})();

/* ── musik piano lembut (WebAudio) ── */
let audioCtx = null, musicTimer = null, musicOn = false, noteIdx = 0;
// Arpeggio lembut C mayor: C E G B | A C E G | F A C E | G B D G
const melody = [261.63, 329.63, 392.0, 493.88, 220.0, 261.63, 329.63, 392.0,
                174.61, 220.0, 261.63, 329.63, 196.0, 246.94, 293.66, 392.0];
function playNote(freq) {
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = "triangle";
  osc2.frequency.value = freq * 2;
  gain2.gain.setValueAtTime(0, t);
  gain2.gain.linearRampToValueAtTime(0.035, t + 0.02);
  gain2.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  osc.connect(gain).connect(audioCtx.destination);
  osc2.connect(gain2).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + 2.5);
  osc2.start(t); osc2.stop(t + 1.5);
}
function startMusic() {
  const btn = $("#musicBtn");
  btn.hidden = false;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (musicOn) return;
  musicOn = true;
  btn.classList.add("playing");
  playNote(melody[noteIdx++ % melody.length]);
  musicTimer = setInterval(() => playNote(melody[noteIdx++ % melody.length]), 1150);
}
function stopMusic() {
  musicOn = false;
  clearInterval(musicTimer);
  $("#musicBtn").classList.remove("playing");
}
$("#musicBtn").addEventListener("click", () => (musicOn ? stopMusic() : startMusic()));

/* ── toast ── */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ── salin nomor amplop ── */
for (const btn of $$(".copy-btn")) {
  btn.addEventListener("click", async () => {
    const num = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(num);
      toast(`${btn.dataset.label} tersalin: ${num}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = num; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove();
      toast(`${btn.dataset.label} tersalin: ${num}`);
    }
  });
}

/* ── galeri lightbox ── */
const lightbox = $("#lightbox");
for (const item of $$(".g-item")) {
  item.addEventListener("click", () => {
    $("#lbImg").src = item.dataset.full;
    lightbox.hidden = false;
    document.documentElement.classList.add("locked");
  });
}
function closeLightbox() {
  lightbox.hidden = true;
  document.documentElement.classList.remove("locked");
}
$("#lbClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });

/* ── RSVP + buku tamu ── */
const KEY = "undangan-arka-laras-guestbook";
const seeds = [
  { name: "Rani & Dimas", status: "Hadir", guests: 2,
    wish: "Barakallahu lakuma! Akhirnya bab terpenting dimulai. Sampai jumpa di Bandung!",
    time: Date.now() - 864e5 * 2 },
  { name: "Keluarga Besar Widodo", status: "Hadir", guests: 4,
    wish: "Selamat untuk Arka dan Laras. Semoga menjadi keluarga sakinah, mawaddah, warahmah.",
    time: Date.now() - 864e5 },
];
function loadWishes() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  localStorage.setItem(KEY, JSON.stringify(seeds));
  return [...seeds];
}
function saveWishes(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
}
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderWishes() {
  const list = loadWishes();
  $("#wishCount").textContent = list.length;
  $("#wishList").innerHTML = list.map((w) => `
    <li>
      <div class="wish-head">
        <strong>${escapeHtml(w.name)}</strong>
        <span class="wish-tag">${escapeHtml(w.status)} · ${w.guests} tamu</span>
        <span class="wish-time">${timeAgo(w.time)}</span>
      </div>
      ${w.wish ? `<p>${escapeHtml(w.wish)}</p>` : ""}
    </li>`).join("");
}
renderWishes();

let rsvpStatus = "Hadir";
for (const btn of $$(".seg-btn")) {
  btn.addEventListener("click", () => {
    $$(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    rsvpStatus = btn.dataset.val;
  });
}
let guestCount = 1;
$("#plus").addEventListener("click", () => {
  guestCount = Math.min(10, guestCount + 1);
  $("#guestCount").textContent = guestCount;
});
$("#minus").addEventListener("click", () => {
  guestCount = Math.max(1, guestCount - 1);
  $("#guestCount").textContent = guestCount;
});

$("#rsvpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = form.elements.name.value.trim();
  const wish = form.elements.wish.value.trim();
  if (!name) { toast("Isi namamu dulu ya"); return; }
  const list = loadWishes();
  list.unshift({ name, status: rsvpStatus, guests: guestCount, wish, time: Date.now() });
  saveWishes(list);
  renderWishes();
  form.reset();
  guestCount = 1;
  $("#guestCount").textContent = "1";
  toast(`Terima kasih, ${name}! Konfirmasimu tercatat.`);
  $(".wishes").scrollIntoView({ behavior: "smooth", block: "start" });
});
