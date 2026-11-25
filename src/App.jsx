import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Github, Linkedin, Mail, ArrowUpRight, X, Copy, Check, Download, ChevronLeft, ChevronRight, List } from 'lucide-react'
import { links, projects, stops, times, index, certificates } from './data'
import { Rocket, Arrow, Photo, PhotoPile, VideoTile, Clipping } from './decor'
import { Starfield, Sparks, Scramble, useTimeMachine } from './effects'
import { DnaWidget, AwardWidget, FilterWidget, FlipCards, PipelineWidget, SignaDemo, DotsWidget } from './widgets'
import { Flight, PER } from './flight'
import { NearCtx, useMedia } from './media'

const N = stops.length
const TOTAL = (N - 1) * PER // stars hidden along the whole trip
const RAIL = Array.from({ length: (N - 1) * 12 + 1 }, (_, k) => `${((k / ((N - 1) * 12)) * 100).toFixed(2)},${(22 + 11 * Math.cos((Math.PI * k) / 12)).toFixed(2)}`).join(' ') // the time rail is a smooth wave; every stop sits on a crest or a dip
const NOW = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()
const Letters = ({ text }) => text.split('').map((ch, i) => <span key={i} className="letter">{ch === ' ' ? ' ' : ch}</span>)
const stopIdx = (id) => stops.findIndex((x) => x.id === id)
const TOP = index.filter((x) => x.top).sort((a, b) => a.top - b.top) // the best parts, for visitors in a hurry
const railName = (id) => (id === 'launch' ? 'Start' : id === 'next' ? 'Contact' : (index.find((x) => x.to === id) || {}).short || (index.find((x) => x.to === id) || {}).name)
const vars = (s, i) => ({ '--a': s.a, '--m': s.m, zIndex: 10 + i })

/* ---------------- HUD: destination readout on top, time rail + rocket at the bottom ---------------- */
function Hud({ active, jump, openList }) {
  const s = stops[active]
  const date = active === N - 1 ? `${NOW} → ?` : s.date
  const btn = 'w-8 h-8 rounded grid place-items-center hover:bg-white/15 disabled:opacity-25 disabled:hover:bg-transparent transition-colors'
  return (
    <>
      <div className="fixed top-0 inset-x-0 z-50 px-4 md:px-8 py-4 flex items-center justify-between gap-2 pointer-events-none">
        <button onClick={() => jump(0)} aria-label="Back to the start" className="pointer-events-auto w-11 h-11 shrink-0 max-[359px]:hidden rounded-full bg-star text-void border-2 border-void font-serif italic text-2xl grid place-items-center hover:rotate-12 transition-transform">B</button>
        <div className="pointer-events-auto flex items-center gap-1 rounded-md border-2 border-white/25 bg-black/55 px-1 py-1 font-mono text-[16px] md:text-[19px] leading-none tracking-[.1em] uppercase">
          <button className={btn} onClick={() => jump(active - 1)} disabled={active === 0} aria-label="Travel back"><ChevronLeft size={16} /></button>
          <span className="text-acc ml-1 whitespace-nowrap"><Scramble text={date} /></span>
          <span className="hidden md:inline text-star/90 whitespace-nowrap">· <Scramble text={s.place} /></span>
          <button className={btn} onClick={() => jump(active + 1)} disabled={active === N - 1} aria-label="Travel forward"><ChevronRight size={16} /></button>
        </div>
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button onClick={openList} className="h-11 px-3 lg:px-4 rounded-md border-2 border-white/25 bg-black/55 inline-flex items-center gap-2 text-sm hover:bg-white/15 transition-colors" aria-label="See everything on one page"><List size={16} /><span className="hidden lg:inline">Quick view</span></button>
          <a href={links.resume} target="_blank" rel="noreferrer" className="h-11 px-3 lg:px-4 rounded-md bg-star text-void border-2 border-void inline-flex items-center gap-2 text-sm font-semibold hover:bg-white transition-colors" aria-label="Resume"><Download size={16} /><span className="hidden lg:inline">Resume</span></a>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 z-50 px-8 md:px-14 pt-10 pb-1 pointer-events-none bg-gradient-to-t from-black/80 via-black/45 to-transparent">
        <div id="rail" className="relative max-w-5xl mx-auto h-[68px] pointer-events-auto">
          {/* the rail waves: every stop sits on a crest or a dip */}
          <svg className="absolute inset-x-0 top-0 w-full h-[44px] overflow-visible" viewBox="0 0 100 44" preserveAspectRatio="none"><polyline points={RAIL} fill="none" stroke="rgba(244,241,232,.38)" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" /></svg>
          <svg id="rail-done" className="absolute inset-x-0 top-0 w-full h-[44px] overflow-visible" viewBox="0 0 100 44" preserveAspectRatio="none"><polyline points={RAIL} fill="none" stroke="var(--a)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
          {stops.map((t, i) => (
            <button key={t.id} onClick={() => jump(i)} aria-label={`Travel to ${t.tick}`} className="group absolute top-0 h-full w-10 -translate-x-1/2" style={{ left: `${(i / (N - 1)) * 100}%` }}>
              <span className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full border-2 transition-all ${i === active ? 'bg-acc border-acc scale-125' : i < active ? 'bg-star border-star' : 'bg-black border-star/60 group-hover:border-acc'}`} style={{ top: 22 + (i % 2 ? -11 : 11) }} />
              <span className={`absolute left-1/2 -translate-x-1/2 top-[44px] font-mono text-[14px] md:text-[15px] leading-none tracking-wider whitespace-nowrap transition-colors ${i === active ? 'text-acc' : 'hidden sm:block text-star/55 group-hover:text-star'}`}>{t.tick}</span>
              <span className="hand pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1 whitespace-nowrap rounded bg-black/70 px-2 pt-0.5 text-[21px] leading-tight text-star opacity-0 group-hover:opacity-100 transition-opacity">{railName(t.id)}</span>
            </button>
          ))}
          <div id="rail-rocket" className="absolute left-0 top-[22px] pointer-events-none" style={{ transition: 'transform .12s linear' }}>
            <div className="-translate-x-1/2 -translate-y-1/2 rotate-90"><Rocket size={22} flameClass="rail-flame" /></div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- a stop in time. Odd and even stops mirror each other so no two in a row look the same ---------------- */
function Stop({ s, i, children, active, onVideo, onZoom, near }) {
  return <NearCtx.Provider value={near}><StopBody s={s} i={i} active={active} onVideo={onVideo} onZoom={onZoom}>{children}</StopBody></NearCtx.Provider>
}
function StopBody({ s, i, children, active, onVideo, onZoom }) {
  const flip = i % 2 === 0, m = useMedia()
  return (
    <section data-stage data-fx={s.fx} id={s.id} className="stage" style={vars(s, i)}>
      <div className={`fx grid grid-cols-[minmax(0,1fr)] gap-12 md:gap-16 items-center ${s.grid ? s.grid : !s.wide ? 'md:grid-cols-2' : flip ? 'md:grid-cols-[1.2fr_.8fr]' : 'md:grid-cols-[.8fr_1.2fr]'}`}>
        <div className={flip ? 'md:order-2' : ''}>
          {/* a portrait photo (graduation, headshot) tucked beside the text */}
          {s.portrait && (
            <figure data-nostar role="button" tabIndex={0} aria-label="See the photo larger" onClick={() => onZoom?.(s.portrait)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onZoom?.(s.portrait))}
              className="float-right ml-5 mb-3 w-[36%] max-w-[168px] cursor-pointer bg-white p-2 pb-1 shadow-[5px_7px_0_rgba(0,0,0,.38)] hover:scale-[1.03] transition-transform" style={{ rotate: '3deg' }}>
              <span className="tape" style={{ width: 62 }} />
              <img src={m.src(s.portrait.file)} alt={s.portrait.caption} className="block w-full" style={{ aspectRatio: m.ar(s.portrait.file) }} draggable={false} />
              <figcaption className="hand text-ink text-[17px] leading-tight text-center py-1">{s.portrait.caption}</figcaption>
            </figure>
          )}
          <div className={`flex flex-wrap ${s.stampBeside ? 'xl:flex-nowrap' : ''} items-end gap-x-5 gap-y-3`}>
            <div className="font-serif italic leading-[.8] text-[5.5rem] md:text-[7.5rem] text-acc select-none">{s.year}</div>
            <div className="stamp mb-4 shrink-0 whitespace-nowrap">{s.stamp[0]}<br />{s.stamp[1]}</div>
          </div>
          <h2 className="mt-5 text-3xl md:text-[2.25rem] font-semibold tracking-tight leading-[1.1] [text-wrap:balance]">{s.title}</h2>
          {s.text.map((p, k) => <p key={k} className="mt-3.5 text-star/85 text-[16px] leading-[1.6] max-w-[34rem]">{p}</p>)}
          {s.links && <div className="mt-6 flex gap-3">{s.links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="btn">{l.label} <ArrowUpRight size={16} /></a>)}</div>}
        </div>
        <div className={`flex flex-col items-center justify-center ${s.clip ? '' : 'sm:flex-row gap-6'}`}>
          {s.clip && <Clipping photo={s.clip} onZoom={onZoom} className={`z-10 -mb-2 sm:-mb-6 ${s.clipWide ? 'w-[96%] max-w-[460px]' : 'w-[84%] max-w-[360px]'}`} style={{ rotate: '-2deg' }} />}
          {s.video && <VideoTile video={s.video} active={active} onOpen={() => onVideo(s.video)} className="w-[60%] sm:w-[32%] max-w-[200px]" style={{ rotate: '-2.5deg' }} />}
          {s.photos && <PhotoPile photos={s.photos} wide={s.wide} tall={s.tall} active={active} onOpen={onVideo} onZoom={onZoom} className={s.pile ? s.pile : s.wide ? 'w-[86%] sm:w-[54%] max-w-[340px]' : s.tall ? 'w-[58%] sm:w-[38%] max-w-[200px]' : s.photos.length > 1 ? 'w-[66%] sm:w-[44%] max-w-[250px]' : 'w-[55%] sm:w-[36%] max-w-[190px]'} />}
          <div className={s.clip ? 'w-full' : 'flex-1 min-w-0 w-full sm:w-auto'} style={{ rotate: `${flip ? -1.3 : 1.2}deg` }}>{children}</div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- launch pad ---------------- */
function Launch({ jump, openList }) {
  const [count, setCount] = useState(null)
  const go = () => {
    if (count !== null) return
    let c = 3; setCount(3)
    const id = setInterval(() => {
      c--
      if (c > 0) return setCount(c)
      clearInterval(id); setCount('GO'); setTimeout(() => jump(1, 'fly'), 350)
      setTimeout(() => setCount(null), 1600)
    }, 620)
  }
  const s = stops[0]
  return (
    <section data-stage data-fx={s.fx} id={s.id} className="stage" style={vars(s, 0)}>
      <div className="fx max-md:flex max-md:flex-col">
      {/* on phones the shortcuts sit right under the name, above the rocket */}
      <div className="grid md:grid-cols-[1.25fr_.75fr] gap-10 items-center max-md:contents">
        <div className="relative max-md:order-1">
          <Photo id="launch" className="absolute right-0 -top-4 w-36 hidden md:block" style={{ rotate: '5deg' }} />
          <p className="hand text-[30px] leading-none text-acc">hi, I’m</p>
          <h1 className="mt-2 font-serif italic text-[19vw] landscape:max-[900px]:text-[11vw] md:text-[7.2rem] leading-[.84] tracking-tight select-none">
            <span className="block"><Letters text="Bakr" /></span><span className="block"><Letters text="Bouhaya" /></span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-star/90 leading-relaxed">I study computer science at UIC and build machine learning and iOS projects. This site is a time machine: it starts in 2023 and flies forward through what I’ve done since.</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <a className="link inline-flex items-center gap-2" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>
            <a className="link inline-flex items-center gap-2" href={links.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
            <a className="link inline-flex items-center gap-2" href={`mailto:${links.email}`}><Mail size={16} /> {links.email}</a>
          </div>
        </div>
        <div className="flex flex-col items-center max-md:order-3 max-md:mt-12">
          <div className="relative">
            <div style={{ transform: count === 'GO' ? 'translateY(-130vh)' : 'none', transition: count === 'GO' ? 'transform 1.2s cubic-bezier(.6,0,.9,.35)' : 'none' }}>
              <div style={{ animation: count === null ? 'hover-y 4s ease-in-out infinite' : 'shake .1s linear infinite' }}><Rocket size={118} rough /></div>
            </div>
            {count !== null && count !== 'GO' && <div className="absolute right-full top-1/2 -translate-y-1/2 mr-8"><div key={count} className="font-serif italic text-[10rem] leading-none text-acc" style={{ animation: 'pop .4s ease-out' }}>{count}</div></div>}
          </div>
          <div className="relative mt-5">
            <button onClick={go} className="btn text-lg !px-9 !py-3.5 tracking-[.2em] uppercase">{count === null ? 'Launch' : count === 'GO' ? 'Liftoff!' : 'Ignition…'}</button>
            <div className="hand absolute left-full top-[-34px] ml-3 w-32 text-[24px] leading-none text-star/90 hidden lg:block" style={{ rotate: '6deg' }}>start here<Arrow size={46} className="block -scale-x-100 rotate-[20deg] mt-1 text-acc" /></div>
          </div>
          <p className="mt-5 text-sm text-star/60 text-center">or just scroll<span className="hidden md:inline">, use the arrow keys, or click a year below. You steer the rocket on the way, and each stop moves on by itself when its timer runs out</span>.</p>
        </div>
      </div>
      {/* for visitors in a hurry: the best parts, one click away, before any travelling */}
      <div data-nostar className="mt-7 max-md:order-2">
        <div className="hand text-[27px] leading-none text-star/90 flex items-end gap-2">short on time? jump straight to the best parts<Arrow size={46} className="translate-y-3 rotate-[35deg] text-acc" /></div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TOP.map((h, k) => (
            <button key={h.to} onClick={() => jump(stopIdx(h.to), 'warp')} aria-label={`Jump to ${h.short || h.name}`}
              className="paper relative text-left p-2.5 flex items-center gap-3 hover:-translate-y-1 transition-transform" style={{ rotate: `${k % 2 ? 0.8 : -0.8}deg`, boxShadow: '4px 5px 0 rgba(0,0,0,.38)' }}>
              <img src={`./photos/t/${h.thumb.replace(/\.(png|jpg)$/, '.jpg')}`} alt={`Photo from ${h.name}`} className="w-12 h-12 object-cover object-top border-2 border-ink shrink-0" draggable={false} />
              <span className="min-w-0">
                <span className="block font-serif text-[22px] leading-none">{h.short || h.name}</span>
                <span className="block text-[13px] leading-tight mt-1 opacity-80">{h.hl}</span>
              </span>
            </button>
          ))}
        </div>
        <button onClick={openList} className="link mt-4 text-[15px] text-star/85">or see everything on one page →</button>
      </div>
      </div>
    </section>
  )
}

/* ---------------- the present ---------------- */
function Next(props) {
  return <NearCtx.Provider value={props.near}><NextBody {...props} /></NearCtx.Provider>
}
function NextBody({ jump, stars, onZoom }) {
  const m = useMedia()
  const [copied, setCopied] = useState(false)
  const copy = () => { try { navigator.clipboard?.writeText(links.email) } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const s = stops[N - 1]
  return (
    <section data-stage data-fx={s.fx} id={s.id} className="stage" style={vars(s, N)}>
      <div className="fx grid md:grid-cols-[1.2fr_.8fr] gap-12 items-center">
        <div>
          <p className="hand text-[30px] leading-none text-acc">{NOW.toLowerCase()}. that’s everything so far.</p>
          <h2 className="mt-3 font-serif italic text-[14.5vw] md:text-[7rem] leading-[.9]"><Letters text="What’s next?" /></h2>
          <p className="mt-6 max-w-xl text-lg text-star/90 leading-relaxed">I’m looking for Summer 2027 software engineering and machine learning internships, and I’m open to in-person, hybrid or remote roles. If something here caught your interest, I’d love to hear from you.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button onClick={copy} className="btn">{copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied!' : links.email}</button>
            <a className="link" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="link" href={links.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="link" href={links.resume} target="_blank" rel="noreferrer">Resume (PDF)</a>
          </div>
          <button onClick={() => jump(0, 'warp')} className="mt-9 text-sm text-star/60 hover:text-acc transition-colors">↺ travel back to the start</button>
        </div>
        <div className="flex items-center justify-center gap-6">
          <div data-nostar className="paper relative p-6 md:p-7 flex-1" style={{ rotate: '1.5deg' }}>
            <span className="tape" />
            <div className="hand text-[27px] leading-none mb-3">what I work with</div>
            <div className="text-[15px] leading-relaxed space-y-2.5">
              <p><b>Programming:</b> Python, C++, C, JavaScript, Swift, HTML/CSS</p>
              <p><b>ML tools:</b> scikit-learn, pandas, NumPy, XGBoost, CatBoost, Google Colab, Ollama, ChromaDB, CoreML, Apple Vision</p>
              <p><b>Dev tools:</b> React, Angular, Node.js, Git, SceneKit</p>
              <p><b>Language skills:</b> <span className="mark">English, French, Arabic</span></p>
            </div>
            <div className="mt-5 pt-4 border-t-2 border-dashed border-ink/25">
              <div className="hand text-[25px] leading-none mb-3">certificates (click to read)</div>
              <div className="grid grid-cols-2 gap-2.5">
                {certificates.map((c) => (
                  <button key={c.file} onClick={() => onZoom?.(c)} aria-label={`See the ${c.name} certificate`}
                    className="group text-left border-2 border-ink overflow-hidden hover:-translate-y-0.5 transition-transform">
                    <img src={m.thumb(c.file)} alt={`Certificate: ${c.caption || c.name}`} className="block w-full aspect-[4/3] object-cover object-top" draggable={false} />
                    <span className="block px-1.5 py-1 border-t-2 border-ink">
                      <span className="block text-[12px] font-semibold leading-tight">{c.name}</span>
                      <span className="block text-[11px] leading-tight opacity-70">{c.by} · {c.when}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- everything on one page: the quick list, newest first ---------------- */
function QuickList({ onClose, onGo }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])
  return createPortal(
    <div data-nostar className="fixed inset-0 z-[70] bg-black/80 grid place-items-center p-3 sm:p-6" onClick={onClose}>
      <div className="paper relative w-full max-w-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-8" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-10 h-10 rounded-full bg-ink text-star grid place-items-center hover:rotate-90 transition-transform"><X size={18} /></button>
        <div className="font-serif text-[2.6rem] leading-none pr-12">Bakr Bouhaya, on one page</div>
        <p className="hand text-[24px] leading-none mt-2">newest first · click a row to see it properly</p>
        <div className="mt-4">
          {index.map((r) => (
            <button key={r.to} onClick={() => onGo(stopIdx(r.to))} className="group w-full text-left grid grid-cols-[1fr_auto] sm:grid-cols-[118px_1fr_auto] gap-x-4 items-center py-2.5 border-t-2 border-dashed border-ink/20 hover:bg-ink/5">
              <span className="font-mono text-[16px] leading-tight opacity-70 col-span-2 sm:col-span-1">{r.when}</span>
              <span className="min-w-0"><span className="block font-semibold text-[17px] leading-tight">{r.name}</span><span className="block text-[14px] leading-snug opacity-80 mt-0.5">{r.line}</span></span>
              <ArrowUpRight size={18} className="shrink-0 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t-2 border-ink flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
          <a className="btn ink !py-2" href={links.resume} target="_blank" rel="noreferrer"><Download size={16} /> Resume (PDF)</a>
          <a className="underline underline-offset-4" href={`mailto:${links.email}`}>{links.email}</a>
          <a className="underline underline-offset-4" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="underline underline-offset-4" href={links.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
    </div>, document.body)
}

/* ---------------- pictures and slides, full size ---------------- */
function Gallery({ g, onClose }) {
  const n = g.items.length
  const [i, setI] = useState(g.start || 0)
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') setI((x) => (x + 1) % n); if (e.key === 'ArrowLeft') setI((x) => (x + n - 1) % n) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [onClose, n])
  const it = g.items[i], arrow = 'w-9 h-9 shrink-0 rounded-full bg-ink text-star grid place-items-center hover:scale-110 transition-transform'
  return createPortal(
    <div data-nostar className="fixed inset-0 z-[70] bg-black/85 grid place-items-center p-4" onClick={onClose}>
      <figure className="relative bg-white p-2.5 pb-0 shadow-[8px_10px_0_rgba(0,0,0,.5)] max-w-[min(94vw,1100px)]" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute -top-4 -right-4 z-10 w-10 h-10 rounded-full bg-star text-void border-2 border-void grid place-items-center hover:rotate-90 transition-transform"><X size={18} /></button>
        <img src={`./photos/${it.file}`} alt={it.caption || ''} className="block max-w-full max-h-[74vh] w-auto h-auto mx-auto" />
        <figcaption className="flex items-center justify-center gap-4 py-2.5">
          {n > 1 && <button className={arrow} onClick={() => setI((i + n - 1) % n)} aria-label="Previous"><ChevronLeft size={18} /></button>}
          <span className="hand text-ink text-[24px] leading-none text-center">{it.caption}{n > 1 ? ` · ${i + 1}/${n}` : ''}</span>
          {n > 1 && <button className={arrow} onClick={() => setI((i + 1) % n)} aria-label="Next"><ChevronRight size={18} /></button>}
        </figcaption>
      </figure>
    </div>, document.body)
}

/* ---------------- full demo video, with sound ---------------- */
function VideoModal({ video, onClose }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])
  return createPortal(
    <div data-nostar className="fixed inset-0 z-[70] bg-black/85 grid place-items-center p-4" onClick={onClose}>
      <div className="relative bg-white p-2.5 pb-1 shadow-[8px_10px_0_rgba(0,0,0,.5)]" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute -top-4 -right-4 z-10 w-10 h-10 rounded-full bg-star text-void border-2 border-void grid place-items-center hover:rotate-90 transition-transform"><X size={18} /></button>
        <video src={`./photos/${video.file}`} poster={`./photos/${video.poster}`} controls autoPlay playsInline className="block w-auto bg-black" style={{ height: 'min(78vh, 832px, calc((100vw - 4rem) * 2))' }} />
        <div className="hand text-ink text-[22px] leading-none text-center py-2">{video.title}</div>
      </div>
    </div>, document.body)
}

export default function App() {
  const { active, warping, jump: travel, setBlocked } = useTimeMachine(N, stops.map((x) => x.dwell))
  const [seen, setSeen] = useState(() => new Set([0, 1]))
  const prime = (i) => setSeen((v) => (v.has(i - 1) && v.has(i) && v.has(i + 1) ? v : new Set([...v, i - 1, i, i + 1])))
  useEffect(() => { prime(active) }, [active])
  // jumping far away: start loading the destination before the warp lands
  const jump = useCallback((i, mode) => { prime(i); travel(i, mode) }, [travel])
  const [stars, setStars] = useState(0)
  const [video, setVideo] = useState(null)
  const [gallery, setGallery] = useState(null)
  const [listOpen, setListOpen] = useState(false)
  useEffect(() => { setBlocked(!!(video || gallery || listOpen)) }, [video, gallery, listOpen, setBlocked])
  const s = stops[active]

  useEffect(() => { const r = document.documentElement.style; r.setProperty('--a', s.a); r.setProperty('--m', s.m) }, [s])
  useEffect(() => {
    const k = (e) => {
      if (video || gallery || listOpen || e.target.closest?.('input,textarea')) return
      if (e.key === 'ArrowRight') { e.preventDefault(); jump(active + 1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); jump(active - 1) }
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [active, jump, video, gallery, listOpen])

  const get = (id) => stops.find((x) => x.id === id), idx = (id) => stops.findIndex((x) => x.id === id)
  const on = (id) => active === idx(id)
  return (
    <>
      {/* wobble filter that makes stamps, doodles and the rocket look drawn by hand */}
      <svg width="0" height="0" className="absolute" aria-hidden="true"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" /></filter></svg>
      {/* each era has its own flat sky colour, plus film grain */}
      <div className="fixed inset-0 z-0 pointer-events-none" style={{ backgroundColor: s.bg, transition: 'background-color 1.2s' }}>
        <div className="absolute inset-0 opacity-[.22] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
      </div>
      <Starfield />
      <main>
        <Launch jump={jump} openList={() => setListOpen(true)} />
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('rabat')} i={idx('rabat')} near={seen.has(idx('rabat'))} onZoom={(p) => setGallery({ items: [p] })}><DnaWidget build={get('rabat').build} onZoom={(p) => setGallery({ items: [p] })} /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('uic')} i={idx('uic')} near={seen.has(idx('uic'))} onZoom={(p) => setGallery({ items: [p] })}><AwardWidget active={on('uic')} courses={get('uic').courses} /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('research')} i={idx('research')} near={seen.has(idx('research'))} onZoom={(p) => setGallery({ items: [p] })}><FilterWidget /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('summer25')} i={idx('summer25')} near={seen.has(idx('summer25'))} active={on('summer25') && !video} onVideo={setVideo}><FlipCards items={projects.slice(1)} onWatch={() => setVideo(get('summer25').video)} onSlides={(p) => setGallery({ items: p.slides })} /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('abbvie')} i={idx('abbvie')} near={seen.has(idx('abbvie'))} onZoom={(p) => setGallery({ items: [p] })}><PipelineWidget /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('signa')} i={idx('signa')} near={seen.has(idx('signa'))}><SignaDemo active={on('signa') && !video && !gallery} onWatch={setVideo} onZoom={(p) => setGallery({ items: [p] })} /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Stop s={get('yc')} i={idx('yc')} near={seen.has(idx('yc'))}><DotsWidget active={on('yc')} /></Stop>
        <div data-gap aria-hidden="true" className="flight-gap" />
        <Next near={seen.has(N - 1)} jump={jump} stars={stars} onZoom={(c) => setGallery({ items: certificates, start: certificates.indexOf(c) })} />
      </main>
      <div id="spacer" aria-hidden="true" />
      <Flight times={times} onCatch={setStars} />
      <Hud active={active} jump={jump} openList={() => setListOpen(true)} />
      <Sparks />
      {warping && <div className="fixed inset-0 z-[58] pointer-events-none" style={{ background: 'radial-gradient(circle, #fff 0%, var(--a) 28%, transparent 62%)', animation: 'flash .9s ease-in-out both' }} />}
      {gallery && <Gallery g={gallery} onClose={() => setGallery(null)} />}
      {video && <VideoModal video={video} onClose={() => setVideo(null)} />}
      {listOpen && <QuickList onClose={() => setListOpen(false)} onGo={(i) => { setListOpen(false); jump(i, 'warp') }} />}
    </>
  )
}
