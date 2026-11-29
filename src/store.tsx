import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type Lenis from 'lenis'
import { getProduct, type Product } from './data'

/** Shared handle to the single Lenis instance (created in App). */
export const scroller: { lenis: Lenis | null; pending?: string } = { lenis: null }
export const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  if (scroller.lenis) scroller.lenis.scrollTo(el, { offset: -20, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/** Jump straight to a section (used while the curtain hides the screen). */
export const jumpToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  // re-measure first: after a page change the scroller may still hold the previous page's height
  if (scroller.lenis) { scroller.lenis.resize(); scroller.lenis.scrollTo(el, { offset: -20, immediate: true, force: true }) }
  else el.scrollIntoView()
}

export interface Line { id: string; qty: number; shade?: string }
interface Store {
  cart: Line[]
  count: number
  subtotal: number
  wishlist: string[]
  add: (id: string, qty?: number, shade?: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
  toggleWish: (id: string) => void
  cartOpen: boolean
  setCartOpen: (v: boolean) => void
  searchOpen: boolean
  setSearchOpen: (v: boolean) => void
  quick: Product | null
  setQuick: (p: Product | null) => void
  /** booking panel: null = closed, '' = open with no studio chosen, otherwise the pre-selected studio */
  booking: string | null
  setBooking: (studio: string | null) => void
}
const Ctx = createContext<Store | null>(null)
export const useStore = () => useContext(Ctx)!

const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || '') as T } catch { return fallback }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Line[]>(() => load<Line[]>('lume-cart', []).filter((l) => getProduct(l.id)))
  const [wishlist, setWishlist] = useState<string[]>(() => load('lume-wish', []))
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [quick, setQuick] = useState<Product | null>(null)
  const [booking, setBooking] = useState<string | null>(null)

  useEffect(() => { try { localStorage.setItem('lume-cart', JSON.stringify(cart)) } catch { /* private mode */ } }, [cart])
  useEffect(() => { try { localStorage.setItem('lume-wish', JSON.stringify(wishlist)) } catch { /* private mode */ } }, [wishlist])

  // Lock page scroll while any overlay is open.
  const locked = cartOpen || searchOpen || !!quick || booking !== null
  useEffect(() => {
    if (locked) scroller.lenis?.stop(); else scroller.lenis?.start()
    document.documentElement.classList.toggle('locked', locked)
  }, [locked])

  const add = useCallback((id: string, qty = 1, shade?: string) => {
    setCart((c) => (c.some((l) => l.id === id) ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + qty, shade: shade ?? l.shade } : l)) : [...c, { id, qty, shade }]))
    setQuick(null)
    setCartOpen(true)
  }, [])
  const setQty = useCallback((id: string, qty: number) => setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l)))), [])
  const clear = useCallback(() => setCart([]), [])
  const toggleWish = useCallback((id: string) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), [])

  const value = useMemo<Store>(() => ({
    cart, wishlist, add, setQty, clear, toggleWish, cartOpen, setCartOpen, searchOpen, setSearchOpen, quick, setQuick, booking, setBooking,
    count: cart.reduce((n, l) => n + l.qty, 0),
    subtotal: cart.reduce((n, l) => n + l.qty * (getProduct(l.id)?.price ?? 0), 0),
  }), [cart, wishlist, add, setQty, clear, toggleWish, cartOpen, searchOpen, quick, booking])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
