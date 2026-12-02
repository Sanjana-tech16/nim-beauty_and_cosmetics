import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { heroWords, img } from '../data'
import { jumpToId } from '../store'
import { playCurtain } from '../shell'
import { Btn, EASE, Split } from '../ui'
import { RealPetals } from '../effects'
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
          </>
        )}
      </motion.div>
      </div>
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
