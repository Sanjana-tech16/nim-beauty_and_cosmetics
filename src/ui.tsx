import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform, useScroll, type MotionValue } from 'motion/react'

/** The one shared ease curve. */
export const EASE = [0.22, 1, 0.36, 1] as const

/* ───────── Text ───────── */

/** Headline letters appear one by one — each rises softly out of a blur.
 *  `*words*` render as an italic accent (may span several words); `\n` breaks lines. */
const LETTER_GAP = 0.05
const letterVariants = {
  hide: { opacity: 0, y: '0.45em', filter: 'blur(10px)' },
  show: (d: number) => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE, delay: d } }),
}
export function Split({ text, as = 'h2', className = '', delay = 0, mode = 'letters', gap = 0.055 }: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; mode?: 'letters' | 'words'; gap?: number }) {
  const M = motion[as] as typeof motion.h2
  if (mode === 'words') {
    // whole words slide up from behind a mask, one after another (`gap` seconds apart);
    // waits until the heading is well inside the screen so the reveal is actually seen
    let i = 0
    return (
      <M className={`split ${className}`} aria-label={text.replace(/[*\n]/g, ' ')} initial="hide" whileInView="show" viewport={{ once: true, margin: '0px 0px -28% 0px' }}>
        {text.split('\n').map((line, li) => (
          <span className="split-line" key={li} aria-hidden>
            {line.split(' ').map((raw, wi) => {
              const d = delay + i++ * gap
              return (
                <span className="split-mask" key={wi}>
                  <motion.span className={raw.startsWith('*') ? 'split-slide em' : 'split-slide'} variants={{ hide: { y: '115%', rotate: 4 }, show: { y: 0, rotate: 0, transition: { duration: 1, ease: EASE, delay: d } } }}>
                    {raw.replace(/\*/g, '')}
                  </motion.span>
                </span>
              )
            })}
          </span>
        ))}
      </M>
    )
  }
  let n = 0 // running letter index, so letters flow across words and lines
  let inEm = false
  return (
    // starts once the heading is well inside the screen (not the instant it peeks in), so the reveal is seen
    <M className={`split ${className}`} aria-label={text.replace(/[*\n]/g, ' ').replace(/\s+/g, ' ')} initial="hide" whileInView="show" viewport={{ once: true, margin: '0px 0px -28% 0px' }}>
      {text.split('\n').map((line, li) => (
        <span className="split-line" key={li} aria-hidden>
          {line.split(' ').map((raw, wi) => {
            const opens = raw.startsWith('*')
            if (opens) inEm = true
            const em = inEm
            if (raw.endsWith('*')) inEm = false
            const word = raw.replace(/\*/g, '')
            n += 1 // a short beat between words
            return (
              // words stay unbroken; letters inside them animate individually
              <span className={em ? 'split-word em' : 'split-word'} key={wi}>
                {[...word].map((ch, ci) => (
                  <motion.span key={ci} className="split-char" variants={letterVariants} custom={delay + n++ * LETTER_GAP}>{ch}</motion.span>
                ))}
              </span>
            )
          })}
        </span>
      ))}
    </M>
  )
}

/** Blocks fade up out of a blur as they enter the screen. */
export function Reveal({ children, delay = 0, className, y = 28, style }: { children: ReactNode; delay?: number; className?: string; y?: number; style?: CSSProperties }) {
  return (
    <motion.div className={className} style={style} initial={{ opacity: 0, y, filter: 'blur(12px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </motion.div>
  )
}

/** Image unveils from a rounded inset "curtain" while settling from a slight zoom. */
export function Curtain({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: 'inset(22% 12% 22% 12% round 40px)', scale: 1.06, opacity: 0.4 }}
      // ends slightly outside the box so drop-shadows and 3D tilt are never clipped
      whileInView={{ clipPath: 'inset(-14% -14% -14% -14% round 28px)', scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.3, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

function ScrollWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}
/** Paragraph whose words light up as you scroll. */
export function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]}>{w}</ScrollWord>
      ))}
    </p>
  )
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** Letters scramble briefly on hover. */
export function Scramble({ text }: { text: string }) {
  const [out, setOut] = useState(text)
  const timer = useRef<number>(0)
  const run = () => {
    let frame = 0
    clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      frame++
      setOut(text.split('').map((c, i) => (c === ' ' || i < frame / 2 ? c : GLYPHS[Math.floor(Math.random() * 26)])).join(''))
      if (frame / 2 >= text.length) { clearInterval(timer.current); setOut(text) }
    }, 28)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return <span className="scramble" onMouseEnter={run} aria-label={text}><span aria-hidden>{out}</span></span>
}

/* ───────── Pointer effects ───────── */

/** Element drifts toward the mouse. */
export function Magnetic({ children, strength = 0.28, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 }), sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 })
  const move = (e: MouseEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  return <motion.span className={`magnetic ${className}`} style={{ x: sx, y: sy }} onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0) }}>{children}</motion.span>
}

/** Magnetic button whose label rolls up on hover while a light sweeps across. */
export function Btn({ children, to, onClick, variant = 'solid', type = 'button', className = '', disabled }: { children: string; to?: string; onClick?: () => void; variant?: 'solid' | 'ghost' | 'light'; type?: 'button' | 'submit'; className?: string; disabled?: boolean }) {
  const inner = (
    <>
      <span className="btn-roll"><span>{children}</span><span aria-hidden>{children}</span></span>
      <svg className="btn-arrow" viewBox="0 0 20 20" aria-hidden><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
    </>
  )
  const cls = `btn btn-${variant} ${className}`
  return (
    <Magnetic>
      {to ? <Link className={cls} to={to} onClick={onClick}>{inner}</Link> : <button className={cls} type={type} onClick={onClick} disabled={disabled}>{inner}</button>}
    </Magnetic>
  )
}

/** Spotlight: sets --mx/--my so a glow and lit border follow the cursor (see .spot in CSS). */
export const spot = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** Card tilts toward the cursor with a light glare. */
export function Tilt({ children, className = '', max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  const px = useMotionValue(0.5), py = useMotionValue(0.5)
  const cfg = { stiffness: 160, damping: 18 }
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), cfg)
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), cfg)
  const glare = useTransform([px, py], ([a, b]: number[]) => `radial-gradient(420px circle at ${a * 100}% ${b * 100}%, rgba(255,255,255,.42), transparent 55%)`)
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height)
  }
  return (
    <div className="tilt-wrap" onMouseMove={move} onMouseLeave={() => { px.set(0.5); py.set(0.5) }}>
      <motion.div className={`tilt ${className}`} style={{ rotateX: rx, rotateY: ry }}>
        {children}
        <motion.span className="tilt-glare" style={{ background: glare }} aria-hidden />
      </motion.div>
    </div>
  )
}

/* ───────── Structure ───────── */

/** Numbered section divider with a light sweeping along the line. */
export function Divider({ n, label }: { n: string; label: string }) {
  return (
    <div className="divider wrap" aria-hidden>
      <span>{n}</span>
      <motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
      <span>{label}</span>
    </div>
  )
}

export function SectionHead({ eyebrow, title, text, children, center, mode }: { eyebrow: string; title: string; text?: string; children?: ReactNode; center?: boolean; mode?: 'letters' | 'words' }) {
  return (
    <header className={center ? 'head head-center' : 'head'}>
      <div>
        <Reveal><p className="eyebrow"><span className="twinkle" aria-hidden>✦</span>{eyebrow}</p></Reveal>
        <Split text={title} className="display" mode={mode} gap={mode === 'words' ? 0.2 : undefined} delay={mode === 'words' ? 0.1 : 0} />
      </div>
      {(text || children) && (
        <Reveal delay={0.15} className="head-side">
          {text && <p className="lede">{text}</p>}
          {children}
        </Reveal>
      )}
    </header>
  )
}

/** Digits roll to a new value. */
export function RollNumber({ value }: { value: number }) {
  return (
    <span className="roll" aria-label={String(value)}>
      {String(value).split('').map((d, i) => (
        <span className="roll-col" key={i} aria-hidden>
          <motion.span className="roll-ghost" layout transition={{ duration: 0.8, ease: EASE }}>{d}</motion.span>
          <motion.span animate={{ y: `${-Number(d) * 10}%` }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.05 }}>
            {'0123456789'.split('').map((n) => <i key={n}>{n}</i>)}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Stars({ value }: { value: number }) {
  return <span className="stars" aria-label={`${value} out of 5`}><i style={{ width: `${(value / 5) * 100}%` }} /></span>
}

export const Icon = {
  search: <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>,
  bag: <svg viewBox="0 0 24 24" aria-hidden><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" /></svg>,
  heart: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" /></svg>,
  close: <svg viewBox="0 0 24 24" aria-hidden><path d="m6 6 12 12M18 6 6 18" /></svg>,
  plus: <svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" /></svg>,
  minus: <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14" /></svg>,
  arrow: <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h13M13 7l5 5-5 5" /></svg>,
  eye: <svg viewBox="0 0 24 24" aria-hidden><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" /><circle cx="12" cy="12" r="2.800" /></svg>,
  check: <svg viewBox="0 0 24 24" aria-hidden><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>,
}
