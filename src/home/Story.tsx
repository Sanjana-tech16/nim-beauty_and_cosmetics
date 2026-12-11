import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { img, rituals } from '../data'
import { EASE } from '../ui'

/* ───────── Rituals: a pinned story — each scroll turns to the next ritual and walks through its steps ───────── */
export function Rituals() {
  const ref = useRef<HTMLElement>(null)
  const N = rituals.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // which ritual is on stage, and how many of its steps have been told so far
  const [at, setAt] = useState({ i: 0, s: 1 })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const pos = Math.min(N - 0.0001, Math.max(0, v) * N)
    const i = Math.floor(pos), sub = pos - i
    const s = 1 + (sub > 0.3 ? 1 : 0) + (sub > 0.58 ? 1 : 0)
    setAt((o) => (o.i === i && o.s === s ? o : { i, s }))
  })
  const r = rituals[at.i]
  return (
    <section className="rstory" id="rituals" ref={ref} style={{ height: `${N * 110 + 20}vh` }}>
      <div className="rstory-sticky">
        <div className="wrap rstory-grid">
          <div className="rstory-media">
            <AnimatePresence initial={false}>
              <motion.figure key={r.n} className="rstory-img" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: 1 }} transition={{ duration: 1.1, ease: EASE }}>
                <motion.img src={img(r.img)} alt={r.name} initial={{ scale: 1.16 }} animate={{ scale: 1.02 }} transition={{ duration: 6, ease: 'easeOut' }} />
              </motion.figure>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.span key={r.n} className="rstory-num" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}>Ritual {r.n}</motion.span>
            </AnimatePresence>
            <span className="rstory-time glass pill">{r.time}</span>
          </div>
          <div className="rstory-text">
            <p className="eyebrow">The rituals</p>
            <AnimatePresence mode="wait">
              <motion.div key={r.n} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.6, ease: EASE }}>
                <h2 className="rstory-name">{r.name}</h2>
                <p className="rstory-lede">{r.text}</p>
                <ol className="rstory-steps">
                  {r.steps.map((st, k) => (
                    <li key={st.t} className={k < at.s ? 'on' : ''}>
                      <i>{k + 1}</i>
                      <div><b>{st.t}</b><p>{st.how}</p></div>
                    </li>
                  ))}
                </ol>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
