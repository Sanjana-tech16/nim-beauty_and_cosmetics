import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { img } from '../data'
import { jumpToId } from '../store'
import { playCurtain } from '../shell'
import { Btn, EASE } from '../ui'
import { RealPetals } from '../effects'
import { drawRose } from '../rose'

/* ═════════════════ The Art of Bloom — a scroll-driven cinematic hero ═════════════════
   One pinned stage, one master timeline (scroll progress 0 → 1), eight connected chapters:
   bud → bloom → the jar rises from the rose → the lid lifts → into the cream → essence →
   the jar returns to the rose → signature. Every value below is keyed to the same progress,
   so scrolling back plays the whole film in reverse. */

const CHAPTERS = [
  { n: '01', name: 'The Awakening', from: 0, to: 0.12 },
  { n: '02', name: 'The Bloom', from: 0.12, to: 0.26 },
  { n: '03', name: 'The Reveal', from: 0.26, to: 0.4 },
  { n: '04', name: 'The Unveiling', from: 0.4, to: 0.56 },
  { n: '05', name: 'The Texture', from: 0.56, to: 0.68 },
  { n: '06', name: 'The Essence', from: 0.68, to: 0.79 },
  { n: '07', name: 'The Return', from: 0.79, to: 0.91 },
  { n: '08', name: 'The Signature', from: 0.91, to: 1 },
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

/** fade a chapter's copy in and out inside its slice of the timeline */
function useChapter(p: MotionValue<number>, i: number) {
  const { from, to } = CHAPTERS[i]
  const first = i === 0, last = i === CHAPTERS.length - 1
  const pad = 0.025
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

/* ───────── the rose, redrawn from the timeline ───────── */
function Rose({ p }: { p: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    let S = 0, raf = 0, on = true
    // drawn at extra resolution so the close-up of the bud stays crisp when the camera zooms in
    const k = Math.min(dpr * 1.8, 3.2)
    const resize = () => { S = c.offsetWidth; c.width = S * k; c.height = S * k; ctx.setTransform(k, 0, 0, k, 0, 0) }
    resize()
    const loop = (now: number) => {
      // bud through chapter 1, opens across chapter 2, stays in full bloom after
      const t = 0.13 + 0.87 * smooth(clamp((p.get() - 0.06) / 0.2))
      drawRose(ctx, S, S, t, now, false)
      if (on) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop) })
    io.observe(c)
    const ro = new ResizeObserver(resize); ro.observe(c)
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [p])
  return <canvas ref={ref} className="cine-rose" aria-hidden />
}

/* ───────── the jar: frosted glass, plum metallic lid, independently animated ───────── */
function JarLid() {
  return (
    <svg viewBox="0 0 220 70" className="jar-lid-svg" aria-hidden>
      <defs>
        <linearGradient id="lid-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#2b0e24" /><stop offset="0.16" stopColor="#5c2149" /><stop offset="0.3" stopColor="#c48bae" />
          <stop offset="0.42" stopColor="#74305f" /><stop offset="0.7" stopColor="#3a1230" /><stop offset="0.87" stopColor="#93527d" /><stop offset="1" stopColor="#2b0e24" />
        </linearGradient>
        <linearGradient id="lid-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" /><stop offset="0.25" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#12030c" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <rect x="8" y="6" width="204" height="58" rx="13" fill="url(#lid-metal)" />
      <rect x="8" y="6" width="204" height="58" rx="13" fill="url(#lid-shade)" />
      <rect x="14" y="8" width="192" height="5" rx="2.5" fill="#fff" opacity="0.32" />
      <rect x="8" y="57" width="204" height="7" rx="3.5" fill="#12030c" opacity="0.35" />
    </svg>
  )
}
function JarBody() {
  return (
    <svg viewBox="0 0 220 160" className="jar-body-svg" aria-hidden>
      <defs>
        <linearGradient id="jar-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" /><stop offset="0.12" stopColor="#f6d3de" stopOpacity="0.55" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.85" stopColor="#efc3d2" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="jar-cream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7f6" /><stop offset="0.55" stopColor="#f8dde3" /><stop offset="1" stopColor="#eec3cf" />
        </linearGradient>
        <radialGradient id="jar-top" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#fffaf8" /><stop offset="1" stopColor="#f3d0d9" />
        </radialGradient>
      </defs>
      {/* thick outer glass */}
      <rect x="4" y="8" width="212" height="148" rx="24" fill="#f7d6e0" opacity="0.6" />
      {/* inner container of cream */}
      <rect x="22" y="16" width="176" height="114" rx="14" fill="url(#jar-cream)" />
      {/* heavy glass base */}
      <rect x="6" y="126" width="208" height="30" rx="18" fill="#fde9ef" opacity="0.75" />
      <rect x="4" y="8" width="212" height="148" rx="24" fill="url(#jar-glass)" />
      {/* rim + cream surface (seen when the lid lifts) */}
      <ellipse cx="110" cy="12" rx="104" ry="9" fill="#fff" opacity="0.55" />
      <ellipse cx="110" cy="15" rx="86" ry="7" fill="url(#jar-top)" />
      <path d="M86 15c8-2 14-11 24-12 10 1 12 8 22 11-10 3-36 4-46 1z" fill="#fff" opacity="0.95" />
      {/* glass highlights */}
      <rect x="13" y="24" width="7" height="96" rx="3.5" fill="#fff" opacity="0.7" />
      <rect x="198" y="28" width="4" height="84" rx="2" fill="#fff" opacity="0.45" />
      {/* wordmark */}
      <text x="110" y="78" textAnchor="middle" className="jar-word">LUMÈ</text>
      <text x="110" y="96" textAnchor="middle" className="jar-sub">PEPTIDE CLOUD CREAM</text>
    </svg>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 })
  const [wide, setWide] = useState(() => matchMedia('(min-width: 861px)').matches)
  useEffect(() => { const m = matchMedia('(min-width: 861px)'); const f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  const W = wide ? 1 : 0 // sideways moves only on wide screens; phones keep the stage centred under the text

  /* camera: the whole stage (rose + jar) */
  const stageX = useTransform(p, [0, 0.4, 0.47, 0.56, 0.68, 0.73, 0.79, 0.86, 0.91, 0.96], ['0vw', '0vw', `${16 * W}vw`, `${16 * W}vw`, `${16 * W}vw`, `${18 * W}vw`, `${18 * W}vw`, '0vw', '0vw', `${17 * W}vw`])
  const stageScale = useTransform(p, [0, 0.12, 0.26, 0.4, 0.91, 1], [1.4, 1.75, 1.06, 1, 1, 0.94])
  const stageRotate = useTransform(p, [0.1, 0.26, 0.4], [-3, 2, 0])

  /* rose: steps back while the jar takes the stage, returns for the finale */
  const roseY = useTransform(p, [0.26, 0.4, 0.5, 0.56, 0.79, 0.88], ['0%', '14%', '34%', '40%', '40%', '0%'])
  const roseO = useTransform(p, [0.4, 0.5, 0.56, 0.58, 0.79, 0.86], [1, 0.7, 0.6, 0, 0, 1])
  const roseS = useTransform(p, [0.26, 0.5, 0.79, 0.88], [1, 1.12, 1.12, 1])

  /* jar: rises from the heart of the rose, opens, dives into the cream, returns */
  const jarO = useTransform(p, [0.26, 0.31], [0, 1])
  const jarY = useTransform(p, [0.26, 0.4, 0.56, 0.79, 0.88], ['18%', '-34%', '-30%', '-30%', '-10%'])
  const jarS = useTransform(p, [0.26, 0.4, 0.5, 0.56, 0.62, 0.68, 0.73, 0.79, 0.88], [0.2, 1, 1.12, 1.18, 7, 7, 1.05, 1.05, 0.92])
  const jarR = useTransform(p, [0.26, 0.36, 0.42, 0.5], [-8, -4, 0, 0])
  const jarFade = useTransform(p, [0.58, 0.61, 0.68, 0.71], [1, 0, 0, 1])
  const jarOpacity = useTransform([jarO, jarFade] as MotionValue<number>[], ([a, b]: number[]) => a * b)
  const lidY = useTransform(p, [0.42, 0.52, 0.79, 0.86], ['0%', '-150%', '-150%', '0%'])
  const lidX = useTransform(p, [0.42, 0.52, 0.79, 0.86], ['0%', '14%', '14%', '0%'])
  const lidR = useTransform(p, [0.42, 0.52, 0.79, 0.86], [0, -12, -12, 0])
  const glow = useTransform(p, [0.2, 0.3, 0.4, 0.8, 0.9], [0, 1, 0.6, 0.6, 1])

  /* texture: the macro cream world */
  const texO = useTransform(p, [0.57, 0.61, 0.67, 0.71], [0, 1, 1, 0])
  const texS = useTransform(p, [0.57, 0.71], [1.35, 1])

  /* atmosphere */
  const bubblesO = useTransform(p, [0.68, 0.72, 0.78, 0.81], [0, 1, 1, 0])
  const cueO = useTransform(p, [0, 0.03], [1, 0])
  const bar = useTransform(p, [0, 1], ['0%', '100%'])
  const [ch, setCh] = useState(0)
  useMotionValueEvent(p, 'change', (v) => setCh(Math.max(0, CHAPTERS.findIndex((c) => v < c.to || c.to === 1))))

  return (
    <section className="cine" id="top" ref={ref} aria-label="LUMÈ — The Art of Bloom">
      <h1 className="sr-only">LUMÈ — Let your beauty unfold</h1>
      <motion.div className="cine-sticky" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 1.6, ease: EASE }}>
        <div className="cine-bg" aria-hidden><i className="glow-a" /><i className="glow-b" /></div>
        <RealPetals count={10} className="cine-petals" />
        <div className="cine-dust" aria-hidden>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${12 + (i % 5) * 3}s` }} />)}</div>

        {/* macro texture world */}
        <motion.div className="cine-texture" style={{ opacity: texO }} aria-hidden>
          <motion.div className="tex-img" style={{ scale: texS, backgroundImage: `url(${img('t-silk')})` }} />
          <i className="tex-sheen" />
        </motion.div>

        <motion.div className="cine-stage" style={{ x: stageX, scale: stageScale, rotate: stageRotate }}>
          <motion.i className="cine-halo" style={{ opacity: glow }} aria-hidden />
          <motion.div className="cine-rose-wrap" style={{ y: roseY, opacity: roseO, scale: roseS }}><Rose p={p} /></motion.div>
          <motion.div className="cine-jar" style={{ opacity: jarOpacity, y: jarY, scale: jarS, rotate: jarR }}>
            <JarBody />
            <motion.div className="jar-lid" style={{ y: lidY, x: lidX, rotate: lidR }}><JarLid /></motion.div>
            <i className="jar-shadow" />
          </motion.div>
          <motion.div className="cine-bubbles" style={{ opacity: bubblesO }} aria-hidden>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</motion.div>
        </motion.div>

        {/* chapter copy */}
        <div className="cine-copy-layer">
          <Chapter p={p} i={0}><p className="cine-line">Before beauty<br />unfolds…</p></Chapter>
          <Chapter p={p} i={1}><p className="cine-line">Nature holds its<br />own kind of perfection.</p></Chapter>
          <Chapter p={p} i={2}><p className="cine-line">A ritual born<br />from nature.</p></Chapter>
          <Chapter p={p} i={3} className="glass-panel">
            <p className="cine-brand">LUMÈ</p>
            <p className="cine-product">Peptide Cloud Cream</p>
            <p className="cine-sub">A softer kind of perfection.</p>
            <Btn to="/product/cloud-peptide-cream" variant="ghost">Discover</Btn>
          </Chapter>
          <Chapter p={p} i={4} className="on-texture"><p className="cine-line">Silky by nature.<br />Beautiful by design.</p></Chapter>
          <Chapter p={p} i={5}>
            <p className="cine-line">Inspired by nature.<br />Created for your daily ritual.</p>
            <ul className="cine-notes">
              <li><span className="glass-dot">✧</span>Hydrating formula</li>
              <li><span className="glass-dot">✦</span>Radiant glow</li>
              <li><span className="glass-dot">❀</span>All skin types</li>
            </ul>
          </Chapter>
          <Chapter p={p} i={6}><p className="cine-line">And beauty<br />finds its place.</p></Chapter>
          <Chapter p={p} i={7} className="cine-final">
            <h2 className="cine-title">Let your beauty <em>unfold.</em></h2>
            <p className="cine-sub">Discover the LUMÈ collection — clean, sensorial skincare and colour, composed in Paris.</p>
            <div className="hero-ctas">
              <Btn to="/shop">Shop the collection</Btn>
              <Btn variant="ghost" onClick={() => playCurtain('The Rituals', () => jumpToId('rituals'))}>Find your ritual</Btn>
            </div>
          </Chapter>
        </div>

        {/* scroll cue + glass chapter progress */}
        <motion.div className="cine-cue" style={{ opacity: cueO }} aria-hidden><span>Scroll to bloom</span><i /></motion.div>
        <div className="cine-progress glass-pill" aria-hidden>
          <b>{CHAPTERS[ch].n}</b><span>{CHAPTERS[ch].name}</span>
          <span className="cine-bar"><motion.i style={{ width: bar }} /></span>
          <em>08</em>
        </div>
      </motion.div>
    </section>
  )
}

/* ───────── Seven product photos fan out as you scroll, with real petals falling behind ───────── */
const FAN = [
  { src: 'p-oil', r: -27, x: -165, y: 24 },
  { src: 'p-serum', r: -18, x: -110, y: 9 },
  { src: 'p-palette', r: -9, x: -55, y: 0 },
  { src: 'lume-jar', r: 0, x: 0, y: -6 },
  { src: 'p-lipstick', r: 9, x: 55, y: 0 },
  { src: 'p-parfum', r: 18, x: 110, y: 9 },
  { src: 'n-red', r: 27, x: 165, y: 24 },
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
