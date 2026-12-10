/**
 * Central motion tokens. Every GSAP tween reads its duration and ease from here.
 * CSS mirrors these as --ease-* and --duration-* in src/styles/tokens.css. Keep both in sync.
 *
 * Language: expo-style ease-outs, 0.6–1.2s. Fast in, long settle. One signature idea per section.
 */

export const duration = {
  /** Hover colour/opacity swaps. */
  micro: 0.25,
  /** Small UI: menu items, accordion, step changes. */
  fast: 0.6,
  /** Default reveal: fade-ups, line reveals. */
  base: 0.9,
  /** Hero statement, media reveals. */
  slow: 1.2,
} as const

export const ease = {
  /** Default. Quick start, long soft settle. */
  out: 'expo.out',
  /** Slightly less dramatic, for small elements. */
  outQuart: 'power4.out',
  /** Panel wipes and pinned scrubs. */
  inOut: 'expo.inOut',
  /** Exits. */
  in: 'expo.in',
  /** Scrubbed scroll animations should feel linear to the scroll. */
  none: 'none',
} as const

export const stagger = {
  tight: 0.04,
  base: 0.08,
  loose: 0.14,
} as const

/** Travel distances (px) for translate-based reveals. */
export const distance = {
  rise: 48,
  small: 16,
} as const

/** ScrollTrigger start positions. */
export const trigger = {
  /** Enter animations wait until the element is well on screen, so they play in full. */
  start: 'top 75%',
  /** For things that should play in the middle of the screen (count-ups, the process line). */
  startLate: 'top 62%',
  /**
   * Titles compile the moment they're on screen (a line clear of the bottom edge), so the
   * code is never seen sitting still while the visitor waits for it.
   */
  heading: 'top 90%',
} as const

export const preloader = {
  /** Total on-screen time stays under 1.5s. */
  count: 0.85,
  exit: 0.55,
  sessionKey: 'stack:intro-seen',
} as const

export const pageTransition = {
  cover: 0.6,
  reveal: 0.7,
  /** Offset between the orange and black panels. */
  offset: 0.08,
  /** Give up waiting for a route chunk after this and reveal anyway (Suspense takes over). */
  maxWaitMs: 2500,
} as const

export const magnetic = {
  strength: 0.35,
  labelStrength: 0.18,
  duration: 0.6,
  ease: 'power3.out',
  release: 'elastic.out(1, 0.45)',
  releaseDuration: 1.1,
} as const

/** The cursor bubble over [data-cursor-label]: tracks the pointer with a short settle. */
export const cursor = {
  follow: 0.15,
  followEase: 'power3.out',
} as const

/**
 * The stack diagram's build filter (GSAP Flip): staying layers and tools glide, leaving ones
 * fade and shrink out, returning ones fade in after a beat. A soft in-out ease, so the move
 * starts and lands gently rather than snapping.
 */
export const stackFilter = {
  duration: 0.8,
  ease: 'power3.inOut',
  /** Leaving items fade quicker than the move, so they're gone before others slide over. */
  fade: 0.35,
  enterDelay: 0.25,
  stagger: 0.025,
  scale: 0.85,
} as const

export const marquee = {
  /** Seconds per full loop at the default width. CSS reads this as a custom property. */
  loopSeconds: 38,
  /** Keep the dense technology strip leisurely as its catalogue grows. */
  technologyItemSeconds: 5,
} as const

/**
 * Film grain jitter (GrainOverlay): the layer jumps through these offsets (vw, vh) once per
 * loop, six times a second. They are the positions the old `steps(6)` CSS keyframes landed on.
 */
export const grain = {
  loopSeconds: 1,
  offsets: [
    [0, 0],
    [-5, 3.33],
    [0.67, -4],
    [-2, -5],
    [-3.33, 0.67],
    [2, 2],
  ],
} as const

/**
 * Wheel and trackpad smoothing. Each frame the page covers `lerp` of the way to where the
 * reader scrolled, so a lower value glides further after the wheel stops ("on ice"); below
 * ~0.06 it starts to feel detached from the hand. Touch keeps the device's native momentum.
 */
export const lenis = {
  lerp: 0.065,
  wheelMultiplier: 1,
} as const

/** ScrollTrigger housekeeping. */
export const scroll = {
  /** Debounce before ScrollTrigger.refresh() once fonts, media or lazy sections settle (ms). */
  refreshDebounceMs: 150,
} as const

/** ToneController: the page colours morph between section tones around the viewport middle. */
export const tone = {
  /** A section takes over the page colour when its top crosses this line (0 = top, 1 = bottom). */
  line: 0.5,
  /** Seconds for the colour switch: one short fade, straight from the old tone to the new. */
  switch: 0.45,
  /**
   * Sections shorter than this (viewport heights) never take over the page colour, so a
   * short section can't flicker it. Group neighbouring sections into one tone instead.
   */
  minSection: 0.9,
} as const

/** WorkReel: full-bleed media shrinks into a card, then a pinned horizontal gallery (desktop). */
export const reel = {
  /** Pinned scroll for the full-bleed → card shrink, in viewport heights. */
  shrinkScroll: 0.5,
  /** Pinned scroll per panel after the first, in viewport heights. */
  panelScroll: 0.45,
  /** Corner radius the full-bleed media settles into (px, matches --radius-lg). */
  radius: 16,
} as const

/** Legacy package showcase, retained for the package section. */
export const packageShowcase = {
  lidFrom: -72,
  start: 'top 75%',
  secondsPerScreen: 8,
  hold: 1,
} as const

/**
 * ProcessLine (Home): when the plan enters, the steps slide in and a playhead sweeps the
 * weeks once on its own, drawing each bar under it; then it glides to whichever week is
 * hovered or picked, drawing or retracting the bars as it goes.
 */
export const processTimeline = {
  /** The entrance starts with the plan well on screen. */
  start: 'top 70%',
  /** Seconds for the entrance sweep from the first week to the last. */
  sweep: 3.2,
  /** Delay before the sweep, so the step names have started sliding in. */
  sweepDelay: 0.35,
  /** An even, deliberate sweep (it reads as time passing), easing in and out at the ends. */
  sweepEase: 'sine.inOut',
  /**
   * How fast the playhead follows to a hovered or picked week (per second, exponential): it
   * eases toward its target every frame, so a new target mid-glide never jerks it.
   * 7 covers ~90% of the way in a third of a second, then settles softly.
   */
  follow: 7,
} as const

/**
 * MaskedHeading: the title sits as moving code until the heading enters the viewport, then
 * compiles itself once, left to right, on a timer (not tied to the scroll position).
 */
export const maskedHeading = {
  /** Seconds the code keeps running before the first character locks in. */
  lead: 0.18,
  /** Seconds added to the left-to-right lock sweep per character. */
  perCharacter: 0.028,
  /** Shortest and longest sweep, so short titles still read and long ones don't drag. */
  minSweep: 0.45,
  maxSweep: 0.85,
  /** Seconds between code-glyph changes (about 18 a second). */
  tick: 0.055,
  /** Spreads the lock times: early characters lock quickly, the tail settles. */
  ease: 'power1.out',
  /** How long a chapter takes to turn its readable text back into code. */
  recodeSweep: 0.44,
  /** Briefly hold the code before the next chapter starts decoding. */
  recodeHold: 0.12,
} as const

/**
 * MacbookScroll (case studies): the laptop starts open, seen from above; then (pinned,
 * scrubbed) the deck folds away, the lid comes upright and it grows; then the site scrolls
 * inside the screen.
 */
export const macbook = {
  /** Pinned scroll for the laptop to come forward, in viewport heights. */
  open: 1,
  /** Then, pinned scroll per screenful of the site scrolling inside the screen. */
  perScreen: 0.5,
  /** Starting angle of the keyboard deck from the lid's plane (90 = folded flat away). */
  deckFrom: 58,
  /** Starting lean of the lid toward the viewer (negative = top comes forward), degrees. */
  leanFrom: -14,
  /** Largest the laptop grows (capped so the screen always fits the viewport). */
  scaleTo: 1.8,
  /** On portrait screens the laptop can only be as wide as the phone, so the pin runs shorter. */
  portraitScroll: 0.6,
} as const

/**
 * ChapterFlow (Home): the laptop and phone open and turn with the scroll (ImageSequence's
 * default scrubbed playback).
 */
export const deviceScroll = {
  /** The turn starts as the device's top comes up past this line… */
  start: 'top 90%',
  /** …and it's done once its centre is a little above the middle of the view. */
  end: 'center 45%',
  /** Seconds the frame takes to catch up with the scroll, so the turn glides. */
  scrub: 0.7,
  /** Eases in and out, so the turn starts gently and settles. */
  ease: 'sine.inOut',
} as const

/**
 * AppShowcase (Services): once the phone is well on screen it turns from its back to face the
 * viewer on its own (timed, not tied to the scroll; it plays once). The frames come from
 * scripts/devices.
 */
export const phoneTurn = {
  /** Plays once the phone's centre comes up past this line, so most of it is on screen as it turns. */
  start: 'center 75%',
  /** Seconds the turn takes. */
  duration: 2.2,
  /** Eases in and out, so the spin starts gently and settles as it faces the viewer. */
  ease: 'power2.inOut',
  /** Longest it waits for frames still loading before it plays anyway (seconds). */
  wait: 1.2,
} as const

/**
 * DesktopShowcase (Services): once the laptop is well on screen its lid lifts and it turns to
 * face the content beside it, on its own (timed, plays once), like the phone turn above it: a
 * deliberate exception to "neighbours never share a trigger", asked for by the studio. Longer
 * than the phone's, since the lid and the turn happen together. The frames come from
 * scripts/devices.
 */
export const laptopTurn = {
  /** Plays once the laptop's centre comes up past this line, so most of it is on screen. */
  start: 'center 75%',
  /** Seconds the lid and the turn take. */
  duration: 2.6,
  /** Eases in and out: the lid lifts gently, swings, then settles. */
  ease: 'power2.inOut',
  /** Longest it waits for frames still loading before it plays anyway (seconds). */
  wait: 1.2,
} as const

/**
 * NextSteps (Process): the four steps play out as one story once a row of cards is well on
 * screen (seconds, not scroll). Each card pops up and lights up in turn, the visitor's cursor
 * makes their choices (an option, a time, a meeting mode, accepting the quote) while ours
 * happen on their own (the reply types, the quote fills and counts up), and a token flies from
 * one card to the next (the brief, the invite, the quote). Rows play one after another; on
 * phones each card is its own row.
 */
export const stepsStory = {
  start: 'top 75%',
  /** A card pops up from this far below (px) and this scale. */
  rise: 48,
  scale: 0.92,
  /** Seconds for each small part of an interface to come in (a line, a row, the email). */
  ui: 0.4,
  /** Seconds for the cursor to glide to its next target. */
  cursorMove: 0.4,
  cursorEase: 'power3.inOut',
  /** A click: the cursor and its target press to this scale and back (seconds each way). */
  press: 0.92,
  pressTime: 0.1,
  /** Seconds for a click's ripple to spread and fade. */
  ripple: 0.5,
  /** The pause between one action and the next. */
  beat: 0.1,
  /** Seconds for a token to fly to the next card, and how high it arcs (px). */
  fly: 0.5,
  arc: 56,
  /** How many times the reply's typing dots bob (seconds each way) before the message appears. */
  typingBobs: 2,
  typingBob: 0.12,
  /** How long the last card stays lit once the story ends. */
  hold: 1.2,
} as const

/**
 * HomeHero: the Stack mark sinks as the page scrolls (scrubbed), slower than the page, so it
 * seems to follow the visitor down and slips off the bottom of the hero, behind the next
 * section.
 */
/**
 * IllustrationScene: the pieces assemble once (seconds, not scroll) when the scene reaches
 * the middle of the screen, or comes fully into view, then idle while it's on screen. Idle
 * loops are slow and small on purpose.
 */
export const illustrationScene = {
  /** IntersectionObserver options for each trigger. */
  trigger: {
    /** A thin band across the middle of the viewport. */
    center: { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    visible: { threshold: 0.95 },
  },
  /** When the first piece starts, and the gap to each next one. */
  lead: 0.1,
  step: 0.07,
  /** Side pieces fly in from this share of the scene width (at least minShift px), tilted (degrees). */
  shift: 0.06,
  minShift: 28,
  tilt: 8,
  loopEase: 'sine.inOut',
  float: { y: 6, duration: 3.2 },
  /** Seconds per turn. */
  spin: 9,
  sway: { angle: 2.5, duration: 3.8 },
  pulse: { scale: 1.06, duration: 1.4, offset: 0.35 },
  /** `launch` pieces blast up from this far below (% of their own height). */
  launch: { from: 70 },
  /** `click` pieces press to this scale and back (seconds each way), most of the way in. */
  click: { press: 0.82, duration: 0.12, at: 0.7 },
} as const

/**
 * ProcessJourney (Process, under the page title): the six steps play one after another once
 * the strip is in view. The path draws to each stage, the stage does its own move, and the
 * step's label lights as the rail's fill reaches it. Then the idle loops take over.
 */
export const processJourney = {
  start: 'top 85%',
  /** Seconds before the first step, so the title has started compiling. */
  lead: 0.35,
  /** Seconds from one step's start to the next. */
  step: 0.85,
  /** Gap between the pieces within a step. */
  piece: 0.12,
  /** Seconds for the rail's fill to reach the next label. */
  rail: 0.7,
  /** How dim a label is before its step plays. */
  dim: 0.3,
} as const

/**
 * CodeEditor (Studio, who we are): once the editor is well on screen the window opens from a
 * line across its middle as it rises into place, its parts boot in (icons, files, tabs, line
 * numbers, status bar), then the code types itself out line by line at a steady keyboard pace
 * (seconds, not scroll). The caret's name tag shows whose turn it is; then the build command
 * runs and its result lines appear.
 */
export const codeEditor = {
  start: 'top 75%',
  /** Seconds for the window to open. */
  open: 1,
  /** It rises this far (px) and grows from this scale as it opens. */
  rise: 56,
  scale: 0.92,
  /** Corner radius (px) the opening clip follows: matches --radius-lg. */
  radius: 16,
  /** The boot starts this long before the window has fully opened. */
  bootOverlap: 0.5,
  /** Seconds for each part to settle, and the gap between parts in a group. */
  boot: 0.6,
  bootStagger: 0.035,
  /** Pause after the boot before the first keystroke. */
  typeDelay: 0.3,
  /** Seconds per typed character. */
  perCharacter: 0.016,
  /** Pause before each new line. */
  linePause: 0.07,
  /** Pause when the keyboard passes to the other founder. */
  handoff: 0.35,
  /** Pause between the last line of code and the build command. */
  commandDelay: 0.45,
  /** Pause between the command and its first result line. */
  outputDelay: 0.3,
  /** Gap between the build's result lines. */
  outputStagger: 0.22,
} as const

/**
 * ClientVoices (Home, below lg): the quote carousel moves on to the next quote on its own
 * every `interval` seconds while it's on screen, unless the visitor is touching, hovering or
 * focusing it, or has paused it. A swipe restarts the wait. Never with reduced motion.
 */
export const voicesCarousel = {
  interval: 6,
} as const

export const heroMark = {
  /** Travel over the hero's scroll, as a percentage of the mark's own height. */
  travel: 70,
} as const

export const parallax = {
  /** Default travel as a percentage of the element height. */
  amount: 12,
} as const
