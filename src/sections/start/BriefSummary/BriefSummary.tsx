import { useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { gsap, useGSAP } from '@/lib/gsap'
import { duration, ease } from '@/lib/motion-tokens'

export interface BriefSummaryRow {
  stepId: string
  label: string
  value: string
}

export interface BriefSummaryProps {
  title: string
  /** Shown before the first answer, e.g. "Your answers will appear here as you go." */
  empty: string
  /** Answers so far, in step order. */
  rows: BriefSummaryRow[]
  editLabel: string
  onEdit: (stepId: string) => void
  /** Hide the heading (inside the mobile drawer, whose toggle already names it). */
  compact?: boolean
  className?: string
}

/**
 * The brief so far, beside the form: every step already answered, its answer beside its label,
 * each with an Edit link back to it. No prices: the studio replies with a quote.
 *
 * Motion: a newly answered step opens in (its row grows from nothing, the way the Accordion
 * opens, and its text fades up), just after the next question slides in. An edited answer
 * fades in again. Rows already there on mount just appear.
 */
export function BriefSummary({
  title,
  empty,
  rows,
  editLabel,
  onEdit,
  compact = false,
  className,
}: BriefSummaryProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const shown = useRef<Map<string, string> | null>(null)
  const reducedMotion = useReducedMotion()
  const rowsKey = rows.map((row) => `${row.stepId}=${row.value}`).join('\n')

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const before = shown.current
      shown.current = new Map(rows.map((row) => [row.stepId, row.value]))
      if (!before || reducedMotion) return

      for (const row of rows) {
        const el = root.querySelector<HTMLElement>(`[data-row="${CSS.escape(row.stepId)}"]`)
        if (!el) continue
        const inner = el.firstElementChild as HTMLElement | null
        const content = el.querySelectorAll<HTMLElement>('[data-row-part]')

        if (!before.has(row.stepId) && inner) {
          // Opens like the Accordion: a CSS transition on grid rows, 0fr → 1fr (GSAP can't
          // tween fr), clipped while it grows. Inline styles come off once it's open.
          el.style.gridTemplateRows = '0fr'
          inner.style.overflow = 'hidden'
          const open = () => {
            el.style.gridTemplateRows = '1fr'
          }
          const done = (event: TransitionEvent) => {
            if (event.target !== el) return
            el.style.removeProperty('grid-template-rows')
            inner.style.removeProperty('overflow')
            el.removeEventListener('transitionend', done)
          }
          el.addEventListener('transitionend', done)
          gsap.delayedCall(duration.micro, open)
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: duration.fast,
              ease: ease.out,
              delay: duration.micro,
              clearProps: 'opacity',
            },
          )
          gsap.fromTo(
            content,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: duration.fast,
              ease: ease.out,
              delay: duration.micro + duration.fast * 0.35,
              stagger: 0.05,
              clearProps: 'transform,opacity',
            },
          )
        } else if (before.get(row.stepId) !== row.value) {
          gsap.fromTo(
            el.querySelector('[data-row-value]'),
            { y: 6, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: duration.fast,
              ease: ease.out,
              delay: duration.micro,
              clearProps: 'transform,opacity',
            },
          )
        }
      }
    },
    { scope: rootRef, dependencies: [rowsKey, reducedMotion] },
  )

  return (
    // Lenis leaves wheel scrolling inside it alone, for when a height cap makes it scroll.
    <div
      ref={rootRef}
      data-lenis-prevent=""
      className={cn('rounded-lg border border-tone bg-ink-800 p-6 md:p-7', className)}
    >
      {!compact && (
        <p className="mb-5 flex items-center gap-3 eyebrow text-muted">
          <span aria-hidden="true" className="size-1.5 bg-orange" />
          {title}
        </p>
      )}
      {rows.length ? (
        // Label, answer and Edit share three columns across every row, so the answers line up.
        <dl className="-my-3 grid grid-cols-[7.5rem_minmax(0,1fr)_auto] gap-x-4 divide-y divide-(--tone-border)">
          {rows.map((row) => (
            <div
              key={row.stepId}
              data-row={row.stepId}
              className="col-span-3 grid grid-cols-subgrid grid-rows-[1fr] transition-[grid-template-rows] duration-(--duration-fast) ease-(--ease-out-expo)"
            >
              {/* The padding sits on the cells, so the row can close all the way to 0. */}
              <div className="col-span-3 grid min-h-0 grid-cols-subgrid items-baseline *:py-3">
                <dt data-row-part="" className="eyebrow text-muted">
                  {row.label}
                </dt>
                <dd data-row-part="">
                  <span data-row-value="" className="line-clamp-2 block text-small wrap-break-word">
                    {row.value}
                  </span>
                </dd>
                <dd data-row-part="">
                  <button
                    type="button"
                    onClick={() => onEdit(row.stepId)}
                    className="cursor-(--cursor-pointer) text-small text-muted underline underline-offset-4 hover:text-paper"
                    aria-label={`${editLabel}: ${row.label}`}
                  >
                    {editLabel}
                  </button>
                </dd>
              </div>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-small text-muted">{empty}</p>
      )}
    </div>
  )
}
