import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { getProduct, img, money, products, testimonials, type Category } from '../data'
import { ProductCard } from '../ProductCard'
import { Page, Shades } from '../shell'
import { useStore } from '../store'
import { Btn, EASE, Icon, Reveal, Split, Stars } from '../ui'

/* ───────── Shop ───────── */
const CATS: ('All' | Category)[] = ['All', 'Skincare', 'Makeup', 'Fragrance', 'Body', 'Sets']
const SORTS = { featured: 'Featured', low: 'Price: low to high', high: 'Price: high to low', rating: 'Top rated' } as const

export function Shop() {
  const [params, setParams] = useSearchParams()
  const { wishlist } = useStore()
  const cat = (params.get('c') as Category | null) ?? 'All'
  const wishOnly = params.get('wish') === '1'
  const [sort, setSort] = useState<keyof typeof SORTS>('featured')
  const list = useMemo(() => {
    let l = products.filter((p) => (cat === 'All' || p.category === cat) && (!wishOnly || wishlist.includes(p.id)))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating)
    return l
  }, [cat, sort, wishOnly, wishlist])
  return (
    <Page>
      <section className="shop-hero">
        <img src={img('t-silk')} alt="" />
        <div className="wrap">
          <p className="eyebrow">{wishOnly ? 'Saved for later' : 'The collection'}</p>
          <Split as="h1" text={wishOnly ? 'Your *wishlist*' : cat === 'All' ? 'Shop *all* LUMÈ' : `Shop *${cat}*`} className="display-xl" />
          <p className="lede">{list.length} products · complimentary samples with every order</p>
        </div>
      </section>
      <section className="shop-body"><div className="wrap">
        <div className="shop-bar">
          <LayoutGroup id="shop-tabs">
            <div className="tabs" role="tablist">
              {CATS.map((c) => (
                <button key={c} role="tab" aria-selected={cat === c && !wishOnly} className={cat === c && !wishOnly ? 'on' : ''} onClick={() => setParams(c === 'All' ? {} : { c })}>
                  {cat === c && !wishOnly && <motion.i layoutId="shop-pill" transition={{ duration: 0.6, ease: EASE }} />}
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <label className="sort">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
        <motion.div layout className="pgrid">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </AnimatePresence>
        </motion.div>
        {list.length === 0 && <div className="empty center"><p className="display-sm">Nothing saved <em>yet</em>.</p><Btn to="/shop">Browse the collection</Btn></div>}
      </div></section>
    </Page>
  )
}

/* ───────── Product page ───────── */
function Zoom({ src, alt }: { src: string; alt: string }) {
  const [o, setO] = useState<{ x: number; y: number } | null>(null)
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setO({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }
  return (
    <div className="zoom" onMouseMove={move} onMouseLeave={() => setO(null)}>
      <AnimatePresence mode="wait">
        <motion.img key={src} src={src} alt={alt} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: o ? 1.8 : 1 }} exit={{ opacity: 0 }} style={{ transformOrigin: o ? `${o.x}% ${o.y}%` : 'center' }} transition={{ duration: o ? 0.35 : 0.7, ease: EASE }} />
      </AnimatePresence>
      <span className="zoom-hint glass">{Icon.search} Hover to zoom</span>
    </div>
  )
}

export function ProductPage() {
  const { id } = useParams()
  const p = getProduct(id)
  const { add, wishlist, toggleWish } = useStore()
  const [shot, setShot] = useState(0)
  const [qty, setQty] = useState(1)
  const [shade, setShade] = useState<string | undefined>()
  const [tab, setTab] = useState(0)
  useEffect(() => { setShot(0); setQty(1); setShade(p?.shades?.[0].name); setTab(0); window.scrollTo(0, 0) }, [p])
  if (!p) return <Page><div className="wrap empty center pad-top"><p className="display-sm">Product not <em>found</em>.</p><Btn to="/shop">Back to shop</Btn></div></Page>
  const shots = [p.img, p.img2, 't-cream']
  const related = products.filter((x) => x.id !== p.id && (x.category === p.category || x.bestseller)).slice(0, 4)
  const tabs = [
    { t: 'Details', c: <p>{p.description}</p> },
    { t: 'Key ingredients', c: <ul className="notes">{p.notes.map((n) => <li key={n}>{n}</li>)}</ul> },
    { t: 'How to use', c: <p>{p.howTo}</p> },
  ]
  return (
    <Page>
      <section className="wrap pdp">
        <nav className="crumbs"><Link to="/">Home</Link> / <Link to={`/shop?c=${p.category}`}>{p.category}</Link> / <span>{p.name}</span></nav>
        <div className="pdp-grid">
          <div className="pdp-gallery">
            <Zoom src={img(shots[shot])} alt={p.name} />
            <div className="thumbs">
              {shots.map((s, i) => <button key={s} className={shot === i ? 'on' : ''} onClick={() => setShot(i)} aria-label={`Image ${i + 1}`}><img src={img(s)} alt="" /></button>)}
            </div>
          </div>
          <div className="pdp-info">
            {p.badge && <span className="badge static">{p.badge}</span>}
            <p className="eyebrow">{p.category} · {p.kind} · {p.size}</p>
            <Split as="h1" text={p.name} className="display" />
            <div className="rating"><Stars value={p.rating} /><span>{p.rating} · {p.reviews.toLocaleString()} reviews</span></div>
            <p className="price-lg">{money(p.price)}{p.compareAt && <s>{money(p.compareAt)}</s>}</p>
            <p className="lede">{p.short}</p>
            {p.shades && <Shades shades={p.shades} value={shade} onChange={setShade} />}
            <div className="buy">
              <div className="qty big">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">{Icon.minus}</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} aria-label="Increase">{Icon.plus}</button>
              </div>
              <Btn className="grow" onClick={() => add(p.id, qty, shade)}>{`Add to bag — ${money(p.price * qty)}`}</Btn>
              <motion.button whileTap={{ scale: 0.8 }} className={`heart static ${wishlist.includes(p.id) ? 'on' : ''}`} onClick={() => toggleWish(p.id)} aria-label="Wishlist">{Icon.heart}</motion.button>
            </div>
            <ul className="assure">
              <li>{Icon.check} Free shipping over $60</li><li>{Icon.check} 30-day returns, even opened</li><li>{Icon.check} Two samples with every order</li>
            </ul>
            <div className="ptabs">
              <div className="ptabs-head">
                {tabs.map((t, i) => <button key={t.t} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{t.t}{tab === i && <motion.i layoutId="ptab" />}</button>)}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={tab} className="ptabs-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>{tabs[tab].c}</motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
      <section className="section tone tone-blush">
        <div className="wrap">
          <header className="head"><div><p className="eyebrow">Loved by {p.reviews.toLocaleString()} customers</p><Split text="What they *say*" className="display" /></div></header>
          <div className="pdp-review-band">
            {testimonials.slice(0, 3).map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1}><figure className="tcard"><span className="stars-txt">★★★★★</span><blockquote>“{t.text}”</blockquote><figcaption><b>{t.name}</b><small>{t.where}</small></figcaption></figure></Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section tone tone-cream">
        <div className="wrap">
          <header className="head"><div><p className="eyebrow">Complete the ritual</p><Split text="You may *also* love" className="display" /></div></header>
          <div className="pgrid">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </div>
      </section>
    </Page>
  )
}

/* ───────── Checkout ───────── */
const STEPS = ['Bag', 'Details', 'Delivery', 'Payment']
function Confetti() {
  const colors = ['#5A1E33', '#E0703F', '#D9A25B', '#E9B4BE', '#F6D7C7']
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 90 }, (_, i) => {
        const a = Math.random() * Math.PI * 2, d = 200 + Math.random() * 420
        return (
          <motion.i key={i} style={{ background: colors[i % 5], width: 6 + Math.random() * 8, height: 10 + Math.random() * 10, borderRadius: i % 3 ? 2 : 99 }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * d, y: [0, Math.sin(a) * d - 160, Math.sin(a) * d + 380], opacity: [1, 1, 0], rotate: Math.random() * 720 - 360 }}
            transition={{ duration: 2.4 + Math.random(), ease: [0.15, 0.6, 0.4, 1] }} />
        )
      })}
    </div>
  )
}

export function Checkout() {
  const { cart, subtotal, setQty, clear } = useStore()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [ship, setShip] = useState<'std' | 'exp'>('std')
  const [done, setDone] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const shipping = ship === 'exp' ? 14 : subtotal >= 60 ? 0 : 6
  const tax = Math.round(subtotal * 0.08 * 100) / 100
  const total = subtotal + shipping + tax
  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const next = (e?: FormEvent) => {
    e?.preventDefault()
    if (form.current && !form.current.reportValidity()) return
    if (step < 3) go(step + 1)
    else { setDone(`LM-${Math.floor(100000 + Math.random() * 899999)}`); clear() }
  }
  if (done) return (
    <Page>
      <section className="wrap success">
        <Confetti />
        <motion.div className="success-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.2 }}>{Icon.check}</motion.div>
        <Split as="h1" text="Thank you, *truly*." className="display-xl" delay={0.3} />
        <Reveal delay={0.6}><p className="lede">Order <b>{done}</b> is confirmed. A note is on its way to your inbox, and your ritual ships within one working day.</p></Reveal>
        <Reveal delay={0.8}><div className="hero-ctas center"><Btn to="/">Back to home</Btn><Btn variant="ghost" to="/shop">Keep browsing</Btn></div></Reveal>
        <p className="footnote">Demo checkout — no payment was taken.</p>
      </section>
    </Page>
  )
  if (cart.length === 0) return (
    <Page><section className="wrap empty center pad-top"><p className="display-sm">Your bag is <em>empty</em>.</p><p className="muted">Add something lovely before checking out.</p><Btn to="/shop">Shop the collection</Btn></section></Page>
  )
  return (
    <Page>
      <section className="wrap checkout">
        <div className="steps" aria-label="Checkout steps">
          <span className="steps-line"><motion.i animate={{ scaleX: step / (STEPS.length - 1) }} transition={{ duration: 0.7, ease: EASE }} /></span>
          {STEPS.map((s, i) => (
            <button key={s} className={i <= step ? 'on' : ''} onClick={() => i < step && go(i)} disabled={i > step} aria-current={i === step}>
              <i>{i < step ? Icon.check : i + 1}</i><span>{s}</span>
            </button>
          ))}
        </div>
        <div className="checkout-grid">
          <form ref={form} className="checkout-main" onSubmit={next}>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} custom={dir} variants={{ in: (d: number) => ({ x: d * 80, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -80, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.55, ease: EASE }}>
                {step === 0 && (
                  <>
                    <h2 className="display-sm">Review your <em>bag</em></h2>
                    {cart.map((l) => { const p = getProduct(l.id)!; return (
                      <div className="line" key={l.id}>
                        <img src={img(p.img)} alt="" />
                        <div><b>{p.name}</b><small>{l.shade ?? p.kind} · {p.size}</small>
                          <div className="qty"><button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease">{Icon.minus}</button><span>{l.qty}</span><button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase">{Icon.plus}</button></div>
                        </div>
                        <div className="line-end"><b>{money(p.price * l.qty)}</b></div>
                      </div>
                    ) })}
                  </>
                )}
                {step === 1 && (
                  <>
                    <h2 className="display-sm">Your <em>details</em></h2>
                    <div className="fields">
                      <Field label="First name" name="fn" /><Field label="Last name" name="ln" />
                      <Field label="Email" name="em" type="email" wide /><Field label="Address" name="ad" wide />
                      <Field label="City" name="ci" /><Field label="Postcode" name="pc" />
                    </div>
                  </>
                )}
                {step === 2 && (
                  <>
                    <h2 className="display-sm">Choose <em>delivery</em></h2>
                    {([['std', 'Standard', '2–4 working days', subtotal >= 60 ? 'Free' : '$6'], ['exp', 'Express', 'Next working day', '$14']] as const).map(([k, t, d, pr]) => (
                      <label key={k} className={`option ${ship === k ? 'on' : ''}`}>
                        <input type="radio" name="ship" checked={ship === k} onChange={() => setShip(k)} />
                        <i /><span><b>{t}</b><small>{d}</small></span><b>{pr}</b>
                      </label>
                    ))}
                    <label className="option gift"><input type="checkbox" defaultChecked /><i className="sq" /><span><b>Gift wrap in our keepsake box</b><small>Complimentary, with a handwritten note</small></span></label>
                  </>
                )}
                {step === 3 && (
                  <>
                    <h2 className="display-sm">Secure <em>payment</em></h2>
                    <div className="card-visual"><span>LUMÈ</span><b>•••• •••• •••• 4242</b><small>DEMO CARD</small></div>
                    <div className="fields">
                      <Field label="Card number" name="cn" wide placeholder="4242 4242 4242 4242" inputMode="numeric" />
                      <Field label="Expiry" name="ex" placeholder="12 / 29" /><Field label="CVC" name="cv" placeholder="123" inputMode="numeric" />
                    </div>
                    <p className="footnote">This is a demo — no real payment is processed.</p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="checkout-nav">
              {step > 0 ? <button type="button" className="text-link" onClick={() => go(step - 1)}>← Back</button> : <button type="button" className="text-link" onClick={() => nav('/shop')}>← Continue shopping</button>}
              <Btn type="submit">{step === 3 ? `Place order · ${money(total)}` : `Continue to ${STEPS[step + 1].toLowerCase()}`}</Btn>
            </div>
          </form>
          <aside className="summary glass">
            <p className="eyebrow">Order summary</p>
            {cart.map((l) => { const p = getProduct(l.id)!; return <div key={l.id} className="sum-line"><span className="sum-img"><img src={img(p.img)} alt="" /><i>{l.qty}</i></span><span>{p.name}</span><b>{money(p.price * l.qty)}</b></div> })}
            <div className="row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="row"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
            <div className="row"><span>Est. tax</span><span>{money(tax)}</span></div>
            <div className="row total"><span>Total</span><b>{money(total)}</b></div>
          </aside>
        </div>
      </section>
    </Page>
  )
}

function Field({ label, name, type = 'text', wide, placeholder, inputMode }: { label: string; name: string; type?: string; wide?: boolean; placeholder?: string; inputMode?: 'numeric' }) {
  return (
    <label className={`field ${wide ? 'wide' : ''}`}>
      <input name={name} type={type} required placeholder={placeholder ?? ' '} inputMode={inputMode} />
      <span>{label}</span>
    </label>
  )
}
