import { useCallback, useEffect, useRef, useState } from 'react'

// shared between the scroll engine and the starfield
export const motion = { v: 0, warp: 0, fly: { g: 0, u: 0, vis: 0 } }
// lets other parts of the page fire a spark burst at a screen position
export const fx = { burst: null }
const RAIL_A = 11 // how far the time rail waves above / below its middle, in px
export const DWELL = 20 // seconds the timer gives each stop before flying on to the next one
const STAY = 0.3 // share of each stop's scroll distance where the page stands still (the timer runs here)
const TIMED = 0.85 // share of each rail segment the small rocket covers while the timer runs
const clamp = (x) => Math.min(1, Math.max(0, x))
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* The time machine. On big screens every stop is a fixed full-screen layer and scrolling
   moves you through time: a stop flies past the camera (--q) while the next one arrives
   with its own effect (--p). On small screens stops sit in normal flow and only arrive. */
export function useTimeMachine(n, dwell = []) {
  const dw = useRef(dwell); dw.current = dwell // seconds per stop; falls back to DWELL
  const [active, setActive] = useState(0)
  const [warping, setWarping] = useState(false)
  const st = useRef({ H: 1, fixed: false, active: 0 })
  // the per-stop timer: on = user wants it, hold = paused because they touched the stop, blocked = a window is open
  const [autoOn, setAutoOn] = useState(true)
  const [hold, setHold] = useState(false)
  const au = useRef({ on: true, hold: false, blocked: false, busy: false, pos: null })
  const jumpRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    const stages = [...document.querySelectorAll('[data-stage]')]
    const spacer = document.getElementById('spacer')
    const gaps = [...document.querySelectorAll('[data-gap]')] // phones: empty stretches between stops where the rocket flies
    let raf = 0, last = scrollY, prevT = performance.now()

    const update = () => {
      const { H, fixed } = st.current, vh = innerHeight
      let act = 0, prog = 0
      stages.forEach((s, i) => {
        let p, q = 0
        if (fixed) {
          const local = scrollY / H - i
          p = i === 0 ? 1 : clamp(1 + local / 0.28)
          q = i === n - 1 ? 0 : clamp((local - 0.3) / 0.3)
          s.style.visibility = p <= 0 || q >= 1 ? 'hidden' : 'visible'
          s.style.pointerEvents = p > 0.95 && q < 0.05 ? 'auto' : 'none'
          if (local > -0.14) act = i
        } else {
          const r = s.getBoundingClientRect()
          p = i === 0 ? 1 : clamp((vh * 0.95 - r.top) / (vh * 0.6))
          s.style.visibility = ''; s.style.pointerEvents = ''
          if (r.top < vh * 0.5) { act = i; prog = (i + clamp((vh * 0.5 - r.top) / (r.height + (gaps[i]?.offsetHeight || 0)))) / (n - 1) }
        }
        const e = p * p * (3 - 2 * p)
        s.style.setProperty('--p', e.toFixed(4))
        s.style.setProperty('--q', (q * q).toFixed(4))
        s.style.setProperty('--d', (e < 0.45 ? e / 0.45 : 1 - (e - 0.45) / 0.55).toFixed(4))
        s.style.setProperty('--c', e > 0.45 ? 1 : 0)
      })
      if (fixed) {
        // the flight between two stops: u runs 0..1 while the rocket crosses the screen
        const g = Math.min(n - 2, Math.max(0, Math.floor(scrollY / H))), l = scrollY / H - g
        // rail: the small rocket covers most of the way to the next stop while the page stands still (the timer), the rest during the flight
        prog = (g + (l < STAY ? (l / STAY) * TIMED : TIMED + ((l - STAY) / (1 - STAY)) * (1 - TIMED))) / (n - 1)
        motion.fly = { g, u: clamp((l - 0.3) / 0.7), vis: l <= 0.3 ? 0 : Math.min(1, (l - 0.3) / 0.08) * Math.min(1, (1 - l) / 0.07) }
      } else {
        // phones: stops scroll normally and the rocket flies through the gap after each one
        let fly = null
        gaps.forEach((gp, k) => {
          const r = gp.getBoundingClientRect(), u = (vh * 0.8 - r.top) / (r.height + vh * 0.6)
          if (u > 0 && u < 1) fly = { g: k, u, vis: Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.12) }
        })
        motion.fly = fly || { ...motion.fly, vis: 0 }
      }
      prog = clamp(prog)
      root.style.setProperty('--prog', prog.toFixed(4))
      // rail rocket rides a smooth wave: every stop sits on a crest or a dip
      const rail = document.getElementById('rail'), rk = document.getElementById('rail-rocket'), done = document.getElementById('rail-done')
      if (rail && rk) {
        const W = rail.clientWidth, seg = prog * (n - 1)
        const y = RAIL_A * Math.cos(Math.PI * seg), slope = -RAIL_A * Math.PI * Math.sin(Math.PI * seg)
        rk.style.transform = `translate(${(prog * W).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${Math.atan2(slope, W / (n - 1)).toFixed(3)}rad)`
        if (done) done.style.clipPath = `inset(-20px ${((1 - prog) * 100).toFixed(2)}% -20px 0)`
      }
      if (act !== st.current.active) { st.current.active = act; setActive(act); if (au.current.hold) { au.current.hold = false; setHold(false) } }
    }

    const layout = (fromContent = false) => {
      const fixed = innerWidth >= 860 && innerHeight >= 600
      st.current.fixed = fixed; st.current.H = innerHeight * 1.5
      root.classList.toggle('fixed-mode', fixed)
      spacer.style.height = fixed ? (n - 1) * st.current.H + innerHeight + 'px' : '0px'
      const avail = innerHeight - 84 - 104
      stages.forEach((s, i) => {
        if (fromContent && i === st.current.active && s.style.getPropertyValue('--s')) return // keep the stop you are using steady
        const fx = s.querySelector('.fx'); s.style.setProperty('--s', fixed ? Math.min(1, avail / fx.offsetHeight).toFixed(4) : 1)
      })
      update()
    }

    const tick = (t = performance.now()) => {
      const dt = Math.min(100, t - prevT); prevT = t
      const dy = Math.abs(scrollY - last); last = scrollY
      motion.v += (Math.min(dy, 90) / 90 - motion.v) * 0.12
      root.style.setProperty('--v', motion.v.toFixed(3))

      // the timer: while a stop is on screen, creep through its standing zone in DWELL seconds, then fly on.
      // No timer on the first and last stop, on small screens, or while paused.
      const a = au.current, { H, fixed } = st.current
      const g = Math.floor(scrollY / H + 1e-4), l = scrollY / H - g
      const limit = (g + STAY) * H // where this stop's standing zone ends and the flight begins
      const timed = fixed && g >= 1 && g <= n - 2 && scrollY < limit + 1.5
      const run = timed && a.on && !a.hold && !a.blocked && !a.busy && !document.hidden && !reduced()
      if (run) {
        if (a.pos == null || Math.abs(scrollY - a.pos) > 3) a.pos = scrollY // the user scrolled: carry on from where they are
        a.pos += (dt / 1000) * ((STAY * H) / (dw.current[g] || DWELL))
        if (a.pos >= limit - 0.5) { a.pos = null; jumpRef.current?.(g + 1) } else scrollTo(0, a.pos)
      } else a.pos = null
      const lab = document.getElementById('auto-left')
      if (lab) { const txt = run ? Math.max(1, Math.ceil((dw.current[g] || DWELL) * (1 - Math.min(l, STAY) / STAY))) + 's' : ''; if (lab.textContent !== txt) lab.textContent = txt }

      raf = requestAnimationFrame(tick)
    }
    // touching a stop (clicking a demo, flipping a card) pauses its timer so the page does not fly away mid-read
    const onDown = (e) => { if (e.target.closest?.('[data-stage]') && st.current.active > 0 && !au.current.hold) { au.current.hold = true; setHold(true) } }
    addEventListener('pointerdown', onDown)

    layout(); raf = requestAnimationFrame(tick)
    const ro = new ResizeObserver(() => layout(true))
    stages.forEach((s) => ro.observe(s.querySelector('.fx')))
    document.fonts?.ready.then(() => layout())
    const onResize = () => layout()
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('scroll', update); removeEventListener('resize', onResize); removeEventListener('pointerdown', onDown) }
  }, [n])

  // Travel to a stop. Next-door stops: fly there slowly enough to steer the rocket on the way.
  // Far stops, or mode 'warp': hyperspace jump. mode 'fly' forces the flight (used by Launch).
  const tw = useRef(0)
  useEffect(() => {
    const stop = () => { cancelAnimationFrame(tw.current); au.current.busy = false }
    addEventListener('wheel', stop, { passive: true }); addEventListener('touchstart', stop, { passive: true })
    return () => { removeEventListener('wheel', stop); removeEventListener('touchstart', stop) }
  }, [])
  const jump = useCallback((i, mode) => {
    i = Math.min(n - 1, Math.max(0, i))
    const cur = st.current.active
    if (i === cur && !mode) return
    const stages = document.querySelectorAll('[data-stage]')
    const top = () => (st.current.fixed ? i * st.current.H : stages[i].getBoundingClientRect().top + scrollY)
    cancelAnimationFrame(tw.current); au.current.busy = false
    if (reduced()) return scrollTo({ top: top(), behavior: 'instant' })
    if (mode !== 'warp' && (mode === 'fly' || Math.abs(i - cur) === 1)) {
      if (!st.current.fixed) return scrollTo({ top: top(), behavior: 'smooth' })
      const y0 = scrollY, y1 = top(), ms = mode === 'fly' ? 2600 : 1900, t0 = performance.now()
      const step = (t) => {
        const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
        scrollTo(0, y0 + (y1 - y0) * e)
        if (k < 1) tw.current = requestAnimationFrame(step); else au.current.busy = false
      }
      au.current.busy = true
      tw.current = requestAnimationFrame(step)
      return
    }
    au.current.busy = true
    motion.warp = 1; setWarping(true); document.documentElement.classList.add('warping')
    setTimeout(() => scrollTo({ top: top(), behavior: 'instant' }), 430)
    setTimeout(() => { motion.warp = 0; setWarping(false); document.documentElement.classList.remove('warping'); au.current.busy = false }, 900)
  }, [n])

  jumpRef.current = jump

  // pause / resume button, and a way for open windows (video, slides, console) to hold the timer
  const toggle = useCallback(() => {
    const a = au.current
    if (a.on && !a.hold) { a.on = false; setAutoOn(false) } else { a.on = true; a.hold = false; setAutoOn(true); setHold(false) }
  }, [])
  const setBlocked = useCallback((b) => { au.current.blocked = b }, [])

  return { active, warping, jump, auto: { running: autoOn && !hold, toggle }, setBlocked }
}

// Stars flying at the camera. They stretch into streaks when you scroll, and go full hyperspace on a warp.
export function Starfield() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    let w, h, raf, warp = 0
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const size = () => { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px' }
    size(); addEventListener('resize', size)
    const mk = (z) => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: z ?? Math.random() * 0.95 + 0.05, tint: Math.random() < 0.18 })
    const stars = Array.from({ length: innerWidth < 860 ? 150 : 340 }, () => mk()) // fewer on phones, to keep scrolling smooth
    const draw = () => {
      warp += (motion.warp - warp) * 0.14
      const sp = 0.0009 + motion.v * 0.02 + warp * 0.07
      const stretch = 1 + motion.v * 9 + warp * 16
      const acc = getComputedStyle(document.documentElement).getPropertyValue('--a').trim() || '#fff'
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2, f = Math.max(w, h) * 0.5
      ctx.lineCap = 'round'
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        s.z -= sp
        const x = cx + (s.x / s.z) * f, y = cy + (s.y / s.z) * f
        if (s.z <= 0.03 || x < -50 || x > w + 50 || y < -50 || y > h + 50) { stars[i] = mk(1); continue }
        const zt = s.z + sp * stretch
        const x0 = cx + (s.x / zt) * f, y0 = cy + (s.y / zt) * f
        const k = 1 - s.z
        ctx.globalAlpha = Math.min(1, k * 1.3)
        ctx.strokeStyle = s.tint ? acc : '#F4F1E8'
        ctx.lineWidth = (0.5 + k * 2) * dpr
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x + 0.01, y + 0.01); ctx.stroke()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="fixed inset-0 z-0 pointer-events-none" />
}

// Click empty space: a spark burst, and the click becomes a star. Your last stars join into a constellation.
export function Sparks() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    let w, h, raf, sp = [], nodes = []
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const size = () => { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px' }
    size(); addEventListener('resize', size)
    const onClick = (e) => {
      if (e.target.closest('a,button,input,textarea,[role=button],[data-nostar]')) return
      const x = e.clientX * dpr, y = e.clientY * dpr
      const col = getComputedStyle(document.documentElement).getPropertyValue('--a').trim() || '#fff'
      for (let i = 0; i < 20; i++) { const a = Math.random() * 6.283, v = (1 + Math.random() * 4.5) * dpr; sp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 28 + Math.random() * 30, col: i % 3 ? col : '#FFC857' }) }
      nodes.push({ x, y, t: 0 }); if (nodes.length > 7) nodes.shift()
    }
    addEventListener('click', onClick)
    fx.burst = (cx, cy, col = '#FFC857') => { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = (1.5 + Math.random() * 4.5) * dpr; sp.push({ x: cx * dpr, y: cy * dpr, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 24 + Math.random() * 26, col: i % 2 ? col : '#F4F1E8' }) } }
    const LIFE = 600
    const al = (n) => Math.min(1, n.t / 12) * (1 - Math.max(0, (n.t - LIFE * 0.75) / (LIFE * 0.25)))
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      nodes = nodes.filter((n) => n.t++ < LIFE)
      ctx.lineWidth = 1 * dpr
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1], b = nodes[i]
        ctx.strokeStyle = `rgba(244,241,232,${0.45 * Math.min(al(a), al(b))})`
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      for (const n of nodes) {
        const r = (5 + Math.sin(n.t / 14) * 1.5) * dpr
        ctx.globalAlpha = al(n); ctx.fillStyle = '#F4F1E8'
        ctx.beginPath(); ctx.moveTo(n.x, n.y - r); ctx.quadraticCurveTo(n.x, n.y, n.x + r, n.y); ctx.quadraticCurveTo(n.x, n.y, n.x, n.y + r); ctx.quadraticCurveTo(n.x, n.y, n.x - r, n.y); ctx.quadraticCurveTo(n.x, n.y, n.x, n.y - r); ctx.fill()
      }
      sp = sp.filter((s) => s.t++ < s.life)
      for (const s of sp) {
        s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94
        ctx.globalAlpha = 1 - s.t / s.life; ctx.fillStyle = s.col
        ctx.beginPath(); ctx.arc(s.x, s.y, 2 * dpr, 0, 6.283); ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('click', onClick) }
  }, [])
  return <canvas ref={ref} className="fixed inset-0 z-[60] pointer-events-none" />
}

// Date readout that scrambles like a time-circuit display when the destination changes
export function Scramble({ text }) {
  const [out, setOut] = useState(text)
  useEffect(() => {
    if (reduced()) return setOut(text)
    const chars = '0123456789ABCDEFGHJKLMNPRSTUVXYZ'; let f = 0
    const id = setInterval(() => {
      f++
      setOut(text.split('').map((ch, i) => (ch === ' ' || i < f * 1.6 ? ch : chars[(Math.random() * chars.length) | 0])).join(''))
      if (f * 1.6 >= text.length) clearInterval(id)
    }, 34)
    return () => clearInterval(id)
  }, [text])
  return out
}
