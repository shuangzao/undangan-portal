import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react'
import {
  CalendarPlus, Clock, Copy, Disc3, Flower2, Gift, Heart, Instagram,
  MailOpen, MapPin, MessagesSquare, Minus, MoonStar, Plus, Send,
  Shirt, Sparkles, X,
} from 'lucide-react'

const WEDDING = new Date('2027-02-14T08:00:00+07:00').getTime()
const STATIC = new URLSearchParams(location.search).has('static')
const CHAPTERS = ['Sampul','Pembuka','Salam','Mempelai','Kisah','Acara','Galeri','Amplop','RSVP','Penutup']

/* ---------- helpers ---------- */
function Reveal({ children, className = '', delay = 0 }: any) {
  return (
    <motion.div className={className}
      initial={STATIC ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

function Tilt({ children, className = '' }: any) {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState({ rx: 0, ry: 0 })
  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    setT({ rx: -py * 10, ry: px * 12 })
  }
  return (
    <motion.div ref={ref} className={className} style={{ transformPerspective: 900 }}
      animate={{ rotateX: t.rx, rotateY: t.ry }}
      transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      onPointerMove={move} onPointerLeave={() => setT({ rx: 0, ry: 0 })}>
      {children}
    </motion.div>
  )
}

function Polaroid({ src, caption, small = false, parallax = false }: any) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%'])
  return (
    <Tilt className={`polaroid${small ? ' small' : ''}`}>
      <div className="polaroid-img" ref={ref}>
        <motion.img src={src} alt="Arka dan Laras" style={parallax ? { y, scale: 1.12 } : undefined} />
      </div>
      <figcaption className="script">{caption}</figcaption>
    </Tilt>
  )
}

/* rolling countdown digit */
function RollNum({ value }: { value: string }) {
  return (
    <span className="roll">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.strong key={value}
          initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {value}
        </motion.strong>
      </AnimatePresence>
    </span>
  )
}

/* falling petals canvas (light) */
function Petals() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (STATIC) return
    const cv = ref.current!, ctx = cv.getContext('2d')!
    let w = 0, h = 0, raf = 0
    const resize = () => { w = cv.width = innerWidth; h = cv.height = innerHeight }
    resize(); addEventListener('resize', resize)
    const ps = Array.from({ length: 16 }, () => ({
      x: Math.random(), y: Math.random(), s: 5 + Math.random() * 7,
      v: 0.00035 + Math.random() * 0.0006, ph: Math.random() * 6.28, rot: Math.random() * 6.28,
    }))
    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.y += p.v; p.rot += 0.004
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random() }
        const x = p.x * w + Math.sin(t / 1600 + p.ph) * 22, y = p.y * h
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot)
        ctx.fillStyle = 'rgba(239,185,176,.55)'
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.29); ctx.fill(); ctx.restore()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize) }
  }, [])
  return <canvas id="petals" ref={ref} aria-hidden="true" />
}

/* petal trail on touch + confetti burst */
type Burst = { id: number; x: number; y: number }
function PetalFX({ bursts }: { bursts: Burst[] }) {
  const [trail, setTrail] = useState<{ id: number; x: number; y: number }[]>([])
  useEffect(() => {
    if (STATIC) return
    let last = 0
    const on = (e: PointerEvent) => {
      const now = performance.now(); if (now - last < 90) return; last = now
      const id = now + Math.random()
      setTrail(t => [...t.slice(-14), { id, x: e.clientX, y: e.clientY }])
      setTimeout(() => setTrail(t => t.filter(p => p.id !== id)), 1100)
    }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [])
  return (
    <div className="fx-layer" aria-hidden="true">
      {trail.map(p => (
        <motion.span key={p.id} className="trail-petal" style={{ left: p.x, top: p.y }}
          initial={{ opacity: 0.85, scale: 0.6, rotate: 0 }}
          animate={{ opacity: 0, scale: 1.15, y: 26, rotate: 140 }}
          transition={{ duration: 1.1, ease: 'easeOut' }} />
      ))}
      {bursts.map(b => (
        <span key={b.id}>
          {Array.from({ length: 26 }).map((_, i) => {
            const a = (i / 26) * Math.PI * 2, d = 90 + (i % 5) * 34
            return (
              <motion.span key={i} className="confetti-petal"
                style={{ left: b.x, top: b.y, background: i % 3 ? '#EFB9B0' : '#DCE5D8' }}
                initial={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                animate={{ opacity: 0, x: Math.cos(a) * d, y: Math.sin(a) * d + 130, rotate: 260 + i * 24 }}
                transition={{ duration: 1.5, ease: [0.16, 0.84, 0.44, 1] }} />
            )
          })}
        </span>
      ))}
    </div>
  )
}

/* soft piano-ish WebAudio */
function useMusic() {
  const ctxRef = useRef<AudioContext | null>(null)
  const timer = useRef<number>(0)
  const [playing, setPlaying] = useState(false)
  const notes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 440, 523.25]
  const play = () => {
    if (!ctxRef.current) ctxRef.current = new AudioContext()
    const ctx = ctxRef.current; ctx.resume()
    let i = 0
    const step = () => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = 'sine'; o.frequency.value = notes[i % notes.length]; i++
      g.gain.setValueAtTime(0.0001, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.04)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5)
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 1.6)
    }
    step(); timer.current = window.setInterval(step, 820); setPlaying(true)
  }
  const stop = () => { clearInterval(timer.current); setPlaying(false) }
  return { playing, toggle: () => (playing ? stop() : play()), play }
}

type Wish = { name: string; status: string; wish: string }
const SEED: Wish[] = [
  { name: 'Rina & Keluarga', status: 'Hadir', wish: 'Selamat Arka & Laras! Semoga lancar sampai hari H, sakinah mawaddah warahmah.' },
  { name: 'Dimas', status: 'Hadir', wish: 'Akhirnya! Dari toko buku sampai pelaminan. Gas terus, bro.' },
]

export default function App() {
  const guest = new URLSearchParams(location.search).get('to') || 'Tamu Undangan'
  const [opened, setOpened] = useState(STATIC)
  const [seal, setSeal] = useState(0) // 0 utuh, 1 retak, 2 pecah
  const [chapter, setChapter] = useState(0)
  const [toast, setToast] = useState('')
  const [bursts, setBursts] = useState<Burst[]>([])
  const [egg, setEgg] = useState(0)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const music = useMusic()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })

  const burst = (x = innerWidth / 2, y = innerHeight / 2) => {
    const id = Date.now() + Math.random()
    setBursts(b => [...b, { id, x, y }])
    setTimeout(() => setBursts(b => b.filter(v => v.id !== id)), 1700)
  }
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2600) }

  useEffect(() => { document.body.classList.toggle('locked', !opened) }, [opened])

  /* chapter indicator */
  useEffect(() => {
    if (!opened) return
    const secs = document.querySelectorAll('main .section')
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setChapter([...secs].indexOf(e.target as Element) + 1) })
    }, { threshold: 0.35 })
    secs.forEach(s => io.observe(s))
    return () => io.disconnect()
  }, [opened])

  const tapSeal = (e: React.MouseEvent) => {
    if (seal === 0) { setSeal(1); return }
    setSeal(2); burst(e.clientX, e.clientY)
    setTimeout(() => { setOpened(true); if (!STATIC) music.play() }, 650)
  }

  /* countdown */
  const [left, setLeft] = useState(WEDDING - Date.now())
  useEffect(() => { const t = setInterval(() => setLeft(WEDDING - Date.now()), 1000); return () => clearInterval(t) }, [])
  const d = Math.max(0, Math.floor(left / 86400000)), hh = Math.max(0, Math.floor(left / 3600000) % 24)
  const mm = Math.max(0, Math.floor(left / 60000) % 60), ss = Math.max(0, Math.floor(left / 1000) % 60)
  const pad = (n: number) => String(n).padStart(2, '0')

  /* wishes */
  const [wishes, setWishes] = useState<Wish[]>(() => {
    try { return JSON.parse(localStorage.getItem('arka-laras-wishes') || 'null') || SEED } catch { return SEED }
  })
  const [status, setStatus] = useState('Hadir')
  const [count, setCount] = useState(1)
  const submitRsvp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const w = { name: String(f.get('name')), status, wish: String(f.get('wish') || 'Selamat menempuh hidup baru!') }
    const next = [w, ...wishes]; setWishes(next)
    localStorage.setItem('arka-laras-wishes', JSON.stringify(next))
    e.currentTarget.reset(); setCount(1); setStatus('Hadir')
    burst(); showToast('Konfirmasi terkirim. Sampai jumpa di hari bahagia!')
  }

  const copy = async (num: string, label: string) => {
    try { await navigator.clipboard.writeText(num); showToast(`${label} tersalin`) }
    catch { showToast(num) }
  }

  /* gallery 3d carousel */
  const photos = ['assets/hero.jpg', 'assets/garden.jpg', 'assets/rings.jpg', 'assets/garden.jpg']
  const [gal, setGal] = useState(0)

  /* envelope flip */
  const [flipped, setFlipped] = useState<number | null>(null)

  const story = [
    { year: '2021', who: 'Laras', text: 'Eh, novel itu… aku yang ambil duluan ya?' },
    { year: '2021', who: 'Arka', text: 'Silakan. Tapi janji, selesai baca pinjamkan ke aku.' },
    { year: '2023', who: 'Laras', text: 'Dua tahun tukar buku. Kamu sadar nggak, kita nggak pernah kehabisan cerita?' },
    { year: '2025', who: 'Arka', text: 'Laras, maukah kamu jadi bab terakhirku? 💍'.replace(' 💍', '') },
    { year: '2025', who: 'Laras', text: 'Iya. Seribu kali iya.' },
    { year: '2027', who: 'Berdua', text: 'Dan sekarang, kami menikah. Kamu diundang jadi saksi bab terpenting ini.' },
  ]

  return (
    <>
      <Petals />
      <PetalFX bursts={bursts} />

      {/* chapter rail */}
      {opened && (
        <div className="chapter-rail" aria-hidden="true">
          <motion.div className="chapter-line" style={{ scaleY: progress }} />
          {CHAPTERS.slice(1).map((c, i) => (
            <span key={c} className={`chapter-dot${chapter === i + 1 ? ' on' : ''}`} title={c} />
          ))}
          <span className="chapter-label">{CHAPTERS[chapter]}</span>
        </div>
      )}

      {/* ===== COVER: segel lilin ===== */}
      <AnimatePresence>
        {!opened && (
          <motion.div id="cover" exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <div className="cover-card">
              <motion.p className="eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>The Wedding Of</motion.p>
              <motion.div className="cover-photo" initial={{ opacity: 0, rotate: -6, y: 24 }}
                animate={{ opacity: 1, rotate: -2, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }}>
                <img src="assets/hero.jpg" alt="Arka dan Laras" />
              </motion.div>
              <h1 className="names">Arka <span className="amp">&amp;</span> Laras</h1>
              <p className="cover-date">Sabtu, 14 Februari 2027</p>
              <div className="divider" aria-hidden="true"><span /><Flower2 size={16} /><span /></div>
              <div className="cover-guest">
                <p>Kepada Yth.<br />Bapak/Ibu/Saudara/i</p>
                <strong>{guest}</strong>
              </div>

              <motion.button className={`wax-seal${seal ? ' cracked' : ''}`} onClick={tapSeal}
                whileTap={{ scale: 0.92 }} aria-label="Ketuk segel untuk membuka undangan"
                animate={seal === 1 ? { rotate: [0, -3, 3, -2, 0] } : seal === 2 ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] } : {}}
                transition={{ duration: 0.45 }}>
                <span className="seal-inner"><Heart size={22} /></span>
                {seal === 1 && <span className="seal-crack" aria-hidden="true" />}
              </motion.button>
              <p className="seal-hint">{seal === 0 ? 'Ketuk segel lilinnya' : 'Sekali lagi… pecahkan!'}</p>
              <button className="btn btn-primary" onClick={(e) => { burst(e.clientX, e.clientY); setOpened(true); music.play() }}>
                <MailOpen size={17} /> Buka Undangan
              </button>
              <p className="cover-note">Mohon maaf apabila terdapat kesalahan<br />penulisan nama &amp; gelar</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* music + visualizer */}
      {opened && (
        <button className={`music-btn${music.playing ? ' playing' : ''}`} onClick={music.toggle} aria-label="Putar / jeda musik">
          <Disc3 size={22} />
          <span className="viz" aria-hidden="true">
            {[0, 1, 2, 3].map(i => (
              <motion.i key={i}
                animate={music.playing ? { scaleY: [0.3, 1, 0.45, 0.85, 0.3] } : { scaleY: 0.25 }}
                transition={{ duration: 1.1, repeat: music.playing ? Infinity : 0, delay: i * 0.14 }} />
            ))}
          </span>
        </button>
      )}

      <main>
        <div className="column">

          {/* ===== HERO ===== */}
          <section className="section hero">
            <Reveal><p className="eyebrow">The Wedding Of</p></Reveal>
            <Reveal delay={0.08}>
              <h2 className="names big egg-names" title="Ketuk 3x…"
                onClick={() => { const n = egg + 1; setEgg(n); if (n >= 3) { burst(); showToast('Kamu menemukan rahasia: Arka & Laras sayang kamu!'); setEgg(0) } }}>
                Arka <span className="amp">&amp;</span> Laras
              </h2>
            </Reveal>
            <Reveal delay={0.14}><p className="hero-date">Sabtu, 14 Februari 2027 · Bandung</p></Reveal>
            <Reveal delay={0.2}><Polaroid src="assets/hero.jpg" caption="our beginning" parallax /></Reveal>
            <Reveal delay={0.26} className="cd-wrap">
              <div className="countdown" aria-label="Hitung mundur">
                {[[pad(d), 'Hari'], [pad(hh), 'Jam'], [pad(mm), 'Menit'], [pad(ss), 'Detik']].map(([v, l]) => (
                  <div className="cd-cell" key={l}><RollNum value={v} /><span>{l}</span></div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.32}>
              <a className="btn btn-soft" target="_blank" rel="noopener"
                href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Arka+%26+Laras&dates=20270214T010000Z/20270214T060000Z&details=Akad+dan+Resepsi+Arka+%26+Laras&location=Bandung">
                <CalendarPlus size={17} /> Simpan Tanggal
              </a>
            </Reveal>
          </section>

          {/* ===== SALAM ===== */}
          <section className="section">
            <Reveal className="divider-wrap"><div className="divider" aria-hidden="true"><span /><Flower2 size={16} /><span /></div></Reveal>
            <Reveal><p className="salam">Assalamu’alaikum Warahmatullahi Wabarakatuh</p></Reveal>
            <Reveal delay={0.08}><p className="body">Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.</p></Reveal>
            <Reveal delay={0.16}>
              <blockquote className="ayat">
                “Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”
                <cite>QS. Ar-Rum : 21</cite>
              </blockquote>
            </Reveal>
          </section>

          {/* ===== MEMPELAI ===== */}
          <section className="section tint">
            <Reveal><p className="eyebrow">Mempelai</p></Reveal>
            <Reveal><h3 className="title">Dua Hati, <em>Satu Tujuan</em></h3></Reveal>
            <Reveal className="person-wrap">
              <article className="person">
                <Polaroid src="assets/garden.jpg" caption="the groom" small />
                <h4 className="person-name">Arka Pradana <span>S.T.</span></h4>
                <p className="body">Putra pertama dari<br />Bapak H. Bambang Pradana<br />&amp; Ibu Hj. Ratna Pradana</p>
                <a className="ig" href="https://instagram.com" target="_blank" rel="noopener"><Instagram size={15} /> @arka.pradana</a>
              </article>
            </Reveal>
            <Reveal><div className="amp-big" aria-hidden="true">&amp;</div></Reveal>
            <Reveal className="person-wrap">
              <article className="person">
                <Polaroid src="assets/rings.jpg" caption="the bride" small />
                <h4 className="person-name">Laras Ayu Ningrum <span>S.Pd.</span></h4>
                <p className="body">Putri kedua dari<br />Bapak H. Slamet Widodo<br />&amp; Ibu Hj. Sri Wahyuni</p>
                <a className="ig" href="https://instagram.com" target="_blank" rel="noopener"><Instagram size={15} /> @laras.ayu</a>
              </article>
            </Reveal>
          </section>

          {/* ===== KISAH: chat story ===== */}
          <section className="section">
            <Reveal><p className="eyebrow">Kisah Kami</p></Reveal>
            <Reveal><h3 className="title">Perjalanan <em>Cinta</em></h3></Reveal>
            <div className="chat">
              {story.map((m, i) => (
                <motion.div key={i} className={`bubble-row ${m.who === 'Arka' ? 'right' : m.who === 'Berdua' ? 'center' : 'left'}`}
                  initial={STATIC ? false : { opacity: 0, y: 18, scale: 0.94 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-8% 0px' }}
                  transition={{ type: 'spring', stiffness: 210, damping: 20, delay: 0.05 }}>
                  <div className="bubble">
                    <span className="bubble-meta">{m.who} · {m.year}</span>
                    <p>{m.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <Reveal><p className="hint">Polaroid ini bisa kamu seret-seret</p></Reveal>
            <motion.div drag dragConstraints={{ left: -70, right: 70, top: -30, bottom: 30 }}
              dragElastic={0.35} whileDrag={{ scale: 1.05, rotate: 3 }} className="drag-pol">
              <Polaroid src="assets/garden.jpg" caption="drag me" small />
            </motion.div>
          </section>

          {/* ===== ACARA ===== */}
          <section className="section tint">
            <Reveal><p className="eyebrow">Save The Date</p></Reveal>
            <Reveal><h3 className="title">Waktu &amp; <em>Tempat</em></h3></Reveal>
            <div className="event-list">
              {[
                { icon: <MoonStar size={23} />, name: 'Akad Nikah', time: '08.00 – 10.00 WIB' },
                { icon: <Sparkles size={23} />, name: 'Resepsi', time: '11.00 – 13.00 WIB' },
              ].map((ev, i) => (
                <Reveal key={ev.name} delay={i * 0.1} className="card-wrap">
                  <article className="card event-card">
                    <span className="event-icon">{ev.icon}</span>
                    <h4>{ev.name}</h4>
                    <p className="event-date">Sabtu, 14 Februari 2027</p>
                    <p className="event-time"><Clock size={15} /> {ev.time}</p>
                    <div className="card-line" aria-hidden="true" />
                    <p className="event-place"><strong>Gedung Sate Convention Hall</strong><br />Jl. Diponegoro No. 22, Bandung</p>
                    <a className="btn btn-primary small" target="_blank" rel="noopener"
                      href="https://www.google.com/maps/search/?api=1&query=Gedung+Sate+Bandung">
                      <MapPin size={16} /> Lihat Lokasi
                    </a>
                  </article>
                </Reveal>
              ))}
              <Reveal delay={0.2} className="card-wrap">
                <div className="card dress">
                  <span className="event-icon"><Shirt size={23} /></span>
                  <h4>Dress Code</h4>
                  <p className="body">Nuansa blush, sage, dan krem —<br />mohon hindari warna putih.</p>
                  <div className="swatches" aria-hidden="true">
                    {['#F6D9D4', '#EFB9B0', '#DCE5D8', '#F3E9D7'].map(c => <span key={c} style={{ ['--c' as any]: c }} />)}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ===== GALERI 3D carousel ===== */}
          <section className="section">
            <Reveal><p className="eyebrow">Galeri</p></Reveal>
            <Reveal><h3 className="title">Momen <em>Kami</em></h3></Reveal>
            <div className="carousel" style={{ perspective: 1100 }}>
              {photos.map((src, i) => {
                const off = i - gal
                return (
                  <motion.button key={i} className="car-item" aria-label={`Foto ${i + 1}`}
                    animate={{
                      x: off * 118, rotateY: off * -32, scale: off === 0 ? 1 : 0.82,
                      opacity: Math.abs(off) > 1 ? 0 : 1, zIndex: 10 - Math.abs(off),
                    }}
                    transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                    drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -45) setGal(Math.min(photos.length - 1, gal + 1))
                      if (info.offset.x > 45) setGal(Math.max(0, gal - 1))
                    }}
                    onClick={() => (off === 0 ? setLightbox(src) : setGal(i))}>
                    <img src={src} alt={`Arka dan Laras ${i + 1}`} draggable={false} />
                  </motion.button>
                )
              })}
            </div>
            <div className="car-dots">
              {photos.map((_, i) => (
                <button key={i} className={gal === i ? 'on' : ''} onClick={() => setGal(i)} aria-label={`Ke foto ${i + 1}`} />
              ))}
            </div>
            <p className="hint">Geser untuk memutar · ketuk foto tengah untuk memperbesar</p>
          </section>

          {/* ===== AMPLOP: kartu terbalik 3D ===== */}
          <section className="section tint">
            <Reveal><span className="event-icon"><Gift size={23} /></span></Reveal>
            <Reveal><h3 className="title">Amplop <em>Digital</em></h3></Reveal>
            <Reveal><p className="body">Doa restumu adalah hadiah terindah. Namun bila berkenan memberi tanda kasih, ketuk kartunya untuk membalik.</p></Reveal>
            <div className="event-list">
              {[
                { bank: 'BCA', num: '1234 5678 90', raw: '1234567890', owner: 'a.n. Arka Pradana' },
                { bank: 'DANA', num: '0812 3456 7890', raw: '081234567890', owner: 'a.n. Laras Ayu Ningrum' },
              ].map((b, i) => (
                <Reveal key={b.bank} delay={i * 0.1} className="card-wrap">
                  <div className="flip" onClick={() => setFlipped(flipped === i ? null : i)}>
                    <motion.div className="flip-inner" style={{ transformStyle: 'preserve-3d' }}
                      animate={{ rotateY: flipped === i ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 140, damping: 17 }}>
                      <div className="flip-face flip-front">
                        <span className="event-icon"><Gift size={23} /></span>
                        <p className="bank-name">{b.bank}</p>
                        <p className="hint">Ketuk untuk membuka amplop</p>
                      </div>
                      <div className="flip-face flip-back">
                        <p className="bank-name">{b.bank}</p>
                        <p className="bank-num">{b.num}</p>
                        <p className="bank-owner">{b.owner}</p>
                        <button className="btn btn-soft small"
                          onClick={(e) => { e.stopPropagation(); copy(b.raw, `Nomor ${b.bank}`) }}>
                          <Copy size={15} /> Salin Nomor
                        </button>
                      </div>
                    </motion.div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* ===== RSVP + sticky notes ===== */}
          <section className="section">
            <Reveal><p className="eyebrow">RSVP</p></Reveal>
            <Reveal><h3 className="title">Konfirmasi <em>Kehadiran</em></h3></Reveal>
            <Reveal className="card-wrap">
              <form className="card rsvp" onSubmit={submitRsvp}>
                <label className="field"><span>Nama</span>
                  <input name="name" required maxLength={60} placeholder="Nama kamu" autoComplete="name" />
                </label>
                <div className="field"><span>Kehadiran</span>
                  <div className="seg" role="radiogroup" aria-label="Kehadiran">
                    {['Hadir', 'Berhalangan', 'Masih Ragu'].map(s => (
                      <button type="button" key={s} className={`seg-btn${status === s ? ' active' : ''}`}
                        onClick={() => setStatus(s)}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="field"><span>Jumlah Tamu</span>
                  <div className="stepper">
                    <button type="button" aria-label="Kurangi" onClick={() => setCount(Math.max(1, count - 1))}><Minus size={17} /></button>
                    <strong>{count}</strong>
                    <button type="button" aria-label="Tambah" onClick={() => setCount(Math.min(5, count + 1))}><Plus size={17} /></button>
                  </div>
                </div>
                <label className="field"><span>Ucapan &amp; Doa</span>
                  <textarea name="wish" rows={3} maxLength={300} placeholder="Tulis ucapan terbaikmu untuk Arka & Laras…" />
                </label>
                <button className="btn btn-primary full" type="submit"><Send size={16} /> Kirim Konfirmasi</button>
              </form>
            </Reveal>

            <div className="wishes">
              <h4><MessagesSquare size={19} /> Buku Tamu <span className="badge">{wishes.length}</span></h4>
              <div className="sticky-grid">
                <AnimatePresence initial={false}>
                  {wishes.map((w, i) => (
                    <motion.article key={w.name + w.wish + i} className="sticky"
                      style={{ rotate: [-2, 1.6, -1.2, 2][i % 4], background: ['#FDF0EC', '#EFF4EA', '#FBF3E2', '#F9E9E6'][i % 4] }}
                      initial={{ opacity: 0, scale: 0.8, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                      whileHover={{ rotate: 0, scale: 1.03 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
                      <div className="w-head"><span className="w-name">{w.name}</span><span className="w-tag">{w.status}</span></div>
                      <p className="w-text">{w.wish}</p>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* ===== PENUTUP ===== */}
          <section className="section closing">
            <Reveal><Polaroid src="assets/garden.jpg" caption="see you there" parallax /></Reveal>
            <Reveal><p className="body">Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p></Reveal>
            <Reveal><p className="salam">Wassalamu’alaikum Warahmatullahi Wabarakatuh</p></Reveal>
            <Reveal><p className="script big">Arka &amp; Laras</p></Reveal>
            <Reveal><p className="closing-fam">Beserta keluarga besar kedua mempelai</p></Reveal>
            <footer>
              <Heart size={17} />
              <p>Dibuat dengan cinta · Arka &amp; Laras · 14.02.2027</p>
            </footer>
          </section>

        </div>
      </main>

      <AnimatePresence>
        {lightbox && (
          <motion.div id="lightbox" role="dialog" aria-label="Foto diperbesar"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}>
            <button id="lbClose" aria-label="Tutup"><X size={20} /></button>
            <motion.img src={lightbox} alt="Foto Arka dan Laras"
              initial={{ scale: 0.86, rotate: -2 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }} />
          </motion.div>
        )}
      </AnimatePresence>

      <div id="toast" role="status" aria-live="polite" className={toast ? 'show' : ''}>{toast}</div>
    </>
  )
}
