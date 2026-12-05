import { useEffect, useRef } from 'react'

/* ───────── Rose bloom: a procedurally drawn rose that opens from bud to full flower ─────────
   Plays like a short film (≈5.5s) every time `play` changes, then breathes gently.
   Drawn on one canvas; petals are arranged in five rings that open outer-first. */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// outer → inner
const RINGS = [
  { n: 7, len: 0.98, wf: 0.66, delay: 0.1, base: ['#b9566f', '#ec9fb0', '#fde3e6'] },
  { n: 6, len: 0.82, wf: 0.64, delay: 0.24, base: ['#b04f69', '#e8939f', '#fbd8dc'] },
  { n: 5, len: 0.64, wf: 0.62, delay: 0.38, base: ['#a3465f', '#e2879a', '#f8cdd4'] },
  { n: 4, len: 0.46, wf: 0.6, delay: 0.52, base: ['#943d55', '#d9798e', '#f4bfc9'] },
  { n: 3, len: 0.3, wf: 0.58, delay: 0.64, base: ['#7f3047', '#c9677d', '#eeb0bd'] },
]

function petalPath(ctx: CanvasRenderingContext2D, l: number, w: number, curl: number) {
  // a cupped petal: narrow at the base, wide shoulders, softly notched tip
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(-w * 0.9, -l * 0.18, -w * 1.15, -l * 0.78, -w * 0.32, -l * (0.98 + curl * 0.04))
  ctx.quadraticCurveTo(0, -l * (0.9 + curl * 0.06), w * 0.32, -l * (0.98 + curl * 0.04))
  ctx.bezierCurveTo(w * 1.15, -l * 0.78, w * 0.9, -l * 0.18, 0, 0)
  ctx.closePath()
}

function leafPath(ctx: CanvasRenderingContext2D, l: number, w: number) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-w, -l * 0.5, 0, -l)
  ctx.quadraticCurveTo(w, -l * 0.5, 0, 0)
  ctx.closePath()
}

export function drawRose(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, time: number, backdrop = true) {
  ctx.clearRect(0, 0, W, H)
  const cx = W / 2, cy = H * 0.5
  const R = Math.min(W, H) * 0.3
  const sway = Math.sin(time * 0.0007) * 0.03 * t

  // backdrop: warm light that grows with the bloom
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.75)
  bg.addColorStop(0, `rgba(255, 236, 222, ${0.55 + t * 0.4})`)
  bg.addColorStop(0.55, 'rgba(246, 220, 214, 0.6)')
  bg.addColorStop(1, 'rgba(233, 196, 196, 0.9)')
  ctx.fillStyle = bg
  if (backdrop) ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(sway)
  ctx.scale(1, 0.84) // gentle three-quarter tilt

  // leaves unfurl behind the flower
  const lo = easeOut(clamp((t - 0.15) / 0.5))
  for (const [a, s] of [[-2.35, 1], [0.75, 0.85], [2.6, 0.7]] as const) {
    if (lo <= 0) break
    ctx.save()
    ctx.rotate(a + (1 - lo) * 0.5)
    const l = R * 1.55 * s * lo, w = l * 0.42
    const g = ctx.createLinearGradient(0, 0, 0, -l)
    g.addColorStop(0, '#4f6b3e'); g.addColorStop(0.6, '#7f9a63'); g.addColorStop(1, '#a9bd8c')
    ctx.fillStyle = g
    ctx.shadowColor = 'rgba(60, 40, 30, 0.25)'; ctx.shadowBlur = 14
    leafPath(ctx, l, w); ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = 'rgba(230, 240, 210, 0.45)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -l * 0.92); ctx.stroke()
    ctx.restore()
  }

  // sepals: green star that holds the bud, then folds back
  const so = easeOut(clamp(t / 0.3))
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate((i / 5) * Math.PI * 2 + 0.3)
    const l = R * lerp(0.42, 0.62, so), w = l * 0.26
    const g = ctx.createLinearGradient(0, 0, 0, -l)
    g.addColorStop(0, '#4a6339'); g.addColorStop(1, '#8aa36d')
    ctx.fillStyle = g
    leafPath(ctx, l, w); ctx.fill()
    ctx.restore()
  }

  // petals, outer ring first so inner rings sit on top
  RINGS.forEach((ring, r) => {
    const o = easeOut(clamp((t - ring.delay) / 0.42))
    const appear = clamp(t / 0.08 + 0.6)
    for (let i = 0; i < ring.n; i++) {
      // bud: short, narrow petals wound into a spiral; bloom: long petals spread round the centre
      const twist = (1 - o) * (1.1 - r * 0.12)
      const a = (i / ring.n) * Math.PI * 2 + r * 0.52 + twist
      const l = R * lerp(0.24 - r * 0.02, ring.len, o) * appear
      const w = l * ring.wf * lerp(0.62, 1, o)
      const lift = R * 0.06 * o * (1 - r * 0.15) // petals step slightly away from the heart as they open
      ctx.save()
      ctx.rotate(a)
      ctx.translate(0, -lift)
      const g = ctx.createLinearGradient(0, 0, 0, -l)
      g.addColorStop(0, ring.base[0]); g.addColorStop(0.5, ring.base[1]); g.addColorStop(1, ring.base[2])
      ctx.fillStyle = g
      ctx.shadowColor = 'rgba(90, 20, 40, 0.35)'; ctx.shadowBlur = 10 + o * 8; ctx.shadowOffsetY = 3
      petalPath(ctx, l, w, o); ctx.fill()
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0
      // soft highlight along the rolled edge
      ctx.strokeStyle = `rgba(255, 238, 240, ${0.25 + o * 0.35})`; ctx.lineWidth = 1.1
      ctx.stroke()
      // cupping shadow near the base
      const c = ctx.createRadialGradient(0, -l * 0.15, 0, 0, -l * 0.15, l * 0.5)
      c.addColorStop(0, 'rgba(110, 30, 50, 0.28)'); c.addColorStop(1, 'rgba(110, 30, 50, 0)')
      ctx.fillStyle = c
      petalPath(ctx, l, w, o); ctx.fill()
      ctx.restore()
    }
  })

  // heart of the rose
  const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.16)
  hg.addColorStop(0, '#5e1a30'); hg.addColorStop(0.6, 'rgba(140, 50, 75, 0.85)'); hg.addColorStop(1, 'rgba(140, 50, 75, 0)')
  ctx.fillStyle = hg
  ctx.beginPath(); ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2); ctx.fill()
  ctx.restore()

  // dew sparkles once fully open
  const d = clamp((t - 0.82) / 0.18)
  if (d > 0) {
    const drops = [[-0.42, -0.2], [0.36, -0.34], [0.5, 0.16], [-0.18, 0.4], [0.06, -0.52], [-0.55, 0.12]]
    drops.forEach(([x, y], i) => {
      const tw = 0.5 + 0.5 * Math.sin(time * 0.004 + i * 1.7)
      const px = cx + x * R * 1.6, py = cy + y * R * 1.4
      const s = (2.4 + tw * 2.6) * d
      ctx.fillStyle = `rgba(255, 252, 245, ${0.85 * d})`
      ctx.beginPath()
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 ? s * 0.3 : s * 2
        const ang = (k * Math.PI) / 4 + time * 0.0006
        ctx.lineTo(px + Math.cos(ang) * rad, py + Math.sin(ang) * rad)
      }
      ctx.closePath(); ctx.fill()
    })
  }
}

export function RoseBloom({ play, duration = 5600 }: { play: number; duration?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    let W = 0, H = 0
    const resize = () => { W = c.offsetWidth; H = c.offsetHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(c)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let raf = 0
    const loop = (now: number) => {
      const t = calm ? 1 : easeInOut(clamp((now - start) / duration))
      drawRose(ctx, W, H, t, now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [play, duration])
  return <canvas ref={ref} className="rose-canvas" aria-label="A rose opening from bud to full bloom" role="img" />
}
