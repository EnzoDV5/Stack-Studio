import { useEffect, useRef, type CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import styles from './ProfileCard.module.css'

/*
 * Holographic profile card, adapted from React Bits' <ProfileCard /> (by way of the CP Theme 4
 * site). The card tilts toward the pointer on a spring, a glare follows it, and an orange foil
 * lights up the logo pattern behind the photo; touch drags it the same way. Stack styling: warm
 * near-black panels, an orange glow behind the head and an accent contact button. With reduced
 * motion the card stays flat (the light still follows the pointer).
 */

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

interface Axis {
  p: number
  v: number
  target: number
}

export interface ProfileCardProps {
  /** A cut-out portrait (transparent background) sits best on the glow and pattern. */
  avatarUrl: string
  name: string
  title?: string
  handle?: string
  status?: string
  contactText?: string
  contactHref?: string
  /** A small repeating mark behind the photo, lit by the foil. */
  patternUrl?: string
  backdropColor?: string
  radius?: number
  holo?: number
  glare?: number
  tiltStrength?: number
  parallax?: number
  className?: string
}

export function ProfileCard({
  avatarUrl,
  name,
  title,
  handle,
  status,
  contactText = 'Email',
  contactHref,
  patternUrl,
  backdropColor = '#1b1a19',
  radius = 16,
  holo = 0.7,
  glare = 0.45,
  tiltStrength = 12,
  parallax = 8,
  className,
}: ProfileCardProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef({ tiltStrength, parallax })
  useEffect(() => {
    settingsRef.current = { tiltStrength, parallax }
  }, [tiltStrength, parallax])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const size = { width: root.offsetWidth, height: root.offsetHeight }
    const x: Axis = { p: 0, v: 0, target: 0 }
    const y: Axis = { p: 0, v: 0, target: 0 }
    const light = { p: 0, target: 0 }
    let raf = 0
    let last = 0
    let slowUntil = 0
    let touchId: number | null = null

    // Only values that changed are written: each write restyles the whole card, and once the
    // tilt has settled only the light is still fading.
    const written = new Map<string, string>()
    const set = (name: string, value: string) => {
      if (written.get(name) === value) return
      written.set(name, value)
      root.style.setProperty(name, value)
    }

    const write = () => {
      const { tiltStrength: angle, parallax: depth } = settingsRef.current
      const tilt = Math.min(1, Math.hypot(x.p, y.p))
      set('--pc-light-x', `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`)
      set('--pc-light-y', `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`)
      set('--pc-pointer-x', `${((x.p + 1) * 50).toFixed(2)}%`)
      set('--pc-pointer-y', `${((y.p + 1) * 50).toFixed(2)}%`)
      set('--pc-band-x', `${(50 + x.p * 15).toFixed(2)}%`)
      set('--pc-band-y', `${(50 + y.p * 15).toFixed(2)}%`)
      set('--pc-rotate-x', `${(y.p * (reduced ? 0 : angle)).toFixed(3)}deg`)
      set('--pc-rotate-y', `${(-x.p * (reduced ? 0 : angle)).toFixed(3)}deg`)
      set('--pc-shift-x', `${(x.p * (reduced ? 0 : depth)).toFixed(2)}px`)
      set('--pc-shift-y', `${(y.p * (reduced ? 0 : depth)).toFixed(2)}px`)
      set('--pc-reach', tilt.toFixed(4))
      set('--pc-tilt', (tilt * light.p).toFixed(4))
      set('--pc-active', light.p.toFixed(4))
    }

    // A damped spring per axis (stiff while following the pointer, soft while the intro settles).
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      const slow = now < slowUntil
      const stiffness = slow ? 24 : 120
      const damping = slow ? 9 : 16
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h
          axis.p += axis.v * h
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau))
      write()
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002
      if (moving) {
        raf = requestAnimationFrame(frame)
      } else {
        x.p = x.target
        y.p = y.target
        light.p = light.target
        write()
        raf = 0
      }
    }

    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const aim = (nx: number, ny: number, on = true) => {
      x.target = clamp(nx, -1, 1)
      y.target = clamp(ny, -1, 1)
      light.target = on ? 1 : 0
      slowUntil = 0
      wake()
    }

    const aimAt = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
      )
    }

    const release = () => aim(0, 0, false)

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') aimAt(event)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || event.pointerId === touchId) aimAt(event)
    }
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') release()
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return
      touchId = event.pointerId
      aimAt(event)
    }
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== touchId) return
      touchId = null
      release()
    }

    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointerup', onUp)
    root.addEventListener('pointercancel', onUp)

    const resize = new ResizeObserver(() => {
      size.width = root.offsetWidth
      size.height = root.offsetHeight
      write()
    })
    resize.observe(root)
    write()

    // The intro (a tilt that swings back to rest, lit) plays the first time the card is seen,
    // not on mount, so it isn't spent while the card is still further down the page.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        if (reduced || light.target > 0) return
        x.p = 0.62
        y.p = -0.55
        light.p = 1
        slowUntil = performance.now() + 1400
        write()
        wake()
      },
      { threshold: 0.4 },
    )
    seen.observe(root)

    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      seen.disconnect()
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
    }
  }, [])

  // A warm glow sits behind the head, like the contact photos.
  const backdrop = `radial-gradient(75% 55% at 50% 38%, rgba(255, 90, 20, 0.22), transparent 72%), linear-gradient(180deg, color-mix(in srgb, ${backdropColor}, #ffffff 9%) 0%, color-mix(in srgb, ${backdropColor}, #000000 35%) 100%)`

  return (
    <div
      ref={rootRef}
      className={cn(styles.root, className)}
      style={
        {
          '--pc-radius': `${Math.max(0, radius)}px`,
          '--pc-backdrop': backdrop,
          '--pc-holo': clamp(holo, 0, 1),
          '--pc-glare': clamp(glare, 0, 1),
          '--pc-parallax': `${Math.max(0, parallax)}px`,
          '--pc-grain': GRAIN,
          '--pc-pattern': patternUrl ? `url("${patternUrl}")` : 'linear-gradient(#000, #000)',
          '--pc-pattern-size': patternUrl ? '52% auto' : '100% 100%',
          '--pc-holo-gain': patternUrl ? 1.25 : 0.75,
          '--pc-holo-detail': patternUrl ? 1 : 0,
        } as CSSProperties
      }
    >
      <div className={styles.body}>
        <div className={styles.tile}>
          <span className={styles.sheen} />
          {patternUrl && <span className={styles.logos} />}
          <span className={styles.holo}>
            <span className={styles.holoGlow} />
            <span className={styles.holoShift} />
          </span>
          <img className={styles.photo} src={avatarUrl} alt="" loading="lazy" draggable={false} />
          <span className={styles.scrim} />
          <div className={styles.info}>
            <h3 className={styles.name}>{name}</h3>
            {title && <p className={styles.title}>{title}</p>}
          </div>
          <span className={styles.tileRim} />
        </div>

        {(handle || status || contactHref) && (
          <div className={styles.footer}>
            <div className={styles.meta}>
              {handle && <span className={styles.handle}>@{handle}</span>}
              {status && <span className={styles.status}>{status}</span>}
            </div>
            {contactHref && (
              <a
                href={contactHref}
                className={styles.contact}
                aria-label={`${contactText} ${name}`}
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect
                    x="1.75"
                    y="3.25"
                    width="12.5"
                    height="9.5"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="m2.5 4.25 5.5 4.25 5.5-4.25"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={styles.contactLabel}>{contactText}</span>
              </a>
            )}
          </div>
        )}

        <span className={styles.glare} />
        <span className={styles.shade} />
        <span className={styles.rim} />
      </div>
    </div>
  )
}
