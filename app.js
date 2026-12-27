// Undangan Portal Dimensi — Arka & Laras
const $ = (s) => document.querySelector(s);

// Nama tamu dari ?to=
const guest = new URLSearchParams(location.search).get("to");
if (guest) $("#guestName").textContent = guest;

// ---------- bintang canvas ----------
const canvas = $("#stars");
const ctx = canvas.getContext("2d");
let stars = [];
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  stars = Array.from({ length: Math.min(220, innerWidth / 5) }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.6 + 0.3,
    p: Math.random() * Math.PI * 2,
    s: 0.008 + Math.random() * 0.02,
  }));
}
resize();
addEventListener("resize", resize);
(function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const st of stars) {
    st.p += st.s;
    const a = 0.35 + Math.abs(Math.sin(st.p)) * 0.65;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(246,226,179,${a})`;
    ctx.fill();
  }
  requestAnimationFrame(drawStars);
})();

// ---------- musik synth (WebAudio, tanpa file) ----------
let audioCtx = null;
let musicTimer = null;
let playing = false;
const notes = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33];
let noteIdx = 0;
function playNote() {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = notes[noteIdx % notes.length];
  noteIdx++;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 1.5);
}
function toggleMusic(force) {
  const btn = $("#musicBtn");
  playing = force !== undefined ? force : !playing;
  if (playing) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    playNote();
    musicTimer = setInterval(playNote, 900);
    btn.classList.add("playing");
    btn.textContent = "♫";
  } else {
    clearInterval(musicTimer);
    btn.classList.remove("playing");
    btn.textContent = "♪";
  }
}
$("#musicBtn").addEventListener("click", () => toggleMusic());

// ---------- buka portal ----------
$("#openBtn").addEventListener("click", (e) => {
  burst(e.clientX, e.clientY, 42);
  $("#cover").classList.add("opening");
  $("#content").hidden = false;
  $("#musicBtn").hidden = false;
  toggleMusic(true);
  setTimeout(() => $("#cover").remove(), 1000);
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
});

// ---------- sparkle burst ----------
function burst(x, y, n = 18) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.textContent = ["✦", "✧", "★", "·"][i % 4];
    s.style.left = x + "px";
    s.style.top = y + "px";
    const ang = (i / n) * Math.PI * 2;
    const dist = 70 + Math.random() * 130;
    s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--dy", Math.sin(ang) * dist - 40 + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1050);
  }
}
addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, a, input, select, textarea")) return;
  burst(e.clientX, e.clientY, 10);
});

// ---------- countdown ----------
const target = new Date("2027-02-14T08:00:00+07:00").getTime();
function tick() {
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;
  const s = Math.floor(diff / 1000) % 60;
  $("#cd-d").textContent = d;
  $("#cd-h").textContent = String(h).padStart(2, "0");
  $("#cd-m").textContent = String(m).padStart(2, "0");
  $("#cd-s").textContent = String(s).padStart(2, "0");
}
tick();
setInterval(tick, 1000);

// ---------- reveal on scroll ----------
const observer = new IntersectionObserver(
  (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("in")),
  { threshold: 0.12 },
);

// ---------- tilt 3D ----------
document.querySelectorAll(".tilt").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-3px)`;
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));
});

// ---------- galeri lightbox ----------
document.querySelectorAll(".g-item").forEach((item) => {
  item.addEventListener("click", () => {
    $("#lbImg").src = item.dataset.src;
    $("#lightbox").hidden = false;
  });
});
$("#lbClose").addEventListener("click", () => ($("#lightbox").hidden = true));
$("#lightbox").addEventListener("click", (e) => {
  if (e.target.id === "lightbox") $("#lightbox").hidden = true;
});

// ---------- toast + salin ----------
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
document.querySelectorAll(".copy").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      toast("Nomor tersalin ✦");
    } catch {
      toast(btn.dataset.copy);
    }
  });
});

// ---------- RSVP + buku tamu (localStorage) ----------
const KEY = "undangan-portal-guestbook";
const seed = [
  { nama: "Bintang Tamu", hadir: "Hadir", ucapan: "Akhirnya portalnya dibuka juga. Sampai jumpa di dimensi sebelah!" },
  { nama: "Keluarga Nebula", hadir: "Hadir", ucapan: "Barakallah Arka & Laras, semoga sakinah sampai galaksi terakhir." },
];
function loadGuests() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || seed;
  } catch {
    return seed;
  }
}
function renderGuests() {
  const box = $("#guestbook");
  box.innerHTML = "";
  for (const g of loadGuests()) {
    const div = document.createElement("div");
    div.className = "guest";
    const head = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = g.nama;
    const status = document.createElement("em");
    status.textContent = " · " + g.hadir;
    head.append(name, status);
    const p = document.createElement("p");
    p.textContent = g.ucapan || "—";
    div.append(head, p);
    box.appendChild(div);
  }
}
renderGuests();
$("#rsvpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const entry = {
    nama: String(fd.get("nama") || "").trim(),
    hadir: String(fd.get("hadir") || "Hadir"),
    ucapan: String(fd.get("ucapan") || "").trim(),
  };
  if (!entry.nama) return;
  const guests = [entry, ...loadGuests()];
  localStorage.setItem(KEY, JSON.stringify(guests));
  renderGuests();
  e.target.reset();
  const r = e.target.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + 60, 36);
  toast("Terima kasih, " + entry.nama + " ✦ Sampai jumpa di portal!");
});
