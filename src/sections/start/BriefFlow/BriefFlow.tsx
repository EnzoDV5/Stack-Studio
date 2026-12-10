import {
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useFeedback } from '@/app/providers/FeedbackProvider'
import { AnimatedAlert } from '@/components/ui/AnimatedAlert'
import { Button } from '@/components/ui/Button'
import type { briefCopy as BriefCopy } from '@/data/brief'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useBriefDownload } from '@/hooks/useBriefDownload'
import { trackEvent } from '@/lib/analytics'
import { clearDraft, saveDraft } from '@/lib/brief-draft'
import { createBriefRef, type BriefRecord } from '@/lib/brief-record'
import { briefReducer, initBriefState } from '@/lib/brief-reducer'
import { validateBrief, validateStep } from '@/lib/brief-schema'
import {
  displayValue,
  nextStepId,
  prevStepId,
  resolveOptions,
  visibleSteps,
  type OptionData,
} from '@/lib/brief-steps'
import { cn } from '@/lib/cn'
import { emailFailureMessage } from '@/lib/email-delivery'
import { estimate, type EstimateData } from '@/lib/estimate'
import { gsap, useGSAP } from '@/lib/gsap'
import { scrollToElement, scrollToTop } from '@/lib/lenis'
import { distance, duration, ease } from '@/lib/motion-tokens'
import { submitBrief } from '@/lib/submit-brief'
import type { BriefPayload } from '@/lib/submit-brief'
import type { SubmissionWriteResult } from '@/lib/firebase-submissions'
import { BriefAside } from '@/sections/start/BriefAside'
import { BriefProgress } from '@/sections/start/BriefProgress'
import { BriefSuccess } from '@/sections/start/BriefSuccess'
import { BriefSummary } from '@/sections/start/BriefSummary'
import { ContactStep } from '@/sections/start/ContactStep'
import { CountStep } from '@/sections/start/CountStep'
import { MultiChoiceStep } from '@/sections/start/MultiChoiceStep'
import { ReviewStep } from '@/sections/start/ReviewStep'
import { SingleChoiceStep } from '@/sections/start/SingleChoiceStep'
import { TextStep } from '@/sections/start/TextStep'
import type { BriefAnswers, BriefStepConfig } from '@/types'

export interface BriefFlowProps {
  copy: typeof BriefCopy
  steps: BriefStepConfig[]
  data: EstimateData
  initialAnswers: BriefAnswers
  initialStepId: string
  /** Name of what a deep link pre-selected, shown as a notice. */
  prefillName?: string
  privacyHref: string
  whatsapp?: { href: string; label: string }
  email: string
  /** Let the page replace its form introduction once the brief is sent. */
  onSuccess?: () => void
}

const TEXT_INPUT =
  'input[type="text"], input[type="email"], input[type="tel"], input[type="number"], textarea'

/**
 * The project brief. Steps come from config (data/brief.ts) and branch on the answers;
 * this component owns state, navigation, validation, keyboard shortcuts (Enter continues,
 * 1–9 picks an option), focus, analytics and submission. Each screen is its own component.
 * It shows no prices: the studio replies with a quote. The estimate is only computed to
 * record which kind of result each path lands on (analytics and the submission's `kind`).
 */
export function BriefFlow({
  copy,
  steps,
  data,
  initialAnswers,
  initialStepId,
  prefillName,
  privacyHref,
  whatsapp,
  email,
  onSuccess,
}: BriefFlowProps) {
  const { showError, clearError } = useFeedback()
  const downloadBriefPdf = useBriefDownload()
  const [state, dispatch] = useReducer(briefReducer, undefined, () =>
    initBriefState(initialAnswers, initialStepId),
  )
  const { answers, errors, status } = state
  const [drawerOpen, setDrawerOpen] = useState(false)
  // Editing an earlier answer (from the summary or the review): the step to come back to.
  const [returnTo, setReturnTo] = useState<string | null>(null)
  const [failureMessage, setFailureMessage] = useState<string>(copy.failure.body)
  // What was sent, for the success screen's reference and PDF copy.
  const [sent, setSent] = useState<{ record: BriefRecord; emailed: boolean } | null>(null)
  const reducedMotion = useReducedMotion()
  const formId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const shownStep = useRef(state.stepId)
  const lastResultKind = useRef<string>('none')
  const pendingSubmission = useRef<{
    fingerprint: string
    payload: BriefPayload
    saved: SubmissionWriteResult | null
  } | null>(null)

  const ctx = useMemo(() => ({ offerings: data.offerings }), [data.offerings])
  const optionData: OptionData = data
  const visible = useMemo(() => visibleSteps(steps, answers, ctx), [steps, answers, ctx])
  const stepIndex = Math.max(
    0,
    visible.findIndex((s) => s.id === state.stepId),
  )
  const step = visible[stepIndex] ?? steps[0]
  const result = useMemo(() => estimate(answers, data), [answers, data])

  // Persist the draft (this tab only) so accidental navigation doesn't lose answers.
  useEffect(() => {
    if (status !== 'success') saveDraft(answers)
  }, [answers, status])

  // Result shown (once per result kind): tells us where each path lands.
  useEffect(() => {
    if (result.kind === 'none' || result.kind === lastResultKind.current) return
    lastResultKind.current = result.kind
    trackEvent('Brief result shown', { kind: result.kind, path: answers.path ?? 'none' })
  }, [result.kind, answers.path])

  // Sent: the success screen replaces the form, so take the visitor back to the top of the page.
  useEffect(() => {
    if (status === 'success') scrollToTop(reducedMotion)
  }, [status, reducedMotion])

  // On step change: move focus to the question and keep it in view.
  useEffect(() => {
    if (shownStep.current === state.stepId) return
    shownStep.current = state.stepId
    headingRef.current?.focus({ preventScroll: true })
    const top = rootRef.current?.getBoundingClientRect().top ?? 0
    if (rootRef.current && top < 0) scrollToElement(rootRef.current, -100)
  }, [state.stepId])

  // One motion idea: each step slides in from the direction of travel.
  useGSAP(
    () => {
      if (reducedMotion) return
      gsap.from('[data-step-panel]', {
        x: state.direction * distance.rise,
        // opacity, not autoAlpha: visibility:hidden would block focusing the new question.
        opacity: 0,
        duration: duration.fast,
        ease: ease.out,
      })
    },
    { scope: rootRef, dependencies: [state.stepId] },
  )

  if (!step) return null
  const options = resolveOptions(step, optionData, answers)

  /* ---------- Navigation ---------- */
  const focusFirstError = (keys: string[]) => {
    const first = keys[0]
    if (!first) return
    const id = first.startsWith('contact.') ? `${formId}-${first.slice(8)}` : `${formId}-${first}`
    const el =
      document.getElementById(id) ??
      rootRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    el?.focus()
  }

  const navigateTo = (stepId: string, direction: 1 | -1) => {
    if (status === 'submitting') return
    clearError()
    dispatch({ type: 'goTo', stepId, direction })
  }

  const dismissErrors = () => {
    clearError()
    dispatch({ type: 'dismissError' })
  }

  /** The step to return to after an edit, if it's still on the path and still ahead. */
  const returnTarget = (): string | null => {
    if (!returnTo) return null
    const at = visible.findIndex((s) => s.id === returnTo)
    return at > stepIndex ? returnTo : null
  }

  const goNext = () => {
    const stepErrors = validateStep(step, answers)
    const keys = Object.keys(stepErrors)
    if (keys.length) {
      dispatch({ type: 'errors', errors: stepErrors })
      requestAnimationFrame(() => focusFirstError(keys))
      return
    }
    if (step.id === 'path' && answers.path)
      trackEvent('Brief path selected', { path: answers.path })
    trackEvent('Brief step complete', {
      step: step.id,
      index: stepIndex + 1,
      path: answers.path ?? 'none',
    })
    const next = nextStepId(steps, step.id, answers, ctx)
    const nextStep = steps.find((s) => s.id === next)
    // Editing an earlier answer: go straight back to where the visitor was, unless the change
    // opened an unanswered question (e.g. a new build kind needs a new project type).
    const nextOpen = nextStep?.kind === 'single' && !answers[nextStep.field]
    const target = returnTarget()
    if (target && !nextOpen) {
      setReturnTo(null)
      navigateTo(target, 1)
      return
    }
    if (next === returnTo) setReturnTo(null)
    if (next) navigateTo(next, 1)
  }

  const goBack = () => {
    const target = returnTarget()
    if (target) {
      setReturnTo(null)
      navigateTo(target, 1)
      return
    }
    const prev = prevStepId(steps, step.id, answers, ctx)
    if (prev) navigateTo(prev, -1)
  }

  /** Jump back to an earlier answer; Continue then returns here (or to the review). */
  const editStep = (stepId: string) => {
    if (status === 'submitting') return
    if (!returnTarget()) setReturnTo(step.id)
    setDrawerOpen(false)
    navigateTo(stepId, -1)
  }

  const reviewRows = visible
    .filter((s) => s.kind !== 'review')
    .map((s) => ({
      label: s.label,
      value: displayValue(s, answers, optionData, copy.review.none),
      stepId: s.id,
      kind: s.kind,
    }))

  // The brief so far: every step answered up to where the visitor is (or, while they edit an
  // earlier answer, up to the step they'll return to), minus the one on screen.
  const reachedIndex = returnTo ? visible.findIndex((s) => s.id === returnTo) : -1
  const reached = Math.max(stepIndex, reachedIndex)
  const summaryRows = visible
    .slice(0, reached)
    .filter((s) => s.kind !== 'review' && s.id !== step.id)
    .map((s) => ({
      stepId: s.id,
      label: s.label,
      value: displayValue(s, answers, optionData, copy.review.none),
    }))
  const summary = (compact: boolean, className?: string) => (
    <BriefSummary
      title={copy.summary.title}
      empty={copy.summary.empty}
      rows={summaryRows}
      editLabel={copy.nav.edit}
      onEdit={editStep}
      compact={compact}
      className={className}
    />
  )

  const submit = async () => {
    // Bots fill hidden fields; humans don't. Pretend success, send nothing.
    if (honeypotRef.current?.value) {
      dispatch({ type: 'success' })
      onSuccess?.()
      return
    }
    // Re-check every visible step and jump to the first one with a problem.
    for (const s of visible) {
      const stepErrors = validateStep(s, answers)
      if (Object.keys(stepErrors).length) {
        navigateTo(s.id, -1)
        dispatch({ type: 'errors', errors: stepErrors })
        return
      }
    }
    const valid = validateBrief(answers)
    if (!valid.ok) {
      dispatch({ type: 'errors', errors: valid.errors })
      return
    }

    dispatch({ type: 'submit' })
    clearError()
    try {
      const answersForDelivery = {
        path: valid.data.path,
        brief: valid.data,
        // Contact details travel as their own fields, so the answers leave that step out.
        summary: Object.fromEntries(
          reviewRows.filter((r) => r.kind !== 'contact').map((r) => [r.label, r.value]),
        ),
        // No price goes out with the brief (the record, PDF and emails skip an empty one).
        result: { kind: result.kind, recommendation: '' },
      }
      const fingerprint = JSON.stringify(answersForDelivery)
      if (pendingSubmission.current?.fingerprint !== fingerprint) {
        const now = new Date()
        pendingSubmission.current = {
          fingerprint,
          saved: null,
          payload: {
            ...answersForDelivery,
            meta: {
              ref: createBriefRef(now),
              submittedAt: now.toISOString(),
              page: window.location.href,
              userAgent: navigator.userAgent,
            },
          },
        }
      }
      const pending = pendingSubmission.current
      const { record, emailed } = await submitBrief(pending.payload, {
        savedSubmission: pending.saved,
        onSaved: (saved) => {
          pending.saved = saved
        },
      })
      pendingSubmission.current = null
      trackEvent('Brief submitted', { path: valid.data.path, result: result.kind })
      clearDraft()
      setSent({ record, emailed })
      dispatch({ type: 'success' })
      onSuccess?.()
    } catch (error) {
      console.error(error)
      trackEvent('Brief submit error', { path: valid.data.path })
      const message = emailFailureMessage(error, copy.failure.body)
      setFailureMessage(message)
      dispatch({ type: 'failure' })
      showError({
        title: copy.failure.title,
        body: message,
        onDismiss: () => dispatch({ type: 'dismissError' }),
      })
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (status === 'submitting') return
    if (step.kind === 'review') void submit()
    else goNext()
  }

  const choose = (value: string) => {
    if (step.kind !== 'single') return
    dispatch({ type: 'choose', field: step.field, value })
    // A different build kind clears a project type from another kind.
    if (step.field === 'buildKind') {
      const kind = data.offerings.find((o) => o.id === answers.buildType)?.briefKind
      if (kind && kind !== value) dispatch({ type: 'choose', field: 'buildType', value: null })
    }
    // A new project type resets the page count to what that type includes.
    if (step.field === 'buildType') {
      const included = data.offerings.find((o) => o.id === value)?.includedPages
      if (included) dispatch({ type: 'count', field: 'pages', value: included })
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const target = event.target as HTMLElement
    const inText = target.matches(TEXT_INPUT)

    // Enter continues from option cards (text inputs already submit natively).
    if (event.key === 'Enter' && !inText && target.tagName === 'INPUT') {
      event.preventDefault()
      onSubmit(event)
      return
    }

    // 1–9 picks an option on choice steps.
    if (inText || event.metaKey || event.ctrlKey || event.altKey || !/^[1-9]$/.test(event.key))
      return
    const option = options[Number(event.key) - 1]
    if (!option) return
    if (step.kind === 'single') {
      event.preventDefault()
      choose(option.value)
    } else if (step.kind === 'multi') {
      event.preventDefault()
      dispatch({ type: 'toggle', field: step.field, value: option.value })
    }
  }

  /* ---------- Success ---------- */
  if (status === 'success') {
    return (
      <div className="container-site grid grid-cols-1 gap-12 pb-section lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <BriefSuccess
            eyebrow={copy.success.eyebrow}
            title={copy.success.title(answers.contact.name)}
            body={copy.success.body}
            steps={copy.success.steps}
            urgent={copy.success.urgent}
            whatsapp={whatsapp}
            primary={copy.success.home}
            secondary={copy.success.work}
            reference={sent ? { label: copy.success.reference, value: sent.record.ref } : undefined}
            note={sent?.emailed ? copy.success.emailNote(sent.record.contact.email) : undefined}
            download={
              sent
                ? { label: copy.success.download, onDownload: () => downloadBriefPdf(sent.record) }
                : undefined
            }
          />
        </div>
      </div>
    )
  }

  /* ---------- Current step ---------- */
  const errorSummaryId = `${formId}-errors`
  const hasErrors = Object.keys(errors).length > 0
  const fieldId = (field: string) => `${formId}-${field}`

  const body = (() => {
    switch (step.kind) {
      case 'single':
        return (
          <SingleChoiceStep
            id={fieldId(step.field)}
            legend={step.title}
            options={options}
            value={answers[step.field]}
            onChange={choose}
            invalid={Boolean(errors[step.field])}
            describedBy={hasErrors ? errorSummaryId : undefined}
          />
        )
      case 'multi':
        return (
          <MultiChoiceStep
            id={fieldId(step.field)}
            legend={step.title}
            options={options}
            values={answers[step.field]}
            onToggle={(value) => dispatch({ type: 'toggle', field: step.field, value })}
            invalid={Boolean(errors[step.field])}
            describedBy={hasErrors ? errorSummaryId : undefined}
          />
        )
      case 'count': {
        const included =
          step.field === 'pages'
            ? data.offerings.find((o) => o.id === answers.buildType)?.includedPages
            : undefined
        return (
          <CountStep
            id={fieldId(step.field)}
            label={step.title}
            value={answers[step.field]}
            min={step.min}
            max={step.max}
            unit={step.unit}
            onChange={(value) => dispatch({ type: 'count', field: step.field, value })}
            labels={{ decrease: copy.nav.decrease, increase: copy.nav.increase }}
            note={included ? copy.nav.includedPages(included) : undefined}
            error={errors[step.field]}
          />
        )
      }
      case 'text':
        return (
          <TextStep
            id={fieldId(step.field)}
            label={step.label}
            value={answers[step.field]}
            placeholder={step.placeholder}
            onChange={(value) => dispatch({ type: 'text', field: step.field, value })}
            error={errors[step.field]}
          />
        )
      case 'contact':
        return (
          <ContactStep
            idPrefix={formId}
            contact={answers.contact}
            consent={answers.consent}
            errors={errors}
            onContact={(field, value) => dispatch({ type: 'contact', field, value })}
            onConsent={(value) => dispatch({ type: 'consent', value })}
            fields={copy.fields}
            consentCopy={copy.consent}
            privacyHref={privacyHref}
          />
        )
      case 'review':
        return <ReviewStep rows={reviewRows} editLabel={copy.nav.edit} onEdit={editStep} />
    }
  })()

  const singleError =
    step.kind === 'single' || step.kind === 'multi' ? errors[step.field] : undefined
  const isLast = step.kind === 'review'
  const submitting = status === 'submitting'
  const submitLabel = !isLast
    ? copy.nav.next
    : submitting
      ? copy.nav.submitting
      : status === 'error'
        ? copy.failure.retry
        : copy.nav.submit

  return (
    <div
      ref={rootRef}
      className="container-site grid grid-cols-1 gap-12 pb-section lg:grid-cols-12 lg:gap-10"
    >
      <div className="min-w-0 lg:col-span-7">
        <BriefProgress
          current={stepIndex}
          labels={visible.map((s) => s.label)}
          label={copy.nav.progressLabel}
          stepOf={copy.nav.stepOf}
        />

        {prefillName && step.id !== 'path' && (stepIndex < 3 || step.id === 'contact') && (
          <p className="mt-6 flex flex-wrap items-center gap-3 text-small text-muted">
            <span className="size-1.5 bg-orange" aria-hidden="true" />
            {copy.prefill.notice(prefillName)}
            <button
              type="button"
              onClick={() => navigateTo('path', -1)}
              className="underline underline-offset-4 hover:text-paper"
            >
              {copy.prefill.change}
            </button>
          </p>
        )}

        {/* Delegated shortcuts for the inputs inside (Enter / 1–9); the form itself isn't a control. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <form id={formId} noValidate onSubmit={onSubmit} onKeyDown={onKeyDown} className="mt-12">
          <div data-step-panel="" key={step.id}>
            <h2 ref={headingRef} tabIndex={-1} className="text-display-lg outline-none">
              {step.title}
            </h2>
            <p className="mt-4 max-w-[52ch] text-body-lg text-muted">{step.hint}</p>

            {hasErrors && (
              <AnimatedAlert
                id={errorSummaryId}
                className="mt-6 text-error"
                onDismiss={dismissErrors}
                dismissLabel={copy.failure.dismiss}
              >
                {singleError ?? copy.errors.summary}
              </AnimatedAlert>
            )}

            {status === 'error' && (
              <AnimatedAlert
                announce={false}
                className="mt-6 rounded-md border border-error p-5"
                onDismiss={dismissErrors}
                dismissLabel={copy.failure.dismiss}
              >
                <p className="font-semibold text-error">{copy.failure.title}</p>
                <p className="mt-2 text-small text-muted">{failureMessage}</p>
              </AnimatedAlert>
            )}

            <div className="mt-10">{body}</div>
          </div>

          {/* Honeypot: hidden from people and assistive tech. */}
          <div aria-hidden="true" className="visually-hidden">
            <label htmlFor={`${formId}-website`}>Website</label>
            <input
              ref={honeypotRef}
              id={`${formId}-website`}
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-tone pt-8">
            <div className="flex flex-wrap items-center gap-3">
              {stepIndex > 0 && (
                <Button type="button" variant="secondary" onClick={goBack} disabled={submitting}>
                  {copy.nav.back}
                </Button>
              )}
              <Button
                type="submit"
                withArrow={!submitting}
                disabled={submitting}
                aria-describedby={hasErrors ? errorSummaryId : undefined}
              >
                {submitLabel}
              </Button>
            </div>
            <p className="hidden eyebrow text-muted md:block" aria-hidden="true">
              {copy.nav.keyboardHint}
            </p>
          </div>
        </form>
      </div>

      <aside className="hidden min-w-0 lg:col-span-4 lg:col-start-9 lg:block">
        <div className="sticky top-[calc(var(--spacing-header)+1.5rem)] space-y-5">
          {/* The review lists every answer itself, so the summary steps aside there. */}
          {step.kind !== 'review' &&
            summary(false, 'max-h-[calc(100svh-var(--spacing-header)-17rem)] overflow-y-auto')}
          <BriefAside
            title={copy.aside.title}
            body={copy.aside.body}
            whatsapp={whatsapp}
            email={email}
          />
        </div>
      </aside>

      {/* Mobile: WhatsApp and email below the form, and a sticky bar that opens the brief so far. */}
      <div className="lg:hidden">
        <BriefAside
          title={copy.aside.title}
          body={copy.aside.body}
          whatsapp={whatsapp}
          email={email}
        />
      </div>
      {step.kind !== 'review' && (
        <div className="sticky bottom-0 z-40 -mx-(--spacing-gutter) min-w-0 border-t border-tone bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {/* Always rendered so it can open and close smoothly: grid rows 0fr → 1fr for the
              height (like the Accordion), the content fading and settling in as it opens. */}
          <div
            id={`${formId}-drawer`}
            inert={!drawerOpen}
            className={cn(
              'grid transition-[grid-template-rows] duration-(--duration-fast) ease-(--ease-in-out-expo) motion-reduce:transition-none',
              drawerOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                className={cn(
                  'px-4 pt-4 transition-[opacity,translate] duration-(--duration-fast) ease-(--ease-out-expo) motion-reduce:transition-none',
                  drawerOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                )}
              >
                {summary(true, 'max-h-[60svh] overflow-y-auto')}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen((open) => !open)}
            aria-expanded={drawerOpen}
            aria-controls={`${formId}-drawer`}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
          >
            <span className="shrink-0 eyebrow text-muted">{copy.summary.title}</span>
            <span className="flex min-w-0 items-center gap-3 text-small font-semibold">
              <span className="truncate">{copy.summary.count(summaryRows.length)}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className={cn(
                  'size-4 shrink-0 text-accent transition-transform duration-(--duration-fast) ease-(--ease-out-expo)',
                  drawerOpen && 'rotate-180',
                )}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m4 10 4-4 4 4" />
              </svg>
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
