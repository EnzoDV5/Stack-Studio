import { memo, useRef } from 'react'
import { useIntro } from '@/app/providers/IntroProvider'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { gsap, useGSAP } from '@/lib/gsap'
import { ease, maskedHeading, trigger as triggerTokens } from '@/lib/motion-tokens'
import styles from './MaskedHeading.module.css'

/** Decorative glyph pool used when no codeLines are passed. Not copy: it's never read. */
const defaultCode = [
  'const ship = () => build({ fast: true });',
  '<div>{work[0]}</div>; return 01;',
]

/**
 * Writes from headings set up in the same commit, run together once every effect has read
 * what it needs (still before the first paint). A heading's trigger measures the page, so a
 * heading parking itself before the next one measured would lay the page out once per heading.
 */
let queuedWrites: (() => void)[] | undefined
function afterReads(write: () => void) {
  if (!queuedWrites) {
    const batch: (() => void)[] = []
    queuedWrites = batch
    queueMicrotask(() => {
      queuedWrites = undefined
      for (const run of batch) run()
    })
  }
  queuedWrites.push(write)
}

export interface MaskedHeadingProps {
  /** Plain text compiled from code characters into the readable title. */
  text: string
  /** Decorative code whose characters fill the title before it compiles. */
  codeLines?: string[]
  /**
   * 'scroll' compiles once the heading enters the viewport. 'intro' compiles as soon as the
   * preloader or page wipe has lifted (page titles at the top of a page).
   */
  trigger?: 'scroll' | 'intro'
  /** Turn readable text back into code before replacing this heading. */
  recode?: boolean
  onRecodeComplete?: () => void
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span'
  id?: string
  className?: string
}

/**
 * Memoised: it renders a span per character, so a parent re-rendering (e.g. on scroll) must not
 * rebuild it when its props are the same.
 *
 * A heading that waits as running code characters and, once it enters the viewport, compiles
 * itself left to right into its readable title. It plays once, on a timer: scrolling only
 * starts it, never drives it. Every character keeps the final glyph's width, so the heading
 * never shifts or changes length. Without JS or with reduced motion it is plain text.
 */
export const MaskedHeading = memo(function MaskedHeading({
  text,
  codeLines = defaultCode,
  trigger = 'scroll',
  recode = false,
  onRecodeComplete,
  as: Tag = 'h2',
  id,
  className,
}: MaskedHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement>(null)
  const codeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const resolvedRefs = useRef<(HTMLSpanElement | null)[]>([])
  const reducedMotion = useReducedMotion()
  const { ready } = useIntro()
  const words = text.split(/\s+/).filter(Boolean)
  const characterCount = words.reduce((total, word) => total + Array.from(word).length, 0)
  const codeKey = codeLines.join('').replace(/\s+/g, '') || '<>{}[]/01'
  // Nothing compiles under the preloader or page wipe: a title already on screen would be
  // half done by the time it's uncovered. The shell's closing band re-parks on each wipe, so
  // it compiles again on the next page.
  const waiting = !ready

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      if (reducedMotion) {
        if (recode) onRecodeComplete?.()
        return
      }

      const code = codeRefs.current.slice(0, characterCount)
      const resolved = resolvedRefs.current.slice(0, characterCount)
      if (code.some((el) => !el) || resolved.some((el) => !el)) return
      const codeEls = code as HTMLSpanElement[]
      const resolvedEls = resolved as HTMLSpanElement[]

      const glyphs = Array.from(codeKey)
      const glyph = () => glyphs[Math.floor(Math.random() * glyphs.length)] ?? '/'
      // Written directly: no getComputedStyle per character (as gsap.set would do). A hidden code
      // character is taken out with display (it shares its letter's cell and adds no width, so
      // nothing moves), and paints nothing at all. The letters use visibility, as they hold the
      // width. The cleanup hands control back to the CSS (code hidden, title readable), as a
      // context revert would.
      // One text node per code character, rewritten in place: setting textContent would swap in
      // a new node on every tick, and each new node costs its own style and layout pass.
      const codeTexts: Text[] = []
      const scramble = (index: number) => {
        const el = codeEls[index]
        if (!el) return
        let node = codeTexts[index]
        if (!node) {
          node =
            el.firstChild instanceof Text
              ? el.firstChild
              : el.appendChild(document.createTextNode(''))
          codeTexts[index] = node
        }
        node.data = glyph()
      }
      const showCode = (el: HTMLSpanElement, visible: boolean) => {
        el.style.display = visible ? 'block' : 'none'
      }
      const showTitle = (el: HTMLSpanElement, visible: boolean) => {
        el.style.visibility = visible ? 'visible' : 'hidden'
      }
      const restore = () => {
        for (const el of codeEls) el.style.display = ''
        for (const el of resolvedEls) el.style.visibility = ''
      }

      if (recode) {
        for (const el of codeEls) showCode(el, false)
        for (const el of resolvedEls) showTitle(el, true)
        const total = maskedHeading.recodeSweep + maskedHeading.recodeHold
        const state = { time: 0 }
        let next = characterCount - 1
        let lastTick = -1
        const draw = () => {
          while (
            next >= 0 &&
            state.time >=
              maskedHeading.recodeSweep *
                (characterCount <= 1 ? 0 : (characterCount - 1 - next) / (characterCount - 1))
          ) {
            const codeEl = codeEls[next]
            const resolvedEl = resolvedEls[next]
            if (codeEl) {
              scramble(next)
              showCode(codeEl, true)
            }
            if (resolvedEl) showTitle(resolvedEl, false)
            next--
          }
          const tick = Math.floor(state.time / maskedHeading.tick)
          if (tick === lastTick) return
          lastTick = tick
          for (let index = next + 1; index < characterCount; index++) {
            scramble(index)
          }
        }
        gsap.to(state, {
          time: total,
          duration: total,
          ease: ease.none,
          onUpdate: draw,
          onComplete: () => {
            state.time = Number.POSITIVE_INFINITY
            draw()
            onRecodeComplete?.()
          },
        })
        draw()
        return restore
      }

      // When each character locks: a left-to-right sweep whose length scales with the title.
      const sweep = gsap.utils.clamp(
        maskedHeading.minSweep,
        maskedHeading.maxSweep,
        characterCount * maskedHeading.perCharacter,
      )
      const spread = gsap.parseEase(maskedHeading.ease)
      const lockAt = codeEls.map(
        (_, index) =>
          maskedHeading.lead +
          sweep * spread(characterCount <= 1 ? 1 : index / (characterCount - 1)),
      )
      const total = maskedHeading.lead + sweep

      // Park: code showing, title hidden. A revert (the cleanup) restores the title. Queued
      // behind the reads (see afterReads), and skipped if the cleanup has already run.
      let reverted = false
      const park = () => {
        if (reverted) return
        codeEls.forEach((_, index) => scramble(index))
        for (const el of codeEls) showCode(el, true)
        for (const el of resolvedEls) showTitle(el, false)
      }
      const revert = () => {
        reverted = true
        restore()
      }
      // Behind the preloader or page wipe: stay parked until it lifts, then run again.
      if (waiting) {
        afterReads(park)
        return revert
      }

      // Only characters still running get touched, and only once per tick, so a frame
      // costs a handful of text writes at most, not the whole heading.
      let next = 0
      let lastTick = -1
      const state = { time: 0 }
      const draw = () => {
        while (next < characterCount && state.time >= (lockAt[next] ?? total)) {
          const codeEl = codeEls[next]
          const resolvedEl = resolvedEls[next]
          if (codeEl) showCode(codeEl, false)
          if (resolvedEl) showTitle(resolvedEl, true)
          next++
        }
        const tick = Math.floor(state.time / maskedHeading.tick)
        if (tick === lastTick) return
        lastTick = tick
        for (let index = next; index < characterCount; index++) scramble(index)
      }

      const compile = gsap.to(state, {
        time: total,
        duration: total,
        ease: ease.none,
        onUpdate: draw,
        // GSAP rounds the final value, which can land a hair short of the last lock time.
        onComplete: () => {
          state.time = Number.POSITIVE_INFINITY
          draw()
        },
        scrollTrigger:
          trigger === 'scroll'
            ? {
                trigger: root,
                // clamp() so a heading near the end of a short page still gets its start.
                start: `clamp(${triggerTokens.heading})`,
                once: true,
              }
            : undefined,
      })
      // A trigger created after a page wipe only checks itself on the next scroll, so a title
      // already on screen would sit as code until the visitor scrolls. Check it now.
      const st = compile.scrollTrigger
      if (st && st.scroll() >= st.start) compile.play()
      afterReads(park)
      return revert
    },
    {
      scope: rootRef,
      dependencies: [
        characterCount,
        codeKey,
        reducedMotion,
        text,
        trigger,
        waiting,
        recode,
        onRecodeComplete,
      ],
      revertOnUpdate: true,
    },
  )

  let characterIndex = 0

  return (
    <Tag ref={rootRef} id={id} aria-label={text} className={cn(styles.root, className)}>
      {reducedMotion ? (
        text
      ) : (
        <span className={styles.visual} aria-hidden="true">
          {words.map((word, wordIndex) => (
            <span key={`${word}-${wordIndex}`} className={styles.word}>
              {Array.from(word).map((character) => {
                const index = characterIndex++
                return (
                  <span key={`${character}-${index}`} className={styles.character}>
                    <span
                      ref={(element) => {
                        resolvedRefs.current[index] = element
                      }}
                      className={styles.resolvedCharacter}
                    >
                      {character}
                    </span>
                    {/* Filled and shown by the animation only; React never renders text here. */}
                    <span
                      ref={(element) => {
                        codeRefs.current[index] = element
                      }}
                      className={styles.codeCharacter}
                    />
                  </span>
                )
              })}
            </span>
          ))}
        </span>
      )}
    </Tag>
  )
})
