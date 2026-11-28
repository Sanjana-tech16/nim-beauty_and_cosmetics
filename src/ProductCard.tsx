import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { img, money, type Product } from './data'
import { useStore } from './store'
import { EASE, Icon, spot, Stars } from './ui'

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { wishlist, toggleWish, setQuick, add } = useStore()
  const wished = wishlist.includes(p.id)
  return (
    <motion.article
      layout
      className="pcard spot"
      onMouseMove={spot}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
      transition={{ duration: 0.8, ease: EASE, delay: index * 0.05, layout: { duration: 0.7, ease: EASE } }}
    >
      <Link to={`/product/${p.id}`} className="pcard-media" aria-label={p.name} data-cursor="View">
        <img src={img(p.img)} alt={p.name} loading="lazy" />
        <img src={img(p.img2)} alt="" loading="lazy" className="alt" />
        {p.badge && <span className="badge">{p.badge}</span>}
      </Link>
      <motion.button className={`heart ${wished ? 'on' : ''}`} onClick={() => toggleWish(p.id)} whileTap={{ scale: 0.7 }} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished}>
        <motion.span key={String(wished)} initial={wished ? { scale: 0.2 } : false} animate={{ scale: [null, 1.35, 1] }} transition={{ duration: 0.45, ease: EASE }}>{Icon.heart}</motion.span>
        {wished && <motion.i className="heart-burst" initial={{ scale: 0.4, opacity: 1 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.6 }} />}
      </motion.button>
      <div className="pcard-actions">
        <button onClick={() => setQuick(p)}>{Icon.eye} Quick view</button>
        <button onClick={() => add(p.id, 1, p.shades?.[0].name)}>{Icon.plus} Add</button>
      </div>
      <div className="pcard-info">
        <div>
          <p className="pcard-kind">{p.kind}</p>
          <Link to={`/product/${p.id}`} className="pcard-name">{p.name}</Link>
          <div className="rating"><Stars value={p.rating} /><span>{p.reviews.toLocaleString()}</span></div>
        </div>
        <p className="pcard-price">{money(p.price)}{p.compareAt && <s>{money(p.compareAt)}</s>}</p>
      </div>
      {p.shades && <div className="pcard-shades">{p.shades.map((s) => <i key={s.name} style={{ background: s.hex }} title={s.name} />)}</div>}
    </motion.article>
  )
}
