import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type Lenis from 'lenis'
import type { Product } from './data'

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

interface Store {
  wishlist: string[]
  toggleWish: (id: string) => void
  searchOpen: boolean
  setSearchOpen: (v: boolean) => void
  quick: Product | null
  setQuick: (p: Product | null) => void
}
const Ctx = createContext<Store | null>(null)
export const useStore = () => useContext(Ctx)!

const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || '') as T } catch { return fallback }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(() => load('lume-wish', []))
  const [searchOpen, setSearchOpen] = useState(false)
  const [quick, setQuick] = useState<Product | null>(null)

  useEffect(() => { try { localStorage.setItem('lume-wish', JSON.stringify(wishlist)) } catch { /* private mode */ } }, [wishlist])

  // Lock page scroll while any overlay is open.
  const locked = searchOpen || !!quick
  useEffect(() => {
    if (locked) scroller.lenis?.stop(); else scroller.lenis?.start()
    document.documentElement.classList.toggle('locked', locked)
  }, [locked])

  const toggleWish = useCallback((id: string) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), [])

  const value = useMemo<Store>(() => ({ wishlist, toggleWish, searchOpen, setSearchOpen, quick, setQuick }), [wishlist, toggleWish, searchOpen, quick])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
