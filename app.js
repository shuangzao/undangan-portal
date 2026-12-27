// Undangan Arka & Laras — Korean soft pastel
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const STATIC = params.has('static');
let revealStarted = false;

/* guest name */
const guest = params.get('to');
if (guest) $('#guestName').textContent = guest.slice(0, 60);

/* icons (CDN may be absent in sandbox; layout must hold without) */
function icons(){ if (window.lucide) lucide.createIcons(); }
document.addEventListener('DOMContentLoaded', icons);
window.addEventListener('load', icons);

/* toast */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- cover open ---------- */
document.body.classList.add('locked');
function openInvitation(withMusic = true){
  $('#cover').classList.add('open');
  $('#main').removeAttribute('aria-hidden');
  document.body.classList.remove('locked');
  const mb = $('#musicBtn'); mb.hidden = false;
  startReveal();
  if (withMusic) startMusic();
}
$('#openBtn').addEventListener('click', () => openInvitation(true));
if (STATIC){ document.body.classList.add('static'); openInvitation(false); $('#musicBtn').hidden = true; }

/* ---------- reveal on scroll ---------- */
function startReveal(){
  if (revealStarted) return; revealStarted = true;
  if (STATIC){ $$('.reveal').forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------- countdown ---------- */
const target = new Date('2027-02-14T08:00:00+07:00').getTime();
const pad = (n) => String(n).padStart(2, '0');
function tick(){
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5); diff -= d * 864e5;
  const h = Math.floor(diff / 36e5);  diff -= h * 36e5;
  const m = Math.floor(diff / 6e4);   diff -= m * 6e4;
  const s = Math.floor(diff / 1e3);
  $('#cdD').textContent = pad(d); $('#cdH').textContent = pad(h);
  $('#cdM').textContent = pad(m); $('#cdS').textContent = pad(s);
}
tick(); setInterval(tick, 1000);

/* ---------- gentle tilt (max 6deg) ---------- */
const fine = matchMedia('(pointer:fine)').matches;
$$('[data-tilt]').forEach(el => {
  el.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1)';
  const move = (cx, cy) => {
    const r = el.getBoundingClientRect();
    const x = (cx - r.left) / r.width - .5, y = (cy - r.top) / r.height - .5;
    el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
  };
  const reset = () => { el.style.transform = ''; };
  if (fine){
    el.addEventListener('mousemove', e => move(e.clientX, e.clientY));
    el.addEventListener('mouseleave', reset);
  } else {
    el.addEventListener('touchmove', e => {
      const t = e.touches[0]; move(t.clientX, t.clientY);
    }, { passive: true });
    el.addEventListener('touchend', reset);
  }
});

/* ---------- soft parallax ---------- */
const parallaxEls = $$('.parallax');
let ticking = false;
function onScroll(){
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const vh = innerHeight;
    parallaxEls.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh;      // -0.5..0.5
      img.style.transform = `translateY(${p * -26}px)`;
    });
    ticking = false;
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- falling petals (few, slow) ---------- */
(function petals(){
  if (STATIC || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#petals'), ctx = cv.getContext('2d');
  let W, H, parts = [];
  const COLORS = ['rgba(239,185,176,', 'rgba(246,217,212,', 'rgba(220,229,216,'];
  function resize(){
    W = cv.width = innerWidth; H = cv.height = innerHeight;
  }
  resize(); addEventListener('resize', resize);
  const N = Math.min(16, Math.floor(innerWidth / 26));
  for (let i = 0; i < N; i++) parts.push(spawn(true));
  function spawn(anywhere){
    return {
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : -20,
      r: 4 + Math.random() * 5,
      vy: .25 + Math.random() * .4,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: .004 + Math.random() * .006,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .008,
      c: COLORS[i0()] + (0.35 + Math.random() * .35) + ')'
    };
    function i0(){ return Math.floor(Math.random() * COLORS.length); }
  }
  (function loop(){
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p, i) => {
      p.y += p.vy; p.sway += p.swaySpeed; p.rot += p.vr;
      p.x += Math.sin(p.sway) * .45;
      if (p.y > H + 24) parts[i] = spawn(false);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * .62, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.restore();
    });
    requestAnimationFrame(loop);
  })();
})();

/* ---------- piano music (WebAudio synth) ---------- */
let audioCtx = null, musicTimer = null, musicOn = false;
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33,
               523.25, 493.88, 587.33, 659.25, 587.33, 523.25, 440.00, 493.88];
let noteIdx = 0;
function playNote(freq){
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = 'sine'; osc.frequency.value = freq;
  const osc2 = audioCtx.createOscillator(), gain2 = audioCtx.createGain();
  osc2.type = 'triangle'; osc2.frequency.value = freq * 2;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(.14, t + .03);
  gain.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
  gain2.gain.setValueAtTime(0, t);
  gain2.gain.linearRampToValueAtTime(.035, t + .03);
  gain2.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
  osc.connect(gain).connect(audioCtx.destination);
  osc2.connect(gain2).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + 2); osc2.start(t); osc2.stop(t + 1.2);
}
function startMusic(){
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (musicOn) return;
  musicOn = true;
  $('#musicBtn').classList.add('playing');
  playNote(NOTES[noteIdx++ % NOTES.length]);
  musicTimer = setInterval(() => playNote(NOTES[noteIdx++ % NOTES.length]), 1150);
}
function stopMusic(){
  musicOn = false;
  $('#musicBtn').classList.remove('playing');
  clearInterval(musicTimer);
}
$('#musicBtn').addEventListener('click', () => musicOn ? stopMusic() : startMusic());

/* ---------- copy account ---------- */
$$('.copy-btn').forEach(btn => btn.addEventListener('click', async () => {
  const text = btn.dataset.copy;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast(btn.dataset.label + ' tersalin');
}));

/* ---------- gallery lightbox ---------- */
const lb = $('#lightbox'), lbImg = $('#lbImg');
$$('.g-item').forEach(item => item.addEventListener('click', () => {
  lbImg.src = item.dataset.full; lb.hidden = false;
  document.body.classList.add('locked');
}));
function closeLb(){ lb.hidden = true; document.body.classList.remove('locked'); }
$('#lbClose').addEventListener('click', closeLb);
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

/* ---------- RSVP + guestbook ---------- */
const KEY = 'undangan-portal-guestbook';
const seed = [
  { name: 'Rani & Dimas', status: 'Hadir', count: 2,
    wish: 'Barakallah! Semoga lancar sampai hari H, langgeng dunia akhirat yaa.' },
  { name: 'Keluarga Besar Pradana', status: 'Hadir', count: 4,
    wish: 'Selamat untuk Arka dan Laras. Kami sekeluarga insyaAllah hadir.' }
];
function loadWishes(){
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [...seed];
}
let wishes = loadWishes();
function renderWishes(){
  $('#wishCount').textContent = wishes.length;
  $('#wishList').innerHTML = wishes.map(w => `
    <li>
      <div class="w-head"><span class="w-name">${escapeHtml(w.name)}</span>
      <span class="w-tag">${escapeHtml(w.status)} · ${w.count} tamu</span></div>
      ${w.wish ? `<p class="w-text">${escapeHtml(w.wish)}</p>` : ''}
    </li>`).join('');
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
renderWishes();

let attendance = 'Hadir', guestTotal = 1;
$$('.seg-btn').forEach(btn => btn.addEventListener('click', () => {
  $$('.seg-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  attendance = btn.dataset.val;
}));
$('#minus').addEventListener('click', () => {
  guestTotal = Math.max(1, guestTotal - 1);
  $('#guestCount').textContent = guestTotal;
});
$('#plus').addEventListener('click', () => {
  guestTotal = Math.min(10, guestTotal + 1);
  $('#guestCount').textContent = guestTotal;
});

$('#rsvpForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const wish = form.wish.value.trim();
  if (!name){ toast('Isi nama dulu ya'); return; }
  wishes.unshift({ name, status: attendance, count: guestTotal, wish });
  try { localStorage.setItem(KEY, JSON.stringify(wishes)); } catch {}
  renderWishes();
  form.reset();
  attendance = 'Hadir'; guestTotal = 1;
  $('#guestCount').textContent = '1';
  $$('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.val === 'Hadir'));
  toast('Terima kasih, konfirmasimu tersimpan');
});
