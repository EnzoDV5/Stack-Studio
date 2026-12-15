import { Suspense, useDeferredValue, useEffect, useRef, type ReactNode } from 'react'
import { useInView } from '@/hooks/useInView'
import { requestRefresh } from '@/lib/scroll-refresh'

export interface DeferredSectionProps {
  children: ReactNode
  /** Reserved height before mount, which limits layout shift. Match the section roughly. */
  minHeight?: string
  /** How early to start loading before the section scrolls into view. */
  rootMargin?: string
}

function RefreshOnMount() {
  useEffect(() => {
    requestRefresh({ force: true })
  }, [])
  return null
}

/**
 * Mounts heavy below-the-fold sections (usually React.lazy chunks) only as they approach
 * the viewport, rendering them in the background, then queues a (debounced) ScrollTrigger refresh so later pins and scrubs measure correctly.
 */
export function DeferredSection({
  children,
  minHeight = '60vh',
  rootMargin = '800px 0px',
}: DeferredSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { rootMargin, once: true })
  // Rendered as a background update: React builds the section in short slices between frames
  // (the placeholder stays meanwhile), instead of one long block that stalls the scroll.
  const inView = useDeferredValue(near)
  const placeholder = <div style={{ minHeight }} aria-hidden="true" />

  return (
    <div ref={ref}>
      {inView ? (
        <Suspense fallback={placeholder}>
          {children}
          <RefreshOnMount />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  )
}
