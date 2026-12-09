import { useEffect, useRef, useState } from 'react'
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

const FRAMES = 256 // 16 frames a second over the 16-second film
const FILM_END = 0.82 // after this the film dissolves into the backdrop for the closing copy

const CHAPTERS = [
  { n: '01', name: 'The Reveal', from: 0, to: 0.15 },
  { n: '02', name: 'The Unveiling', from: 0.15, to: 0.3 },
  { n: '03', name: 'The Texture', from: 0.3, to: 0.44 },
  { n: '04', name: 'The Essence', from: 0.44, to: 0.6 },
  { n: '05', name: 'The Return', from: 0.6, to: 0.84 },
  { n: '06', name: 'The Signature', from: 0.86, to: 1 },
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

function Chapter({ p, i, className = '', children }: { p: MotionValue<number>; i: number; className?: string; children: React.ReactNode }) {
  const style = useChapter(p, i)
  const [on, setOn] = useState(i === 0)
  useMotionValueEvent(style.opacity, 'change', (o) => setOn(o > 0.5))
  return (
    <motion.div className={`cine-copy ${className}`} style={style} aria-hidden={!on}>
      <span className="cine-tag">{CHAPTERS[i].n} · {CHAPTERS[i].name}</span>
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
  const filmScale = useTransform(p, [0, FILM_END, 1], [1.06, 1, 1])
  const veil = useTransform(p, [0, 0.8, 0.92], [0.85, 0.85, 1])
  /* when the film ends it dissolves into the still backdrop */
  const backO = useTransform(p, [FILM_END, FILM_END + 0.06], [0, 1])
  const backS = useTransform(p, [FILM_END - 0.02, 1], [1.08, 1])

  return (
    <section className="cine" id="top" ref={ref} aria-label="LUMÈ — The Art of Bloom">
      <h1 className="sr-only">LUMÈ — Let your beauty unfold</h1>
      <motion.div className="cine-sticky" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 1.6, ease: EASE }}>
        <div className="cine-bg" aria-hidden />
        <motion.div className="cine-film-wrap" style={{ scale: filmScale }}><Film p={p} wide={wide} /></motion.div>
        <motion.div className="cine-backdrop" style={{ opacity: backO, scale: backS }} aria-hidden />
        <motion.i className="cine-veil" style={{ opacity: veil }} aria-hidden />

        {/* chapter copy */}
        <div className="cine-copy-layer">
          <Chapter p={p} i={0}><p className="cine-line">A ritual born<br />from nature.</p></Chapter>
          <Chapter p={p} i={1} className="glass-panel">
            <p className="cine-brand">LUMÈ</p>
            <p className="cine-product">Peptide Cloud Cream</p>
            <p className="cine-sub">A softer kind of perfection.</p>
            <Btn to="/product/cloud-peptide-cream" variant="ghost">Discover</Btn>
          </Chapter>
          <Chapter p={p} i={2}><p className="cine-line">Silky by nature.<br />Beautiful by design.</p></Chapter>
          <Chapter p={p} i={3}>
            <p className="cine-line">Inspired by nature.<br />Created for your ritual.</p>
            <ul className="cine-notes">
              <li><span className="glass-dot">✧</span>Hydrating formula</li>
              <li><span className="glass-dot">✦</span>Radiant glow</li>
              <li><span className="glass-dot">❀</span>All skin types</li>
            </ul>
          </Chapter>
          <Chapter p={p} i={4}><p className="cine-line">And beauty<br />finds its place.</p></Chapter>
          <Chapter p={p} i={5} className="cine-final">
            <h2 className="cine-title">Let your beauty <em>unfold.</em></h2>
            <p className="cine-sub">Discover the LUMÈ collection — clean, sensorial skincare and colour, composed in Paris.</p>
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

/* ───────── Seven product photos fan out as you scroll, with real petals falling behind ───────── */
const FAN = [
  { src: 'p-oil', r: -18, x: -339, y: 26 },
  { src: 'p-serum', r: -12, x: -226, y: 10 },
  { src: 'p-palette', r: -6, x: -113, y: 2 },
  { src: 'lume-jar', r: 0, x: 0, y: -4 },
  { src: 'p-lipstick', r: 6, x: 113, y: 2 },
  { src: 'p-parfum', r: 12, x: 226, y: 10 },
  { src: 'n-red', r: 18, x: 339, y: 26 },
]
const MID = 3
function FanCard({ c, i, p }: { c: (typeof FAN)[number]; i: number; p: MotionValue<number> }) {
  const rotate = useTransform(p, [0, 1], [(i - MID) * 1.5, c.r])
  const x = useTransform(p, [0, 1], ['0%', `${c.x}%`])
  const y = useTransform(p, [0, 1], ['0%', `${c.y}%`])
  return (
    <motion.figure className="fan-card" style={{ rotate, x, y, zIndex: 10 - Math.abs(i - MID) }}>
      <img src={img(c.src)} alt="" loading="lazy" />
    </motion.figure>
  )
}
export function Fan() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.55'] })
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20 })
  return (
    <section className="fan section" ref={ref}>
      <RealPetals count={22} />
      <div className="fan-stage">
        {FAN.map((c, i) => <FanCard key={c.src} c={c} i={i} p={p} />)}
      </div>
    </section>
  )
}
