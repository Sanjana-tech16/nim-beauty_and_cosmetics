import { useEffect, useRef } from 'react'
import { motion, useInView, useScroll, useTransform, animate, useMotionValue } from 'motion/react'
import { img } from '../data'
import { EASE, Reveal, SectionHead, Split } from '../ui'

/* Brand sections that replace the old studios / artists / reviews / membership / FAQ / sign-up / booking blocks.
   They speak about how LUMÈ is made rather than selling: craft, ingredients, standards and the glass. */

/* ───────── The Atelier: how a formula is made ───────── */
const CRAFT = [
  { n: '01', t: 'Formulated in Paris', d: 'Every texture is developed in our own atelier, by a small team of chemists who also wear what they make.' },
  { n: '02', t: 'Made in small batches', d: 'We blend in batches of a few hundred jars, so every one is fresh when it reaches you.' },
  { n: '03', t: 'Tested on skin, not on paper', d: 'Each formula is worn for months by real people before it earns the name LUMÈ.' },
  { n: '04', t: 'Finished by hand', d: 'Lids are fitted, jars are polished and every box is closed by hand in the atelier.' },
]
export function Atelier() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bigY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const smallY = useTransform(scrollYProgress, [0, 1], ['30%', '-30%'])
  return (
    <section className="section atelier" id="atelier" ref={ref}>
      <div className="wrap atelier-grid">
        <div className="atelier-media">
          <figure className="atelier-big"><motion.img src={img('n-plates')} alt="Textures being developed in the LUMÈ atelier" style={{ y: bigY, scale: 1.14 }} loading="lazy" /></figure>
          <motion.figure className="atelier-small" style={{ y: smallY }}><img src={img('p-dropper')} alt="" loading="lazy" /></motion.figure>
          <span className="atelier-stamp" aria-hidden>
            <svg viewBox="0 0 100 100"><defs><path id="atelier-circ" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs><text><textPath href="#atelier-circ">made in paris · small batch · made in paris · small batch · </textPath></text></svg>
            <b>Since<br />2016</b>
          </span>
        </div>
        <div className="atelier-text">
          <SectionHead eyebrow="The Atelier" title="Made slowly, *by hand*" />
          <p className="lede">Nothing at LUMÈ is rushed. Before a jar ever reaches a shelf, it passes through four quiet promises.</p>
          <ol className="atelier-list">
            {CRAFT.map((c, i) => (
              <Reveal key={c.n} delay={i * 0.08}>
                <li><span>{c.n}</span><div><h3>{c.t}</h3><p>{c.d}</p></div></li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ───────── The Source: ingredients, each with its texture ───────── */
const SOURCE = [
  { name: 'Damask rose', from: 'Grasse, France', img: 'rose', d: 'Hand-picked at dawn and steam-distilled the same morning for a soft, calming rose water.' },
  { name: 'Hyaluronic acid', from: 'Plant-fermented', img: 't-gel', d: 'Three weights of the same molecule, to hold water at the surface and deeper below it.' },
  { name: 'Botanical squalane', from: 'Olive-derived', img: 'n-leaves', d: 'A weightless oil that mirrors the skin’s own, so it sinks in without a trace of shine.' },
  { name: 'Peptides', from: 'Made in the lab', img: 't-frost', d: 'Small chains of amino acids that give our creams their cushioned, bouncy finish.' },
]
export function Ingredients() {
  return (
    <section className="section source" id="ingredients">
      <div className="wrap">
        <SectionHead eyebrow="The Source" title="Ingredients with *a story*" text="Few ingredients, chosen with care and named in full. This is what goes into a LUMÈ jar, and where it comes from." />
        <div className="source-grid">
          {SOURCE.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.1} className={`source-cell source-${i + 1}`}>
              <article className="source-card">
                <figure><img src={img(s.img)} alt={s.name} loading="lazy" /></figure>
                <div className="source-body">
                  <span className="source-from">{s.from}</span>
                  <h3>{s.name}</h3>
                  <p>{s.d}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── The LUMÈ Standard: numbers that count up when seen ───────── */
function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const v = useMotionValue(0)
  const text = useTransform(v, (n) => `${Math.round(n)}${suffix}`)
  useEffect(() => { if (seen) animate(v, to, { duration: 2, ease: EASE }) }, [seen, to, v])
  return <motion.span ref={ref}>{text}</motion.span>
}
const STANDARD = [
  { v: 0, s: '', t: 'Parabens, sulphates or synthetic dyes' },
  { v: 92, s: '%', t: 'Ingredients of natural origin, on average' },
  { v: 100, s: '%', t: 'Vegan and never tested on animals' },
  { v: 12, s: '', t: 'Months of testing before a launch' },
]
export function Standard() {
  return (
    <section className="standard" id="standard">
      <div className="wrap">
        <div className="standard-head">
          <p className="eyebrow light">The LUMÈ Standard</p>
          <Split text="Quality you can *read*" className="display" />
        </div>
        <div className="standard-grid">
          {STANDARD.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.1}>
              <div className="standard-cell"><b><Count to={s.v} suffix={s.s} /></b><p>{s.t}</p></div>
            </Reveal>
          ))}
        </div>
        <p className="footnote light">Illustrative figures for this demo website.</p>
      </div>
    </section>
  )
}

/* ───────── Glass for life: the jar is made to be kept ───────── */
const GLASS = [
  { t: 'Heavy glass, never plastic', d: 'Every jar and bottle is glass, weighted to feel good in the hand for years.' },
  { t: 'Refills that click in', d: 'Inner pods slip out and new ones click in, so the jar stays on your shelf.' },
  { t: 'Paper that grows', d: 'Our boxes are recycled card, printed with plant inks and free of plastic film.' },
]
export function Sustainability() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const clip = useTransform(scrollYProgress, [0.1, 0.4], ['inset(12% 12% 12% 12% round 32px)', 'inset(0% 0% 0% 0% round 28px)'])
  return (
    <section className="section glass-life" id="sustainability" ref={ref}>
      <div className="wrap glass-grid">
        <div className="glass-text">
          <SectionHead eyebrow="Glass for life" title="A jar made *to be kept*" />
          <p className="lede">Beautiful things should last. That is why the LUMÈ jar is designed to stay with you, and only the cream inside is replaced.</p>
          <ul className="glass-points">
            {GLASS.map((g, i) => (
              <Reveal key={g.t} delay={i * 0.1}><li><i aria-hidden>✦</i><div><h3>{g.t}</h3><p>{g.d}</p></div></li></Reveal>
            ))}
          </ul>
        </div>
        <motion.figure className="glass-media" style={{ clipPath: clip }}>
          <motion.img src={img('cream-ripple')} alt="A frosted LUMÈ jar resting in still water" style={{ y, scale: 1.18 }} loading="lazy" />
        </motion.figure>
      </div>
    </section>
  )
}

/* ───────── Closing statement ───────── */
export function Closing() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.2, 1])
  return (
    <section className="closing" ref={ref}>
      <motion.div className="closing-bg" style={{ scale, backgroundImage: `url(${img('n-hand')})` }} aria-hidden />
      <div className="closing-inner">
        <p className="eyebrow">LUMÈ · Paris</p>
        <Split text="Beauty, *quietly* made." className="closing-title" mode="words" gap={0.15} />
        <Reveal delay={0.2}><p className="closing-sub">Fewer things, made beautifully, for the moments that are entirely yours.</p></Reveal>
      </div>
    </section>
  )
}
