import { createContext, useContext } from 'react'
import sizes from './media-sizes.json'

/* Pictures and videos only download when their stop is close (the one you're on, and one either side).
   Each stop says whether it's close through NearCtx; anything outside a stop (pop-up viewers) always loads. */
export const NearCtx = createContext(true)

export function useMedia() {
  const near = useContext(NearCtx)
  return {
    src: (f) => (near && f ? `./photos/${f}` : undefined),
    // small copy for little thumbnails (made by the build step into photos/t/)
    thumb: (f) => (near && f ? `./photos/t/${f.replace(/\.(png|jpg)$/, '.jpg')}` : undefined),
    // width / height, so the space is reserved before the file arrives and nothing jumps
    ar: (f) => (sizes[f] ? `${sizes[f][0]} / ${sizes[f][1]}` : undefined),
  }
}
