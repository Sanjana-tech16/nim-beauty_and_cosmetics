import { StrictMode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'motion/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '@fontsource-variable/jost'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './styles.css'
import { scroller, StoreProvider } from './store'
import { CartDrawer, Footer, Navbar, Preloader, QuickView, RouteCurtain, ScrollProgress, SearchPanel } from './shell'
import { CursorFX } from './effects'
import { BookingPanel } from './booking'
import Home from './pages/Home'
import { Checkout, ProductPage, Shop } from './pages/Store'

function App() {
  const [ready, setReady] = useState(false)
  const [preGone, setPreGone] = useState(false)
  const lift = useCallback(() => setReady(true), [])
  const loc = useLocation()

  // One Lenis instance for the whole site.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    scroller.lenis = lenis
    let raf = 0
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy(); scroller.lenis = null }
  }, [])
  useEffect(() => { if (ready) scroller.lenis?.start(); else scroller.lenis?.stop() }, [ready])

  return (
    <MotionConfig reducedMotion="user">
      {!preGone && <Preloader onLift={lift} onDone={() => setPreGone(true)} />}
      <ScrollProgress />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={loc} key={loc.pathname}>
          <Route path="/" element={<Home ready={ready} />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<Home ready={ready} />} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <QuickView />
      <SearchPanel />
      <BookingPanel />
      <RouteCurtain />
      <CursorFX />
    </MotionConfig>
  )
}

// Reuse one React root: if this file is hot-reloaded during development, creating a second
// root on the same element makes the two fight over the DOM and the page freezes.
const w = window as unknown as { __lumeRoot?: ReturnType<typeof createRoot> }
w.__lumeRoot ??= createRoot(document.getElementById('root')!)
w.__lumeRoot.render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
