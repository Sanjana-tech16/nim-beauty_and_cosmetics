import { useEffect, useRef } from 'react'

const fine = () => matchMedia('(pointer: fine)').matches
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* ───────── Cursor sparkle trail ─────────
   A light trail of tiny sparkles behind the normal cursor, drawn on one fixed canvas.
   Only runs on mouse/trackpad devices without reduced motion. */
interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; rot: number; vr: number; star: boolean; c: string }
// gold, apricot, rose, champagne, pearl — readable on ivory and on the dark hero
const TONES = ['217,162,91', '230,140,90', '199,110,140', '236,196,140', '255,246,236']

export function CursorFX() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!fine() || calm()) return
    const c = canvas.current!, ctx = c.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const resize = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()

    const sparks: Spark[] = []
    let lastX = -1, lastY = -1
    const spawn = (x: number, y: number, burst = false) => {
      if (sparks.length > 280) sparks.splice(0, sparks.length - 280)
      const a = Math.random() * Math.PI * 2
      const sp = burst ? 0.9 + Math.random() * 1.9 : Math.random() * 0.45
      sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.15,
        life: 0, max: 38 + Math.random() * 30,
        size: 2.8 + Math.random() * 4,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.1,
        star: Math.random() < 0.75, c: TONES[(Math.random() * TONES.length) | 0],
      })
    }
    const move = (e: PointerEvent) => {
      if (lastX < 0) { lastX = e.clientX; lastY = e.clientY; return }
      // dense trail: sparkles every ~7px of travel, two or three at a time, scattered around the path
      if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 7) return
      const n = 2 + (Math.random() < 0.4 ? 1 : 0)
      for (let i = 0; i < n; i++) spawn(e.clientX + (Math.random() - 0.5) * 16, e.clientY + (Math.random() - 0.5) * 16)
      lastX = e.clientX; lastY = e.clientY
    }
    const down = (e: PointerEvent) => { for (let i = 0; i < 20; i++) spawn(e.clientX, e.clientY, true) }

    const star = (s: Spark, r: number) => {
      // four-point sparkle with a soft waist
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 ? r * 0.28 : r
        const a = s.rot + (i * Math.PI) / 4
        ctx.lineTo(s.x + Math.cos(a) * rad, s.y + Math.sin(a) * rad)
      }
      ctx.closePath(); ctx.fill()
    }
    let raf = 0
    const loop = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life++; s.x += s.vx; s.y += s.vy; s.vx *= 0.96; s.vy = s.vy * 0.96 + 0.035; s.rot += s.vr
        const p = s.life / s.max
        if (p >= 1) { sparks.splice(i, 1); continue }
        const twinkle = 0.65 + 0.35 * Math.sin(s.life * 0.45 + s.rot * 3)
        const alpha = (p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85) * twinkle
        const r = s.size * (1 - p * 0.55)
        ctx.fillStyle = `rgba(${s.c},${alpha})`
        if (s.star) {
          star(s, r)
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`
          ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.18, 0, 7); ctx.fill()
        } else { ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.32, 0, 7); ctx.fill() }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', down)
    addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvas} className="sparkle-canvas" aria-hidden />
}

/* ───────── Drifting rose petals (pure CSS animation) ───────── */
const PETAL = 'M12 0C19 6 22 15 17 24 14 29 7 29 4 23-1 14 3 5 12 0Z'
export function Petals({ count = 9 }: { count?: number }) {
  return (
    <div className="petals" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        // spread evenly across the width, with staggered speeds/delays so petals never fall in step
        <span key={i} style={{ left: `${((i * 61) % 100) * 0.96 + 1}%`, animationDuration: `${15 + (i % 6) * 3}s`, animationDelay: `${-((i * 3.3) % 30)}s`, ['--s' as string]: `${0.6 + ((i * 7) % 6) / 8}`, ['--d' as string]: `${i % 2 ? 1 : -1}` }}>
          <svg viewBox="0 0 24 30"><path d={PETAL} /></svg>
        </span>
      ))}
    </div>
  )
}
