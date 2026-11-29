import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useAnimate, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from 'motion/react'
import { CONTACT, faqs, img, plans, testimonials } from '../data'
import { Btn, Curtain, EASE, Icon, Reveal, RollNumber, SectionHead, spot, Split } from '../ui'
import { Petals } from '../effects'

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

/* ───────── Testimonials: three columns scrolling up and down ───────── */
export function Testimonials() {
  const cols = [0, 1, 2].map((c) => testimonials.filter((_, i) => i % 3 === c))
  const [all, setAll] = useState(false)
  return (
    <section className="section" id="reviews">
      <div className="wrap">
        <SectionHead eyebrow="In their words" title="48,000 reviews, *one* refrain" text="“It just looks like my skin, only better.” A few favourites from the community.">
          <div className="score"><b>4.9</b><span>★★★★★<small>Average across all products</small></span></div>
        </SectionHead>
        <AnimatePresence mode="wait" initial={false}>
          {all ? (
            // every review, laid out still so it can be read at leisure
            <motion.div key="all" className="treviews-all" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.6, ease: EASE }}>
              {testimonials.map((t, i) => (
                <motion.figure key={t.name} className="tcard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: i * 0.05 }}>
                  <span className="stars-txt">★★★★★</span>
                  <blockquote>“{t.text}”</blockquote>
                  <figcaption><b>{t.name}</b><small>{t.where} · {t.product}</small></figcaption>
                </motion.figure>
              ))}
            </motion.div>
          ) : (
            <motion.div key="cols" className="tcols" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {cols.map((col, c) => (
                <div key={c} className={`tcol ${c === 1 ? 'down' : ''}`} style={{ ['--d' as string]: `${38 + c * 6}s` }}>
                  <div className="tcol-track">
                    {[...col, ...col, ...col].map((t, i) => (
                      <figure key={i} className="tcard">
                        <span className="stars-txt">★★★★★</span>
                        <blockquote>“{t.text}”</blockquote>
                        <figcaption><b>{t.name}</b><small>{t.where} · {t.product}</small></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="center-cta reviews-cta">
          <Btn variant="light" onClick={() => setAll((v) => !v)}>{all ? 'Show fewer reviews' : 'View all reviews'}</Btn>
        </div>
      </div>
    </section>
  )
}

/* ───────── Pricing: membership ───────── */
export function Pricing() {
  const [yearly, setYearly] = useState(false)
  return (
    <section className="section" id="membership">
      <div className="wrap">
        <SectionHead eyebrow="The LUMÈ Circle" title="A ritual, *delivered*" text="Membership refills your favourites on your schedule — with studio treatments and early access built in.">
          <div className="toggle" role="group" aria-label="Billing period">
            <button className={!yearly ? 'on' : ''} onClick={() => setYearly(false)}>Monthly</button>
            <button className={yearly ? 'on' : ''} onClick={() => setYearly(true)}>Yearly <em>−20%</em></button>
            <motion.i animate={{ x: yearly ? '100%' : '0%' }} transition={{ duration: 0.6, ease: EASE }} />
          </div>
        </SectionHead>
        <div className="plans">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <article className={`plan spot ${p.featured ? 'featured' : ''}`} onMouseMove={spot}>
                {p.featured && <span className="plan-flag">Most chosen</span>}
                <h3>{p.name}</h3>
                <p className="muted">{p.line}</p>
                <p className="plan-price">$<RollNumber value={yearly ? p.yearly : p.monthly} /><small>/ month</small></p>
                <p className="plan-billed">{yearly ? `Billed $${p.yearly * 12} yearly` : 'Billed monthly · cancel anytime'}</p>
                <ul>{p.features.map((f) => <li key={f}>{Icon.check}{f}</li>)}</ul>
                <Btn variant={p.featured ? 'solid' : 'ghost'} className="wide" to="/shop">{`Join ${p.name}`}</Btn>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── FAQ ───────── */
export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="section" id="faq">
      <div className="wrap faq-grid">
        <div>
          <Reveal><p className="eyebrow">Questions</p></Reveal>
          <Split text="Good to *know*" className="display" />
          <Reveal delay={0.1}><p className="lede">Still curious? Our facialists answer every day, 8am – 10pm.</p></Reveal>
          <Reveal delay={0.15}>
            <div className="faq-contact">
              <a href={`mailto:${CONTACT.email}`}><i>{Icon.arrow}</i><span><small>Email us</small>{CONTACT.email}</span></a>
              <a href={CONTACT.phoneHref}><i>{Icon.arrow}</i><span><small>Call us</small>{CONTACT.phone}</span></a>
            </div>
          </Reveal>
          <Curtain delay={0.15}><img className="faq-img" src={img('t-frost')} alt="" loading="lazy" /></Curtain>
        </div>
        <div className="faq-list">
          {faqs.map((f, i) => (
            <div key={f.q} className={`faq ${open === i ? 'open' : ''}`}>
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                <span>{f.q}</span>
                <motion.i animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.5, ease: EASE }}>{Icon.plus}</motion.i>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.55, ease: EASE }}>
                    <p>{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────── Sign-up ───────── */
export function Signup() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
  const [scope, animate] = useAnimate()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setState('error')
      animate(scope.current, { x: [0, -14, 12, -9, 6, -3, 0] }, { duration: 0.55 })
      return
    }
    setState('done')
  }
  return (
    <section className="section signup-wrap" id="join">
      <div className="wrap">
        <div className="signup">
          <div className="rings" aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${i * 1.1}s` }} />)}</div>
          <Petals count={6} />
          <img className="signup-img" src={img('rose')} alt="" loading="lazy" />
          <div className="signup-body">
            <p className="eyebrow">The LUMÈ Letter</p>
            <Split text="15% off your *first* ritual" className="display" />
            <p className="lede">Join for early launches, studio invitations and one thoughtful email a week. Never more.</p>
            <AnimatePresence mode="wait">
              {state === 'done' ? (
                <motion.p key="ok" className="signup-ok" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>{Icon.check} Welcome in. Your code <b>BLOOM15</b> is on its way.</motion.p>
              ) : (
                <motion.form key="f" ref={scope} onSubmit={submit} className={`signup-form ${state === 'error' ? 'err' : ''}`} noValidate exit={{ opacity: 0, y: -10 }}>
                  <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle') }} placeholder="your@email.com" aria-label="Email address" aria-invalid={state === 'error'} />
                  <Btn type="submit">Join</Btn>
                </motion.form>
              )}
            </AnimatePresence>
            <p className={`signup-hint ${state === 'error' ? 'err' : ''}`}>{state === 'error' ? 'That email doesn’t look quite right.' : 'By joining you agree to our privacy policy. Unsubscribe anytime.'}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
