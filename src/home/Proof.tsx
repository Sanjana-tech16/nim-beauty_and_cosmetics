import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from 'motion/react'
import { img } from '../data'
import { EASE, Reveal, SectionHead, spot } from '../ui'

/* ───────── Why LUMÈ: six live mini-animations ───────── */
function TypingChat() {
  const lines = [{ me: true, t: 'Will it suit sensitive skin?' }, { me: false, t: 'Yes — fragrance-free and patch tested. Start with Cloud Cream ✦' }]
  const [shown, setShown] = useState(0)
  const [typed, setTyped] = useState('')
  useEffect(() => {
    let alive = true
    const run = async () => {
      while (alive) {
        setShown(0); setTyped('')
        await wait(700); if (!alive) return
        setShown(1); await wait(900)
        for (let i = 1; i <= lines[1].t.length && alive; i++) { setTyped(lines[1].t.slice(0, i)); await wait(32) }
        await wait(2600)
      }
    }
    run()
    return () => { alive = false }
  }, [])
  return (
    <div className="mini chat">
      <AnimatePresence>{shown > 0 && <motion.p className="bubble me" initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>{lines[0].t}</motion.p>}</AnimatePresence>
      {shown > 0 && <p className="bubble them">{typed || <span className="typing"><i /><i /><i /></span>}</p>}
    </div>
  )
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Bars() {
  const data = [38, 52, 61, 74, 88]
  return (
    <div className="mini bars">
      {data.map((h, i) => (
        <div key={i}><motion.i initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: false }} transition={{ duration: 1.2, ease: EASE, delay: i * 0.1 }} /><span>W{i + 1}</span></div>
      ))}
    </div>
  )
}
function Orbit() {
  const faces = ['f-freckle', 'f-gold', 'f-porcelain', 'f-copper', 'f-auburn', 'f-light']
  return (
    <div className="mini orbit">
      <span className="orbit-ring r1" /><span className="orbit-ring r2" />
      <b className="orbit-core">180k</b>
      <div className="orbit-spin">{faces.map((f, i) => <img key={f} src={img(f)} alt="" style={{ ['--a' as string]: `${i * 60}deg`, ['--r' as string]: i % 2 ? '70px' : '46px' }} />)}</div>
    </div>
  )
}
function Certificate() {
  return (
    <div className="mini cert">
      <div className="cert-badge"><span>✦</span><b>Cruelty-free</b><small>Certified · 2026</small><i className="shine" /></div>
    </div>
  )
}
function Wave() {
  return <div className="mini wave">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${-i * 0.09}s`, ['--h' as string]: `${30 + Math.sin(i * 0.7) * 25 + 30}%` }} />)}</div>
}
function Tags() {
  const t = ['Rose water', 'Peptides', 'Squalane', 'Niacinamide', 'Ceramides', 'Bakuchiol', 'Hyaluronic acid']
  return <div className="mini tags">{t.map((x, i) => <span key={x} style={{ animationDelay: `${i * -0.8}s`, left: `${(i * 37) % 70}%`, top: `${(i * 23) % 78}%` }}>{x}</span>)}</div>
}

const WHY = [
  { t: 'Ask a facialist', d: 'Real experts on chat, seven days a week — free.', c: <TypingChat /> },
  { t: 'Results you can feel', d: 'Hydration rose steadily over a 5-week in-house trial.*', c: <Bars /> },
  { t: 'A community, not a crowd', d: '180,000 members sharing rituals and shade advice.', c: <Orbit /> },
  { t: 'Kind by design', d: 'Vegan, cruelty-free and made in small batches.', c: <Certificate /> },
  { t: 'Guided rituals', d: 'Five-minute audio rituals to slow down your routine.', c: <Wave /> },
  { t: 'Nothing to hide', d: 'Every ingredient listed, explained and traceable.', c: <Tags /> },
]
export function Why() {
  // cursor position drives a spotlight that lights up the dot grid beneath it
  const track = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--wx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--wy', `${e.clientY - r.top}px`)
  }
  return (
    <section className="section" id="why" onMouseMove={track}>
      <div className="why-decor" aria-hidden>
        <span className="why-aurora" />
        <span className="why-dots" />
        <span className="why-dots why-dots-lit" />
        <span className="why-glow" />
        {[0, 1, 2].map((i) => <i key={i} className="why-beam" style={{ ['--b' as string]: i }} />)}
      </div>
      <div className="wrap">
        <SectionHead eyebrow="Why LUMÈ" title="Small details, *quietly* done well" center />
        <div className="why-grid">
          {WHY.map((w, i) => (
            <Reveal key={w.t} delay={(i % 3) * 0.08}>
              <article className="why-card spot" onMouseMove={spot}>
                {w.c}
                <h3>{w.t}</h3>
                <p>{w.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="footnote">*Illustrative demo data — not a clinical claim.</p>
      </div>
    </section>
  )
}

/* ───────── Word band: speeds up and leans with scroll velocity ───────── */
function BandRow({ words, base, dir }: { words: string[]; base: number; dir: 1 | -1 }) {
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [-2000, 0, 2000], [-4, 0, 4], { clamp: false })
  const skew = useTransform(vel, [-2500, 2500], [10 * dir, -10 * dir])
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`)
  const d = useRef(dir)
  useAnimationFrame((_, delta) => {
    let move = d.current * base * (delta / 1000)
    if (factor.get() < 0) d.current = (-dir) as 1 | -1
    else if (factor.get() > 0) d.current = dir
    move += d.current * move * Math.abs(factor.get())
    x.set(x.get() + move)
  })
  const items = [...words, ...words, ...words, ...words]
  return (
    <div className="band-row">
      <motion.div className="band-track" style={{ x: pos, skewX: skew }}>
        {items.map((w, i) => <span key={i} className={i % 2 ? 'em' : ''}>{w}<i>✦</i></span>)}
      </motion.div>
    </div>
  )
}
export function WordBand() {
  return (
    <section className="band" aria-hidden>
      <BandRow words={['Radiance', 'Ritual', 'Bloom', 'Glow']} base={3} dir={-1} />
      <BandRow words={['Softness', 'Confidence', 'Clarity', 'Light']} base={3} dir={1} />
    </section>
  )
}
