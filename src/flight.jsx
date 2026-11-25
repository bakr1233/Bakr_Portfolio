import { useEffect, useRef, useState } from 'react'
import { motion, fx } from './effects'
import { Rocket } from './decor'

/* The trip between two stops. While you scroll (or press an arrow), a rocket weaves across the
   screen. Your mouse steers it up and down, and it picks up the stars it touches. A big
   odometer rolls through the months you are flying over. */
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
export const PER = 5 // stars per flight
const frac = (x) => x - Math.floor(x)
const starU = (k) => 0.16 + k * 0.17
const starY = (g, k) => 0.24 + 0.5 * frac(Math.sin((g * 7 + k + 1) * 12.9898) * 43758.5453)
const xAt = (u, w) => -90 + (w + 180) * u

const Star = () => (
  <svg viewBox="-26 -26 52 52" width="44" height="44" className="rough" style={{ animation: 'twirl 1.6s ease-in-out infinite' }}>
    <path d="M0 -22 L6 -7 L22 -6 L10 4 L14 20 L0 11 L-14 20 L-10 4 L-22 -6 L-6 -7Z" fill="#FFE27A" stroke="#0B0B14" strokeWidth="3" strokeLinejoin="round" />
  </svg>
)

export function Flight({ times, onCatch }) {
  const layer = useRef(null), rocket = useRef(null), odo = useRef(null), trail = useRef(null)
  const [gap, setGap] = useState(0)
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
  const [caught, setCaught] = useState(() => new Set())
  const got = useRef(caught)
  const grab = (key, x, y) => {
    if (got.current.has(key)) return
    const s = new Set(got.current); s.add(key); got.current = s
    setCaught(s); onCatch(s.size); fx.burst?.(x, y)
  }
  const grabRef = useRef(grab); grabRef.current = grab

  useEffect(() => {
    const cv = trail.current, ctx = cv.getContext('2d')
    let raf, my = innerHeight / 2, off = 0, px = 0, py = 0, ang = 0, lastG = -1, puffs = []
    const size = () => { cv.width = innerWidth; cv.height = innerHeight }
    size(); addEventListener('resize', size)
    const onMove = (e) => { my = e.clientY }
    addEventListener('pointermove', onMove); addEventListener('pointerdown', onMove) // on a phone, the rocket leans toward where you last touched
    const loop = () => {
      const { g, u, vis } = motion.fly, w = innerWidth, h = innerHeight, L = layer.current
      L.style.opacity = vis; L.style.visibility = vis > 0.001 ? 'visible' : 'hidden'
      ctx.clearRect(0, 0, w, h)
      if (vis > 0.001) {
        if (g !== lastG) { lastG = g; setGap(g) }
        off += ((my - h / 2) * 0.62 - off) * 0.09 // lean toward the mouse
        const x = xAt(u, w), y = Math.min(h - 150, Math.max(100, h * (0.5 + 0.17 * Math.sin(u * Math.PI * 4)) + off))
        const dx = x - px, dy = y - py
        if (Math.hypot(dx, dy) > 0.6) {
          let d = Math.atan2(dy, dx) - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); ang += d * 0.12
          puffs.push({ x: x - Math.cos(ang) * 48, y: y - Math.sin(ang) * 48, t: 0 })
        }
        px = x; py = y
        rocket.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(ang + Math.PI / 2).toFixed(3)}rad)`
        const t = times[g] + (times[g + 1] - times[g]) * u, yr = Math.floor(t + 1e-6), mo = Math.min(11, Math.floor((t - yr) * 12 + 1e-6))
        odo.current.textContent = `${MON[mo]} ${yr}`
        for (let k = 0; k < PER; k++) {
          const sx = xAt(starU(k), w), sy = h * starY(g, k)
          if (Math.hypot(sx - x, sy - y) < 56) grabRef.current(`${g}-${k}`, sx, sy)
        }
      }
      puffs = puffs.filter((p) => p.t++ < 36)
      for (const p of puffs) { ctx.globalAlpha = (1 - p.t / 36) * 0.5 * vis; ctx.fillStyle = '#F4F1E8'; ctx.beginPath(); ctx.arc(p.x, p.y, 3 + p.t * 0.4, 0, 6.283); ctx.fill() }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onMove) }
  }, [times])

  return (
    <div ref={layer} data-nostar className="fixed inset-0 z-40 pointer-events-none overflow-hidden" style={{ opacity: 0, visibility: 'hidden' }}>
      <div ref={odo} className="absolute inset-x-0 top-[13%] text-center font-serif text-[17vw] leading-none text-star/[.13] select-none" />
      <canvas ref={trail} className="absolute inset-0" />
      {Array.from({ length: PER }).map((_, k) => caught.has(`${gap}-${k}`) ? null : (
        <button key={`${gap}-${k}`} aria-label="Catch the star" onClick={(e) => grab(`${gap}-${k}`, e.clientX, e.clientY)}
          className="absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 hover:scale-125 transition-transform" style={{ left: `calc(-90px + (100vw + 180px) * ${starU(k)})`, top: `${starY(gap, k) * 100}vh` }}><Star /></button>
      ))}
      <div ref={rocket} className="absolute left-0 top-0 will-change-transform"><div className="-translate-x-1/2 -translate-y-1/2"><Rocket size={54} rough /></div></div>
      {gap < 2 && <div className="hand absolute inset-x-0 bottom-[112px] px-6 text-center text-[26px] md:text-[30px] leading-none text-star/90">{touch ? 'tap the stars to catch them' : 'move your mouse to steer the rocket · catch the stars'}</div>}
    </div>
  )
}
