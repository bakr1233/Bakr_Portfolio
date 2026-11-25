import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { useMedia } from './media'

// Hand-inked rocket. flameClass: 'flicker' (big one) or 'rail-flame' (grows with scroll speed)
export const Rocket = ({ size = 150, flameClass = 'flicker', rough = false, className = '', style }) => (
  <svg viewBox="-6 -6 132 276" width={size} height={size * 2.09} className={`${rough ? 'rough' : ''} ${className}`} style={style} strokeLinejoin="round" strokeLinecap="round">
    <g className={flameClass} style={{ transformOrigin: '60px 196px' }}>
      <path d="M38 196 Q60 268 82 196Z" fill="#FFC857" stroke="#0B0B14" strokeWidth="3" />
      <path d="M49 198 Q60 236 71 198Z" fill="#FF7A59" />
    </g>
    <path d="M26 146 L4 198 L36 186Z" fill="var(--a)" stroke="#0B0B14" strokeWidth="3" />
    <path d="M94 146 L116 198 L84 186Z" fill="var(--a)" stroke="#0B0B14" strokeWidth="3" />
    <path d="M60 4 C92 44 96 110 86 196 H34 C24 110 28 44 60 4Z" fill="#F3ECDD" stroke="#0B0B14" strokeWidth="3" />
    <path d="M60 4 C74 22 82 42 86 62 H34 C38 42 46 22 60 4Z" fill="var(--a)" stroke="#0B0B14" strokeWidth="3" />
    <circle cx="60" cy="100" r="17" fill="#17182B" stroke="#0B0B14" strokeWidth="3" />
    <circle cx="60" cy="100" r="11" fill="none" stroke="var(--a)" strokeWidth="3" />
    <circle cx="54" cy="94" r="3.5" fill="#fff" opacity=".7" />
    <path d="M44 150 H76 M46 164 H74" stroke="#0B0B14" strokeWidth="2.5" opacity=".45" />
  </svg>
)

// Hand-drawn arrow, the kind you sketch in a notebook margin
export const Arrow = ({ className = '', style, size = 58 }) => (
  <svg viewBox="0 0 80 52" width={size} height={size * 0.65} className={`rough shrink-0 ${className}`} style={style} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 8 C30 2 58 12 66 42" /><path d="M53 33 L66 43 L73 28" />
  </svg>
)

// A real photo, taped on. Shows only if public/photos/<id>.jpg exists.
export function Photo({ id, caption, className = '', style }) {
  const [ok, setOk] = useState(false)
  const src = `./photos/${id}.jpg`
  useEffect(() => { const im = new Image(); im.onload = () => im.naturalWidth > 1 && setOk(true); im.src = src }, [src])
  if (!ok) return null
  return (
    <figure data-nostar className={`relative shrink-0 bg-white p-2 pb-1 shadow-[6px_8px_0_rgba(0,0,0,.38)] ${className}`} style={style}>
      <span className="tape" style={{ width: 70 }} />
      <img src={src} alt={caption || ''} className="block w-full" />
      {caption && <figcaption className="hand text-ink text-[19px] leading-tight text-center py-1.5">{caption}</figcaption>}
    </figure>
  )
}

/* A silent, looping screen recording with a play badge. Plays only while `playing` is true. */
function Clip({ video, playing }) {
  const ref = useRef(null), m = useMedia()
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (playing && !matchMedia('(prefers-reduced-motion: reduce)').matches) { if (v.currentTime < 0.1 && video.start) v.currentTime = video.start; v.play().catch(() => {}) }
    else v.pause()
  }, [playing, video.start])
  return (
    <div className="relative">
      <video ref={ref} src={m.src(video.file)} poster={m.src(video.poster)} muted loop playsInline preload="metadata" className="block w-full" style={{ aspectRatio: m.ar(video.file) }} />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full grid place-items-center border-2 border-[#0B0B14] text-[#0B0B14] shadow-[3px_3px_0_#0B0B14] group-hover:scale-110 transition-transform" style={{ background: 'var(--a)' }}><Play size={22} fill="currentColor" className="translate-x-0.5" /></span>
    </div>
  )
}

/* A pile of real photos (and videos). The top one is taped on. Click a photo and it slides to the back;
   click a video to watch it full size; a lone photo opens larger. In data.js give a stop
     photos: [{ file, caption }, { video: true, file, poster, caption, title }]
   Files live in public/photos. `wide` suits landscape pictures, `tall` suits phone screenshots. */
const TILT = [-3, 4, -5, 3, -2, 5]
export function PhotoPile({ photos, wide = false, tall = false, active = false, onOpen, onZoom, className = '', style }) {
  const [order, setOrder] = useState(() => photos.map((_, i) => i))
  const m = useMedia()
  const n = photos.length
  const next = () => n > 1 && setOrder((o) => [...o.slice(1), o[0]])
  const topItem = photos[order[0]]
  return (
    <div data-nostar className={`shrink-0 ${className}`} style={style}>
      <div className={`relative ${wide ? 'aspect-[1/1.3]' : tall ? 'aspect-[1/2.32]' : 'aspect-[2/3.42]'}`}>
        {photos.map((p, i) => {
          const rank = order.indexOf(i), top = rank === 0, act = p.video ? () => onOpen?.(p) : n > 1 ? next : () => onZoom?.(p), clickable = top && (p.video || n > 1 || !!onZoom)
          return (
            <figure key={p.file} role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} aria-label={!clickable ? undefined : p.video ? 'Watch the demo video' : n > 1 ? 'Show the next photo' : 'See the photo larger'}
              onClick={clickable ? act : undefined} onKeyDown={clickable ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), act()) : undefined}
              className={`group absolute inset-x-0 top-1/2 bg-white p-2 pb-1 shadow-[5px_7px_0_rgba(0,0,0,.38)] ${clickable ? 'cursor-pointer' : ''}`}
              style={{ zIndex: n - rank, opacity: rank > 3 ? 0 : 1, transition: 'transform .55s cubic-bezier(.3,1.3,.5,1), opacity .4s',
                transform: `translateY(-50%) translate(${rank * 9}px, ${rank * -7}px) rotate(${top ? TILT[i % 6] / 2 : TILT[i % 6] + rank}deg) scale(${1 - rank * 0.035})` }}>
              {top && <span className="tape" style={{ width: 70 }} />}
              {p.video ? <Clip video={p} playing={top && active} /> : <img src={m.src(p.file)} alt={p.caption || ''} className="block w-full" style={{ aspectRatio: m.ar(p.file) }} draggable={false} />}
              {p.caption && <figcaption className="hand text-ink text-[19px] leading-tight text-center py-1.5">{p.caption}</figcaption>}
            </figure>
          )
        })}
      </div>
      {n > 1 && <button onClick={next} className="hand block mx-auto mt-3 text-center text-[21px] leading-none text-star/85 hover:text-acc transition-colors">{topItem.video ? 'see the screenshots →' : 'click for the next photo'} · {order[0] + 1}/{n}</button>}
    </div>
  )
}

/* One real screen recording, taped on like a photo. Set `video: { file, poster, caption, title }` on a stop in data.js. */
export function VideoTile({ video, active, onOpen, className = '', style }) {
  return (
    <figure data-nostar role="button" tabIndex={0} aria-label="Watch the demo video" onClick={onOpen} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
      className={`group relative shrink-0 cursor-pointer bg-white p-2 pb-1 shadow-[6px_8px_0_rgba(0,0,0,.38)] ${className}`} style={style}>
      <span className="tape" style={{ width: 70 }} />
      <Clip video={video} playing={active} />
      <figcaption className="hand text-ink text-[19px] leading-tight text-center py-1.5">{video.caption}</figcaption>
    </figure>
  )
}

/* A wide clipping (a paper's title page, a certificate) taped above a stop's demo. Click to read it full size.
   Set `clip: { file, caption }` on a stop in data.js. */
export function Clipping({ photo, onZoom, className = '', style }) {
  const m = useMedia()
  return (
    <figure data-nostar role="button" tabIndex={0} aria-label="See it larger" onClick={() => onZoom?.(photo)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onZoom?.(photo))}
      className={`relative cursor-pointer bg-white p-2 pb-1 shadow-[5px_7px_0_rgba(0,0,0,.38)] hover:scale-[1.03] transition-transform ${className}`} style={style}>
      <span className="tape" style={{ width: 80 }} />
      <img src={m.src(photo.file)} alt={photo.caption || ''} className="block w-full" style={{ aspectRatio: m.ar(photo.file) }} draggable={false} />
      {photo.caption && <figcaption className="hand text-ink text-[19px] leading-tight text-center py-1.5">{photo.caption}</figcaption>}
    </figure>
  )
}
