import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from 'motion/react'
import { categories, img, perks, products } from '../data'
import { ProductCard } from '../ProductCard'
import { Btn, Curtain, EASE, Reveal, ScrollText, SectionHead, Tilt } from '../ui'
import { Petals } from '../effects'

export function Manifesto() {
  return (
    <section className="section manifesto wrap" id="manifesto">
      <Petals count={18} />
      <Reveal><p className="eyebrow center">Our philosophy</p></Reveal>
      <ScrollText
        className="manifesto-text"
        text="We believe beauty should feel like a quiet moment, not a list of steps. So we make fewer things, slowly and beautifully: textures that melt, colours that look like skin, and glass you keep for years. Wear it softly. Wear it daily. Let it become yours."
      />
      <Reveal className="manifesto-sign"><span>— Aditi Krishnan, founder</span></Reveal>
    </section>
  )
}

/** Category card: scroll-parallax photo, sweeping gold border, rotating "Explore" seal,
 *  and the category's own product thumbnails rising in on hover. */
function CategoryCard({ c, i }: { c: (typeof categories)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%'])
  const items = products.filter((p) => p.category === c.name).slice(0, 3)
  return (
    <Link ref={ref} to={`/shop?c=${c.name}`} className="cat-link" data-cursor="Shop">
      <Tilt className="cat-card">
        <motion.span className="cat-img" style={{ y }}><img src={img(c.img)} alt="" loading="lazy" /></motion.span>
        <span className="cat-ring" aria-hidden />
        <span className="cat-sweep" aria-hidden />
        <span className="cat-seal" aria-hidden>
          <svg viewBox="0 0 100 100"><defs><path id={`cat-circ-${i}`} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" /></defs><text><textPath href={`#cat-circ-${i}`}>explore · {c.name} · explore · </textPath></text></svg>
          <i>→</i>
        </span>
        <div className="cat-meta">
          <span className="cat-n">0{i + 1} <em>/ 04</em></span>
          <h3>{c.name}</h3>
          <p>{c.line}</p>
          <span className="cat-thumbs">{items.map((p) => <img key={p.id} src={img(p.img)} alt="" loading="lazy" />)}</span>
          <span className="cat-count">{c.count} products <b>→</b></span>
        </div>
      </Tilt>
    </Link>
  )
}

export function Categories() {
  return (
    <section className="section" id="categories">
      <div className="wrap">
        <SectionHead eyebrow="Shop by category" title="Four ways *to* bloom" text="From the first cleanse to the last mist of fragrance — everything in the house, edited down to what you will actually love." />
        <div className="cat-grid">
          {categories.map((c, i) => (
            <Curtain key={c.name} delay={i * 0.1}>
              <CategoryCard c={c} i={i} />
            </Curtain>
          ))}
        </div>
      </div>
      <div className="marquee" aria-label="Perks">
        <div className="marquee-track">
          {[...perks, ...perks].map((p, i) => <span key={i}>{p}<i>✦</i></span>)}
        </div>
      </div>
    </section>
  )
}

/* ───────── Bestsellers backdrop: lattice + drifting light ───────── */
function BestsellersDecor() {
  return (
    <div className="bs-decor" aria-hidden>
      <span className="bs-lattice" />
      <span className="bs-orb bs-orb-a" />
      <span className="bs-orb bs-orb-b" />
    </div>
  )
}

const TABS = ['All', 'Skincare', 'Makeup', 'Fragrance', 'Sets'] as const
export function Bestsellers() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All')
  const list = useMemo(() => products.filter((p) => p.bestseller && (tab === 'All' || p.category === tab)).concat(tab === 'All' ? [] : products.filter((p) => !p.bestseller && p.category === tab)).slice(0, 12), [tab])
  return (
    <section className="section" id="bestsellers">
      <BestsellersDecor />
      <div className="wrap">
        <SectionHead eyebrow="Most loved" title="The *bestsellers*">
          <LayoutGroup id="tabs">
            <div className="tabs" role="tablist">
              {TABS.map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                  {tab === t && <motion.i layoutId="tab-pill" transition={{ duration: 0.6, ease: EASE }} />}
                  <span>{t}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </SectionHead>
        <motion.div layout className="pgrid">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </AnimatePresence>
        </motion.div>
        <div className="center-cta"><Btn variant="ghost" to="/shop">View all products</Btn></div>
      </div>
    </section>
  )
}
