import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring, useMotionValueEvent, useTransform, animate } from 'motion/react'
import { BRAND, CONTACT, getProduct, img, money, products, type Product } from './data'
import { jumpToId, scroller, scrollToId, useStore } from './store'
import { Btn, EASE, Icon, Magnetic, Scramble, Stars } from './ui'

/* ───────── Preloader: 0→100 counter, then a curved curtain lifts away ───────── */
export function Preloader({ onLift, onDone }: { onLift: () => void; onDone: () => void }) {
  const [n, setN] = useState(0)
  const [lift, setLift] = useState(false)
  useEffect(() => {
    const c = animate(0, 100, { duration: 2.1, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setN(Math.round(v)), onComplete: () => { setLift(true); onLift() } })
    return () => c.stop()
  }, [onLift])
  return (
    <AnimatePresence onExitComplete={onDone}>
      {!lift && (
        <motion.div className="preloader" key="pre" exit={{ y: '-100%' }} transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}>
          <span className="preloader-curve" aria-hidden />
          <div className="preloader-inner">
            <motion.p className="preloader-brand" initial={{ opacity: 0, letterSpacing: '0.6em' }} animate={{ opacity: 1, letterSpacing: '0.32em' }} transition={{ duration: 1.6, ease: EASE }}>{BRAND}</motion.p>
            <p className="preloader-tag">The art of bloom</p>
          </div>
          <div className="preloader-count">
            <span>{String(n).padStart(3, '0')}</span>
            <div className="pre-track">
              <i className="pre-fill" style={{ transform: `scaleX(${n / 100})` }} />
              {/* the spark riding the tip of the line, shedding embers behind it */}
              <span className="pre-spark" style={{ left: `${n}%` }} aria-hidden>
                <b /><b /><b /><b /><b />
                <svg viewBox="0 0 24 24"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" /></svg>
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ───────── Scroll progress bar ───────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  return <motion.div className="progress" style={{ scaleX }} aria-hidden />
}

/* ───────── Section rail: dots, current one stretches into a pill ───────── */
export function SectionRail({ ids }: { ids: { id: string; label: string }[] }) {
  const [active, setActive] = useState(ids[0]?.id)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    ids.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [ids])
  return (
    <nav className="rail" aria-label="Sections">
      {ids.map(({ id, label }) => (
        <button key={id} onClick={() => scrollToId(id)} className={active === id ? 'on' : ''} aria-label={label} aria-current={active === id}>
          <motion.i layout transition={{ duration: 0.5, ease: EASE }} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

/* ───────── Navbar ───────── */
const NAV = [
  { label: 'Shop', to: '/shop' },
  { label: 'Rituals', id: 'rituals' },
  { label: 'Story', id: 'journey' },
  { label: 'Studios', id: 'studios' },
  { label: 'Artists', id: 'artists' },
  { label: 'Book', id: 'book' },
]
// what the curtain says while travelling to a home-page section
const sectionLabel = (label: string) => (label === 'Story' ? 'Our Story' : label === 'Book' ? 'Book a consultation' : `The ${label}`)
export function Navbar() {
  const { count, setCartOpen, setSearchOpen, wishlist } = useStore()
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(v > 40)
    setHidden(v > 600 && v > prev && !menu)
  })
  const go = (item: (typeof NAV)[number]) => {
    setMenu(false)
    if (item.to) return nav(item.to)
    // from another page: the route curtain plays, and we jump to the section while it still covers the screen
    if (loc.pathname !== '/') { scroller.pending = item.id; nav('/') }
    else playCurtain(sectionLabel(item.label), () => jumpToId(item.id!))
  }
  return (
    <>
      <motion.header className={`nav ${solid ? 'solid' : ''}`} animate={{ y: hidden ? '-120%' : '0%' }} transition={{ duration: 0.6, ease: EASE }}>
        <div className="nav-inner">
          <nav className="nav-links" aria-label="Primary">
            {NAV.map((i) => <button key={i.label} className={i.id === 'book' ? 'nav-book' : undefined} onClick={() => go(i)}><Scramble text={i.label} /></button>)}
          </nav>
          <button className="nav-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}><i /><i /></button>
          <Link to="/" className="logo" aria-label={`${BRAND} home`}>{BRAND}</Link>
          <div className="nav-actions">
            <button onClick={() => setSearchOpen(true)} aria-label="Search">{Icon.search}</button>
            <button className="hide-sm" aria-label={`Wishlist, ${wishlist.length} items`} onClick={() => nav('/shop?wish=1')}>{Icon.heart}{wishlist.length > 0 && <span className="dot-count small">{wishlist.length}</span>}</button>
            <Magnetic strength={0.4}>
              <button className="nav-bag" onClick={() => setCartOpen(true)} aria-label={`Bag, ${count} items`}>
                {Icon.bag}
                <AnimatePresence mode="popLayout">
                  {count > 0 && <motion.span key={count} className="dot-count" initial={{ scale: 0, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }}>{count}</motion.span>}
                </AnimatePresence>
              </button>
            </Magnetic>
          </div>
        </div>
      </motion.header>
      <AnimatePresence>
        {menu && (
          <motion.div className="mobile-menu" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: EASE }}>
            {NAV.map((i, k) => (
              <motion.button key={i.label} onClick={() => go(i)} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + k * 0.06, duration: 0.7, ease: EASE }}>
                <small>0{k + 1}</small>{i.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ───────── Cart drawer ───────── */
export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, subtotal, count } = useStore()
  const nav = useNavigate()
  const free = 60
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="scrim" onClick={() => setCartOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" role="dialog" aria-label="Your bag" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.75, ease: EASE }}>
            <div className="drawer-head">
              <h3>Your bag <sup>{count}</sup></h3>
              <button onClick={() => setCartOpen(false)} aria-label="Close bag">{Icon.close}</button>
            </div>
            <div className="ship-meter">
              <p>{subtotal >= free ? 'You have unlocked complimentary shipping.' : <>You are <b>{money(free - subtotal)}</b> away from complimentary shipping.</>}</p>
              <i><motion.b animate={{ scaleX: Math.min(1, subtotal / free) }} transition={{ duration: 0.8, ease: EASE }} /></i>
            </div>
            <div className="drawer-body" data-lenis-prevent>
              {cart.length === 0 && (
                <div className="empty">
                  <p className="display-sm">Your bag is <em>empty</em>.</p>
                  <p>Begin with the cream everyone keeps reordering.</p>
                  <Btn to="/product/cloud-peptide-cream" onClick={() => setCartOpen(false)}>Discover the icon</Btn>
                </div>
              )}
              <AnimatePresence initial={false}>
                {cart.map((l, i) => {
                  const p = getProduct(l.id)!
                  return (
                    <motion.div layout key={l.id} className="line" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.2 + i * 0.05, ease: EASE, duration: 0.6 } }} exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0, paddingBottom: 0 }}>
                      <img src={img(p.img)} alt="" />
                      <div>
                        <Link to={`/product/${p.id}`} onClick={() => setCartOpen(false)}>{p.name}</Link>
                        <small>{l.shade ?? p.kind} · {p.size}</small>
                        <div className="qty">
                          <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease">{Icon.minus}</button>
                          <span>{l.qty}</span>
                          <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase">{Icon.plus}</button>
                        </div>
                      </div>
                      <div className="line-end">
                        <b>{money(p.price * l.qty)}</b>
                        <button onClick={() => setQty(l.id, 0)}>Remove</button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
            {cart.length > 0 && (
              <div className="drawer-foot">
                <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
                <p className="muted">Taxes and shipping calculated at checkout. Two samples added free.</p>
                <Btn className="wide" onClick={() => { setCartOpen(false); nav('/checkout') }}>Checkout</Btn>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

/* ───────── Quick view: rises in ───────── */
export function QuickView() {
  const { quick, setQuick, add } = useStore()
  const [shade, setShade] = useState<string | undefined>()
  useEffect(() => setShade(quick?.shades?.[0].name), [quick])
  return (
    <AnimatePresence>
      {quick && (
        <motion.div className="modal-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuick(null)}>
          <motion.div className="quick" role="dialog" aria-label={quick.name} onClick={(e) => e.stopPropagation()} initial={{ y: 120, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            <div className="quick-img"><img src={img(quick.img)} alt={quick.name} /></div>
            <div className="quick-info" data-lenis-prevent>
              <button className="x" onClick={() => setQuick(null)} aria-label="Close">{Icon.close}</button>
              <p className="eyebrow">{quick.category} · {quick.kind}</p>
              <h3 className="display-sm">{quick.name}</h3>
              <div className="rating"><Stars value={quick.rating} /> <span>{quick.rating} · {quick.reviews.toLocaleString()} reviews</span></div>
              <p className="price-lg">{money(quick.price)} {quick.compareAt && <s>{money(quick.compareAt)}</s>}</p>
              <p>{quick.description}</p>
              {quick.shades && <Shades shades={quick.shades} value={shade} onChange={setShade} />}
              <div className="quick-actions">
                <Btn onClick={() => add(quick.id, 1, shade)}>Add to bag</Btn>
                <Link className="text-link" to={`/product/${quick.id}`} onClick={() => setQuick(null)}>Full details</Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Shades({ shades, value, onChange }: { shades: NonNullable<Product['shades']>; value?: string; onChange: (s: string) => void }) {
  return (
    <div className="shades">
      <p>Shade — <b>{value}</b></p>
      <div>
        {shades.map((s) => (
          <button key={s.name} style={{ background: s.hex }} className={value === s.name ? 'on' : ''} onClick={() => onChange(s.name)} aria-label={s.name} aria-pressed={value === s.name} />
        ))}
      </div>
    </div>
  )
}

/* ───────── Search: drops in ───────── */
export function SearchPanel() {
  const { searchOpen, setSearchOpen } = useStore()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  useEffect(() => { if (searchOpen) setTimeout(() => input.current?.focus(), 300); else setQ('') }, [searchOpen])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [setSearchOpen])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? products.filter((p) => `${p.name} ${p.kind} ${p.category} ${p.notes.join(' ')}`.toLowerCase().includes(s)) : products.filter((p) => p.bestseller).slice(0, 4)
  }, [q])
  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          <motion.div className="scrim" onClick={() => setSearchOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div className="search" role="dialog" aria-label="Search" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.7, ease: EASE }}>
            <div className="wrap">
              <div className="search-bar">
                {Icon.search}
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search serums, lipstick, rose…" aria-label="Search products" />
                <button onClick={() => setSearchOpen(false)} aria-label="Close search">{Icon.close}</button>
              </div>
              <p className="eyebrow">{q ? `${results.length} results` : 'Most loved right now'}</p>
              <div className="search-results">
                {results.map((p, i) => (
                  <motion.button key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04, ease: EASE, duration: 0.6 }} onClick={() => { setSearchOpen(false); nav(`/product/${p.id}`) }}>
                    <img src={img(p.img)} alt="" />
                    <span><b>{p.name}</b><small>{p.kind} · {money(p.price)}</small></span>
                  </motion.button>
                ))}
                {results.length === 0 && <p className="muted">Nothing found for “{q}”. Try “cream” or “lip”.</p>}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ───────── Footer ───────── */
export function Footer() {
  const cols = [
    { h: 'Shop', l: ['Skincare', 'Makeup', 'Fragrance', 'Body', 'Gift sets'] },
    { h: 'House', l: ['Our story', 'Studios', 'Artists', 'Journal', 'Careers'] },
    { h: 'Care', l: ['Shipping', 'Returns', 'Refill programme', 'Contact', 'FAQ'] },
  ]
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <div className="footer-intro">
          <p className="display-sm">Beauty, composed<br /><em>like a ritual.</em></p>
          <p className="muted">Studios in Paris, Lisbon, Copenhagen and New York. Formulated in France, shipped worldwide.</p>
          <div className="footer-contact">
            <a href={`mailto:${CONTACT.email}`}><span>Email</span>{CONTACT.email}</a>
            <a href={CONTACT.phoneHref}><span>Call</span>{CONTACT.phone}</a>
          </div>
          <div className="socials">{['Instagram', 'TikTok', 'Pinterest', 'YouTube'].map((s) => <a key={s} href="#" onClick={(e) => e.preventDefault()}><Scramble text={s} /></a>)}</div>
        </div>
        {cols.map((c) => (
          <div key={c.h} className="footer-col">
            <p className="eyebrow">{c.h}</p>
            {c.l.map((l) => (l === 'Contact'
              ? <a key={l} href={`mailto:${CONTACT.email}`}>{l}</a>
              : <Link key={l} to={c.h === 'Shop' ? '/shop' : '/'}>{l}</Link>))}
          </div>
        ))}
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 {BRAND} Beauty. Demo storefront — all products, prices and reviews are placeholders.</span>
        <span>Privacy · Terms · Accessibility</span>
      </div>
    </footer>
  )
}

/** Each page fades and rises in. */
export function Page({ children }: { children: React.ReactNode }) {
  // start each new page at the top (or at a requested section) — happens while the curtain covers the screen
  useEffect(() => {
    const target = scroller.pending
    scroller.pending = undefined
    scroller.lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0)
    if (target) requestAnimationFrame(() => jumpToId(target))
  }, [])
  return (
    <motion.main
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 } }}
      // the old page holds still for exactly as long as the curtain takes to cover it
      // (0.99 rather than 1, so there is a real value to animate and the exit actually waits)
      exit={{ opacity: 0.99, transition: { duration: CURTAIN_COVER, ease: 'linear' } }}
    >
      {children}
    </motion.main>
  )
}

/* ───────── Route curtain: maroon panel sweeps up, shows the destination, then lifts away ───────── */
export const CURTAIN_COVER = 0.6
const CURTAIN_TOTAL = 1.8 // includes a short hold so the destination name can be read
const routeLabel = (path: string) => {
  if (path === '/') return 'Home'
  if (path.startsWith('/shop')) return 'The Collection'
  if (path.startsWith('/checkout')) return 'Checkout'
  if (path.startsWith('/product/')) return getProduct(path.split('/')[2])?.name ?? 'The Collection'
  return BRAND
}
/* Sparkle burst: a ring of gold four-point stars bursts out from the logo and twinkles away.
   Positions are randomised per curtain run (seeded by its key) so each transition feels fresh. */
const SPARK = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z'
function SparkleBurst({ seed, delay }: { seed: number; delay: number }) {
  const sparks = useMemo(() => {
    let s = seed % 2147483647 || 1
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    return Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2 + rnd() * 0.4
      const d = 0.75 + rnd() * 0.75 // distance, as a multiple of the logo's half-width
      return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.62, size: 7 + rnd() * 13, rot: rnd() * 180 - 90, dl: delay + rnd() * 0.22, gold: rnd() > 0.35, dur: 0.85 + rnd() * 0.45 }
    })
  }, [seed, delay])
  return (
    <span className="route-burst" aria-hidden>
      {sparks.map((p, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          className={p.gold ? 'gold' : 'cream'}
          style={{ width: p.size, height: p.size }}
          initial={{ opacity: 0, scale: 0, x: '-50%', y: '-50%', left: '50%', top: '50%', rotate: 0 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0, 1.15, 0.9, 0], left: `${50 + p.x * 50}%`, top: `${50 + p.y * 100}%`, rotate: p.rot }}
          transition={{ duration: p.dur, delay: p.dl, ease: EASE, times: [0, 0.25, 0.65, 1] }}
        >
          <path d={SPARK} />
        </motion.svg>
      ))}
    </span>
  )
}

/* in-page jumps (e.g. "Find your ritual") ask the curtain to play, then act once the screen is covered */
const curtainBus = new EventTarget()
export function playCurtain(label: string, onCovered: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { onCovered(); return }
  curtainBus.dispatchEvent(new CustomEvent('play', { detail: { label, onCovered } }))
}
export function RouteCurtain() {
  const loc = useLocation()
  const first = useRef(true)
  const [run, setRun] = useState<{ key: number; label: string } | null>(null)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    // heading to a section of the home page? name the section instead of "Home"
    const section = NAV.find((n) => n.id && n.id === scroller.pending)
    setRun({ key: Date.now(), label: section ? sectionLabel(section.label) : routeLabel(loc.pathname) })
  }, [loc.pathname])
  useEffect(() => {
    const onPlay = (e: Event) => {
      const { label, onCovered } = (e as CustomEvent<{ label: string; onCovered: () => void }>).detail
      setRun({ key: Date.now(), label })
      setTimeout(onCovered, CURTAIN_COVER * 1000 + 60)
    }
    curtainBus.addEventListener('play', onPlay)
    return () => curtainBus.removeEventListener('play', onPlay)
  }, [])
  const cover = CURTAIN_COVER / CURTAIN_TOTAL
  return (
    <AnimatePresence>
      {run && (
        <motion.div
          key={run.key}
          className="route-curtain"
          aria-hidden
          initial={{ y: '105%' }}
          animate={{ y: ['105%', '0%', '0%', '-105%'] }}
          transition={{ duration: CURTAIN_TOTAL, times: [0, cover, cover + 0.2, 1], ease: [[0.76, 0, 0.24, 1], 'linear', [0.76, 0, 0.24, 1]] }}
          onAnimationComplete={() => setRun(null)}
        >
          <motion.div className="route-curtain-inner" initial={{ opacity: 0, y: 24 }} animate={{ opacity: [0, 1, 1, 0], y: [24, 0, 0, -24] }} transition={{ duration: CURTAIN_TOTAL, times: [0.1, cover - 0.06, cover + 0.24, 0.86] }}>
            <span className="route-brand-wrap">
              <span className="route-brand">{BRAND}</span>
              <SparkleBurst seed={run.key} delay={CURTAIN_COVER * 0.9} />
            </span>
            <i />
            <span className="route-label">{run.label}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
