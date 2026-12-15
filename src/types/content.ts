import type { ClientLogoSet, IllustrationSceneAsset, ImageAsset } from './media'

/** A column on the process timeline: a stage of the project, or the time after launch. */
export interface TimelineColumn {
  label: string
  /** Shown on phones, where the columns are narrow. */
  short: string
}

export interface ProcessStep {
  id: string
  title: string
  /** When the step happens, relative to the others (no weeks): its bar label on the timeline. */
  duration: string
  /**
   * Where the step sits on the process timeline (Process): 1-based, inclusive column indexes into
   * `processContent.process.columns` in data/pages.ts (project stages, then "after launch").
   */
  span: { from: number; to: number }
  summary: string
  points: string[]
}

export type FaqCategory = 'general' | 'services' | 'plans' | 'process'

export interface Faq {
  id: string
  category: FaqCategory
  question: string
  answer: string
}

export interface Testimonial {
  id: string
  quote: string
  /** The person quoted; until there is one, the quote is credited to the role and company. */
  name?: string
  role: string
  company: string
  logo?: ClientLogoSet
  projectSlug?: string
}

/** The testimonial carousel's controls (screen-reader names). */
export interface TestimonialLabels {
  /** The carousel's accessible name, e.g. "Client testimonials". */
  carousel: string
  previous: string
  next: string
  /** The accessible name of each slide, e.g. "2 of 3". */
  slide: (index: number, count: number) => string
  /** The auto-advancing carousel's pause and play button (Home, on phones). */
  pause: string
  play: string
}

export interface Client {
  id: string
  name: string
  sector: string
  /** Path to a transparent logo asset in /public. When absent, a text tile is rendered. */
  logo?: string
}

export interface Founder {
  id: string
  name: string
  role: string
  /** One line for the Home studio snippet. */
  line: string
  bio: string
  focus: string[]
  portrait: ImageAsset
  linkedin?: string
  /** The holographic profile card and the contact it saves (public/card/{id}.vcf). */
  card: FounderCard
}

export interface FounderCard {
  /** A cut-out portrait (transparent background), for the card's glow and pattern. */
  photo: string
  /** Shown on the card's footer, without the @. */
  handle: string
  email: string
  phone: string
}

export interface ValueItem {
  id: string
  title: string
  body: string
  /** A small line icon that assembles with the list (Studio values). */
  icon?: IllustrationSceneAsset
}

/** A short fact under the Studio page title, e.g. "Based in" · "Centurion, South Africa". */
export interface StudioFact {
  label: string
  value: string
}

/** One founder's turn at the keyboard in the Studio code editor. */
export interface CodeEditorRun {
  /** Shown on the caret's name tag while these lines type. */
  author: string
  lines: string[]
}

export interface CodeEditorExplorerItem {
  name: string
  /** Nesting under the project root (0 = top level). */
  depth: number
  folder?: boolean
}

/** The VS Code-style editor beside "Who we are" (CodeEditor): the team building as code. */
export interface CodeEditorContent {
  /** What the scene shows, for screen readers (the editor is presented as one image). */
  label: string
  project: string
  explorerTitle: string
  explorer: CodeEditorExplorerItem[]
  /** Open tabs; the first is the file on screen. */
  tabs: string[]
  /** The path above the code, e.g. ['stack-studio', 'one-team.ts', 'build()']. */
  breadcrumb: string[]
  runs: CodeEditorRun[]
  terminal: {
    tabs: string[]
    prompt: string
    command: string
    output: string[]
  }
  status: {
    branch: string
    live: string
    items: string[]
    /** The caret position, e.g. "Ln 12, Col 8". */
    position: (line: number, column: number) => string
  }
}
