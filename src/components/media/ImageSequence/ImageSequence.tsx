import { useRef, useState } from 'react'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { deviceScroll } from '@/lib/motion-tokens'
import type { ImageSequenceAsset } from '@/types'

export interface ImageSequenceProps {
  sequence: ImageSequenceAsset
  /** Responsive sizes hint for the still (the last frame). */
  sizes?: string
  /**
   * How it follows the scroll: where playback starts and finishes (ScrollTrigger syntax), how
   * long the frame takes to catch up (seconds) and the easing across the frames. A motion
   * token, e.g. `phoneTurn` (the default) or `laptopTurn`.
   */
  scroll?: { start: string; end: string; scrub: number; ease: string }
  /**
   * Plays the frames on its own instead, once, when the element scrolls in past `start`:
   * `duration` seconds with `ease`, after waiting up to `wait` seconds for the frames still
   * loading. A motion token, e.g. `phoneTurn` or `laptopTurn`. Takes the place of `scroll`.
   */
  play?: { start: string; duration: number; ease: string; wait: number }
  className?: string
}

type Rendition = ImageSequenceAsset['renditions'][number]

/** The smallest rendition at least as wide as the slot needs (never stretched), else the largest. */
function pickRendition(renditions: Rendition[], slotWidth: number): Rendition | undefined {
  const needed = slotWidth * Math.min(window.devicePixelRatio || 1, 2)
  const sorted = [...renditions].sort((a, b) => a.width - b.width)
  return sorted.find((r) => r.width >= needed) ?? sorted.at(-1)
}

/**
 * Pre-rendered frames played back on a canvas, like the product turns on Apple's pages: the
 * frames load as it approaches, then either each scroll position draws its frame (`scroll`,
 * scrubbed) or the frames play out on their own once it's on screen (`play`, timed). Either
 * way neighbouring frames are cross-faded, so it glides rather than steps. Until the first frame is drawn,
 * and with reduced motion or without JS, the last frame is shown as a plain image with the alt
 * text.
 */
export function ImageSequence({
  sequence,
  sizes = '100vw',
  scroll = deviceScroll,
  play,
  className,
}: ImageSequenceProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  const near = useInView(rootRef, { rootMargin: '100% 0px', once: true })
  const [ready, setReady] = useState(false)
  const playing = near && !reducedMotion

  const stills = sequence.renditions.flatMap((r) => {
    const last = r.frames.at(-1)
    return last ? [{ src: last, width: r.width }] : []
  })
  const largest = [...stills].sort((a, b) => b.width - a.width)[0]

  useGSAP(
    () => {
      const root = rootRef.current
      const canvas = canvasRef.current
      const context = canvas?.getContext('2d')
      if (!playing || !root || !canvas || !context) return
      const rendition = pickRendition(sequence.renditions, root.clientWidth)
      if (!rendition) return

      const count = rendition.frames.length
      canvas.width = rendition.width
      canvas.height = Math.round((rendition.width * sequence.height) / sequence.width)
      const loaded: boolean[] = new Array<boolean>(count).fill(false)
      const images: HTMLImageElement[] = []
      const state = { frame: 0 }
      let shown = -1
      let revealed = false
      let alive = true

      let loadedCount = 0

      /** The nearest loaded frame at or before `index` (direction -1), or at or after it (1). */
      const nearest = (index: number, direction: 1 | -1) => {
        for (let i = index; i >= 0 && i < count; i += direction) if (loaded[i]) return i
        return -1
      }

      // Draws the position between two frames: a cross-fade of the loaded frame before and the
      // loaded frame after, so the turn glides instead of stepping (while frames are still
      // loading the gap is just wider). Additive ('lighter') drawing of the two weighted frames
      // is an exact blend, transparent edges included.
      const draw = () => {
        const position = Math.min(Math.max(state.frame, 0), count - 1)
        // Skips sub-frame changes, but always lands exactly on the first and last frames.
        const end = position === 0 || position === count - 1
        if (position === shown || (!end && Math.abs(position - shown) < 0.02)) return
        let before = nearest(Math.floor(position), -1)
        let after = nearest(Math.ceil(position), 1)
        if (before < 0) before = after
        if (after < 0) after = before
        if (before < 0) return
        const mix = after > before ? (position - before) / (after - before) : 0
        const a = images[before]
        const b = images[after]
        context.clearRect(0, 0, canvas.width, canvas.height)
        if (a && b && mix > 0.01 && mix < 0.99) {
          context.globalCompositeOperation = 'lighter'
          context.globalAlpha = 1 - mix
          context.drawImage(a, 0, 0, canvas.width, canvas.height)
          context.globalAlpha = mix
          context.drawImage(b, 0, 0, canvas.width, canvas.height)
          context.globalAlpha = 1
          context.globalCompositeOperation = 'source-over'
        } else {
          const image = mix < 0.5 ? a : b
          if (!image) return
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
        }
        shown = position
        // Once only: calling setState on every frame would re-render React mid-scroll.
        if (!revealed) {
          revealed = true
          setReady(true)
        }
      }

      // Coarse to fine: every 8th frame first (a rough turn is ready almost at once), then
      // every 4th, every 2nd and the rest.
      const order: number[] = []
      for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i)
      }
      if (!order.includes(count - 1)) order.splice(1, 0, count - 1)
      let onAllLoaded: (() => void) | undefined
      for (const index of order) {
        const image = new window.Image()
        image.decoding = 'async'
        image.src = rendition.frames[index] ?? ''
        images[index] = image
        image
          .decode()
          .then(() => {
            if (!alive) return
            loaded[index] = true
            loadedCount += 1
            shown = -1
            draw()
            if (loadedCount === count) onAllLoaded?.()
          })
          .catch(() => undefined)
      }

      if (play) {
        // Timed: once it's in, play the frames through on their own. The frames are evenly
        // spaced; the easing gives the turn its gentle start and settle. It waits (briefly) for
        // the frames still loading, so the turn doesn't run ahead of them.
        const tween = gsap.to(state, {
          frame: count - 1,
          duration: play.duration,
          ease: play.ease,
          paused: true,
          onUpdate: draw,
        })
        let fallback: gsap.core.Tween | undefined
        const start = () => {
          fallback?.kill()
          onAllLoaded = undefined
          if (!tween.isActive() && tween.progress() === 0) tween.play()
        }
        const arm = () => {
          if (loadedCount === count) return start()
          onAllLoaded = start
          fallback = gsap.delayedCall(play.wait, start)
        }
        const trigger = ScrollTrigger.create({
          trigger: root,
          start: play.start,
          once: true,
          onEnter: arm,
        })
        // Mounted (or restored) already past the start line: play now.
        if (trigger.scroll() >= trigger.start) {
          trigger.kill()
          arm()
        }
      } else {
        gsap.to(state, {
          frame: count - 1,
          // The frames are evenly spaced; the easing gives the motion its slow start and settle.
          ease: scroll.ease,
          onUpdate: draw,
          scrollTrigger: {
            trigger: root,
            start: scroll.start,
            end: scroll.end,
            scrub: scroll.scrub,
          },
        })
      }

      return () => {
        alive = false
        onAllLoaded = undefined
        // Stops frames still downloading (an empty src would request the page itself).
        for (const image of images) image.removeAttribute('src')
      }
    },
    { scope: rootRef, dependencies: [playing, sequence, scroll, play], revertOnUpdate: true },
  )

  return (
    <div
      ref={rootRef}
      className={cn('relative', className)}
      style={{ aspectRatio: `${sequence.width} / ${sequence.height}` }}
    >
      {largest && (
        <img
          src={largest.src}
          srcSet={stills.map((s) => `${s.src} ${s.width}w`).join(', ')}
          sizes={sizes}
          width={sequence.width}
          height={sequence.height}
          alt={sequence.alt}
          loading="lazy"
          decoding="async"
          // Kept in the page for its alt text; the canvas covers it once a frame is drawn.
          className={cn('absolute inset-0 size-full', playing && ready && 'opacity-0')}
        />
      )}
      {!reducedMotion && (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
      )}
    </div>
  )
}
