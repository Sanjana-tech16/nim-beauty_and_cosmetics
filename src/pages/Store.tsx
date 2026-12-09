import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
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
          <Split as="h1" text={wishOnly ? 'Your *favourites*' : cat === 'All' ? 'The LUMÈ *collection*' : `The *${cat}* edit`} className="display-xl" />
          <p className="lede">{list.length} products · composed in Paris, made in small batches</p>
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
  const { wishlist, toggleWish } = useStore()
  const [shot, setShot] = useState(0)
  const [shade, setShade] = useState<string | undefined>()
  const [tab, setTab] = useState(0)
  useEffect(() => { setShot(0); setShade(p?.shades?.[0].name); setTab(0); window.scrollTo(0, 0) }, [p])
  if (!p) return <Page><div className="wrap empty center pad-top"><p className="display-sm">Product not <em>found</em>.</p><Btn to="/shop">Back to the collection</Btn></div></Page>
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
              <motion.button whileTap={{ scale: 0.96 }} className={`save-btn ${wishlist.includes(p.id) ? 'on' : ''}`} onClick={() => toggleWish(p.id)} aria-pressed={wishlist.includes(p.id)}>{Icon.heart}<span>{wishlist.includes(p.id) ? 'Saved to favourites' : 'Save to favourites'}</span></motion.button>
            </div>
            <ul className="assure">
              <li>{Icon.check} Vegan and cruelty-free</li><li>{Icon.check} Refillable glass</li><li>{Icon.check} Made in small batches in Paris</li>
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
