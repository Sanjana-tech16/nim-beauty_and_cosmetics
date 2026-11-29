import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, useMotionValueEvent } from 'motion/react'
import { artists, img, journey, rituals, studios } from '../data'
import { RoseBloom } from '../rose'
import { scroller, useStore } from '../store'
import { Btn, EASE, Icon, Reveal, SectionHead, Split, Tilt } from '../ui'

/* ───────── Rituals: pinned, cards slide sideways as you scroll ───────── */
export function Rituals() {
  const ref = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  useEffect(() => {
    // Track width = its right edge plus a gutter, measured whenever the cards or window change size.
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + Math.max(40, window.innerWidth * 0.06)))
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -dist]), { stiffness: 90, damping: 24, mass: 0.4 })
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <section className="rituals" id="rituals" ref={ref} style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="rituals-sticky">
        <div className="wrap rituals-head">
          <div>
            <p className="eyebrow">Rituals</p>
            <Split text="Five rituals, *one* you" className="display" />
          </div>
          <div className="rituals-progress"><motion.i style={{ scaleX: bar }} /><span>Scroll to explore</span></div>
        </div>
        <motion.div className="rituals-track" ref={track} style={{ x }}>
          {rituals.map((r) => (
            <Tilt key={r.n} className="ritual-card" max={6}>
              <img src={img(r.img)} alt="" loading="lazy" />
              <div className="ritual-top"><span>{r.n}</span><span className="glass pill">{r.time}</span></div>
              <div className="ritual-body">
                <h3>{r.name}</h3>
                <p>{r.text}</p>
                <ul>{r.steps.map((s, k) => <li key={s}><i>{k + 1}</i>{s}</li>)}</ul>
              </div>
            </Tilt>
          ))}
          <div className="ritual-end">
            <p className="display-sm">Not sure where<br />to <em>begin?</em></p>
            <p className="muted">A two-minute quiz with one of our facialists. No sign-up required.</p>
            <Btn to="/shop">Take the skin quiz</Btn>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────── Journey: timeline draws itself, image swaps with a wipe ───────── */
export function Journey() {
  const ref = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [play, setPlay] = useState(0)
  const inView = useInView(frame, { amount: 0.45 })
  const items = useRef<(HTMLLIElement | null)[]>([])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end 0.6'] })
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  // a chapter becomes active once its text crosses the middle of the screen
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', () => {
    let s = 0
    items.current.forEach((li, i) => { if (li && li.getBoundingClientRect().top < innerHeight * 0.55) s = i })
    setStep(s)
  })
  // the bloom "film" plays each time chapter one comes into view
  useEffect(() => { if (inView && step === 0) setPlay((p) => p + 1) }, [inView, step])
  const goTo = (i: number) => {
    const li = items.current[i]
    if (!li) return
    // land the chapter just above the activation line (55% of the screen) so the next one stays below it
    const y = li.getBoundingClientRect().top + scrollY.get() - innerHeight * 0.5
    if (scroller.lenis) scroller.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: 'smooth' })
  }
  return (
    <section className="section journey" id="journey" ref={ref}>
      <div className="wrap">
        <SectionHead eyebrow="From petal to jar" title="The journey of *a single* rose" text="Every LUMÈ formula follows the same slow path — from a field in Grasse to the glass on your shelf." />
        <div className="journey-grid">
          <div className="journey-visual">
            <div className="journey-sticky">
              <div className="journey-frame" ref={frame}>
                <AnimatePresence initial={false}>
                  {step === 0 ? (
                    <motion.div key="bloom" className="journey-media" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 1 }} transition={{ duration: 1.1, ease: EASE }}>
                      <RoseBloom play={play} />
                    </motion.div>
                  ) : (
                    <motion.div key={step} className="journey-media" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: 1 }} transition={{ duration: 1.1, ease: EASE }}>
                      {/* slow Ken Burns drift while each chapter is on screen */}
                      <motion.img src={img(journey[step].img)} alt={journey[step].title} initial={{ scale: 1.18 }} animate={{ scale: 1.02 }} transition={{ duration: 7, ease: 'easeOut' }} />
                    </motion.div>
                  )}
                </AnimatePresence>
                <AnimatePresence mode="wait">
                  <motion.span key={step} className="journey-numeral" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}>0{step + 1}</motion.span>
                </AnimatePresence>
                {step === 0 && <button className="journey-replay glass" onClick={() => setPlay((p) => p + 1)}>↻ Replay bloom</button>}
                <div className="journey-caption glass"><span>0{step + 1} / 0{journey.length}</span>{journey[step].title}</div>
              </div>
              <div className="journey-strip" role="tablist" aria-label="Chapters">
                {journey.map((j, i) => (
                  <button key={j.title} role="tab" aria-selected={step === i} className={step === i ? 'on' : ''} onClick={() => goTo(i)} aria-label={j.title}>
                    <img src={img(j.img)} alt="" loading="lazy" />
                    {step === i && <motion.i layoutId="journey-pick" transition={{ duration: 0.6, ease: EASE }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <ol className="journey-steps">
            <span className="journey-line"><motion.i style={{ scaleY: line }} /></span>
            {journey.map((j, i) => (
              <li key={j.title} ref={(el) => { items.current[i] = el }} className={`${i <= step ? 'on' : ''} ${i === step ? 'current' : ''}`} onClick={() => goTo(i)}>
                <span className="journey-dot" />
                <p className="eyebrow">Chapter 0{i + 1}</p>
                <h3>{j.title}</h3>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ───────── Studios: hovered panel expands, click opens full-screen ───────── */
export function Studios() {
  const { setBooking } = useStore()
  const [hover, setHover] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (open !== null) scroller.lenis?.stop(); else scroller.lenis?.start()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  return (
    <section className="section" id="studios">
      <div className="wrap">
        <SectionHead eyebrow="Visit us" title="Four studios, *one* feeling" text="Skin consultations, shade matching and refills — in rooms designed to slow you down." />
        <div className="studios">
          {studios.map((s, i) => (
            <motion.button key={s.city} layoutId={`studio-${i}`} className={`studio ${hover === i ? 'on' : ''}`} data-cursor="Open" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setOpen(i)} animate={{ flexGrow: hover === i ? 4 : 1 }} transition={{ duration: 0.8, ease: EASE }}>
              <motion.img layoutId={`studio-img-${i}`} src={img(s.img)} alt="" loading="lazy" />
              <span className="studio-veil" />
              <span className="studio-n">0{i + 1}</span>
              <span className="studio-label"><b>{s.city}</b><small>{s.area}</small></span>
              <span className="studio-open glass">Open {Icon.plus}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div className="studio-full" layoutId={`studio-${open}`} transition={{ duration: 0.8, ease: EASE }} role="dialog" aria-label={studios[open].city}>
            <motion.img layoutId={`studio-img-${open}`} src={img(studios[open].img)} alt="" transition={{ duration: 0.8, ease: EASE }} />
            <span className="studio-veil full" />
            <motion.div className="studio-full-info wrap" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.8, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
              <p className="eyebrow light">Studio 0{open + 1} · {studios[open].area}</p>
              <h3>{studios[open].city}</h3>
              <p>{studios[open].text}</p>
              <p className="hours">{studios[open].hours}</p>
              <Btn variant="light" onClick={() => { const city = studios[open].city; setOpen(null); setBooking(city) }}>Book a consultation</Btn>
            </motion.div>
            <button className="studio-close glass" onClick={() => setOpen(null)} aria-label="Close">{Icon.close}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/* ───────── Artists backdrop: makeup-brush strokes that paint themselves in ───────── */
const STROKES = [
  { d: 'M-60 180 C 240 90, 520 260, 820 150 S 1300 60, 1560 170', w: 70, c: 'url(#stroke-blush)', delay: 0 },
  { d: 'M-40 520 C 300 600, 600 430, 900 520 S 1340 640, 1580 540', w: 46, c: 'url(#stroke-bronze)', delay: 0.5 },
  { d: 'M980 -40 C 1060 160, 1240 260, 1500 300', w: 34, c: 'url(#stroke-rose)', delay: 1 },
  { d: 'M-40 760 C 200 700, 420 790, 640 730', w: 28, c: 'url(#stroke-rose)', delay: 1.3 },
]
function ArtistsDecor() {
  return (
    <div className="art-decor" aria-hidden>
      <span className="art-canvas" />
      <motion.svg className="art-strokes" viewBox="0 0 1500 800" preserveAspectRatio="xMidYMid slice" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        <defs>
          <linearGradient id="stroke-blush" x1="0" x2="1"><stop offset="0" stopColor="#f2c3cf" stopOpacity="0" /><stop offset=".25" stopColor="#efb3c3" /><stop offset=".8" stopColor="#f6cfd8" /><stop offset="1" stopColor="#f6cfd8" stopOpacity="0" /></linearGradient>
          <linearGradient id="stroke-bronze" x1="0" x2="1"><stop offset="0" stopColor="#e9c39d" stopOpacity="0" /><stop offset=".3" stopColor="#e2b088" /><stop offset=".85" stopColor="#efd0b0" /><stop offset="1" stopColor="#efd0b0" stopOpacity="0" /></linearGradient>
          <linearGradient id="stroke-rose" x1="0" x2="1"><stop offset="0" stopColor="#d68ea6" stopOpacity="0" /><stop offset=".4" stopColor="#d68ea6" /><stop offset="1" stopColor="#e7b0c0" stopOpacity="0" /></linearGradient>
          {/* rough bristle edge */}
          <filter id="bristle"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="14" /></filter>
        </defs>
        {STROKES.map((s, i) => (
          <motion.path key={i} d={s.d} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" fill="none" filter="url(#bristle)"
            variants={{ hide: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration: 2.2, ease: EASE, delay: s.delay }, opacity: { duration: 0.3, delay: s.delay } } } }} />
        ))}
      </motion.svg>
    </div>
  )
}

/* ───────── Artists: a portrait follows the cursor over names ───────── */
export function Artists() {
  const [active, setActive] = useState<number | null>(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 160, damping: 20 }), sy = useSpring(y, { stiffness: 160, damping: 20 })
  const rot = useSpring(useTransform(x, (v) => (v % 40) / 4 - 5), { stiffness: 80, damping: 12 })
  const box = useRef<HTMLDivElement>(null)
  const move = (e: MouseEvent) => {
    const r = box.current!.getBoundingClientRect()
    x.set(e.clientX - r.left); y.set(e.clientY - r.top)
  }
  return (
    <section className="section" id="artists">
      <ArtistsDecor />
      <div className="wrap">
        <SectionHead eyebrow="The artists" title="Hands *behind* the glow" text="Our global artistry team shapes every shade and teaches every masterclass. Hover to meet them." />
        <div className="artists" ref={box} onMouseMove={move} onMouseLeave={() => setActive(null)}>
          {artists.map((a, i) => (
            <Reveal key={a.name} delay={i * 0.06}>
              <div className={`artist ${active === i ? 'on' : ''} ${active !== null && active !== i ? 'dim' : ''}`} onMouseEnter={() => setActive(i)}>
                <span className="artist-n">0{i + 1}</span>
                <h3>{a.name}</h3>
                <span className="artist-role">{a.role}</span>
                <span className="artist-city">{a.city}</span>
                <img className="artist-thumb" src={img(a.img)} alt="" loading="lazy" />
              </div>
            </Reveal>
          ))}
          <motion.div className="artist-float" style={{ x: sx, y: sy, rotate: rot }} animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.6 : 1 }} transition={{ duration: 0.4, ease: EASE }} aria-hidden>
            <AnimatePresence initial={false}>
              {active !== null && <motion.img key={active} src={img(artists[active].img)} alt="" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} />}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
