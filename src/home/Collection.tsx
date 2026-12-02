import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from 'motion/react'
import { categories, img, products } from '../data'
import { ProductCard } from '../ProductCard'
import { Btn, EASE, Reveal, ScrollText, SectionHead } from '../ui'
import { RealPetals } from '../effects'

export function Manifesto() {
  return (
    <section className="section manifesto wrap" id="manifesto">
      <RealPetals count={12} />
      <Reveal><p className="eyebrow center">Our philosophy</p></Reveal>
      <ScrollText
        className="manifesto-text"
        text="We believe beauty should feel like a quiet moment, not a list of steps. So we make fewer things, slowly and beautifully: textures that melt, colours that look like skin, and glass you keep for years. Wear it softly. Wear it daily. Let it become yours."
      />
      <Reveal className="manifesto-sign"><span>— Aditi Krishnan, founder</span></Reveal>
    </section>
  )
}

/** Editorial category story: a large photograph with a slow parallax drift, and a magazine-style
 *  caption set beneath it (number, title, line, link). */
function CategoryStory({ c, i }: { c: (typeof categories)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  return (
    <Link ref={ref} to={`/shop?c=${c.name}`} className={`ed-cat ed-cat-${i + 1}`}>
      <figure className="ed-media">
        <motion.span className="ed-img" style={{ y }}><img src={img(c.img)} alt={c.name} loading="lazy" /></motion.span>
      </figure>
      <figcaption className="ed-caption">
        <span className="ed-n">0{i + 1}</span>
        <span className="ed-text">
          <h3>{c.name}</h3>
          <p>{c.line}</p>
        </span>
        <span className="ed-link">Shop {c.count} products <b>→</b></span>
      </figcaption>
    </Link>
  )
}

export function Categories() {
  return (
    <section className="section" id="categories">
      <div className="wrap">
        <SectionHead eyebrow="Shop by category" title="Four ways *to* bloom" text="From the first cleanse to the last mist of fragrance — everything in the house, edited down to what you will actually love." />
        {/* two independent columns: wide landscapes on the left, offset portraits on the right */}
        <div className="ed-grid">
          {[[0, 2], [1, 3]].map((col, ci) => (
            <div key={ci} className={`ed-col ed-col-${ci + 1}`}>
              {col.map((i) => (
                <Reveal key={categories[i].name} delay={ci * 0.12} className={`ed-cell ed-cell-${i + 1}`}>
                  <CategoryStory c={categories[i]} i={i} />
                </Reveal>
              ))}
            </div>
          ))}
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
