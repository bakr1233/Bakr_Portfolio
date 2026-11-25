import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import { Arrow } from './decor'
import { useMedia } from './media'

// A sheet of graph paper taped to the page. `note` is the handwritten instruction on top.
const Paper = ({ note, children, className = '' }) => (
  <div data-nostar className={`paper relative p-5 md:p-7 ${className}`}>
    <span className="tape" />
    {note && <div className="hand text-[27px] leading-none mb-4 flex items-end gap-2">{note}<Arrow className="translate-y-3 text-[color:var(--m)]" /></div>}
    {children}
  </div>
)
const Jot = ({ children, className = '' }) => <p className={`hand text-[23px] leading-[1.15] ${className}`}>{children}</p>

/* 2023 — build the molecule out of the real Blender renders, smallest part first.
   `build` comes from data.js: the renders in assembly order with a short label. */
export function DnaWidget({ build = [], onZoom }) {
  const [n, setN] = useState(0)
  const md = useMedia()
  const timer = useRef(null)
  useEffect(() => () => clearInterval(timer.current), [])
  const stop = () => clearInterval(timer.current)
  const auto = () => {
    stop(); let k = n >= build.length ? 0 : n; setN(k)
    timer.current = setInterval(() => { k++; setN(k); if (k >= build.length) stop() }, 230)
  }
  const placeOne = () => { stop(); setN((x) => Math.min(build.length, x + 1)) }
  const reset = () => { stop(); setN(0) }
  const done = n >= build.length
  const next = build[n]
  return (
    <Paper note={done ? 'done: the full helix' : n === 0 ? 'click a square to place a piece' : `next piece: ${next.label}`}>
      <div className="grid grid-cols-3 gap-2">
        {build.map((m, k) => {
          const on = k < n, isNext = k === n
          return (
            <button key={m.file} onClick={() => (on ? onZoom?.(m) : placeOne())} aria-label={on ? `See ${m.label} larger` : `Place the next piece: ${next?.label}`}
              className={`relative aspect-square border-2 overflow-hidden transition-colors ${on ? 'border-ink bg-black' : isNext ? 'border-ink bg-[color:var(--m)]/15 hover:bg-[color:var(--m)]/30' : 'border-ink/40 bg-ink/5 hover:bg-ink/10'}`}
              style={on ? { animation: 'pop .3s ease-out' } : undefined}>
              {on
                ? <img src={md.thumb(m.file)} alt={m.label} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                : <span className={`absolute inset-0 grid place-items-center font-mono text-[15px] ${isNext ? 'opacity-80' : 'opacity-30'}`}>{isNext ? '+' : k + 1}</span>}
              {on && <span className="absolute inset-x-0 bottom-0 bg-[#F3ECDD]/90 text-[10px] leading-tight px-1 py-0.5 text-center">{m.label}</span>}
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Jot><span className="mark">{n} of {build.length}</span> modules in place</Jot>
        <div className="flex gap-2">
          {n > 0 && <button onClick={reset} className="btn !py-2 text-sm" style={{ background: '#F3ECDD' }}>Reset</button>}
          <button onClick={auto} className="btn ink !py-2 text-sm">{done ? 'Build again' : 'Build it all'}</button>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed opacity-75">Real renders from the model, in build order: the four bases, the two base pairs, the sugar-phosphate backbone, then the helix. Click a finished square to see it full size.</p>
    </Paper>
  )
}

/* 2024 — scholarship counter. Runs on arrival, click to replay. */
export function AwardWidget({ active, courses }) {
  const [v, setV] = useState(0), [k, setK] = useState(0)
  useEffect(() => {
    if (!active) return
    let r, t0
    const f = (t) => { t0 ??= t; const p = Math.min(1, (t - t0) / 1500); setV(Math.round(60000 * (1 - Math.pow(1 - p, 3)))); if (p < 1) r = requestAnimationFrame(f) }
    r = requestAnimationFrame(f)
    return () => cancelAnimationFrame(r)
  }, [active, k])
  return (
    <Paper note="SUCCEEDS Award">
      <button onClick={() => setK(k + 1)} className="block text-left" aria-label="Replay the counter">
        <div className="font-serif italic text-[clamp(2.6rem,7vw,5.5rem)] leading-none tabular-nums text-[color:var(--m)]">${v.toLocaleString('en-US')}</div>
        <svg viewBox="0 0 300 14" className="rough w-[88%] mt-1" fill="none" stroke="#17182B" strokeWidth="3" strokeLinecap="round"><path d="M4 8 C60 2 120 12 180 6 S270 4 296 9" /></svg>
      </button>
      <Jot className="mt-3">4-year scholarship · <span className="mark">18 picked out of ~1,000</span></Jot>
      <p className="text-[12px] opacity-60 mt-0.5">click the number to count again</p>
      <div className="mt-5 border-t-2 border-dashed border-ink/25 pt-4 text-[15px] leading-relaxed">
        <p><b>GPA</b> 3.61 / 4.0 &nbsp;·&nbsp; <b>Graduating</b> May 2028</p>
        <p className="mt-2"><b>Courses so far:</b> {courses}.</p>
      </div>
    </Paper>
  )
}

/* 2025 — the idea behind Adaptive Originality Filtering, as a toy you can drag. */
const SIMS = [0.41, 0.58, 0.66, 0.72, 0.79, 0.84, 0.91, 0.63]
export function FilterWidget() {
  const [th, setTh] = useState(0.75)
  const kept = SIMS.filter((s) => s < th).length
  return (
    <Paper note="drag the line">
      <div className="relative h-28 flex items-end gap-2">
        {SIMS.map((s, i) => (
          <div key={i} className={`relative flex-1 border-2 border-ink transition-all duration-300 ${s < th ? '' : 'hatch opacity-60'}`} style={{ height: `${s * 100}%`, background: s < th ? 'var(--m)' : undefined }}>
            <span className={`absolute bottom-1 inset-x-0 text-center font-mono text-[13px] leading-none ${s < th ? 'text-white' : 'line-through'}`}>{s.toFixed(2)}</span>
          </div>
        ))}
        <div className="absolute -inset-x-2 border-t-[3px] border-dashed border-ink transition-all duration-150" style={{ bottom: `${th * 100}%` }} />
      </div>
      <input type="range" min="0.4" max="0.95" step="0.01" value={th} onChange={(e) => setTh(+e.target.value)} className="w-full mt-4" aria-label="Similarity threshold" />
      <Jot className="mt-1">threshold <span className="mark">{th.toFixed(2)}</span>{Math.abs(th - 0.75) < 0.005 ? ' (what the paper uses)' : ''}: {kept} of 8 riddles pass</Jot>
      <p className="mt-3 text-[13px] leading-relaxed opacity-75">Each bar is one new riddle’s closest match to a set of known riddles (cosine similarity of MiniLM embeddings). At or above the line it is rejected and the model tries again. These eight scores are made up for the demo.</p>
      <div className="mt-4 border-t-2 border-dashed border-ink/25 pt-3 text-[14px] leading-relaxed">
        <b>Real results:</b> Distinct-2 0.915 · Self-BLEU 0.177 · 0.83 correlation with human ratings · +57.1% RiddleScore in Arabic after fine-tuning with AOF (0.373 → 0.586, vs. the pretrained model)
      </div>
    </Paper>
  )
}

/* Summer 2025 — two wide index cards, stacked. Click one to flip it over. */
export function FlipCards({ items, onWatch, onSlides }) {
  const [f, setF] = useState({})
  const md = useMedia()
  const flip = (i) => setF((s) => ({ ...s, [i]: !s[i] }))
  return (
    <div data-nostar className="grid gap-5">
      {items.map((p, i) => (
        <div key={p.name} className="h-[340px] sm:h-[240px] [perspective:1100px]" style={{ rotate: `${i ? 1.2 : -1.4}deg` }}>
          <div role="button" tabIndex={0} aria-label={`Flip the ${p.name} card`} onClick={() => flip(i)} onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip(i))}
            className="relative w-full h-full cursor-pointer transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: f[i] ? 'rotateX(180deg)' : 'none' }}>
            {/* each face is also switched off halfway through the turn, so the flip is right even where backface-visibility is not honoured */}
            <div className="paper absolute inset-0 [backface-visibility:hidden] p-5 flex flex-col justify-between" style={{ visibility: f[i] ? 'hidden' : 'visible', transition: 'visibility 0s linear .35s' }}>
              <span className="tape" />
              <div className="font-mono text-[15px] uppercase tracking-wide opacity-60">{p.kind} · {p.date}</div>
              <div className={p.slides ? 'sm:pr-[170px]' : ''}>
                <div className="font-serif italic text-[2.6rem] leading-[.95]">{p.name}</div>
                <p className="mt-2 text-[15px] leading-snug">{p.tagline}</p>
              </div>
              <Jot>flip me over ↻</Jot>
              {p.slides && (
                <button onClick={(e) => { e.stopPropagation(); onSlides?.(p) }} aria-label={`See the ${p.name} slides`}
                  className="absolute right-4 bottom-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 w-[124px] sm:w-[152px] bg-white p-1.5 pb-0 shadow-[4px_5px_0_rgba(0,0,0,.35)] rotate-3 hover:rotate-0 hover:scale-105 transition-transform">
                  <img src={md.thumb(p.slides[0].file)} alt={`Title slide of the ${p.name} deck`} className="block w-full" style={{ aspectRatio: md.ar(p.slides[0].file) }} draggable={false} />
                  <span className="hand block text-ink text-[19px] leading-none py-1.5">see the slides</span>
                </button>
              )}
            </div>
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)] rounded-[3px] bg-ink text-star p-5 flex flex-col shadow-[8px_10px_0_rgba(0,0,0,.38)]" style={{ visibility: f[i] ? 'visible' : 'hidden', transition: 'visibility 0s linear .35s' }}>
              <div className="flex items-center justify-between gap-3">
                <div className="font-serif italic text-2xl leading-none text-acc">{p.name}</div>
                <div className="flex flex-wrap justify-end gap-2 shrink-0">
                  {p.links?.[0]?.label === 'GitHub' && <a href={p.links[0].href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="btn text-sm !py-1.5 !px-3.5">GitHub <ArrowUpRight size={14} /></a>}
                  {p.video && <button onClick={(e) => { e.stopPropagation(); onWatch?.() }} className="btn text-sm !py-1.5 !px-3.5"><Play size={14} fill="currentColor" /> Demo</button>}
                  {!p.video && p.links?.[0] && p.links[0].label !== 'GitHub' && <a href={p.links[0].href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="btn text-sm !py-1.5 !px-3.5">{p.links[0].label} <ArrowUpRight size={14} /></a>}
                </div>
              </div>
              <div className="mt-3 space-y-2 text-[13.5px] leading-snug">{p.short.map((x, k) => <p key={k}>{x}</p>)}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* 2026 — what the AbbVie app actually does, one step at a time.
   A sketch of the pipeline (React + Python + ChromaDB + 2 Ollama agents), not the live app. */
const STEPS = [
  ['You', 'Ask a question about a set of reports', 'React'],
  ['ChromaDB', 'Finds the passages that answer it', 'vector search'],
  ['Agent 1', 'Drafts an answer from those passages only', 'Ollama'],
  ['Agent 2', 'Checks the draft against the sources and sends back notes', 'Ollama'],
  ['Agent 1', 'Rewrites with the notes → answer, with its sources', 'Ollama'],
]
export function PipelineWidget() {
  const [at, setAt] = useState(-1)
  const timer = useRef(null)
  useEffect(() => () => clearInterval(timer.current), [])
  const run = () => {
    clearInterval(timer.current); setAt(0); let k = 0
    timer.current = setInterval(() => { k++; if (k >= STEPS.length) clearInterval(timer.current); setAt(k) }, 1100)
  }
  const done = at >= STEPS.length - 1
  return (
    <Paper note="run the pipeline">
      <ol className="space-y-2">
        {STEPS.map(([who, what, tool], k) => {
          const on = k <= at, now = k === at
          return (
            <li key={k} className={`flex gap-3 items-start border-2 p-2.5 transition-all duration-300 ${on ? 'border-ink' : 'border-ink/20 opacity-45'}`}
              style={now ? { background: 'var(--m)', color: '#fff', transform: 'translateX(4px)' } : undefined}>
              <span className={`shrink-0 w-6 h-6 grid place-items-center border-2 text-[13px] font-mono ${now ? 'border-white' : 'border-ink'}`}>{k + 1}</span>
              <span className="min-w-0">
                <span className="block font-semibold text-[15px] leading-tight">{who}</span>
                <span className="block text-[13.5px] leading-snug">{what}</span>
              </span>
              <span className={`ml-auto shrink-0 font-mono text-[11px] uppercase tracking-wide ${now ? 'opacity-90' : 'opacity-55'}`}>{tool}</span>
            </li>
          )
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Jot className="min-h-[2.4em] flex items-center">{at < 0 ? 'nothing running yet' : done ? <span>people refine reports <span className="mark">5–10x faster</span></span> : 'working…'}</Jot>
        <button onClick={run} className="btn ink !py-2 text-sm">{at < 0 ? 'Run it' : 'Run again'}</button>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed opacity-75">A sketch of the pipeline I built, not the live app. The two agents are separate Ollama models: one writes, the other reviews.</p>
    </Paper>
  )
}

/* 2026 — Signa, shown with its two real screen recordings (from the Signa repo).
   Pick a direction, then pick a word: the recording jumps to the moment that word is signed.
   `words` are [label, start second, end second] inside each file. */
const SIGNA = {
  read: {
    tab: 'Sign → English', file: 'signa-demo.mp4', poster: 'signa-demo.jpg', title: 'Signa reading signs, live',
    about: 'A real recording. Someone signs to the camera and Signa writes the word.',
    words: [['Sorry', 0.6, 4.0], ['Eat', 4.4, 7.9], ['See', 8.2, 11.6], ['Thanks', 12.7, 18.4]],
  },
  sign: {
    tab: 'English → Sign', file: 'signa-avatar.mp4', poster: 'signa-avatar.jpg', title: 'Signa’s avatar signing',
    about: 'A real recording. I type a word and the 3D avatar signs it.',
    words: [['Hello', 0, 5.5], ['Thank you', 5.5, 10.5], ['Sorry', 10.5, 16.0], ['Eat', 16.0, 20.7]],
  },
}
export function SignaDemo({ active, onWatch, onZoom }) {
  const [mode, setMode] = useState('read'), [cur, setCur] = useState(0)
  const ref = useRef(null), m = SIGNA[mode], md = useMedia()
  const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => { // plays only while this stop is on screen
    const v = ref.current
    if (!v) return
    if (active && !still()) v.play().catch(() => {}); else v.pause()
  }, [active, mode])
  const go = (k) => { const v = ref.current; setCur(k); if (v) { v.currentTime = m.words[k][1] + 0.05; v.play().catch(() => {}) } }
  const onTime = () => {
    const v = ref.current, t = v.currentTime, w = m.words
    if (t >= w[w.length - 1][2] || t < w[0][1] - 0.3) { v.currentTime = w[0][1] + 0.05; return setCur(0) }
    let k = 0; for (let i = 0; i < w.length; i++) if (t >= w[i][1]) k = i
    if (k !== cur) setCur(k)
  }
  return (
    <Paper note="try it: pick a word">
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(SIGNA).map(([k, v]) => (
          <button key={k} onClick={() => { setMode(k); setCur(0) }} aria-pressed={mode === k}
            className={`px-3.5 py-1.5 border-2 border-ink font-semibold text-[15px] transition-colors ${mode === k ? 'bg-ink text-[#F3ECDD]' : 'hover:bg-ink/10'}`}>{v.tab}</button>
        ))}
      </div>
      <div className="flex gap-5 items-start">
        <div className="w-[136px] sm:w-[156px] shrink-0 rounded-[18px] border-[3px] border-ink bg-black overflow-hidden shadow-[4px_5px_0_rgba(0,0,0,.3)]">
          <video key={m.file} ref={ref} src={md.src(m.file)} poster={md.src(m.poster)} muted playsInline preload="metadata" onTimeUpdate={onTime}
            onLoadedMetadata={(e) => { e.currentTarget.currentTime = m.words[0][1] + 0.05 }} className="block w-full aspect-[576/1248] object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] leading-snug opacity-80">{m.about}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {m.words.map(([w], k) => (
              <button key={w} onClick={() => go(k)} aria-pressed={cur === k}
                className={`px-2 py-2 border-2 border-ink font-semibold text-[15px] leading-tight transition-all ${cur === k ? 'text-white -translate-y-0.5 shadow-[3px_3px_0_#17182B]' : 'hover:bg-ink/10'}`} style={cur === k ? { background: 'var(--m)' } : undefined}>{w}</button>
            ))}
          </div>
          <Jot className="mt-4">{mode === 'read' ? 'signing' : 'typing'} <span className="mark">“{m.words[cur][0]}”</span></Jot>
          <button onClick={() => onWatch?.({ file: m.file, poster: m.poster, title: m.title })} className="mt-3 text-[14px] underline underline-offset-4 decoration-2 hover:opacity-70">watch the whole recording, full size</button>
          {mode === 'sign' && (
            <button onClick={() => onZoom?.({ file: 'signa.jpg', caption: 'the avatar fingerspelling my name' })} className="mt-4 flex items-center gap-2.5 text-left hover:opacity-80">
              <img src={md.thumb('signa.jpg')} alt="Signa app on an iPhone" className="w-9 h-[58px] object-cover object-top border-2 border-ink shrink-0" draggable={false} />
              <span className="text-[13px] leading-snug opacity-80">Names and unknown words get fingerspelled, letter by letter. See it spell mine.</span>
            </button>
          )}
        </div>
      </div>
    </Paper>
  )
}

/* Aug 2026 — 30,000+ applicants as 30 dots, 6,000 attendees as 6 filled ones. */
export function DotsWidget({ active }) {
  const [lit, setLit] = useState([]), [k, setK] = useState(0)
  useEffect(() => {
    if (!active) return
    setLit([])
    const pick = [...Array(30).keys()].sort(() => Math.random() - 0.5).slice(0, 6)
    let i = 0
    const id = setInterval(() => { i++; setLit(pick.slice(0, i)); if (i >= 6) clearInterval(id) }, 230)
    return () => clearInterval(id)
  }, [active, k])
  return (
    <Paper note="click to pick again">
      <button onClick={() => setK(k + 1)} className="grid grid-cols-10 gap-x-2.5 gap-y-7 w-full pt-5" aria-label="Redraw the selection">
        {Array.from({ length: 30 }).map((_, i) => {
          const on = lit.includes(i), me = lit[0] === i
          return (
            <span key={i} className="relative aspect-square rounded-full border-2 border-ink transition-colors duration-300" style={{ background: on ? 'var(--m)' : 'transparent', opacity: on ? 1 : 0.35 }}>
              {me && <span className="rough absolute -inset-2 rounded-full border-[3px] border-ink" />}
              {me && <span className="hand absolute left-1/2 -translate-x-1/2 bottom-full mb-2 text-[22px] leading-none whitespace-nowrap">me</span>}
            </span>
          )
        })}
      </button>
      <Jot className="mt-7">each dot ≈ 1,000 applicants. <span className="mark">6 filled = the 6,000 who got in.</span></Jot>
    </Paper>
  )
}
