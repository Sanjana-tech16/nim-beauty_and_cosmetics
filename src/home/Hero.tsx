import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { img } from '../data'
import { jumpToId } from '../store'
import { playCurtain } from '../shell'
import { Btn, EASE } from '../ui'
import { RealPetals } from '../effects'

/* ═════════════════ The Journey of Timeless Beauty — a scroll-scrubbed hero film ═════════════════
   One continuous film in two takes (the rose → the jar's rose-gold lid lifts → the cream swirl →
   a droplet on the water → petals return → the signature jar), cut into frames and drawn on a
   canvas. Scroll progress picks the frame, so it plays forward as you scroll down and rewinds as
   you scroll up. When the film ends it dissolves into the still backdrop for the closing copy. */

const FRAMES = 352 // 16 frames a second over the 22-second film
const FILM_END = 0.9 // the film's last frame is the backdrop itself; the rest of the scroll holds it

const CHAPTERS = [
  { n: '01', name: 'The Reveal', from: 0, to: 0.1, title: <>A ritual born <em>from nature.</em></>, sub: 'Petals, dew and soft light — where every LUMÈ ritual begins.' },
  { n: '02', name: 'The Unveiling', from: 0.1, to: 0.2, title: <>A softer kind <em>of perfection.</em></>, sub: 'LUMÈ Cloud Peptide Cream, beneath a rose-gold lid.' },
  { n: '03', name: 'The Texture', from: 0.2, to: 0.33, title: <>Silky <em>by nature.</em></>, sub: 'A weightless cream that melts into skin and leaves it soft.' },
  { n: '04', name: 'The Essence', from: 0.33, to: 0.43, title: <>Inspired <em>by nature.</em></>, sub: 'Hydrating, radiant and kind to every skin type.' },
  { n: '05', name: 'The Return', from: 0.43, to: 0.66, title: <>And beauty <em>finds its place.</em></>, sub: 'A quiet ritual that settles into your everyday.' },
  // 0.66 → 0.8: no copy, a wave of petals sweeps the jar away and the camera settles on the stone
  { n: '06', name: 'The Signature', from: 0.8, to: 1, title: <>Let your beauty <em>unfold.</em></>, sub: 'Discover the LUMÈ collection — clean, sensorial skincare and colour, composed in Paris.' },
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** fade a chapter's copy in and out inside its slice of the timeline */
function useChapter(p: MotionValue<number>, i: number) {
  const { from, to } = CHAPTERS[i]
  const first = i === 0, last = i === CHAPTERS.length - 1
  const pad = 0.03
  const opacity = useTransform(p, first ? [0, to - pad, to] : last ? [from, from + pad * 1.4, 1] : [from, from + pad, to - pad, to], first ? [1, 1, 0] : last ? [0, 1, 1] : [0, 1, 1, 0])
  const y = useTransform(p, first ? [0, to] : last ? [from, from + pad * 1.4] : [from, from + pad, to - pad, to], first ? [0, -40] : last ? [36, 0] : [36, 0, 0, -36])
  const filter = useTransform(opacity, (o) => `blur(${(1 - o) * 8}px)`)
  return { opacity, y, filter }
}

/** every chapter shares one layout: number and name, a headline, one supporting line (+ optional actions) */
function Chapter({ p, i, children }: { p: MotionValue<number>; i: number; children?: React.ReactNode }) {
  const style = useChapter(p, i)
  const [on, setOn] = useState(i === 0)
  useMotionValueEvent(style.opacity, 'change', (o) => setOn(o > 0.5))
  return (
    <motion.div className="cine-copy" style={style} aria-hidden={!on}>
      <span className="cine-tag"><b>{CHAPTERS[i].n}</b><i />{CHAPTERS[i].name}</span>
      {i === CHAPTERS.length - 1 ? <h2 className="cine-head">{CHAPTERS[i].title}</h2> : <p className="cine-head">{CHAPTERS[i].title}</p>}
      <p className="cine-sub">{CHAPTERS[i].sub}</p>
      {children}
    </motion.div>
  )
}

/* ───────── the film: a frame sequence drawn to fill the canvas (like CSS object-fit: cover) ───────── */
function Film({ p, wide }: { p: MotionValue<number>; wide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!
    const dir = wide ? '/hero/' : '/hero/m/'
    const frames: (HTMLImageElement | null)[] = Array(FRAMES).fill(null)
    let drawn = -1, raf = 0, alive = true

    const want = () => Math.round(clamp(p.get() / FILM_END) * (FRAMES - 1))
    const nearest = (i: number) => { for (let d = 0; d < FRAMES; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d } return -1 }
    const draw = (force = false) => {
      const i = nearest(want())
      if (i < 0 || (i === drawn && !force)) return
      const im = frames[i]!, W = c.width, H = c.height
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight)
      const w = im.naturalWidth * s, h = im.naturalHeight * s
      // on narrow screens only a slice of the frame fits: keep the rose and the jar in view
      const fx = wide ? 0.5 : 0.56
      ctx.drawImage(im, clamp(W / 2 - w * fx, W - w, 0), (H - h) / 2, w, h)
      drawn = i
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      c.width = Math.round(c.offsetWidth * dpr); c.height = Math.round(c.offsetHeight * dpr)
      ctx.imageSmoothingQuality = 'high'
      draw(true)
    }

    // load the first frame, then a coarse pass (every 8th) so scrubbing works early, then fill the gaps
    const order: number[] = [0]
    for (let k = 8; k < FRAMES; k += 8) order.push(k)
    order.push(FRAMES - 1)
    for (let k = 1; k < FRAMES; k++) if (!order.includes(k)) order.push(k)
    let next = 0
    const pump = () => {
      if (!alive || next >= order.length) return
      const i = order[next++], im = new Image()
      im.decoding = 'async'
      im.src = `${dir}f${String(i + 1).padStart(3, '0')}.webp`
      im.onload = () => { frames[i] = im; if (alive) { draw(true); pump() } }
      im.onerror = () => pump()
    }
    for (let k = 0; k < 6; k++) pump()

    const loop = () => { draw(); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(resize); ro.observe(c)
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect() }
  }, [p, wide])
  return <canvas ref={ref} className="cine-film" aria-hidden />
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 })
  const [wide, setWide] = useState(() => matchMedia('(min-width: 861px)').matches)
  useEffect(() => { const m = matchMedia('(min-width: 861px)'); const f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])

  /* a slow push-in over the whole film, and the soft veil behind the copy deepens for the finale */
  const filmScale = useTransform(p, [0, 0.64, FILM_END, 1], [1.05, 1, 1, 1])
  const veil = useTransform(p, [0, 0.8, 0.92], [0.85, 0.85, 1])
  /* the film lands exactly on the backdrop picture; the full-quality still takes over invisibly */
  const backO = useTransform(p, [FILM_END - 0.01, FILM_END], [0, 1])

  return (
    <section className="cine" id="top" ref={ref} aria-label="LUMÈ — The Art of Bloom">
      <h1 className="sr-only">LUMÈ — Let your beauty unfold</h1>
      <motion.div className="cine-sticky" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 1.6, ease: EASE }}>
        <div className="cine-bg" aria-hidden />
        <motion.div className="cine-film-wrap" style={{ scale: filmScale }}>
          <Film p={p} wide={wide} />
          {/* same box and crop as the film, so the swap to the full-quality still is invisible */}
          {wide && <motion.div className="cine-backdrop" style={{ opacity: backO }} aria-hidden />}
        </motion.div>
        <motion.i className="cine-veil" style={{ opacity: veil }} aria-hidden />

        {/* chapter copy */}
        <div className="cine-copy-layer">
          {CHAPTERS.slice(0, -1).map((_, i) => <Chapter key={i} p={p} i={i} />)}
          <Chapter p={p} i={CHAPTERS.length - 1}>
            <div className="hero-ctas">
              <Btn to="/shop">Explore the collection</Btn>
              <Btn variant="ghost" onClick={() => playCurtain('The Rituals', () => jumpToId('rituals'))}>Find your ritual</Btn>
            </div>
          </Chapter>
        </div>

      </motion.div>
    </section>
  )
}

/* ───────── Seven product photos gather into one touching arc, the signature jar at its heart ─────────
   x is a % of each card's own width, so neighbours meet edge to edge at every screen size. The
   centre card is the main product: larger, on top, with a soft glow and a caption. */
const FAN = [
  { src: 'p-oil', r: -15, x: -290, y: 26 },
  { src: 'p-serum', r: -10, x: -197, y: 11 },
  { src: 'p-palette', r: -5, x: -103, y: 3 },
  { src: 'lume-jar', r: 0, x: 0, y: -6 },
  { src: 'p-lipstick', r: 5, x: 103, y: 3 },
  { src: 'p-parfum', r: 10, x: 197, y: 11 },
  { src: 'n-red', r: 15, x: 290, y: 26 },
]
const MID = 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
function FanCard({ c, i, p }: { c: (typeof FAN)[number]; i: number; p: MotionValue<number> }) {
  const hero = i === MID
  // the outer cards travel a little later than the inner ones, so the arc unfolds from the centre
  const d = Math.abs(i - MID) * 0.06
  const t = useTransform(p, (v) => easeInOut(clamp((v - d) / (1 - d))))
  const rotate = useTransform(t, [0, 1], [0, c.r])
  const x = useTransform(t, [0, 1], ['0%', `${c.x}%`])
  const y = useTransform(t, [0, 1], ['8%', `${c.y}%`])
  const scale = useTransform(t, [0, 1], hero ? [1, 1.22] : [0.94, 1])
  return (
    <motion.figure className={`fan-card${hero ? ' is-hero' : ''}`} style={{ rotate, x, y, scale, zIndex: 10 - Math.abs(i - MID) }}>
      <img src={img(c.src)} alt={hero ? 'LUMÈ Cloud Peptide Cream' : ''} loading="lazy" />
    </motion.figure>
  )
}
export function Fan() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'center 0.55'] })
  // a soft, slightly heavy spring: the cards glide into place and settle without bounce
  const p = useSpring(scrollYProgress, { stiffness: 45, damping: 22, mass: 0.9, restDelta: 0.0005 })
  const capO = useTransform(p, [0.75, 1], [0, 1])
  const capY = useTransform(p, [0.75, 1], [14, 0])
  return (
    <section className="fan section" ref={ref}>
      <RealPetals count={22} />
      <div className="fan-stage">
        <i className="fan-glow" aria-hidden />
        {FAN.map((c, i) => <FanCard key={c.src} c={c} i={i} p={p} />)}
      </div>
      <motion.p className="fan-caption" style={{ opacity: capO, y: capY }}>
        <span>The signature</span>
        <Link to="/product/cloud-peptide-cream">LUMÈ Cloud Peptide Cream →</Link>
      </motion.p>
    </section>
  )
}
