import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { Section, type Tone } from '@/components/layout/Section'
import { useInView } from '@/hooks/useInView'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/cn'
import { stackRows, usesTechnology } from '@/lib/stack'
import { SectionHeader } from '@/sections/shared/SectionHeader'
import type { SectionIntro } from '@/types'
import type { StackBuild, Technology, TechnologyLayer } from '@/types/technology'
import { LayerIcon } from './LayerIcon'
import styles from './StackDiagram.module.css'

export interface StackDiagramLabels {
  filterLabel: string
  layersLabel: string
}

export interface StackDiagramProps {
  intro: SectionIntro
  labels: StackDiagramLabels
  technologies: readonly Technology[]
  layers: readonly TechnologyLayer[]
  /** The first build is shown first (normally "everything"). */
  builds: readonly StackBuild[]
  /** The layer shown first (defaults to the first). */
  defaultLayer?: string
  tone?: Tone
}

/** The signal's trail: four dashes of falling length (after React Bits' AgentRelay). */
const TRAIL = [0.36, 0.22, 0.11, 0.04]
/** How long the signal takes to reach the layer, in ms: on first view, then on a switch. */
const SIGNAL_MS = 720
const SWITCH_SIGNAL_MS = 560
/** How long the outgoing tools take to clear, in ms (the wires pull back in the same time). */
const LEAVE_MS = 280
/** How long a wire takes to draw out to its tool, in ms. */
const WIRE_MS = 720
/** Each tool (and its wire) follows the one before it by this much, in ms. */
const STAGGER_MS = 45
/** From here the relay runs left to right; below, top to bottom. */
const WIDE = '(min-width: 1024px)'
const EASE_OUT = 'cubic-bezier(.16,1,.3,1)'
const EASE_IN_OUT = 'cubic-bezier(.65,0,.35,1)'
const EASE_IN = 'cubic-bezier(.5,0,.75,0)'

interface Point {
  x: number
  y: number
}

/** Where the wires start and end, in px inside the stage, measured for one build and layer. */
interface Geometry {
  key: string
  width: number
  height: number
  /** Top to bottom (small screens) rather than left to right. */
  vertical: boolean
  /** Where the hub's wires leave it (its right edge, or its foot when vertical). */
  hub: Point
  /** Where the hub's wires reach each layer (its left edge, or its top when vertical). */
  layers: Point[]
  /** Where the chosen layer's wires leave it (its right edge, or its foot when vertical). */
  from: Point
  /** The left edge of every tool shown. */
  tools: Point[]
  /** Vertical only: the x of the spine down the left of the tools. */
  spine: number
}

/** A wire across: leaves flat, bends, arrives flat. */
const wire = (a: Point, b: Point) => {
  const dx = (b.x - a.x) * 0.55
  return `M${a.x} ${a.y}C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`
}

/** A wire down: leaves straight down, bends, arrives straight down. */
const drop = (a: Point, b: Point) => {
  const dy = (b.y - a.y) * 0.6
  return `M${a.x} ${a.y}C${a.x} ${a.y + dy} ${b.x} ${b.y - dy} ${b.x} ${b.y}`
}

/**
 * A branch off the spine: down from the layer, along to the spine, down the spine and right
 * into the tool, with rounded corners. The branches share the trunk, so it reads as one spine.
 */
const branch = (a: Point, b: Point, spine: number) => {
  const bus = a.y + 18
  const r = Math.min(10, Math.abs(a.x - spine) / 2, (b.y - bus) / 2)
  const turn = a.x >= spine ? -r : r
  return [
    `M${a.x} ${a.y}`,
    `V${bus - r}`,
    `Q${a.x} ${bus} ${a.x + turn} ${bus}`,
    `H${spine - turn}`,
    `Q${spine} ${bus} ${spine} ${bus + r}`,
    `V${b.y - r}`,
    `Q${spine} ${b.y} ${spine + r} ${b.y}`,
    `H${b.x}`,
  ].join('')
}

const hubWire = (geo: Geometry, to: Point) => (geo.vertical ? drop(geo.hub, to) : wire(geo.hub, to))
const toolWire = (geo: Geometry, to: Point) =>
  geo.vertical ? branch(geo.from, to, geo.spine) : wire(geo.from, to)

/**
 * The stack as a relay: the build in the hub sends a signal down a wire to one layer (design,
 * languages, frontend…), and that layer fans out to the tools we use for it. Only one layer's
 * tools show at a time, so the long list stays calm. Pick a build above to filter the layers
 * and tools to it. Motion runs on the Web Animations API and is off with reduced motion. Large
 * screens run the relay left to right; smaller ones run it top to bottom (hub, a row of layer
 * icons, then a spine down the left that branches into each tool).
 */
export function StackDiagram({
  intro,
  labels,
  technologies,
  layers,
  builds,
  defaultLayer,
  tone = 'dark',
}: StackDiagramProps) {
  const headingId = useId()
  const reducedMotion = useReducedMotion()
  const [buildId, setBuildId] = useState(builds[0]?.id ?? '')
  const [layerId, setLayerId] = useState(defaultLayer ?? layers[0]?.id ?? '')
  // The pill and layer just picked (they light up at once; the diagram follows once it clears).
  const [picked, setPicked] = useState({ build: buildId, layer: layerId })
  // Bumped on every switch, so a switch always replays (even back to the same layer).
  const [turn, setTurn] = useState(0)

  /** The rows a build shows, and its chosen layer (or its first one, if it doesn't use that). */
  const resolve = (forBuild: string, forLayer: string) => {
    const b = builds.find((x) => x.id === forBuild) ?? builds[0]
    const rows = stackRows(technologies, layers).map((row) => ({
      ...row,
      technologies: row.technologies.filter((t) => !b || usesTechnology(b, t.id)),
    }))
    const available = rows.filter((row) => row.technologies.length > 0)
    const current = available.find((row) => row.layer.id === forLayer) ?? available[0]
    return { build: b, rows, available, current, index: current ? rows.indexOf(current) : -1 }
  }

  const { build, rows, current, index: currentIndex } = resolve(buildId, layerId)
  const shown = resolve(picked.build, picked.layer)
  // Room for the longest tool list, so the stage (and the layers beside it) never moves.
  const mostTools = Math.max(
    0,
    ...stackRows(technologies, layers).map((row) => row.technologies.length),
  )
  const key = `${build?.id}:${current?.layer.id}:${turn}`

  // The build pills' highlight (a clip-path, so only the clip animates).
  const trackRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  // The relay.
  const stageRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const hubIconRef = useRef<SVGSVGElement>(null)
  const hubLabelRef = useRef<HTMLSpanElement>(null)
  const layerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tileRef = useRef<HTMLSpanElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const toolsRef = useRef<HTMLUListElement>(null)
  const liveRef = useRef<SVGPathElement>(null)
  const pulseRef = useRef<SVGGElement>(null)
  const fanRef = useRef<SVGGElement>(null)
  const dotsRef = useRef<SVGGElement>(null)
  const [geo, setGeo] = useState<Geometry | null>(null)
  const played = useRef('')
  const shownBuild = useRef(buildId)
  const inView = useInView(stageRef, { once: true, threshold: 0.35 })

  // A switch in progress: the outgoing and incoming animations, and whether the next entrance
  // follows a switch (a quicker signal) or is the first one.
  const leaving = useRef<Animation[]>([])
  const entering = useRef<Animation[]>([])
  const switching = useRef(false)
  const pendingApply = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    const indicator = indicatorRef.current
    if (!track || !indicator) return
    const place = () => {
      const pill = track.querySelector<HTMLElement>(`[data-build="${picked.build}"]`)
      if (!pill) return
      const right = track.offsetWidth - pill.offsetLeft - pill.offsetWidth
      const bottom = track.offsetHeight - pill.offsetTop - pill.offsetHeight
      // An exact radius (half the pill's height): an oversized one rounds unevenly once the bar wraps.
      indicator.style.clipPath = `inset(${pill.offsetTop}px ${right}px ${bottom}px ${pill.offsetLeft}px round ${pill.offsetHeight / 2}px)`
    }
    place()
    // Animate only after the first placement, so it doesn't sweep in on load.
    const frame = requestAnimationFrame(() => indicator.setAttribute('data-placed', ''))
    const observer = new ResizeObserver(place)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [picked.build])

  // Measure the wires' ends from the laid-out boxes (so they follow any size), again on resize.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const hub = hubRef.current
    if (!stage || !hub) return
    const measure = () => {
      const box = stage.getBoundingClientRect()
      if (!box.width || !hub.offsetWidth) return setGeo(null)
      const edge = (
        el: Element | null | undefined,
        side: 'left' | 'right' | 'top' | 'bottom',
      ): Point => {
        if (!el) return { x: 0, y: 0 }
        const r = el.getBoundingClientRect()
        const x = side === 'left' || side === 'right' ? r[side] : r.left + r.width / 2
        const y = side === 'top' || side === 'bottom' ? r[side] : r.top + r.height / 2
        return { x: x - box.left, y: y - box.top }
      }
      const vertical = !window.matchMedia(WIDE).matches
      const toolsBox = toolsRef.current?.parentElement?.getBoundingClientRect()
      setGeo({
        key,
        width: box.width,
        height: box.height,
        vertical,
        hub: edge(hub, vertical ? 'bottom' : 'right'),
        layers: rows.map((_, i) => edge(layerRefs.current[i], vertical ? 'top' : 'left')),
        from: edge(layerRefs.current[currentIndex], vertical ? 'bottom' : 'right'),
        tools: Array.from(toolsRef.current?.children ?? []).map((li) => edge(li, 'left')),
        spine: toolsBox ? toolsBox.left - box.left + 8 : 0,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
    // rows and currentIndex follow from key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useLayoutEffect(
    () => () => {
      entering.current.forEach((a) => a.cancel())
    },
    [],
  )

  // The entrance, once the wires are measured for a new build or layer (and the stage is on
  // screen). The signal runs down the live wire (on first view the wire draws in with it), the
  // hub turns and the layer's number bounces as it lands. Then each tool's wire draws out from
  // the layer, a dot lands where it arrives, and the tool eases in, sharpening as it comes, just
  // as its wire reaches it. Before paint, so nothing new shows unanimated first.
  useLayoutEffect(() => {
    if (!geo || geo.key !== key) return
    leaving.current.forEach((a) => a.cancel())
    leaving.current = []
    const afterSwitch = switching.current
    switching.current = false
    if (!inView || reducedMotion || played.current === key) return
    played.current = key
    // Kept until the next switch (a re-measure on resize must not cut it short).
    entering.current.forEach((a) => a.cancel())
    const animations: Animation[] = []
    entering.current = animations
    const add = (el: Element | null | undefined, ...args: Parameters<Element['animate']>) => {
      if (el) animations.push(el.animate(...args))
    }
    const signal = afterSwitch ? SWITCH_SIGNAL_MS : SIGNAL_MS
    const fanStart = signal * 0.55

    Array.from(pulseRef.current?.children ?? []).forEach((path, i) => {
      const len = TRAIL[i] ?? 0
      add(
        path,
        [
          { strokeDashoffset: String(0.08 + len), opacity: 0 },
          { strokeDashoffset: String(len - 0.31), opacity: 1, offset: 0.26 },
          { strokeDashoffset: String(len - 0.94), opacity: 1, offset: 0.72 },
          { strokeDashoffset: String(len - 1.42), opacity: 0 },
        ],
        { duration: signal, easing: 'cubic-bezier(.36,0,.26,1)' },
      )
    })
    // The live wire grows out of the hub to the layer (it never bends across from the old one).
    add(liveRef.current, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], {
      duration: signal * 0.75,
      easing: EASE_IN_OUT,
      fill: 'backwards',
    })
    add(hubIconRef.current, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' }], {
      duration: signal * 0.84,
      easing: 'cubic-bezier(.2,.82,.22,1)',
    })
    if (shownBuild.current !== build?.id) {
      shownBuild.current = build?.id ?? ''
      add(
        hubLabelRef.current,
        [
          { opacity: 0, transform: 'translateY(0.35rem)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 500, easing: EASE_OUT },
      )
    }
    add(
      tileRef.current,
      [
        { transform: 'scale(1)' },
        { transform: 'scale(0.88)', offset: 0.3 },
        { transform: 'scale(1.1)', offset: 0.62 },
        { transform: 'scale(1)' },
      ],
      { delay: signal * 0.45, duration: 620, easing: 'ease-in-out' },
    )
    add(
      headerRef.current,
      [
        { opacity: 0, transform: 'translateY(0.6rem)', filter: 'blur(6px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ],
      { delay: fanStart - 140, duration: 700, easing: EASE_OUT, fill: 'backwards' },
    )
    Array.from(fanRef.current?.children ?? []).forEach((path, i) => {
      add(path, [{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], {
        delay: fanStart + i * STAGGER_MS,
        duration: WIRE_MS,
        easing: EASE_IN_OUT,
        fill: 'backwards',
      })
    })
    Array.from(dotsRef.current?.children ?? []).forEach((dot, i) => {
      add(
        dot,
        [
          { opacity: 0, transform: 'scale(0)' },
          { opacity: 1, transform: 'scale(1.6)', offset: 0.55 },
          { opacity: 1, transform: 'scale(1)' },
        ],
        {
          delay: fanStart + i * STAGGER_MS + WIRE_MS * 0.82,
          duration: 420,
          easing: EASE_OUT,
          fill: 'backwards',
        },
      )
    })
    Array.from(toolsRef.current?.children ?? []).forEach((li, i) => {
      add(
        li.firstElementChild,
        [
          { opacity: 0, transform: 'translateX(-1rem)', filter: 'blur(8px)' },
          { opacity: 1, transform: 'none', filter: 'blur(0)' },
        ],
        {
          delay: fanStart + i * STAGGER_MS + WIRE_MS * 0.5,
          duration: 760,
          easing: EASE_OUT,
          fill: 'backwards',
        },
      )
    })
  }, [geo, key, inView, reducedMotion, build?.id])

  /**
   * A switch. The pill or layer lights up at once; the tools slide out softly as their wires
   * pull back into the layer, and the live wire shrinks back into the hub. Then the diagram
   * swaps and the entrance plays (a new wire grows out of the hub to the new layer). Picks made
   * meanwhile join the same switch.
   */
  const swap = (next: { build?: string; layer?: string }) => {
    const target = { ...picked, ...next }
    setPicked(target)
    const apply = () => {
      switching.current = true
      setBuildId(target.build)
      setLayerId(target.layer)
      setTurn((t) => t + 1)
    }
    if (reducedMotion || !inView || !geo) return apply()

    entering.current.forEach((a) => a.finish())
    entering.current = []
    if (leaving.current.length) {
      // Already clearing: only the destination changes.
      pendingApply.current = apply
      return
    }
    pendingApply.current = apply
    const tools = Array.from(toolsRef.current?.children ?? [])
      .map((li) => li.firstElementChild)
      .filter((el): el is Element => el !== null)
    const fan = Array.from(fanRef.current?.children ?? [])
    const dots = Array.from(dotsRef.current?.children ?? [])
    const out = (el: Element | null, keyframes: Keyframe[], delay = 0) =>
      el &&
      leaving.current.push(
        el.animate(keyframes, { delay, duration: LEAVE_MS, easing: EASE_IN, fill: 'forwards' }),
      )
    out(headerRef.current, [
      { opacity: 1, transform: 'none', filter: 'blur(0)' },
      { opacity: 0, transform: 'translateY(-0.4rem)', filter: 'blur(4px)' },
    ])
    tools.forEach((el, i) =>
      out(
        el,
        [
          { opacity: 1, transform: 'none', filter: 'blur(0)' },
          { opacity: 0, transform: 'translateX(0.6rem)', filter: 'blur(6px)' },
        ],
        i * 14,
      ),
    )
    // The live wire shrinks back into the hub and the tools' wires into the layer (each dash
    // slides back toward its start); the dots go with them.
    out(liveRef.current, [{ strokeDashoffset: '0' }, { strokeDashoffset: '1' }])
    fan.forEach((el, i) =>
      out(el, [{ strokeDashoffset: '0' }, { strokeDashoffset: '1' }], (fan.length - 1 - i) * 10),
    )
    dots.forEach((el) =>
      out(el, [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0)' },
      ]),
    )
    Promise.all(leaving.current.map((a) => a.finished))
      .then(() => pendingApply.current?.())
      .catch(() => undefined)
  }

  const chooseLayer = (id: string) => {
    if (id !== shown.current?.layer.id) swap({ layer: id })
  }

  const onLayerKey = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const list = shown.available
    const at = list.findIndex((row) => row.layer.id === id)
    const step = keys.indexOf(event.key) < 2 ? 1 : -1
    const next =
      event.key === 'Home'
        ? list[0]
        : event.key === 'End'
          ? list[list.length - 1]
          : list[(at + step + list.length) % list.length]
    if (!next) return
    layerRefs.current[shown.rows.indexOf(next)]?.focus()
    chooseLayer(next.layer.id)
  }

  const liveWire = geo?.layers[currentIndex] ? hubWire(geo, geo.layers[currentIndex]) : ''

  return (
    <Section tone={tone} aria-labelledby={headingId}>
      <div className="container-site">
        <SectionHeader
          id={headingId}
          variant="split"
          eyebrow={intro.eyebrow}
          title={intro.title}
          intro={intro.intro}
          className="grid-cols-[minmax(0,1fr)]"
          // The build filter sits under the intro, in the right-hand column.
          aside={
            <div
              ref={trackRef}
              role="group"
              aria-label={labels.filterLabel}
              className={styles.filters}
            >
              <span ref={indicatorRef} aria-hidden="true" className={styles.indicator} />
              {builds.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  data-build={b.id}
                  aria-pressed={b.id === picked.build}
                  className={styles.filter}
                  onClick={() => b.id !== picked.build && swap({ build: b.id })}
                >
                  {b.short ?? b.label}
                </button>
              ))}
            </div>
          }
        />

        <div
          ref={stageRef}
          className={cn(styles.stage, 'mt-14 lg:mt-20')}
          style={{ '--layers': rows.length, '--most-tools': mostTools } as CSSProperties}
        >
          {geo && (
            <svg
              aria-hidden="true"
              className={styles.wires}
              width={geo.width}
              height={geo.height}
              viewBox={`0 0 ${geo.width} ${geo.height}`}
              fill="none"
            >
              {geo.layers.map((point, i) => (
                <path
                  key={rows[i]?.layer.id ?? i}
                  d={hubWire(geo, point)}
                  className={styles.wire}
                  data-off={shown.rows[i]?.technologies.length ? undefined : ''}
                />
              ))}
              {liveWire && (
                <g className={styles.live}>
                  <path
                    ref={liveRef}
                    d={liveWire}
                    opacity={0.9}
                    pathLength={1}
                    strokeDasharray="1 1"
                  />
                  <g ref={pulseRef}>
                    {TRAIL.map((len, i) => (
                      <path
                        key={len}
                        d={liveWire}
                        pathLength={1}
                        stroke={i === 3 ? 'white' : undefined}
                        strokeOpacity={i === 3 ? 0.9 : 0.34 + i * 0.25}
                        strokeWidth={4 - i * 0.62}
                        strokeDasharray={`${len} 2`}
                        strokeDashoffset={0.45}
                        opacity={0}
                      />
                    ))}
                  </g>
                </g>
              )}
              <g ref={fanRef} className={styles.fan}>
                {geo.tools.map((point, i) => (
                  <path
                    key={current?.technologies[i]?.id ?? i}
                    d={toolWire(geo, point)}
                    pathLength={1}
                    strokeDasharray="1 1"
                  />
                ))}
              </g>
              <g ref={dotsRef} className={styles.dots}>
                {geo.tools.map((point, i) => (
                  <circle key={current?.technologies[i]?.id ?? i} cx={point.x} cy={point.y} r={3} />
                ))}
              </g>
            </svg>
          )}

          <div ref={hubRef} className={styles.hub}>
            <svg
              ref={hubIconRef}
              viewBox="0 0 28 28"
              width="30"
              height="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {[0, 90, 180, 270].map((angle) => (
                <path
                  key={angle}
                  d="M14 14C14 3 19 1 22 4C26 8 20 14 14 14Z"
                  transform={`rotate(${angle} 14 14)`}
                />
              ))}
            </svg>
            <span ref={hubLabelRef} className={styles.hubLabel}>
              {build?.label}
            </span>
          </div>

          <div role="radiogroup" aria-label={labels.layersLabel} className={styles.layers}>
            {shown.rows.map((row, i) => {
              const active = row === shown.current
              const count = row.technologies.length
              return (
                <button
                  key={row.layer.id}
                  ref={(node) => {
                    layerRefs.current[i] = node
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  disabled={count === 0}
                  className={styles.layer}
                  onClick={() => chooseLayer(row.layer.id)}
                  onKeyDown={(event) => onLayerKey(event, row.layer.id)}
                >
                  <span
                    ref={i === currentIndex ? tileRef : undefined}
                    aria-hidden="true"
                    className={styles.index}
                  >
                    <LayerIcon id={row.layer.id} className={styles.icon} />
                  </span>
                  <span className="min-w-0 flex-1 truncate max-lg:sr-only">{row.layer.label}</span>
                </button>
              )
            })}
          </div>

          {current && (
            <div className={styles.tools}>
              <div ref={headerRef} aria-live="polite">
                <h3 className="text-heading-lg">{current.layer.label}</h3>
                <p className="mt-1 text-small text-muted">{current.layer.line}</p>
              </div>
              <ul ref={toolsRef} className="mt-6 grid gap-2">
                {current.technologies.map((technology) => (
                  <li key={technology.id}>
                    <div className={styles.tool}>
                      <span aria-hidden="true" className={styles.mark}>
                        {technology.logo ? (
                          <span
                            className={styles.logo}
                            style={{ maskImage: `url("${technology.logo}")` } as CSSProperties}
                          />
                        ) : (
                          <span className={styles.monogram}>{technology.name}</span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium">{technology.name}</span>
                        <span className="block text-small text-muted">
                          {technology.description}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}
