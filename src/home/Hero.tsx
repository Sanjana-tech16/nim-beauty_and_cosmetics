import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { heroWords, img } from '../data'
import { jumpToId } from '../store'
import { playCurtain } from '../shell'
import { Btn, EASE, Split } from '../ui'
function WordRotate({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % words.length), 2400); return () => clearInterval(t) }, [words.length])
  return (
    <span className="rotate">
      <span className="rotate-ghost" aria-hidden>confidence</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.em key={words[i]} initial={{ y: '70%', opacity: 0, filter: 'blur(14px)' }} animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }} exit={{ y: '-70%', opacity: 0, filter: 'blur(14px)' }} transition={{ duration: 0.9, ease: EASE }}>
          {words[i]}
        </motion.em>
      </AnimatePresence>
    </span>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  // the photo drifts slower than the page and gently zooms as you scroll away
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%'])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  return (
    <section className="hero" id="top" ref={ref}>
      {/* full-bleed HD background photograph + champagne wash that keeps the copy side clean */}
      <motion.figure className="hero-bg" style={{ scale: imgScale }}>
        <motion.img
          src={img('hero-2880')}
          srcSet={`${img('hero-1600')} 1600w, ${img('hero-2880')} 2880w`}
          sizes="100vw"
          alt="Golden serum and silky cream textures on a soft champagne backdrop"
          fetchPriority="high"
          initial={{ scale: 1.12, opacity: 0 }}
          animate={ready ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 2.4, ease: EASE }}
          style={{ y: imgY }}
        />
      </motion.figure>

      <div className="hero-inner">
      <motion.div className="hero-copy" style={{ y: textY, opacity: fade }}>
        {ready && (
          <>
            <motion.p className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.2 }}>
              <i /> Spring/Summer 2026 · The Bloom Edit
            </motion.p>
            <h1 className="hero-title">
              <Split as="p" text="Beauty that" className="hero-line" delay={0.3} mode="words" />
              <Split as="p" text="becomes your" className="hero-line" delay={0.45} mode="words" />
              <motion.span className="hero-line hero-rotate" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.7 }}>
                <WordRotate words={heroWords} />
              </motion.span>
            </h1>
            <motion.p className="hero-lede" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.95 }}>
              Clean, sensorial skincare and colour composed in Paris. Formulas that feel like nothing and look like everything.
            </motion.p>
            <motion.div className="hero-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 1.08 }}>
              <Btn to="/shop">Shop the collection</Btn>
              <Btn variant="ghost" onClick={() => playCurtain('The Rituals', () => jumpToId('rituals'))}>Find your ritual</Btn>
            </motion.div>
            <motion.ul className="hero-trust" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.3 }}>
              <li><b>4.9</b> ★★★★★ <span>48k reviews</span></li>
              <li>Vegan &amp; cruelty-free</li>
              <li>Refillable glass</li>
            </motion.ul>
          </>
        )}
      </motion.div>
      </div>
    </section>
  )
}

/* ───────── Five photos fan out as you scroll, with floating badges ───────── */
const FAN = [
  { src: 'f-calm', r: -24, x: -128, y: 14 },
  { src: 'p-serum', r: -12, x: -64, y: -2 },
  { src: 'lume-jar', r: 0, x: 0, y: -8 },
  { src: 'p-lipstick', r: 12, x: 64, y: -2 },
  { src: 'f-glow', r: 24, x: 128, y: 14 },
]
function FanCard({ c, i, p }: { c: (typeof FAN)[number]; i: number; p: MotionValue<number> }) {
  const rotate = useTransform(p, [0, 1], [i * 2 - 4, c.r])
  const x = useTransform(p, [0, 1], ['0%', `${c.x}%`])
  const y = useTransform(p, [0, 1], ['0%', `${c.y}%`])
  return (
    <motion.figure className="fan-card" style={{ rotate, x, y, zIndex: i === 2 ? 5 : 5 - Math.abs(i - 2) }}>
      <img src={img(c.src)} alt="" loading="lazy" />
    </motion.figure>
  )
}
export function Fan() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.55'] })
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20 })
  const badgeO = useTransform(p, [0.55, 1], [0, 1])
  return (
    <section className="fan section" ref={ref}>
      <div className="fan-stage">
        {FAN.map((c, i) => <FanCard key={c.src} c={c} i={i} p={p} />)}
        <motion.div className="float-badge fb-1 glass" style={{ opacity: badgeO }}><b>98%</b> said skin felt softer*</motion.div>
        <motion.div className="float-badge fb-2 glass" style={{ opacity: badgeO }}><i className="pulse-dot" /> Refillable glass</motion.div>
        <motion.div className="float-badge fb-3 glass" style={{ opacity: badgeO }}>✦ Vegan · Cruelty-free</motion.div>
        <motion.div className="float-badge fb-4 glass" style={{ opacity: badgeO }}><span className="avatars"><img src={img('f-freckle')} alt="" /><img src={img('f-gold')} alt="" /><img src={img('f-porcelain')} alt="" /></span>180k in the ritual</motion.div>
      </div>
    </section>
  )
}
