import { cn } from '@/lib/cn'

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
 * The brief so far, beside the form: every step already answered, each with an Edit link back
 * to it. Static (the step panel carries the motion). No prices: the studio replies with a quote.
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
  return (
    // Lenis leaves wheel scrolling inside it alone, for when a height cap makes it scroll.
    <div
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
        <dl className="divide-y divide-(--tone-border)">
          {rows.map((row) => (
            <div
              key={row.stepId}
              className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
            >
              <dt className="eyebrow text-muted">{row.label}</dt>
              <dd className="col-start-1 line-clamp-2 text-small wrap-break-word">{row.value}</dd>
              <dd className="col-start-2 row-span-2 row-start-1 self-center">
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
          ))}
        </dl>
      ) : (
        <p className="text-small text-muted">{empty}</p>
      )}
    </div>
  )
}
