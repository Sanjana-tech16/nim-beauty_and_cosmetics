import { useEffect, useRef } from 'react'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ───────── Realistic falling rose petals ─────────
   Petals are painted once into small sprites (soft gradient, translucent edge, faint veins, a highlight
   along the curl), then animated on a canvas with simple physics: gravity to a terminal velocity,
   side-to-side flutter and a 3D tumble — the petal narrows and darkens as it turns edge-on to the light. */

const PALETTES = [
  ['#f9d9df', '#f1b7c4', '#d98aa0'], // blush
  ['#fbe1d8', '#f3c0ae', '#de9a83'], // peach
  ['#f6cfdc', '#e9a3b9', '#c97795'], // rose
  ['#fdebe6', '#f6d2c9', '#e7aea3'], // pale
]

function petalPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // a rose petal: narrow at the base, broad rounded shoulders, a soft dip at the top edge
  ctx.beginPath()
  ctx.moveTo(w * 0.5, h)
  ctx.bezierCurveTo(w * 0.12, h * 0.82, -w * 0.02, h * 0.42, w * 0.12, h * 0.16)
  ctx.bezierCurveTo(w * 0.24, -h * 0.02, w * 0.42, h * 0.02, w * 0.5, h * 0.1)
  ctx.bezierCurveTo(w * 0.58, h * 0.02, w * 0.76, -h * 0.02, w * 0.88, h * 0.16)
  ctx.bezierCurveTo(w * 1.02, h * 0.42, w * 0.88, h * 0.82, w * 0.5, h)
  ctx.closePath()
}

function makeSprite(pal: string[], seed: number) {
  const w = 64, h = 76, pad = 8
  const c = document.createElement('canvas')
  c.width = w + pad * 2; c.height = h + pad * 2
  const x = c.getContext('2d')!
  x.translate(pad, pad)
  // body: light at the outer edge, deeper towards the base where the petal joined the flower
  const g = x.createRadialGradient(w * 0.5, h * 0.25, 2, w * 0.5, h * 0.62, h * 0.85)
  g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, pal[2])
  petalPath(x, w, h); x.fillStyle = g; x.fill()
  x.save(); petalPath(x, w, h); x.clip()
  // translucent glow along the rim
  const rim = x.createRadialGradient(w * 0.5, h * 0.55, h * 0.25, w * 0.5, h * 0.55, h * 0.62)
  rim.addColorStop(0, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(255,248,246,0.55)')
  x.fillStyle = rim; x.fillRect(0, 0, w, h)
  // fine veins fanning out from the base
  x.strokeStyle = 'rgba(190, 95, 120, 0.16)'; x.lineWidth = 0.7
  for (let i = -3; i <= 3; i++) {
    x.beginPath(); x.moveTo(w * 0.5, h * 0.97)
    x.quadraticCurveTo(w * (0.5 + i * 0.05), h * 0.5, w * (0.5 + i * 0.11 + Math.sin(seed + i) * 0.02), h * 0.12)
    x.stroke()
  }
  // soft highlight where the petal curls toward the light
  const hl = x.createLinearGradient(0, 0, w, h)
  hl.addColorStop(0.15, 'rgba(255,255,255,0.45)'); hl.addColorStop(0.45, 'rgba(255,255,255,0)')
  x.fillStyle = hl; x.fillRect(0, 0, w, h)
  // base crease
  const base = x.createRadialGradient(w * 0.5, h, 0, w * 0.5, h, h * 0.3)
  base.addColorStop(0, 'rgba(150, 60, 85, 0.35)'); base.addColorStop(1, 'rgba(150, 60, 85, 0)')
  x.fillStyle = base; x.fillRect(0, 0, w, h)
  x.restore()
  return c
}

interface Petal { x: number; y: number; vy: number; size: number; spin: number; vspin: number; tilt: number; vtilt: number; sway: number; vsway: number; sprite: number; depth: number }

export function RealPetals({ count = 18, className = '' }: { count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (calm()) return
    const c = ref.current!, ctx = c.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    let W = 0, H = 0, raf = 0, on = false, last = performance.now()
    const resize = () => { W = c.offsetWidth; H = c.offsetHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()
    const sprites = PALETTES.flatMap((p, i) => [makeSprite(p, i), makeSprite(p, i + 7)])
    const n = innerWidth < 600 ? Math.ceil(count * 0.55) : count
    const spawn = (p: Partial<Petal> = {}): Petal => {
      const depth = 0.55 + Math.random() * 0.45 // nearer petals are larger, faster and sharper
      return {
        x: Math.random() * W, y: -40 - Math.random() * H * 0.3,
        vy: 0, size: (22 + Math.random() * 20) * depth,
        spin: Math.random() * Math.PI * 2, vspin: (Math.random() - 0.5) * 1.4,
        tilt: Math.random() * Math.PI * 2, vtilt: 1.2 + Math.random() * 2.2,
        sway: Math.random() * Math.PI * 2, vsway: 0.6 + Math.random() * 0.9,
        sprite: (Math.random() * sprites.length) | 0, depth, ...p,
      }
    }
    const petals = Array.from({ length: n }, () => spawn({ y: Math.random() * H }))
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      ctx.clearRect(0, 0, W, H)
      for (const p of petals) {
        // gravity to a slow terminal velocity; air resistance rises when the petal lies flat
        const flat = Math.abs(Math.cos(p.tilt))
        const terminal = (34 + 30 * p.depth) * (1.15 - flat * 0.45)
        p.vy += (terminal - p.vy) * dt * 1.6
        p.y += p.vy * dt
        p.sway += p.vsway * dt
        p.x += Math.sin(p.sway) * 34 * p.depth * dt + 6 * dt // flutter + a light breeze
        p.spin += p.vspin * dt
        p.tilt += p.vtilt * dt
        if (p.y > H + 50 || p.x > W + 60) Object.assign(p, spawn())
        const sq = Math.cos(p.tilt) // 3D tumble: width shrinks as the petal turns edge-on
        const s = sprites[p.sprite]
        const h = p.size * 1.2, w = p.size
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.spin)
        ctx.scale(Math.max(0.08, Math.abs(sq)), 1)
        ctx.globalAlpha = (0.72 + 0.28 * p.depth) * (0.8 + 0.2 * Math.abs(sq))
        if (p.depth < 0.7) ctx.filter = 'blur(1.2px)' // far petals sit slightly out of focus
        ctx.drawImage(s, -w / 2, -h / 2, w, h)
        ctx.filter = 'none'
        // the underside is darker as the petal flips over
        if (sq < 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(120, 40, 70, ${0.18 * -sq})`; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalCompositeOperation = 'source-over' }
        ctx.restore()
      }
      if (on) raf = requestAnimationFrame(frame)
    }
    // only animate while on screen
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      cancelAnimationFrame(raf)
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame) }
    })
    io.observe(c)
    const ro = new ResizeObserver(resize); ro.observe(c)
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [count])
  return <canvas ref={ref} className={`real-petals ${className}`} aria-hidden />
}
